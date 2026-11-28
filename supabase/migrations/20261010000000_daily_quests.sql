-- Feature 1: Daily Quests (replaces the Daily Leaderboard + the login reward).
-- RUN AFTER 20260930000000_server_all_quiz_modes.sql (needs cfg(), level_from_xp()).
--
--   quest_templates          one row per quest template (tier, metric, number, weight). Editable from the dashboard.
--   user_daily_quests        the 3 quests each player got today (a snapshot of the template, so edits never shift a live day).
--   get_daily_quests()       creates today's 3 quests on first call, returns them with progress. Progress is DERIVED from
--                            quiz_results (written by the server reward path), so it cannot be faked from the client.
--   claim_daily_quest(slot)  Easy = gold, Medium = gold + XP (both x Conqueror). The Hard quest is claimed via the chest.
--   swap_daily_quest(slot)   one free swap a day.
--   claim_daily_chest()      REPLACED: only works once today's Hard quest is complete (the chest IS the Hard reward).
--   get_daily_chest()        REPLACED: `available` additionally requires the Hard quest; adds `hard_done`.
--   record_quiz_stats()      stores how long a quiz took (for the "finish a quiz in under N seconds" template).
--   Daily leaderboard prize and the login reward are switched off on the server (old app builds stop being paid).

ALTER TABLE public.quiz_results ADD COLUMN IF NOT EXISTS elapsed_seconds integer;

CREATE OR REPLACE FUNCTION public.record_quiz_stats(p_key text, p_elapsed integer) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  UPDATE public.quiz_results SET elapsed_seconds = least(greatest(COALESCE(p_elapsed, 0), 0), 7200)
  WHERE user_id = auth.uid() AND client_result_key = p_key AND elapsed_seconds IS NULL;
END $$;
REVOKE ALL ON FUNCTION public.record_quiz_stats(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_quiz_stats(text, integer) TO authenticated;

-- ── Config (dashboard-editable) ─────────────────────────────────────────────
INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('quest.easy.gold',    100, 'Quests', 'Easy daily quest reward: gold',   0, 100000),
  ('quest.medium.gold',  200, 'Quests', 'Medium daily quest reward: gold', 0, 100000),
  ('quest.medium.xp',     60, 'Quests', 'Medium daily quest reward: XP',   0, 100000),
  ('quest.rookie_days',    3, 'Quests', 'New accounts get only the easy-ish quest versions for this many days', 0, 30)
ON CONFLICT (key) DO NOTHING;

-- ── Templates ───────────────────────────────────────────────────────────────
-- metric:  quizzes | correct | xp | gold | minutes | best_pct | pct_count | fast_quiz | mode_played | mode_correct
--          distinct_modes | perfect_easy_flag | beat_best | dc_play
-- target:  the number to reach.   pct: accuracy threshold (best_pct/pct_count), time limit in seconds (fast_quiz),
--          or for xp/gold: % of the player's average daily amount (the target is then max(target, avg x pct%)).
CREATE TABLE IF NOT EXISTS public.quest_templates (
  code      text PRIMARY KEY,
  tier      text NOT NULL CHECK (tier IN ('easy', 'medium', 'hard')),
  metric    text NOT NULL,
  target    integer NOT NULL CHECK (target > 0),
  pct       integer,
  mode      text,
  weight    integer NOT NULL DEFAULT 10 CHECK (weight >= 0),
  rookie_ok boolean NOT NULL DEFAULT false,
  enabled   boolean NOT NULL DEFAULT true
);
ALTER TABLE public.quest_templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "quest_templates read" ON public.quest_templates;
CREATE POLICY "quest_templates read" ON public.quest_templates FOR SELECT TO authenticated USING (true);

INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, weight, rookie_ok) VALUES
  -- EASY
  ('quizzes_e',        'easy',   'quizzes',           1, NULL, NULL,       10, true),
  ('correct_e',        'easy',   'correct',          10, NULL, NULL,       10, true),
  ('xp_e',             'easy',   'xp',               60, 40,   NULL,       10, true),
  ('gold_e',           'easy',   'gold',            100, 40,   NULL,        8, true),
  ('best_pct_e',       'easy',   'best_pct',         70, NULL, NULL,       10, true),
  ('fast_e',           'easy',   'fast_quiz',         1, 120,  NULL,        8, true),
  ('modes_e',          'easy',   'distinct_modes',    2, NULL, NULL,        8, true),
  ('play_flag_e',      'easy',   'mode_played',       1, NULL, 'flag',     10, true),
  ('perfect_flag_e',   'easy',   'perfect_easy_flag', 1, NULL, 'flag',      8, true),
  ('correct_flag_e',   'easy',   'mode_correct',      5, NULL, 'flag',     10, true),
  -- MEDIUM
  ('quizzes_m',        'medium', 'quizzes',           3, NULL, NULL,       10, true),
  ('correct_m',        'medium', 'correct',          30, NULL, NULL,       10, true),
  ('xp_m',             'medium', 'xp',              150, 80,   NULL,       10, false),
  ('gold_m',           'medium', 'gold',            250, 80,   NULL,        8, false),
  ('minutes_m',        'medium', 'minutes',           8, NULL, NULL,        6, false),
  ('best_pct_m',       'medium', 'best_pct',         85, NULL, NULL,       10, true),
  ('pct_count_m',      'medium', 'pct_count',         2, 80,   NULL,        8, false),
  ('fast_m',           'medium', 'fast_quiz',         1, 75,   NULL,        8, false),
  ('modes_m',          'medium', 'distinct_modes',    3, NULL, NULL,        8, false),
  ('play_capitals_m',  'medium', 'mode_played',       1, NULL, 'capitals',  8, false),
  ('play_shape_m',     'medium', 'mode_played',       1, NULL, 'shape',    10, false),
  ('play_borders_m',   'medium', 'mode_played',       1, NULL, 'borders',   8, false),
  ('correct_capitals_m','medium','mode_correct',     10, NULL, 'capitals',  8, false),
  -- HARD
  ('quizzes_h',        'hard',   'quizzes',           6, NULL, NULL,        8, false),
  ('quizzes_h_rk',     'hard',   'quizzes',           4, NULL, NULL,        8, true),
  ('correct_h',        'hard',   'correct',          60, NULL, NULL,        8, false),
  ('correct_h_rk',     'hard',   'correct',          40, NULL, NULL,        8, true),
  ('xp_h',             'hard',   'xp',              300, 150,  NULL,        8, false),
  ('gold_h',           'hard',   'gold',            500, 150,  NULL,        6, false),
  ('minutes_h',        'hard',   'minutes',          15, NULL, NULL,        5, false),
  ('best_pct_h',       'hard',   'best_pct',        100, NULL, NULL,        8, false),
  ('pct_count_h',      'hard',   'pct_count',         3, 90,   NULL,        6, false),
  ('fast_h',           'hard',   'fast_quiz',         1, 45,   NULL,        6, false),
  ('modes_h',          'hard',   'distinct_modes',    4, NULL, NULL,        6, false),
  ('play_trail_h',     'hard',   'mode_played',       1, NULL, 'trail',     6, false),
  ('play_millionaire_h','hard',  'mode_played',       1, NULL, 'millionaire', 6, false),
  ('play_nightmare_h', 'hard',   'mode_played',       1, NULL, 'nightmare', 6, false),
  ('correct_borders_h','hard',   'mode_correct',     10, NULL, 'borders',   6, false),
  ('beat_flag_h',      'hard',   'beat_best',         1, NULL, 'flag',      6, false),
  ('beat_shape_h',     'hard',   'beat_best',         1, NULL, 'shape',     6, false),
  ('beat_capitals_h',  'hard',   'beat_best',         1, NULL, 'capitals',  6, false),
  ('beat_borders_h',   'hard',   'beat_best',         1, NULL, 'borders',   6, false)
ON CONFLICT (code) DO NOTHING;

-- ── Today's quests per player ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_daily_quests (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day     date NOT NULL,
  slot    integer NOT NULL CHECK (slot BETWEEN 1 AND 3),   -- 1 easy, 2 medium, 3 hard
  code    text NOT NULL,
  tier    text NOT NULL,
  metric  text NOT NULL,
  target  integer NOT NULL,
  pct     integer,
  mode    text,
  claimed boolean NOT NULL DEFAULT false,
  swapped boolean NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, day, slot)
);
ALTER TABLE public.user_daily_quests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_daily_quests FROM anon, authenticated;
GRANT SELECT ON public.user_daily_quests TO authenticated;
DROP POLICY IF EXISTS "own quests read" ON public.user_daily_quests;
CREATE POLICY "own quests read" ON public.user_daily_quests FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE SCHEMA IF NOT EXISTS private;

-- Is this quiz mode playable by the player right now? (never hand out a quest they can't do)
CREATE OR REPLACE FUNCTION private.quest_mode_ok(p_uid uuid, p_mode text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN p_mode IS NULL OR p_mode IN ('flag', 'shape') THEN true
    WHEN p_mode = 'capitals'   THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_capitals')
    WHEN p_mode = 'borders'    THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_borders')
    WHEN p_mode = 'nightmare'  THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_nightmare')
    WHEN p_mode = 'millionaire' THEN COALESCE((SELECT tickets FROM public.profiles WHERE id = p_uid), 0) > 0
    WHEN p_mode = 'trail'      THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.trail', 40)
    ELSE false END
$$;

-- Weighted random template of a tier. Favours modes not played in the last 7 days.
CREATE OR REPLACE FUNCTION private.pick_quest(p_uid uuid, p_day date, p_tier text, p_exclude text[]) RETURNS public.quest_templates
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_rookie boolean := COALESCE((SELECT created_at > now() - make_interval(days => cfg('quest.rookie_days', 3)::int)
                                FROM public.profiles WHERE id = p_uid), false);
  v_t public.quest_templates;
BEGIN
  SELECT t.* INTO v_t FROM public.quest_templates t
  WHERE t.enabled AND t.tier = p_tier AND t.weight > 0 AND t.code <> ALL (p_exclude)
    AND (NOT v_rookie OR t.rookie_ok)
    AND private.quest_mode_ok(p_uid, t.mode)
    AND (t.metric <> 'beat_best' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND (r.played_at AT TIME ZONE 'UTC')::date < p_day))
    AND (t.metric <> 'dc_play' OR to_regclass('public.daily_challenge_runs') IS NOT NULL)
  ORDER BY power(random(), 1.0 / (t.weight * CASE WHEN t.mode IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode AND r.played_at > now() - interval '7 days'
    ) THEN 2 ELSE 1 END)) DESC
  LIMIT 1;
  RETURN v_t;
END $$;

-- xp/gold quests scale with the player: target = max(template floor, average daily amount x pct%).
CREATE OR REPLACE FUNCTION private.quest_target(p_uid uuid, p_day date, p_t public.quest_templates) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_avg numeric;
BEGIN
  IF p_t.metric NOT IN ('xp', 'gold') OR p_t.pct IS NULL THEN RETURN p_t.target; END IF;
  SELECT COALESCE(sum(CASE WHEN p_t.metric = 'xp' THEN xp_earned ELSE gold_earned END), 0) / 14.0 INTO v_avg
  FROM public.quiz_results WHERE user_id = p_uid AND played_at >= (p_day - 14)::timestamptz AND (played_at AT TIME ZONE 'UTC')::date < p_day;
  RETURN greatest(p_t.target, (ceil(v_avg * p_t.pct / 100.0 / 10.0) * 10)::integer);
END $$;

CREATE OR REPLACE FUNCTION private.ensure_daily_quests(p_uid uuid, p_day date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_tier text; v_slot integer; v_t public.quest_templates;
  v_codes text[] := COALESCE((SELECT array_agg(code) FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day), '{}');
BEGIN
  FOREACH v_tier IN ARRAY ARRAY['easy', 'medium', 'hard'] LOOP
    v_slot := CASE v_tier WHEN 'easy' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END;
    CONTINUE WHEN EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND slot = v_slot);
    v_t := private.pick_quest(p_uid, p_day, v_tier, v_codes);
    CONTINUE WHEN v_t.code IS NULL;
    INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode)
    VALUES (p_uid, p_day, v_slot, v_t.code, v_tier, v_t.metric, private.quest_target(p_uid, p_day, v_t), v_t.pct, v_t.mode)
    ON CONFLICT DO NOTHING;
    v_codes := v_codes || v_t.code;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION private.quest_progress(p_uid uuid, p_day date, q public.user_daily_quests) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v integer := 0;
BEGIN
  IF q.metric = 'dc_play' THEN
    IF to_regclass('public.daily_challenge_runs') IS NULL THEN RETURN 0; END IF;
    EXECUTE 'SELECT count(*)::int FROM public.daily_challenge_runs WHERE user_id = $1 AND day = $2 AND answered_at IS NOT NULL' INTO v USING p_uid, p_day;
    RETURN v;
  END IF;
  SELECT CASE q.metric
    WHEN 'quizzes'        THEN count(*)
    WHEN 'correct'        THEN COALESCE(sum(score), 0)
    WHEN 'xp'             THEN COALESCE(sum(xp_earned), 0)
    WHEN 'gold'           THEN COALESCE(sum(gold_earned), 0)
    WHEN 'minutes'        THEN COALESCE(sum(elapsed_seconds), 0) / 60
    WHEN 'best_pct'       THEN COALESCE(max(round(100.0 * score / total_questions)) FILTER (WHERE total_questions > 0), 0)
    WHEN 'pct_count'      THEN count(*) FILTER (WHERE total_questions > 0 AND 100 * score >= q.pct * total_questions)
    WHEN 'fast_quiz'      THEN count(*) FILTER (WHERE elapsed_seconds BETWEEN 1 AND q.pct AND total_questions >= 10 AND 100 * score >= 70 * total_questions)
    WHEN 'mode_played'    THEN count(*) FILTER (WHERE quiz_type = q.mode)
    WHEN 'mode_correct'   THEN COALESCE(sum(score) FILTER (WHERE quiz_type = q.mode), 0)
    WHEN 'distinct_modes' THEN count(DISTINCT quiz_type)
    WHEN 'perfect_easy_flag' THEN count(*) FILTER (WHERE quiz_type = 'flag' AND difficulty = 'easy' AND total_questions > 0 AND score = total_questions)
    WHEN 'beat_best'      THEN CASE WHEN COALESCE(max(100.0 * score / total_questions) FILTER (WHERE quiz_type = q.mode AND total_questions > 0), -1)
                                      > COALESCE((SELECT max(100.0 * r.score / r.total_questions) FROM public.quiz_results r
                                                  WHERE r.user_id = p_uid AND r.quiz_type = q.mode AND r.total_questions > 0
                                                    AND (r.played_at AT TIME ZONE 'UTC')::date < p_day), 101)
                                THEN 1 ELSE 0 END
    ELSE 0 END::integer INTO v
  FROM public.quiz_results
  WHERE user_id = p_uid AND (played_at AT TIME ZONE 'UTC')::date = p_day;
  RETURN COALESCE(v, 0);
END $$;

CREATE OR REPLACE FUNCTION private.quest_json(p_uid uuid, p_day date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'server_date', p_day,
    'resets_in', extract(epoch FROM ((p_day + 1)::timestamp AT TIME ZONE 'UTC' - now()))::int,
    'can_swap', NOT EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND swapped),
    'reward_easy_gold', cfg('quest.easy.gold', 100)::int,
    'reward_medium_gold', cfg('quest.medium.gold', 200)::int,
    'reward_medium_xp', cfg('quest.medium.xp', 60)::int,
    'quests', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'slot', q.slot, 'tier', q.tier, 'code', q.code, 'metric', q.metric, 'target', q.target, 'pct', q.pct, 'mode', q.mode,
        'progress', least(private.quest_progress(p_uid, p_day, q), q.target), 'claimed', q.claimed, 'swapped', q.swapped)
        ORDER BY q.slot) FROM public.user_daily_quests q WHERE q.user_id = p_uid AND q.day = p_day), '[]'::jsonb))
$$;

CREATE OR REPLACE FUNCTION public.get_daily_quests() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;   -- serialise first-open-of-the-day generation
  PERFORM private.ensure_daily_quests(v_uid, v_day);
  RETURN private.quest_json(v_uid, v_day);
END $$;
REVOKE ALL ON FUNCTION public.get_daily_quests() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_daily_quests() TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_daily_quest(p_slot integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  q public.user_daily_quests; v_conq numeric := 1; v_gold integer := 0; v_xp integer := 0;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_slot NOT IN (1, 2) THEN RAISE EXCEPTION 'The Hard quest reward is your Daily Chest'; END IF;
  IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid FOR UPDATE), false) THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = p_slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No such quest'; END IF;
  IF q.claimed THEN RAISE EXCEPTION 'Already claimed'; END IF;
  IF private.quest_progress(v_uid, v_day, q) < q.target THEN RAISE EXCEPTION 'Quest not complete'; END IF;
  v_gold := round(CASE p_slot WHEN 1 THEN cfg('quest.easy.gold', 100) ELSE cfg('quest.medium.gold', 200) END * v_conq)::integer;
  IF p_slot = 2 THEN v_xp := round(cfg('quest.medium.xp', 60) * v_conq)::integer; END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = p_slot;
  UPDATE public.profiles SET gold_balance = gold_balance + v_gold, xp = COALESCE(xp, 0) + v_xp WHERE id = v_uid;
  RETURN jsonb_build_object('gold', v_gold, 'xp', v_xp);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_quest(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_quest(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.swap_daily_quest(p_slot integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  q public.user_daily_quests; v_t public.quest_templates;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = p_slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No such quest'; END IF;
  IF q.claimed THEN RAISE EXCEPTION 'Already claimed'; END IF;
  IF EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND swapped) THEN RAISE EXCEPTION 'No swaps left today'; END IF;
  v_t := private.pick_quest(v_uid, v_day, q.tier, (SELECT array_agg(code) FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day));
  IF v_t.code IS NULL THEN RAISE EXCEPTION 'No other quest available'; END IF;
  UPDATE public.user_daily_quests SET code = v_t.code, metric = v_t.metric, target = private.quest_target(v_uid, v_day, v_t),
         pct = v_t.pct, mode = v_t.mode, swapped = true WHERE user_id = v_uid AND day = v_day AND slot = p_slot;
  RETURN private.quest_json(v_uid, v_day);
END $$;
REVOKE ALL ON FUNCTION public.swap_daily_quest(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.swap_daily_quest(integer) TO authenticated;

-- ── The chest is the Hard quest's reward ────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_daily_chest() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  v_state jsonb; q public.user_daily_quests; v_done boolean := false;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM private.ensure_daily_quests(v_uid, v_day);
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = 3;
  IF FOUND THEN v_done := NOT q.claimed AND private.quest_progress(v_uid, v_day, q) >= q.target; END IF;
  v_state := private.daily_chest(false);
  RETURN v_state || jsonb_build_object('available', COALESCE((v_state->>'available')::boolean, false) AND v_done, 'hard_done', v_done);
END $$;
REVOKE ALL ON FUNCTION public.get_daily_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_daily_chest() TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_daily_chest() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; q public.user_daily_quests;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  PERFORM private.ensure_daily_quests(v_uid, v_day);
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = 3 FOR UPDATE;
  IF NOT FOUND OR q.claimed OR private.quest_progress(v_uid, v_day, q) < q.target THEN
    RAISE EXCEPTION 'Complete today''s Hard quest to open your Daily Chest';
  END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = 3;
  RETURN private.daily_chest(true);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_chest() TO authenticated;

-- ── Switch off the old daily systems (Q7: stop now so nobody is paid twice) ─
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT p.oid::regprocedure AS sig FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
           WHERE n.nspname = 'public' AND p.proname IN ('award_daily_leaderboard_winner', 'claim_daily_reward')
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', r.sig);
  END LOOP;
END $$;

-- Helpers are only called from the functions above (which run as the owner), never from the API.
REVOKE ALL ON FUNCTION private.quest_mode_ok(uuid, text), private.pick_quest(uuid, date, text, text[]),
  private.quest_target(uuid, date, public.quest_templates), private.ensure_daily_quests(uuid, date),
  private.quest_progress(uuid, date, public.user_daily_quests), private.quest_json(uuid, date) FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
