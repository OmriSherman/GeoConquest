-- Impression-level ad revenue: one 'paid' row per shown rewarded ad (AdMob PAID event, needs "Impression-level ad revenue" on in AdMob).
-- revenue is in `currency` units for that single impression (AdMob estimate, not final earnings).
ALTER TABLE public.ad_events ADD COLUMN IF NOT EXISTS revenue numeric(12,6) CHECK (revenue IS NULL OR (revenue >= 0 AND revenue < 100));
ALTER TABLE public.ad_events ADD COLUMN IF NOT EXISTS currency text CHECK (currency IS NULL OR length(currency) = 3);
ALTER TABLE public.ad_events DROP CONSTRAINT IF EXISTS ad_events_event_check;
ALTER TABLE public.ad_events ADD CONSTRAINT ad_events_event_check CHECK (event IN ('offered', 'started', 'rewarded', 'closed_early', 'failed', 'paid'));

-- New columns go last so CREATE OR REPLACE VIEW keeps the old ones. Revenue is summed per currency, so read it per row.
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
  round(count(*) FILTER (WHERE event = 'rewarded')::numeric / NULLIF(count(*) FILTER (WHERE event = 'offered'), 0), 3) AS view_rate,
  count(*) FILTER (WHERE event = 'paid')         AS paid_impressions,
  round(coalesce(sum(revenue) FILTER (WHERE event = 'paid' AND currency = 'USD'), 0), 4) AS revenue_usd,
  round(1000 * avg(revenue) FILTER (WHERE event = 'paid' AND currency = 'USD'), 2) AS ecpm_usd
FROM public.ad_events
GROUP BY 1, 2;
REVOKE ALL ON public.ad_funnel FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ad_funnel TO service_role;
