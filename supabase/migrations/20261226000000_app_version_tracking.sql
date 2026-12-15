-- App version tracking: the app reports its version and platform once per launch, so update adoption is one query.
-- RUN AFTER 20261225000000_web_reward.sql. Builds older than the one that ships this never report: NULL = an older build.
-- Read it with:
--   SELECT app_platform, app_version, count(*) FROM public.profiles
--    WHERE app_seen_at > now() - interval '7 days' GROUP BY 1, 2 ORDER BY 1, 3 DESC;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS app_version  text,
  ADD COLUMN IF NOT EXISTS app_platform text,
  ADD COLUMN IF NOT EXISTS app_seen_at  timestamptz;

-- Through an RPC, not a direct profile write, so the client can set only these three fields.
CREATE OR REPLACE FUNCTION public.report_app_version(p_version text, p_platform text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  UPDATE public.profiles
     SET app_version  = left(p_version, 20),
         app_platform = CASE WHEN p_platform IN ('ios', 'android', 'web') THEN p_platform END,
         app_seen_at  = now()
   WHERE id = auth.uid();
END $$;
REVOKE ALL ON FUNCTION public.report_app_version(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_app_version(text, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
