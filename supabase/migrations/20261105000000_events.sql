-- Feature 10: Events (Double Rewards days + Shop Sales) - part 1: the events table, the server-side reward multiplier,
-- the weekly automatic scheduler and the reader the app calls.
--
--   * events: kind 'double_rewards' (target = quiz type) or 'sale' (target = what is discounted; part 2 migration prices it).
--     The dashboard adds / moves / cancels rows with the service key (RLS on, no policies). Players only read via get_active_events().
--   * submit_quiz_result applies the multiplier: gold, XP x event multiplier, multiplied with difficulty, Conqueror and the ad boost
--     (like those, event gold is credited on top of gold_earned). Potions are still applied last on the BASE values, so they do not scale.
--   * private.ensure_week_events() fills the current week lazily (UTC Monday-Sunday) the first time get_active_events() runs:
--     1-2 random double-rewards days (never the same quiz type twice in a row, weights per mode in game_config event.weight.*)
--     and 1 sale of 1-2 days on days with no double-rewards event. Switch off with game_config event.auto = 0 / event.sale_auto = 0.
--   * Eligible quiz types: flag, shape, capitals, borders, trail, compass, draw (Map Maker). Not millionaire / nightmare.
-- Safe to re-run. The app works without this migration (no events shown).

CREATE TABLE IF NOT EXISTS public.events (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind          text NOT NULL CHECK (kind IN ('double_rewards', 'sale')),
  target        text NOT NULL,                       -- double_rewards: quiz type. sale: avatars | avatar:<id> | tickets | upgrades | potions
  multiplier    numeric NOT NULL DEFAULT 2 CHECK (multiplier >= 1 AND multiplier <= 10),
  discount_pct  integer NOT NULL DEFAULT 0 CHECK (discount_pct BETWEEN 0 AND 90),
  bonus_gold_pct integer NOT NULL DEFAULT 0 CHECK (bonus_gold_pct BETWEEN 0 AND 500),   -- sale: extra gold on real-money packs
  starts_at     timestamptz NOT NULL,
  ends_at       timestamptz NOT NULL,
  source        text NOT NULL DEFAULT 'manual' CHECK (source IN ('auto', 'manual')),
  cancelled     boolean NOT NULL DEFAULT false,
  note          text NOT NULL DEFAULT '',
  created_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);
CREATE INDEX IF NOT EXISTS events_time_idx ON public.events (starts_at, ends_at);
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.events FROM PUBLIC, anon, authenticated;

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('event.auto',              1,   'Events', 'Pick double-rewards days automatically every week (0 = only events added in the dashboard)', 0, 1),
  ('event.sale_auto',         1,   'Events', 'Pick one shop sale automatically every week (0 = only sales added in the dashboard)', 0, 1),
  ('event.double_mult',       2,   'Events', 'Reward multiplier of an automatic double-rewards event', 1, 10),
  ('event.double_days_min',  1,   'Events', 'Fewest double-rewards days per week', 0, 7),
  ('event.double_days_max',  2,   'Events', 'Most double-rewards days per week', 0, 7),
  ('event.sale_min_pct',     20,  'Events', 'Smallest automatic sale discount (%)', 1, 90),
  ('event.sale_max_pct',     50,  'Events', 'Largest automatic sale discount (%)', 1, 90),
  ('event.sale_bonus_chance', 33, 'Events', 'Chance (%) that an automatic sale also gives bonus gold on real-money packs', 0, 100),
  ('event.sale_bonus_pct',   50,  'Events', 'Bonus gold on real-money packs during such a sale (%)', 0, 500),
  ('event.weight.flag',      1,   'Events', 'How often Flags is picked for double rewards (0 = never)', 0, 100),
  ('event.weight.shape',     1,   'Events', 'How often Shapes is picked for double rewards (0 = never)', 0, 100),
  ('event.weight.capitals',  1,   'Events', 'How often Capitals is picked for double rewards (0 = never)', 0, 100),
  ('event.weight.borders',   1,   'Events', 'How often Borders is picked for double rewards (0 = never)', 0, 100),
  ('event.weight.trail',     1,   'Events', 'How often Trail is picked for double rewards (0 = never)', 0, 100),
  ('event.weight.compass',   1,   'Events', 'How often Compass is picked for double rewards (0 = never)', 0, 100),
  ('event.weight.draw',      1,   'Events', 'How often Map Maker is picked for double rewards (0 = never)', 0, 100)
ON CONFLICT (key) DO NOTHING;

-- Reward multiplier for a quiz type right now (1 when no event).
CREATE OR REPLACE FUNCTION private.event_mult(p_mode text) RETURNS numeric
  LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT COALESCE(max(multiplier), 1) FROM public.events
  WHERE kind = 'double_rewards' AND NOT cancelled AND target = p_mode AND now() >= starts_at AND now() < ends_at
$$;

CREATE OR REPLACE FUNCTION private.ensure_week_events() RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'UTC')::date;
  v_wk date := date_trunc('week', now() AT TIME ZONE 'UTC')::date;
  v_ws timestamptz := (date_trunc('week', now() AT TIME ZONE 'UTC')) AT TIME ZONE 'UTC';
  v_we timestamptz;
  v_modes text[] := ARRAY['flag', 'shape', 'capitals', 'borders', 'trail', 'compass', 'draw'];
  v_prev text;
  v_n integer;
  v_day date;
  v_mode text;
  v_dur integer;
  v_pick date;
  v_targets text[] := ARRAY['avatars', 'tickets', 'upgrades', 'potions'];
  v_target text;
  v_lo integer;
  v_hi integer;
BEGIN
  v_we := v_ws + interval '7 days';
  IF EXISTS (SELECT 1 FROM public.events WHERE source = 'auto' AND starts_at >= v_ws AND starts_at < v_we AND kind = 'double_rewards')
     AND (cfg('event.sale_auto', 1) = 0 OR EXISTS (SELECT 1 FROM public.events WHERE kind = 'sale' AND starts_at >= v_ws AND starts_at < v_we)) THEN
    RETURN;
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('events_week'));

  -- Double rewards
  IF cfg('event.auto', 1) = 1
     AND NOT EXISTS (SELECT 1 FROM public.events WHERE kind = 'double_rewards' AND source = 'auto' AND starts_at >= v_ws AND starts_at < v_we) THEN
    v_lo := cfg('event.double_days_min', 1)::integer;
    v_hi := GREATEST(v_lo, cfg('event.double_days_max', 2)::integer);
    v_n := v_lo + floor(random() * (v_hi - v_lo + 1))::integer;
    -- the quiz type of the most recent double-rewards event before this week (no same type twice in a row)
    SELECT target INTO v_prev FROM public.events WHERE kind = 'double_rewards' AND NOT cancelled AND starts_at < v_ws ORDER BY starts_at DESC LIMIT 1;
    FOR v_day IN
      SELECT d::date FROM (SELECT d FROM generate_series(v_today, v_wk + 6, interval '1 day') AS d ORDER BY random() LIMIT v_n) s ORDER BY d
    LOOP
      CONTINUE WHEN EXISTS (SELECT 1 FROM public.events WHERE kind = 'double_rewards' AND NOT cancelled
        AND starts_at < ((v_day + 1)::timestamp AT TIME ZONE 'UTC') AND ends_at > (v_day::timestamp AT TIME ZONE 'UTC'));
      SELECT m INTO v_mode FROM (
        SELECT m, cfg('event.weight.' || m, 1) AS w FROM unnest(v_modes) AS m WHERE m IS DISTINCT FROM v_prev
      ) t WHERE w > 0 ORDER BY -ln(1 - random()) / w LIMIT 1;
      CONTINUE WHEN v_mode IS NULL;
      INSERT INTO public.events(kind, target, multiplier, starts_at, ends_at, source)
      VALUES ('double_rewards', v_mode, cfg('event.double_mult', 2), v_day::timestamp AT TIME ZONE 'UTC', (v_day + 1)::timestamp AT TIME ZONE 'UTC', 'auto');
      v_prev := v_mode;
    END LOOP;
  END IF;

  -- Shop sale: 1-2 days, never on a double-rewards day
  IF cfg('event.sale_auto', 1) = 1
     AND NOT EXISTS (SELECT 1 FROM public.events WHERE kind = 'sale' AND NOT cancelled AND starts_at >= v_ws AND starts_at < v_we) THEN
    FOREACH v_dur IN ARRAY (CASE WHEN random() < 0.5 THEN ARRAY[2, 1] ELSE ARRAY[1] END) LOOP
      SELECT d::date INTO v_pick FROM generate_series(v_today, v_wk + 7 - v_dur, interval '1 day') AS d
      WHERE NOT EXISTS (SELECT 1 FROM public.events e WHERE e.kind = 'double_rewards' AND NOT e.cancelled
        AND e.starts_at < ((d::date + v_dur)::timestamp AT TIME ZONE 'UTC') AND e.ends_at > (d::date::timestamp AT TIME ZONE 'UTC'))
      ORDER BY random() LIMIT 1;
      EXIT WHEN v_pick IS NOT NULL;
    END LOOP;
    IF v_pick IS NOT NULL THEN
      v_target := v_targets[1 + floor(random() * array_length(v_targets, 1))::integer];
      v_lo := cfg('event.sale_min_pct', 20)::integer;
      v_hi := GREATEST(v_lo, cfg('event.sale_max_pct', 50)::integer);
      INSERT INTO public.events(kind, target, discount_pct, bonus_gold_pct, starts_at, ends_at, source)
      VALUES ('sale', v_target,
        LEAST(90, round((v_lo + random() * (v_hi - v_lo)) / 5.0)::integer * 5),
        CASE WHEN random() * 100 < cfg('event.sale_bonus_chance', 33) THEN cfg('event.sale_bonus_pct', 50)::integer ELSE 0 END,
        v_pick::timestamp AT TIME ZONE 'UTC', (v_pick + v_dur)::timestamp AT TIME ZONE 'UTC', 'auto');
    END IF;
  END IF;
END $$;
REVOKE ALL ON FUNCTION private.ensure_week_events() FROM PUBLIC;

-- What the app reads: every event running right now.
CREATE OR REPLACE FUNCTION public.get_active_events() RETURNS jsonb
  LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  PERFORM private.ensure_week_events();
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'target', target, 'multiplier', multiplier,
      'discount_pct', discount_pct, 'bonus_gold_pct', bonus_gold_pct, 'starts_at', starts_at, 'ends_at', ends_at) ORDER BY starts_at)
    FROM public.events WHERE NOT cancelled AND now() >= starts_at AND now() < ends_at), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.get_active_events() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_active_events() TO authenticated;

-- submit_quiz_result: now applies private.event_mult (see the header).
CREATE OR REPLACE FUNCTION public.submit_quiz_result(
  p_key text, p_quiz_type text, p_difficulty text, p_score integer, p_total integer,
  p_combo_extra integer, p_elapsed integer, p_boost boolean DEFAULT false, p_extra jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_prof record;
  v_std boolean := p_quiz_type IN ('flag', 'shape', 'capitals', 'borders');
  v_diff text;
  v_mult numeric := 1;
  v_gold integer := 0;
  v_xp integer := 0;
  v_acc numeric;
  v_accm numeric := 1;
  v_cm numeric := 1;
  v_bm numeric := 1;
  v_base_eff_xp integer;
  v_boost_gold integer := 0;
  v_conq_gold integer := 0;
  v_lvl_gold integer := 0;
  v_xp_before bigint;
  v_lvl_before integer;
  v_lvl_after integer;
  v_potion_xp integer;
  v_potion_gold integer;
  v_potions jsonb;
  v_new_gold integer;
  v_new_xp bigint;
  v_out jsonb;
  v_dup record;
  v_lives integer;
  v_base integer;
  v_outcome text := p_extra->>'outcome';
  v_n integer;
  v_r text;
  v_cnt integer;
  v_sum integer := 0;
  v_good integer := 0;
  v_first boolean;
  v_bull integer := 0;     -- compass: rounds within 5 deg (bullseye, 100%)
  v_partial integer := 0;  -- compass: rounds within 30 deg but not 10 (close, quiz weight compass.w.close)
  v_units numeric;         -- reward units: score for normal modes; compass = bullseye + good x w.good + close x w.close
  v_em numeric := 1;       -- Events: double-rewards multiplier for this quiz type right now
  v_ev_gold integer := 0;  -- Events: extra gold from it
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_key IS NULL OR length(p_key) = 0 OR length(p_key) > 120 THEN RAISE EXCEPTION 'Invalid result key'; END IF;
  IF NOT v_std AND p_quiz_type NOT IN ('trail', 'millionaire', 'gauntlet', 'draw', 'nightmare', 'compass') THEN
    RAISE EXCEPTION 'Unsupported quiz type';
  END IF;
  v_diff := CASE WHEN v_std THEN COALESCE(p_difficulty, 'medium') END;
  IF v_std AND v_diff NOT IN ('easy', 'medium', 'hard') THEN RAISE EXCEPTION 'Invalid difficulty'; END IF;
  IF p_total IS NULL OR p_total < 1 OR p_total > 1000 THEN RAISE EXCEPTION 'Invalid total'; END IF;
  IF (v_std OR p_quiz_type IN ('trail', 'compass')) AND p_total > 30 THEN RAISE EXCEPTION 'Invalid total'; END IF;
  IF p_score IS NULL OR p_score < 0 OR p_score > p_total THEN RAISE EXCEPTION 'Invalid score'; END IF;
  IF NOT (v_std OR p_quiz_type = 'compass') THEN p_combo_extra := 0; END IF;
  v_units := p_score;
  IF p_quiz_type = 'compass' THEN
    -- p_score = rounds within 10 deg (bullseye + good); p_extra: {"bullseye": n, "partial": n}
    v_bull := COALESCE((p_extra->>'bullseye')::integer, 0);
    v_partial := COALESCE((p_extra->>'partial')::integer, 0);
    IF v_bull < 0 OR v_bull > p_score OR v_partial < 0 OR v_partial > p_total - p_score THEN RAISE EXCEPTION 'Invalid compass tiers'; END IF;
    v_units := v_bull + (p_score - v_bull) * cfg('compass.w.good', 0.6) + v_partial * cfg('compass.w.close', 0.3);
  END IF;
  IF p_combo_extra IS NULL OR p_combo_extra < 0 OR p_combo_extra > (p_score * (p_score - 1)) / 2 THEN
    RAISE EXCEPTION 'Invalid combo';
  END IF;
  IF p_elapsed IS NULL OR p_elapsed < GREATEST(p_score, 1) * cfg('quiz.min_seconds_per_question', 1) THEN
    RAISE EXCEPTION 'Quiz finished too fast';
  END IF;

  SELECT id, COALESCE(xp, 0) AS xp, COALESCE(is_conquerer, FALSE) AS conq INTO v_prof
  FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;

  -- Retry of an already-settled result: replay the stored breakdown, credit nothing.
  SELECT reward_breakdown INTO v_dup FROM public.quiz_results WHERE user_id = v_uid AND client_result_key = p_key;
  IF FOUND THEN
    RETURN COALESCE(v_dup.reward_breakdown, '{}'::jsonb) || jsonb_build_object('duplicate', true);
  END IF;

  v_acc := v_units / p_total;
  IF v_acc = 1 THEN v_accm := cfg('xp.accuracy_bonus_100', 2);
  ELSIF v_acc > 0.85 THEN v_accm := cfg('xp.accuracy_bonus_85', 1.5);
  END IF;

  -- ── per-mode gold + XP (before Conqueror / boost / potions) ──
  IF v_std THEN
    v_mult := cfg('quiz.mult.' || v_diff, 1);
    v_gold := round(cfg('quiz.gold.' || p_quiz_type, 0) * v_mult * (p_score + 0.1 * p_combo_extra))::integer;
    v_xp := round(round(p_score * cfg('quiz.xp.' || p_quiz_type, 5) * v_accm) * v_mult)::integer;

  ELSIF p_quiz_type = 'compass' THEN
    v_gold := round(cfg('quiz.gold.compass', 50) * (v_units + 0.1 * p_combo_extra))::integer;
    v_xp := round(v_units * cfg('quiz.xp.compass', 30) * v_accm)::integer;

  ELSIF p_quiz_type = 'trail' THEN
    v_lives := LEAST(GREATEST(COALESCE((p_extra->>'lives')::integer, 0), 0), 3);
    v_mult := cfg('trail.mult.' || v_lives, 1);
    v_base := round(cfg('quiz.gold.trail', 0) * p_score)::integer;
    v_gold := v_base + round(v_base * (v_mult - 1))::integer;
    v_xp := round(round(p_score * cfg('quiz.xp.trail', 5) * v_accm) * v_mult)::integer;

  ELSIF p_quiz_type = 'millionaire' THEN
    IF p_total <> 15 THEN RAISE EXCEPTION 'Invalid total'; END IF;
    IF v_outcome = 'win' THEN
      IF p_score <> 15 THEN RAISE EXCEPTION 'Invalid score'; END IF;
      v_gold := cfg('millionaire.ladder.15', 10000)::integer;
      v_xp := cfg('xp.millionaire_win', 1000)::integer;
    ELSIF v_outcome = 'walk' THEN
      IF p_score NOT IN (5, 10, 13) THEN RAISE EXCEPTION 'Cannot walk away here'; END IF;
      v_gold := cfg('millionaire.ladder.' || p_score, 0)::integer;
    ELSIF v_outcome = 'loss' THEN
      IF p_score >= 15 THEN RAISE EXCEPTION 'Invalid score'; END IF;
    ELSE
      RAISE EXCEPTION 'Invalid outcome';
    END IF;

  ELSIF p_quiz_type = 'gauntlet' THEN
    v_n := floor(LEAST(p_score, cfg('gauntlet.phase_max_score', 40)) / cfg('gauntlet.phase_step', 10))::integer;
    v_gold := (p_score * cfg('gauntlet.gold_per_level', 10) + cfg('gauntlet.phase_bonus', 100) * v_n * (v_n + 1) / 2)::integer;
    v_xp := (p_score * cfg('xp.gauntlet_per_correct', 25))::integer;

  ELSIF p_quiz_type = 'draw' THEN
    FOREACH v_r IN ARRAY ARRAY['perfect', 'great', 'good', 'close', 'miss'] LOOP
      v_cnt := COALESCE((p_extra->>v_r)::integer, 0);
      IF v_cnt < 0 THEN RAISE EXCEPTION 'Invalid ratings'; END IF;
      v_sum := v_sum + v_cnt;
      IF v_r IN ('perfect', 'great', 'good') THEN v_good := v_good + v_cnt; END IF;
      v_gold := v_gold + v_cnt * cfg('draw.gold.' || v_r, 0)::integer;
      v_xp := v_xp + v_cnt * round(cfg('draw.gold.' || v_r, 0) / 2.0)::integer;
    END LOOP;
    IF v_sum <> p_total OR v_good <> p_score THEN RAISE EXCEPTION 'Invalid ratings'; END IF;

  ELSIF p_quiz_type = 'nightmare' THEN
    IF v_outcome <> 'win' OR p_score <> p_total THEN RAISE EXCEPTION 'Invalid outcome'; END IF;
    v_first := NOT EXISTS (SELECT 1 FROM public.quiz_results WHERE user_id = v_uid AND quiz_type = 'nightmare' AND score = total_questions);
    v_gold := (CASE WHEN v_first THEN cfg('nightmare.prize', 50000) ELSE cfg('nightmare.repeat_prize', 2000) END)::integer;
    v_xp := (CASE WHEN v_first THEN cfg('xp.nightmare_first_win', 20000) ELSE 0 END)::integer;
  END IF;

  IF v_prof.conq THEN v_cm := cfg('conqueror.multiplier', 2); END IF;
  v_em := private.event_mult(p_quiz_type);
  IF COALESCE(p_boost, FALSE) AND (v_std OR p_quiz_type = 'trail') THEN v_bm := cfg('boost.multiplier', 2); END IF;
  v_base_eff_xp := round(v_xp * v_bm * v_cm * v_em)::integer;
  IF v_gold > 0 THEN
    v_ev_gold := round(v_gold * (v_em - 1))::integer;
    v_boost_gold := round(v_gold * (v_bm - 1))::integer;
    IF p_quiz_type <> 'millionaire' THEN v_conq_gold := round(v_gold * (v_cm - 1))::integer; END IF;
  END IF;

  -- Result row. The existing BEFORE INSERT trigger applies potions LAST (on the base XP / base gold) and credits them.
  INSERT INTO public.quiz_results(user_id, quiz_type, score, gold_earned, total_questions, xp_earned, potion_base_xp, client_result_key, difficulty)
  VALUES (v_uid, p_quiz_type, p_score, v_gold, p_total, v_base_eff_xp, v_xp, p_key, v_diff)
  RETURNING potion_xp_bonus, potion_gold_bonus, potions_used INTO v_potion_xp, v_potion_gold, v_potions;
  IF NOT FOUND THEN RAISE EXCEPTION 'Result was not saved'; END IF;

  v_xp_before := v_prof.xp;
  v_lvl_before := public.level_from_xp(v_xp_before);
  v_lvl_after := public.level_from_xp(v_xp_before + v_base_eff_xp + COALESCE(v_potion_xp, 0));
  IF v_xp > 0 AND v_lvl_after > v_lvl_before THEN
    v_lvl_gold := (v_lvl_after * cfg('xp.levelup_gold_per_level', 20))::integer;
  END IF;

  UPDATE public.profiles
  SET xp = COALESCE(xp, 0) + v_base_eff_xp,
      gold_balance = gold_balance + v_gold + v_boost_gold + v_conq_gold + v_ev_gold + v_lvl_gold
  WHERE id = v_uid
  RETURNING gold_balance, xp INTO v_new_gold, v_new_xp;

  v_out := jsonb_build_object(
    'gold', v_gold, 'xp', v_xp, 'xp_credited', v_base_eff_xp,
    'boost_gold', v_boost_gold, 'conqueror_gold', v_conq_gold, 'event_gold', v_ev_gold, 'event_mult', v_em, 'level_up_gold', v_lvl_gold,
    'potion_xp', COALESCE(v_potion_xp, 0), 'potion_gold', COALESCE(v_potion_gold, 0), 'potions_used', COALESCE(v_potions, '[]'::jsonb),
    'level_before', v_lvl_before, 'level_after', v_lvl_after,
    'new_gold', v_new_gold, 'new_xp', v_new_xp, 'duplicate', false);
  UPDATE public.quiz_results SET reward_breakdown = v_out WHERE user_id = v_uid AND client_result_key = p_key;
  RETURN v_out;
END;
$function$;
REVOKE ALL ON FUNCTION public.submit_quiz_result(text, text, text, integer, integer, integer, integer, boolean, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_quiz_result(text, text, text, integer, integer, integer, integer, boolean, jsonb) TO authenticated;

NOTIFY pgrst, 'reload schema';
