-- Ad analytics: one row per rewarded-ad funnel step, written by the app (app/lib/rewardedAds.ts).
-- RUN AFTER 20261221000000_ads_ssv_and_double.sql. The app ignores insert errors, so it works before this is run.
--   offered      the ad option was on screen (results double button, maps/ticket pop-up, gauntlet continue/shield)
--   started      the player tapped it
--   rewarded     the ad finished and the reward was earned
--   closed_early the player closed the ad before the reward
--   failed       no ad could be loaded/shown (reason = SDK reason / error code)
-- Read it with: SELECT * FROM public.ad_funnel ORDER BY day DESC, placement;  (SQL editor / service role only)

CREATE TABLE IF NOT EXISTS public.ad_events (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  placement text NOT NULL CHECK (length(placement) <= 40),
  event text NOT NULL CHECK (event IN ('offered', 'started', 'rewarded', 'closed_early', 'failed')),
  reason text CHECK (length(reason) <= 120),
  platform text CHECK (platform IN ('ios', 'android', 'web')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ad_events_created ON public.ad_events(created_at);

ALTER TABLE public.ad_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "players log their own ad events" ON public.ad_events;
CREATE POLICY "players log their own ad events" ON public.ad_events
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.ad_events FROM anon;
GRANT INSERT ON public.ad_events TO authenticated;
GRANT USAGE ON SEQUENCE public.ad_events_id_seq TO authenticated;

-- Daily funnel per placement. fill_rate = shown / started; view_rate = rewarded / offered.
CREATE OR REPLACE VIEW public.ad_funnel WITH (security_invoker = true) AS
SELECT
  date_trunc('day', created_at)::date AS day,
  placement,
  count(*) FILTER (WHERE event = 'offered')      AS offered,
  count(*) FILTER (WHERE event = 'started')      AS started,
  count(*) FILTER (WHERE event = 'rewarded')     AS rewarded,
  count(*) FILTER (WHERE event = 'closed_early') AS closed_early,
  count(*) FILTER (WHERE event = 'failed')       AS failed,
  count(DISTINCT user_id) FILTER (WHERE event = 'rewarded') AS rewarded_players,
  round(1 - count(*) FILTER (WHERE event = 'failed')::numeric / NULLIF(count(*) FILTER (WHERE event = 'started'), 0), 3) AS fill_rate,
  round(count(*) FILTER (WHERE event = 'rewarded')::numeric / NULLIF(count(*) FILTER (WHERE event = 'offered'), 0), 3) AS view_rate
FROM public.ad_events
GROUP BY 1, 2;
REVOKE ALL ON public.ad_funnel FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ad_funnel TO service_role;
