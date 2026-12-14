-- Daily Quests v5: quests for every quiz mode (Trail, Map Maker, Compass, Gauntlet, Millionaire). RUN AFTER 20261021000000_daily_quests_skill.sql.
--
--   quiz_results.extra       the mode facts the app already sends with a result (compass bullseyes, trail lives left, Map Maker ratings).
--   record_quiz_extra()      the app saves them right after a quiz (once per result, values checked against the saved score).
--   New metrics              compass_pct (rounds within 10 deg), bullseyes (within 5 deg), compass_ace (a bullseye every round),
--                            trail_lives (finish with N+ lives left), draw_perfects (Perfect-rated borders in Map Maker).
--   Existing metrics (mode_pct, perfect_mode, mode_played, mode_best) also get Trail / Map Maker / Compass / Gauntlet / Millionaire rows.
--   Every row is only offered to a player who can play that mode (Trail lvl 40, Compass lvl 60, Gauntlet lvl 60, Map Maker from the shop).

ALTER TABLE public.quiz_results ADD COLUMN IF NOT EXISTS extra jsonb;

CREATE OR REPLACE FUNCTION public.record_quiz_extra(p_key text, p_extra jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); r public.quiz_results; v_clean jsonb := '{}'::jsonb; k text; n integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_extra IS NULL OR jsonb_typeof(p_extra) <> 'object' THEN RETURN false; END IF;
  SELECT * INTO r FROM public.quiz_results WHERE user_id = v_uid AND client_result_key = p_key FOR UPDATE;
  IF NOT FOUND OR r.extra IS NOT NULL OR r.quiz_type NOT IN ('trail', 'draw', 'compass') THEN RETURN false; END IF;
  FOREACH k IN ARRAY CASE r.quiz_type WHEN 'trail' THEN ARRAY['lives'] WHEN 'compass' THEN ARRAY['bullseye']
                                       ELSE ARRAY['perfect', 'great', 'good', 'close', 'miss'] END
  LOOP
    n := COALESCE((p_extra->>k)::integer, 0);
    IF n < 0 OR n > greatest(r.total_questions, 3) THEN RETURN false; END IF;
    v_clean := v_clean || jsonb_build_object(k, n);
  END LOOP;
  -- consistency with the stored score
  IF r.quiz_type = 'compass' AND (v_clean->>'bullseye')::int > r.score THEN RETURN false; END IF;
  IF r.quiz_type = 'draw' AND (v_clean->>'perfect')::int + (v_clean->>'great')::int + (v_clean->>'good')::int <> r.score THEN RETURN false; END IF;
  UPDATE public.quiz_results SET extra = v_clean WHERE user_id = v_uid AND client_result_key = p_key;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_quiz_extra(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_quiz_extra(text, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION private.quest_progress(p_uid uuid, p_day date, q public.user_daily_quests) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v integer := 0;
BEGIN
  IF q.metric = 'continent_correct' THEN
    SELECT count(*)::int INTO v FROM public.quiz_answers a JOIN public.daily_challenge_regions r ON r.cca2 = a.cca2
    WHERE a.user_id = p_uid AND a.day = p_day AND a.ok AND r.region = q.arg;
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
    WHEN 'long_pct'       THEN count(*) FILTER (WHERE quiz_type IN ('flag', 'shape', 'capitals', 'borders') AND total_questions >= q.arg::int
                                                  AND 100 * score >= q.pct * total_questions)
    WHEN 'mode_pct'       THEN count(*) FILTER (WHERE quiz_type = q.mode AND (q.arg IS NULL OR difficulty = q.arg)
                                                  AND total_questions > 0 AND 100 * score >= q.pct * total_questions)
    WHEN 'perfect_mode'   THEN count(*) FILTER (WHERE quiz_type = q.mode AND (q.arg IS NULL OR difficulty = q.arg)
                                                  AND total_questions >= 5 AND score = total_questions)
    WHEN 'speed_run'      THEN count(*) FILTER (WHERE quiz_type = q.mode AND total_questions = q.min_q
                                                  AND elapsed_seconds BETWEEN 1 AND q.pct AND 100 * score >= q.min_pct * total_questions)
    WHEN 'mode_best'      THEN COALESCE(max(score) FILTER (WHERE quiz_type = q.mode), 0)
    WHEN 'compass_pct'    THEN count(*) FILTER (WHERE quiz_type = 'compass' AND total_questions > 0 AND 100 * score >= q.pct * total_questions)
    WHEN 'bullseyes'      THEN COALESCE(sum((extra->>'bullseye')::int) FILTER (WHERE quiz_type = 'compass'), 0)
    WHEN 'compass_ace'    THEN count(*) FILTER (WHERE quiz_type = 'compass' AND total_questions > 0 AND COALESCE((extra->>'bullseye')::int, 0) = total_questions)
    WHEN 'trail_lives'    THEN count(*) FILTER (WHERE quiz_type = 'trail' AND COALESCE((extra->>'lives')::int, 0) >= q.min_q)
    WHEN 'draw_perfects'  THEN COALESCE(sum((extra->>'perfect')::int) FILTER (WHERE quiz_type = 'draw'), 0)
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

CREATE OR REPLACE FUNCTION private.quest_pct(p_t public.quest_templates, p_band integer) RETURNS integer
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN p_t.metric IN ('mode_pct', 'diff_score', 'long_pct', 'compass_pct') AND p_t.pct IS NOT NULL THEN least(100, p_t.pct + (p_band - 1) * 2)
    WHEN p_t.metric = 'speed_run' AND p_t.pct IS NOT NULL THEN greatest(10, round(p_t.pct * (1 - 0.04 * (p_band - 1)))::int)
    ELSE p_t.pct END
$$;

INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, arg, min_pct, min_q, weight, rookie_ok) VALUES
  -- TRAIL (level 40+)
  ('tr_pct_e',      'easy',   'mode_pct',     1, 60, 'trail', NULL, NULL, NULL, 5, false),
  ('tr_play_e',     'easy',   'mode_played',  1, NULL, 'trail', NULL, NULL, NULL, 4, false),
  ('tr_pct_m',      'medium', 'mode_pct',     1, 80, 'trail', NULL, NULL, NULL, 5, false),
  ('tr_lives2_m',   'medium', 'trail_lives',  1, NULL, 'trail', NULL, NULL, 2, 5, false),
  ('tr_play2_m',    'medium', 'mode_played',  2, NULL, 'trail', NULL, NULL, NULL, 4, false),
  ('tr_pct_h',      'hard',   'mode_pct',     1, 95, 'trail', NULL, NULL, NULL, 5, false),
  ('tr_lives3_h',   'hard',   'trail_lives',  1, NULL, 'trail', NULL, NULL, 3, 6, false),
  ('tr_lives3x2_h', 'hard',   'trail_lives',  2, NULL, 'trail', NULL, NULL, 3, 4, false),
  ('pf_trail_h',    'hard',   'perfect_mode', 1, NULL, 'trail', NULL, NULL, NULL, 5, false),
  -- MAP MAKER (bought in the shop)
  ('dr_play_e',     'easy',   'mode_played',  1, NULL, 'draw', NULL, NULL, NULL, 5, false),
  ('dr_pct_e',      'easy',   'mode_pct',     1, 60, 'draw', NULL, NULL, NULL, 5, false),
  ('dr_pct_m',      'medium', 'mode_pct',     1, 80, 'draw', NULL, NULL, NULL, 5, false),
  ('dr_perf_m',     'medium', 'draw_perfects', 2, NULL, 'draw', NULL, NULL, NULL, 5, false),
  ('dr_pct_h',      'hard',   'mode_pct',     1, 95, 'draw', NULL, NULL, NULL, 4, false),
  ('dr_perf_h',     'hard',   'draw_perfects', 6, NULL, 'draw', NULL, NULL, NULL, 5, false),
  ('pf_draw_h',     'hard',   'perfect_mode', 1, NULL, 'draw', NULL, NULL, NULL, 5, false),
  ('pf_draw2_h',    'hard',   'perfect_mode', 2, NULL, 'draw', NULL, NULL, NULL, 4, false),
  -- COMPASS (level 60+): % of rounds within 10 deg, bullseyes within 5 deg
  ('cp_play_e',     'easy',   'mode_played',  1, NULL, 'compass', NULL, NULL, NULL, 5, false),
  ('cp_pct_e',      'easy',   'compass_pct',  1, 50, 'compass', NULL, NULL, NULL, 5, false),
  ('cp_pct_m',      'medium', 'compass_pct',  1, 70, 'compass', NULL, NULL, NULL, 5, false),
  ('cp_bull_m',     'medium', 'bullseyes',    3, NULL, 'compass', NULL, NULL, NULL, 5, false),
  ('cp_pct_h',      'hard',   'compass_pct',  1, 90, 'compass', NULL, NULL, NULL, 5, false),
  ('cp_pct2_h',     'hard',   'compass_pct',  2, 80, 'compass', NULL, NULL, NULL, 4, false),
  ('cp_bull_h',     'hard',   'bullseyes',    7, NULL, 'compass', NULL, NULL, NULL, 5, false),
  ('cp_ace_h',      'hard',   'compass_ace',  1, NULL, 'compass', NULL, NULL, NULL, 3, false),
  -- GAUNTLET and MILLIONAIRE: a step more at each tier
  ('ge_e',          'easy',   'mode_best',    5, NULL, 'gauntlet', NULL, NULL, NULL, 5, false),
  ('gauntlet_h2',   'hard',   'mode_best',   30, NULL, 'gauntlet', NULL, NULL, NULL, 3, false),
  ('mm_reach_e',    'easy',   'mode_best',    3, NULL, 'millionaire', NULL, NULL, NULL, 4, false)
ON CONFLICT (code) DO NOTHING;

REVOKE ALL ON FUNCTION private.quest_progress(uuid, date, public.user_daily_quests), private.quest_pct(public.quest_templates, integer)
  FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
