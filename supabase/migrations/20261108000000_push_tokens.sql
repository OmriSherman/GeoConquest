-- Feature 11 (Notifications), stage 1: device push tokens + per-category switches + send log.
-- Run once in the Supabase SQL editor. The app tolerates this being missing (registration just fails silently).

CREATE TABLE IF NOT EXISTS public.push_tokens (
  token       TEXT PRIMARY KEY,                       -- ExponentPushToken[...]
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform    TEXT NOT NULL,
  tz          TEXT NOT NULL DEFAULT 'UTC',            -- IANA zone, for quiet hours (22:00-08:00 local)
  locale      TEXT NOT NULL DEFAULT 'en',             -- for localized copy
  -- Per-category switches (Settings screen). Missing key = on.
  prefs       JSONB NOT NULL DEFAULT '{"weekly":true,"events":true,"daily":true,"announcements":true}'::jsonb,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS push_tokens_user_idx ON public.push_tokens (user_id);

ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;
-- Players read/update only their own rows; inserts and token hand-over go through register_push_token.
DROP POLICY IF EXISTS push_tokens_select ON public.push_tokens;
CREATE POLICY push_tokens_select ON public.push_tokens FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS push_tokens_update ON public.push_tokens;
CREATE POLICY push_tokens_update ON public.push_tokens FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS push_tokens_delete ON public.push_tokens;
CREATE POLICY push_tokens_delete ON public.push_tokens FOR DELETE USING (user_id = auth.uid());

-- Upsert; a token that moves to another account on a shared device is re-assigned (prefs kept on refresh only).
CREATE OR REPLACE FUNCTION public.register_push_token(p_token TEXT, p_platform TEXT, p_tz TEXT, p_locale TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF p_token IS NULL OR length(p_token) < 10 THEN RAISE EXCEPTION 'bad token'; END IF;
  INSERT INTO push_tokens (token, user_id, platform, tz, locale)
  VALUES (p_token, auth.uid(), left(p_platform, 16), left(coalesce(p_tz, 'UTC'), 64), left(coalesce(p_locale, 'en'), 16))
  ON CONFLICT (token) DO UPDATE
    SET user_id = EXCLUDED.user_id, platform = EXCLUDED.platform, tz = EXCLUDED.tz,
        locale = EXCLUDED.locale, updated_at = now(),
        prefs = CASE WHEN push_tokens.user_id = EXCLUDED.user_id THEN push_tokens.prefs
                     ELSE '{"weekly":true,"events":true,"daily":true,"announcements":true}'::jsonb END;
END $$;
REVOKE ALL ON FUNCTION public.register_push_token(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_push_token(TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- Every push sent is logged (daily cap + open-rate per type). Written by the send function (service role) only.
CREATE TABLE IF NOT EXISTS public.notification_log (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,                           -- weekly_start | weekly_last_day | weekly_results | event | daily_challenge | announcement
  sent_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  opened_at  TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS notification_log_user_sent_idx ON public.notification_log (user_id, sent_at DESC);
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS notification_log_select ON public.notification_log;
CREATE POLICY notification_log_select ON public.notification_log FOR SELECT USING (user_id = auth.uid());

-- Called when the player taps a notification (its data carries the log id).
CREATE OR REPLACE FUNCTION public.mark_notification_opened(p_id UUID)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE notification_log SET opened_at = now() WHERE id = p_id AND user_id = auth.uid() AND opened_at IS NULL;
$$;
REVOKE ALL ON FUNCTION public.mark_notification_opened(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_notification_opened(UUID) TO authenticated;
