-- Daily Quests variety, step 2: many new quest types + a per-answer log. RUN AFTER 20261018000000_daily_quests_variety.sql
-- (and after 20261013000000_daily_challenge_hints.sql, which created daily_challenge_regions).
--
--   quiz_answers            one row per answered question of Flags / Shapes / Capitals / Borders (country, right or wrong).
--   record_quiz_answers()   the app sends the answers after a quiz; the server only accepts them if they match the saved result
--                           (same number of questions, same number correct), so a quest cannot be faked with made-up answers.
--
-- New metrics (all derived server-side):
--   streak_run        correct answers in a row inside one quiz
--   continent_correct correct answers about countries of a continent (arg = Africa|Americas|Asia|Europe|Oceania)
--   new_country       countries answered correctly for the first time
--   weak_correct      countries answered correctly today that you got wrong on an earlier day
--   diff_score        quizzes scoring pct% or more on a difficulty (arg = easy|medium|hard)
--   perfect           perfect scores (Flags/Shapes/Capitals/Borders)
--   gold_one / xp_one most gold / XP earned in a single quiz
--   mode_best         best score in a mode (Gauntlet round, Millionaire question reached)
--   dc_correct / dc_nohint / dc_fast   Daily Challenge: correct answers / without hints / answered within pct seconds

ALTER TABLE public.quest_templates ADD COLUMN IF NOT EXISTS arg text;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS arg text;

CREATE TABLE IF NOT EXISTS public.quiz_answers (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  key     text NOT NULL,
  seq     integer NOT NULL,
  day     date NOT NULL,
  mode    text NOT NULL,
  cca2    text NOT NULL,
  ok      boolean NOT NULL,
  PRIMARY KEY (user_id, key, seq)
);
CREATE INDEX IF NOT EXISTS quiz_answers_user_day ON public.quiz_answers (user_id, day);
ALTER TABLE public.quiz_answers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.quiz_answers FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.record_quiz_answers(p_key text, p_answers jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); r public.quiz_results; v_n integer; v_ok integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_answers IS NULL OR jsonb_typeof(p_answers) <> 'array' OR jsonb_array_length(p_answers) NOT BETWEEN 1 AND 40 THEN RETURN false; END IF;
  SELECT * INTO r FROM public.quiz_results WHERE user_id = v_uid AND client_result_key = p_key;
  IF NOT FOUND OR r.quiz_type NOT IN ('flag', 'shape', 'capitals', 'borders') THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM public.quiz_answers WHERE user_id = v_uid AND key = p_key) THEN RETURN true; END IF;
  v_n := jsonb_array_length(p_answers);
  SELECT count(*) INTO v_ok FROM jsonb_array_elements(p_answers) a WHERE COALESCE((a->>'ok')::boolean, false);
  IF v_n <> r.total_questions OR v_ok <> r.score THEN RETURN false; END IF;
  INSERT INTO public.quiz_answers(user_id, key, seq, day, mode, cca2, ok)
  SELECT v_uid, p_key, (o - 1)::int, (r.played_at AT TIME ZONE 'UTC')::date, r.quiz_type, upper(left(a->>'c', 2)), COALESCE((a->>'ok')::boolean, false)
  FROM jsonb_array_elements(p_answers) WITH ORDINALITY AS t(a, o)
  WHERE length(a->>'c') = 2
  ON CONFLICT DO NOTHING;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_quiz_answers(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_quiz_answers(text, jsonb) TO authenticated;

-- ── Progress for every metric ───────────────────────────────────────────────
CREATE OR REPLACE FUNCTION private.quest_progress(p_uid uuid, p_day date, q public.user_daily_quests) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v integer := 0;
BEGIN
  IF q.metric = 'dc_play' THEN
    SELECT count(*)::int INTO v FROM public.daily_challenge_runs WHERE user_id = p_uid AND day = p_day AND answered_at IS NOT NULL;
    RETURN COALESCE(v, 0);
  ELSIF q.metric = 'dc_correct' THEN
    SELECT count(*)::int INTO v FROM public.daily_challenge_runs WHERE user_id = p_uid AND day = p_day AND correct;
    RETURN COALESCE(v, 0);
  ELSIF q.metric = 'dc_nohint' THEN
    SELECT count(*)::int INTO v FROM public.daily_challenge_runs WHERE user_id = p_uid AND day = p_day AND correct AND COALESCE(hints, 0) = 0;
    RETURN COALESCE(v, 0);
  ELSIF q.metric = 'dc_fast' THEN
    SELECT count(*)::int INTO v FROM public.daily_challenge_runs WHERE user_id = p_uid AND day = p_day AND correct AND elapsed_ms <= q.pct * 1000;
    RETURN COALESCE(v, 0);
  ELSIF q.metric = 'streak_run' THEN
    SELECT COALESCE(max(n), 0)::int INTO v FROM (
      SELECT count(*) AS n FROM (
        SELECT key, seq - row_number() OVER (PARTITION BY key ORDER BY seq) AS g
        FROM public.quiz_answers WHERE user_id = p_uid AND day = p_day AND ok) x
      GROUP BY key, g) y;
    RETURN v;
  ELSIF q.metric = 'continent_correct' THEN
    SELECT count(*)::int INTO v FROM public.quiz_answers a JOIN public.daily_challenge_regions r ON r.cca2 = a.cca2
    WHERE a.user_id = p_uid AND a.day = p_day AND a.ok AND r.region = q.arg;
    RETURN v;
  ELSIF q.metric = 'new_country' THEN
    SELECT count(DISTINCT a.cca2)::int INTO v FROM public.quiz_answers a
    WHERE a.user_id = p_uid AND a.day = p_day AND a.ok
      AND NOT EXISTS (SELECT 1 FROM public.quiz_answers b WHERE b.user_id = p_uid AND b.cca2 = a.cca2 AND b.ok AND b.day < p_day);
    RETURN v;
  ELSIF q.metric = 'weak_correct' THEN
    SELECT count(DISTINCT a.cca2)::int INTO v FROM public.quiz_answers a
    WHERE a.user_id = p_uid AND a.day = p_day AND a.ok
      AND EXISTS (SELECT 1 FROM public.quiz_answers b WHERE b.user_id = p_uid AND b.cca2 = a.cca2 AND NOT b.ok AND b.day < p_day);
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
    WHEN 'diff_score'     THEN count(*) FILTER (WHERE difficulty = q.arg AND total_questions > 0 AND 100 * score >= q.pct * total_questions)
    WHEN 'perfect'        THEN count(*) FILTER (WHERE quiz_type IN ('flag', 'shape', 'capitals', 'borders') AND total_questions >= 10 AND score = total_questions)
    WHEN 'gold_one'       THEN COALESCE(max(gold_earned), 0)
    WHEN 'xp_one'         THEN COALESCE(max(xp_earned), 0)
    WHEN 'mode_best'      THEN COALESCE(max(score) FILTER (WHERE quiz_type = q.mode), 0)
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

-- ── Picking: history-based quests only go to players who can actually do them ──
CREATE OR REPLACE FUNCTION private.pick_quest(p_uid uuid, p_day date, p_tier text, p_exclude text[]) RETURNS public.quest_templates
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_rookie boolean := COALESCE((SELECT created_at > now() - make_interval(days => cfg('quest.rookie_days', 3)::int)
                                FROM public.profiles WHERE id = p_uid), false);
  v_modes integer := private.quest_modes_count(p_uid);
  v_recent text[] := COALESCE((SELECT array_agg(DISTINCT code) FROM public.user_daily_quests
                               WHERE user_id = p_uid AND day >= p_day - 3 AND day < p_day), '{}');
  v_missed integer := (SELECT count(DISTINCT cca2) FROM public.quiz_answers WHERE user_id = p_uid AND NOT ok AND day < p_day);
  v_known  integer := (SELECT count(DISTINCT cca2) FROM public.quiz_answers WHERE user_id = p_uid AND ok AND day < p_day);
  v_t public.quest_templates;
BEGIN
  SELECT t.* INTO v_t FROM public.quest_templates t
  WHERE t.enabled AND t.tier = p_tier AND t.weight > 0 AND t.code <> ALL (p_exclude)
    AND (NOT v_rookie OR t.rookie_ok)
    AND private.quest_mode_ok(p_uid, t.mode)
    AND (t.metric <> 'distinct_modes' OR t.target <= v_modes)
    AND (t.metric <> 'beat_best' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND (r.played_at AT TIME ZONE 'UTC')::date < p_day))
    AND (t.metric <> 'weak_correct' OR v_missed >= greatest(8, t.target * 2))      -- needs enough earlier mistakes to redeem
    AND (t.metric <> 'new_country' OR v_known <= 190 - t.target * 3)               -- needs enough countries left to discover
  ORDER BY power(random(), 1.0 / (t.weight
      * CASE WHEN t.mode IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode AND r.played_at > now() - interval '7 days'
        ) THEN 2 ELSE 1 END
      * CASE WHEN t.code = ANY (v_recent) THEN 0.1 ELSE 1 END)) DESC
  LIMIT 1;
  RETURN v_t;
END $$;

-- ── Targets: scale the count-style new metrics with the band too ──
CREATE OR REPLACE FUNCTION private.quest_target(p_uid uuid, p_day date, p_t public.quest_templates) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_avg numeric; v_tm numeric := private.quest_mult('tmult', private.quest_band(p_uid)); v_base integer;
BEGIN
  v_base := ceil(p_t.target * v_tm)::integer;
  IF p_t.metric IN ('xp', 'gold') AND p_t.pct IS NOT NULL THEN
    SELECT COALESCE(sum(CASE WHEN p_t.metric = 'xp' THEN xp_earned ELSE gold_earned END), 0) / 14.0 INTO v_avg
    FROM public.quiz_results WHERE user_id = p_uid AND played_at >= (p_day - 14)::timestamptz AND (played_at AT TIME ZONE 'UTC')::date < p_day;
    RETURN greatest(v_base, (ceil(v_avg * p_t.pct / 100.0 / 10.0) * 10)::integer);
  END IF;
  IF p_t.metric IN ('quizzes', 'correct', 'minutes', 'mode_correct', 'continent_correct', 'gold_one', 'xp_one') THEN RETURN v_base; END IF;
  IF p_t.metric = 'pct_count' THEN RETURN least(v_base, 6); END IF;
  IF p_t.metric = 'distinct_modes' THEN RETURN greatest(1, least(v_base, private.quest_modes_count(p_uid))); END IF;
  RETURN p_t.target;
END $$;

CREATE OR REPLACE FUNCTION private.ensure_daily_quests(p_uid uuid, p_day date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_tier text; v_slot integer; v_t public.quest_templates; v_band integer := private.quest_band(p_uid);
  v_rm numeric := private.quest_mult('rmult', private.quest_band(p_uid));
  v_gold integer; v_xp integer;
  v_codes text[] := COALESCE((SELECT array_agg(code) FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day), '{}');
BEGIN
  FOREACH v_tier IN ARRAY ARRAY['easy', 'medium', 'hard'] LOOP
    v_slot := CASE v_tier WHEN 'easy' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END;
    CONTINUE WHEN EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND slot = v_slot);
    v_t := private.pick_quest(p_uid, p_day, v_tier, v_codes);
    CONTINUE WHEN v_t.code IS NULL;
    v_gold := CASE v_tier WHEN 'easy' THEN round(cfg('quest.easy.gold', 100) * v_rm)::integer
                          WHEN 'medium' THEN round(cfg('quest.medium.gold', 200) * v_rm)::integer ELSE 0 END;
    v_xp := CASE v_tier WHEN 'medium' THEN round(cfg('quest.medium.xp', 60) * v_rm)::integer ELSE 0 END;
    INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, band, reward_gold, reward_xp)
    VALUES (p_uid, p_day, v_slot, v_t.code, v_tier, v_t.metric, private.quest_target(p_uid, p_day, v_t), v_t.pct, v_t.mode, v_t.arg, v_band, v_gold, v_xp)
    ON CONFLICT DO NOTHING;
    v_codes := v_codes || v_t.code;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION private.quest_json(p_uid uuid, p_day date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'server_date', p_day,
    'resets_in', extract(epoch FROM ((p_day + 1)::timestamp AT TIME ZONE 'UTC' - now()))::int,
    'band', private.quest_band(p_uid),
    'chest_bonus_pct', round((private.quest_mult('chest', private.quest_band(p_uid)) - 1) * 100)::int,
    'quests', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'slot', q.slot, 'tier', q.tier, 'code', q.code, 'metric', q.metric, 'target', q.target, 'pct', q.pct, 'mode', q.mode, 'arg', q.arg,
        'progress', least(private.quest_progress(p_uid, p_day, q), q.target), 'claimed', q.claimed,
        'reward_gold', COALESCE(q.reward_gold, CASE q.tier WHEN 'easy' THEN cfg('quest.easy.gold', 100)::int WHEN 'medium' THEN cfg('quest.medium.gold', 200)::int ELSE 0 END),
        'reward_xp', COALESCE(q.reward_xp, CASE q.tier WHEN 'medium' THEN cfg('quest.medium.xp', 60)::int ELSE 0 END))
        ORDER BY q.slot) FROM public.user_daily_quests q WHERE q.user_id = p_uid AND q.day = p_day), '[]'::jsonb))
$$;

-- ── Templates ───────────────────────────────────────────────────────────────
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, arg, weight, rookie_ok) VALUES
  -- EASY
  ('streak_e',        'easy',   'streak_run',  3, NULL, NULL, NULL,     8, true),
  ('diff_easy_e',     'easy',   'diff_score',  1, 80,   NULL, 'easy',   8, true),
  ('dc_correct_e',    'easy',   'dc_correct',  1, NULL, NULL, NULL,     6, true),
  ('cont_e_Europe',   'easy',   'continent_correct', 3, NULL, NULL, 'Europe',   4, true),
  ('cont_e_Asia',     'easy',   'continent_correct', 3, NULL, NULL, 'Asia',     4, true),
  ('cont_e_Africa',   'easy',   'continent_correct', 3, NULL, NULL, 'Africa',   4, true),
  ('cont_e_Americas', 'easy',   'continent_correct', 3, NULL, NULL, 'Americas', 4, true),
  ('cont_e_Oceania',  'easy',   'continent_correct', 3, NULL, NULL, 'Oceania',  3, true),
  -- MEDIUM
  ('streak_m',        'medium', 'streak_run',  5, NULL, NULL, NULL,     8, false),
  ('diff_medium_m',   'medium', 'diff_score',  1, 85,   NULL, 'medium', 8, false),
  ('diff_hard_m',     'medium', 'diff_score',  1, 60,   NULL, 'hard',   8, false),
  ('new_m',           'medium', 'new_country', 3, NULL, NULL, NULL,     8, false),
  ('weak_m',          'medium', 'weak_correct',3, NULL, NULL, NULL,     8, false),
  ('gold_one_m',      'medium', 'gold_one',  120, NULL, NULL, NULL,     6, false),
  ('xp_one_m',        'medium', 'xp_one',     40, NULL, NULL, NULL,     6, false),
  ('play_flag_3_m',   'medium', 'mode_played', 3, NULL, 'flag',  NULL,  6, false),
  ('play_shape_3_m',  'medium', 'mode_played', 3, NULL, 'shape', NULL,  6, false),
  ('dc_correct_m',    'medium', 'dc_correct',  2, NULL, NULL, NULL,     6, false),
  ('mm_reach_m',      'medium', 'mode_best',   5, NULL, 'millionaire', NULL, 5, false),
  ('gauntlet_m',      'medium', 'mode_best',  10, NULL, 'gauntlet', NULL, 5, false),
  ('cont_m_Europe',   'medium', 'continent_correct', 6, NULL, NULL, 'Europe',   4, false),
  ('cont_m_Asia',     'medium', 'continent_correct', 6, NULL, NULL, 'Asia',     4, false),
  ('cont_m_Africa',   'medium', 'continent_correct', 6, NULL, NULL, 'Africa',   4, false),
  ('cont_m_Americas', 'medium', 'continent_correct', 6, NULL, NULL, 'Americas', 4, false),
  ('cont_m_Oceania',  'medium', 'continent_correct', 5, NULL, NULL, 'Oceania',  3, false),
  -- HARD
  ('streak_h',        'hard',   'streak_run',  8, NULL, NULL, NULL,     8, false),
  ('diff_hard_h',     'hard',   'diff_score',  1, 80,   NULL, 'hard',   8, false),
  ('perfect_h',       'hard',   'perfect',     1, NULL, NULL, NULL,     6, false),
  ('new_h',           'hard',   'new_country', 6, NULL, NULL, NULL,     6, false),
  ('weak_h',          'hard',   'weak_correct',6, NULL, NULL, NULL,     6, false),
  ('gold_one_h',      'hard',   'gold_one',  220, NULL, NULL, NULL,     5, false),
  ('xp_one_h',        'hard',   'xp_one',     70, NULL, NULL, NULL,     5, false),
  ('dc_correct_h',    'hard',   'dc_correct',  3, NULL, NULL, NULL,     6, false),
  ('dc_nohint_h',     'hard',   'dc_nohint',   3, NULL, NULL, NULL,     5, false),
  ('dc_fast_h',       'hard',   'dc_fast',     1, 6,    NULL, NULL,     5, false),
  ('mm_reach_h',      'hard',   'mode_best',  10, NULL, 'millionaire', NULL, 5, false),
  ('gauntlet_h',      'hard',   'mode_best',  20, NULL, 'gauntlet', NULL, 5, false),
  ('cont_h_Europe',   'hard',   'continent_correct', 10, NULL, NULL, 'Europe',   3, false),
  ('cont_h_Asia',     'hard',   'continent_correct', 10, NULL, NULL, 'Asia',     3, false),
  ('cont_h_Africa',   'hard',   'continent_correct', 10, NULL, NULL, 'Africa',   3, false),
  ('cont_h_Americas', 'hard',   'continent_correct', 10, NULL, NULL, 'Americas', 3, false)
ON CONFLICT (code) DO NOTHING;

REVOKE ALL ON FUNCTION private.quest_progress(uuid, date, public.user_daily_quests), private.pick_quest(uuid, date, text, text[]),
  private.quest_target(uuid, date, public.quest_templates), private.ensure_daily_quests(uuid, date), private.quest_json(uuid, date)
  FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
