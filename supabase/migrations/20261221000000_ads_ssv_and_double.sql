-- Ads pass: server-checked ad rewards.
-- RUN AFTER 20261220000000_unlimited_maps_refund.sql.
--  1. "Double this quiz's gold" (claim_ad_double) replaces the next-quiz boost. The old p_boost flag of submit_quiz_result
--     came straight from the app, so boost.multiplier is set to 1 here: p_boost no longer pays anything.
--  2. AdMob server-side verification (SSV): the admob-ssv edge function records each verified ad view in private.ad_views.
--     While game_config 'ads.require_ssv' = 1, every ad reward (ticket, maps, double) uses up one verified view.
--     It ships OFF (0): turn it on only after the SSV callback URL is set on the rewarded ad units in AdMob.
--  3. grant_ad_map refuses when maps are already full (it used to burn one of the 3 daily ads for nothing).

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('ads.require_ssv',         0, 'Ads', 'Ad rewards need an AdMob server-side verified view (1 = on). Turn on only after SSV is set up in AdMob.', 0, 1),
  ('ads.double_multiplier',   2, 'Ads', 'Watch-an-ad "double this quiz" gold multiplier', 1, 10),
  ('ads.double_per_day',      3, 'Ads', 'Max "double this quiz" ads per UTC day', 0, 20),
  ('ads.double_window_min',  30, 'Ads', 'Minutes after a quiz during which its gold can still be doubled', 1, 1440)
ON CONFLICT (key) DO NOTHING;

UPDATE public.game_config
   SET value = 1, description = 'Retired (app-controlled flag): replaced by ads.double_multiplier'
 WHERE key = 'boost.multiplier';

-- ── Verified ad views (written by the admob-ssv edge function) ──
CREATE TABLE IF NOT EXISTS private.ad_views (
  transaction_id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ad_unit text,
  created_at timestamptz NOT NULL DEFAULT now(),
  claimed_at timestamptz
);
CREATE INDEX IF NOT EXISTS ad_views_unclaimed ON private.ad_views(user_id, created_at) WHERE claimed_at IS NULL;
REVOKE ALL ON private.ad_views FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.record_ad_view(p_tx text, p_user uuid, p_ad_unit text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user) THEN RETURN false; END IF;
  INSERT INTO private.ad_views(transaction_id, user_id, ad_unit) VALUES (p_tx, p_user, p_ad_unit)
  ON CONFLICT (transaction_id) DO NOTHING; -- AdMob retries callbacks: one transaction = one view
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_ad_view(text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_ad_view(text, uuid, text) TO service_role;

-- Uses up the oldest unclaimed verified view (last hour). No-op while ads.require_ssv is off.
CREATE OR REPLACE FUNCTION private.consume_ad_view(p_uid uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_tx text;
BEGIN
  IF public.cfg('ads.require_ssv', 0) < 1 THEN RETURN; END IF;
  SELECT transaction_id INTO v_tx FROM private.ad_views
   WHERE user_id = p_uid AND claimed_at IS NULL AND created_at > now() - interval '1 hour'
   ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF v_tx IS NULL THEN RAISE EXCEPTION 'AD_NOT_VERIFIED'; END IF; -- the app retries for a few seconds on this message
  UPDATE private.ad_views SET claimed_at = now() WHERE transaction_id = v_tx;
END $$;
REVOKE ALL ON FUNCTION private.consume_ad_view(uuid) FROM PUBLIC, anon, authenticated;

-- ── Ticket ad: same as 20260914210916_ticket_ad_daily_limit.sql + consume_ad_view ──
CREATE OR REPLACE FUNCTION private.ticket_ad_reward(p_claim boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'UTC')::date;
  used integer := 0;
  balance integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT coalesce(tickets,0) INTO balance FROM public.profiles WHERE id=uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  SELECT claim_count INTO used FROM private.ticket_ad_claims WHERE user_id=uid AND claim_date=today;
  used := coalesce(used,0);
  IF p_claim THEN
    IF used>=3 THEN RAISE EXCEPTION 'You have claimed all 3 ad tickets today. Come back tomorrow.'; END IF;
    PERFORM private.consume_ad_view(uid);
    used := used+1;
    INSERT INTO private.ticket_ad_claims(user_id,claim_date,claim_count) VALUES(uid,today,used)
    ON CONFLICT(user_id) DO UPDATE SET claim_date=excluded.claim_date,claim_count=excluded.claim_count;
    UPDATE public.profiles SET tickets=coalesce(tickets,0)+1 WHERE id=uid RETURNING tickets INTO balance;
  END IF;
  RETURN jsonb_build_object('remaining',3-used,'tickets',balance,'date',today);
END $$;

-- ── Map ad: same as 20260914204541_conqueror_chest_progress.sql + full-maps guard + consume_ad_view ──
CREATE OR REPLACE FUNCTION public.grant_ad_map()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_maps integer;
  v_next_refill timestamptz;
  v_ad_used_at date;
  v_ad_count integer;
  v_today date := current_date;
BEGIN
  SELECT maps, maps_next_refill_at, maps_ad_used_at, COALESCE(maps_ad_count, 0)
    INTO v_maps, v_next_refill, v_ad_used_at, v_ad_count
    FROM profiles
   WHERE id = v_user_id
     FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF v_maps >= 5 THEN RAISE EXCEPTION 'Your maps are already full'; END IF;

  IF v_ad_used_at IS NULL OR v_ad_used_at < v_today THEN
    v_ad_count := 0;
  END IF;

  IF v_ad_count >= 3 THEN
    RAISE EXCEPTION 'Ad limit reached for today';
  END IF;

  PERFORM private.consume_ad_view(v_user_id);
  v_ad_count := v_ad_count + 1;
  v_maps := least(5, v_maps + 2);
  IF v_maps >= 5 THEN v_next_refill := NULL; END IF;

  UPDATE profiles
     SET maps = v_maps,
         maps_next_refill_at = v_next_refill,
         maps_ad_used_at = v_today,
         maps_ad_count = v_ad_count
   WHERE id = v_user_id;

  RETURN jsonb_build_object(
    'maps', v_maps,
    'maps_next_refill_at', v_next_refill,
    'ad_used_at', v_today,
    'ad_count', v_ad_count
  );
END;
$$;
GRANT EXECUTE ON FUNCTION public.grant_ad_map() TO authenticated;

-- ── Double this quiz's gold ──
CREATE TABLE IF NOT EXISTS private.ad_double_claims (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  claim_date date NOT NULL,
  claim_count integer NOT NULL DEFAULT 0
);
REVOKE ALL ON private.ad_double_claims FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.ad_double_used(p_uid uuid) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT COALESCE((SELECT claim_count FROM private.ad_double_claims
                    WHERE user_id = p_uid AND claim_date = (now() AT TIME ZONE 'UTC')::date), 0)
$$;
REVOKE ALL ON FUNCTION private.ad_double_used(uuid) FROM PUBLIC, anon, authenticated;

-- How many doubles are left today (for the button).
CREATE OR REPLACE FUNCTION public.ad_double_status() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE uid uuid := auth.uid(); v_max integer := public.cfg('ads.double_per_day', 3)::integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  RETURN jsonb_build_object('used', private.ad_double_used(uid), 'max', v_max);
END $$;
REVOKE ALL ON FUNCTION public.ad_double_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ad_double_status() TO authenticated;

-- Adds (multiplier - 1) x the quiz's base gold, once per quiz, for flag/shape/capitals/borders/remix/trail.
CREATE OR REPLACE FUNCTION public.claim_ad_double(p_key text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'UTC')::date;
  v_row record;
  v_used integer;
  v_max integer := public.cfg('ads.double_per_day', 3)::integer;
  v_add integer;
  v_gold integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = uid FOR UPDATE; -- serialises claims per player
  SELECT id, quiz_type, gold_earned, played_at, reward_breakdown INTO v_row
    FROM public.quiz_results WHERE user_id = uid AND client_result_key = p_key FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Quiz result not found'; END IF;
  IF v_row.quiz_type NOT IN ('flag','shape','capitals','borders','remix','trail') THEN RAISE EXCEPTION 'This quiz cannot be doubled'; END IF;
  IF v_row.played_at < now() - make_interval(mins => public.cfg('ads.double_window_min', 30)::integer) THEN
    RAISE EXCEPTION 'This quiz is too old to double';
  END IF;
  IF COALESCE(v_row.reward_breakdown, '{}'::jsonb) ? 'ad_double_gold' THEN RAISE EXCEPTION 'Already doubled'; END IF;
  v_used := private.ad_double_used(uid);
  IF v_used >= v_max THEN RAISE EXCEPTION 'Daily double limit reached. Come back tomorrow.'; END IF;
  v_add := round(GREATEST(v_row.gold_earned, 0) * (public.cfg('ads.double_multiplier', 2) - 1))::integer;
  IF v_add <= 0 THEN RAISE EXCEPTION 'Nothing to double'; END IF;

  PERFORM private.consume_ad_view(uid);
  v_used := v_used + 1;
  INSERT INTO private.ad_double_claims(user_id, claim_date, claim_count) VALUES (uid, today, v_used)
  ON CONFLICT (user_id) DO UPDATE SET claim_date = excluded.claim_date, claim_count = excluded.claim_count;
  UPDATE public.quiz_results SET reward_breakdown = COALESCE(reward_breakdown, '{}'::jsonb) || jsonb_build_object('ad_double_gold', v_add)
   WHERE id = v_row.id;
  UPDATE public.profiles SET gold_balance = gold_balance + v_add WHERE id = uid RETURNING gold_balance INTO v_gold;
  RETURN jsonb_build_object('gold_added', v_add, 'new_gold', v_gold, 'used', v_used, 'max', v_max);
END $$;
REVOKE ALL ON FUNCTION public.claim_ad_double(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_ad_double(text) TO authenticated;

NOTIFY pgrst, 'reload schema';
