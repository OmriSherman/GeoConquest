-- Daily Quests v4: skill-based Hard quests and a mode x number x difficulty template grid. RUN AFTER 20261020000000_daily_quests_retention.sql.
--
--   Hard tier is now about skill (very high accuracy, speed runs, perfect runs, hard difficulty, big modes) instead of volume.
--   Volume (play N quizzes) stays in Medium, where it brings players back after a map refill.
--   New metrics, all derived from quiz_results:
--     mode_pct     score pct% or more in a <mode> quiz (optional arg = difficulty)           target = how many quizzes
--     perfect_mode perfect score in <mode> (optional arg = difficulty). Millionaire perfect = a win.
--     speed_run    finish a <min_q>-question <mode> quiz in under <pct> seconds with min_pct% correct
--   Level bands tighten skill quests slightly: +2 accuracy points per band, -4% time per band.

ALTER TABLE public.quest_templates   ADD COLUMN IF NOT EXISTS min_pct integer;
ALTER TABLE public.quest_templates   ADD COLUMN IF NOT EXISTS min_q integer;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS min_pct integer;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS min_q integer;

-- Volume / grind Hard quests are replaced by skill ones
DELETE FROM public.quest_templates WHERE code IN
  ('quizzes_h', 'quizzes_h_rk', 'correct_h', 'correct_h_rk', 'minutes_h', 'xp_h', 'gold_h', 'pct_count_h', 'perfect_h', 'fast_h');

-- ── The grid ────────────────────────────────────────────────────────────────
-- Standard modes: Flags, Shapes, Capitals, Borders. Speed limits are for a 10-question quiz.
WITH _m(mode, e_secs, m_secs, h_secs) AS (VALUES ('flag', 60, 60, 40), ('shape', 70, 70, 50), ('capitals', 65, 65, 45), ('borders', 75, 75, 55))
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, arg, min_pct, min_q, weight, rookie_ok)
-- EASY: a decent score in a mode
SELECT 'mpct_' || mode || '_e', 'easy', 'mode_pct', 1, 70, mode, NULL::text, NULL::int, NULL::int, 4, true FROM _m
UNION ALL
-- MEDIUM: a high score, a perfect run on Easy difficulty, a comfortable speed run
SELECT 'mpct_' || mode || '_m', 'medium', 'mode_pct', 1, 85, mode, NULL, NULL, NULL, 4, false FROM _m
UNION ALL
SELECT 'pf_' || mode || '_ed_m', 'medium', 'perfect_mode', 1, NULL, mode, 'easy', NULL, NULL, 3, false FROM _m
UNION ALL
SELECT 'spd_' || mode || '_m', 'medium', 'speed_run', 1, m_secs, mode, NULL, 70, 10, 4, false FROM _m
UNION ALL
-- HARD: very high accuracy, hard difficulty, perfect runs, fast runs
SELECT 'mpct_' || mode || '_h', 'hard', 'mode_pct', 1, 95, mode, NULL, NULL, NULL, 5, false FROM _m
UNION ALL
SELECT 'mpct_' || mode || '_hd_h', 'hard', 'mode_pct', 1, 80, mode, 'hard', NULL, NULL, 5, false FROM _m
UNION ALL
SELECT 'pf_' || mode || '_h', 'hard', 'perfect_mode', 1, NULL, mode, NULL, NULL, NULL, 5, false FROM _m
UNION ALL
SELECT 'pf_' || mode || '_hd_h', 'hard', 'perfect_mode', 1, NULL, mode, 'hard', NULL, NULL, 3, false FROM _m
UNION ALL
SELECT 'spd_' || mode || '_h', 'hard', 'speed_run', 1, h_secs, mode, NULL, 80, 10, 8, false FROM _m
UNION ALL
SELECT 'spd2_' || mode || '_h', 'hard', 'speed_run', 2, h_secs + 15, mode, NULL, 75, 10, 4, false FROM _m
ON CONFLICT (code) DO NOTHING;

-- Big modes (only offered when the player can play them)
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, arg, min_pct, min_q, weight, rookie_ok) VALUES
  ('pf_millionaire_h', 'hard', 'perfect_mode', 1, NULL, 'millionaire', NULL, NULL, NULL, 6, false),
  ('pf_nightmare_h',   'hard', 'perfect_mode', 1, NULL, 'nightmare',   NULL, NULL, NULL, 6, false),
  -- a new account's Hard quest: still a skill check, but on Easy difficulty
  ('mpct_flag_ed_h',   'hard', 'mode_pct',     1, 90,   'flag',        'easy', NULL, NULL, 6, true),
  ('mpct_shape_ed_h',  'hard', 'mode_pct',     1, 90,   'shape',       'easy', NULL, NULL, 6, true)
ON CONFLICT (code) DO NOTHING;

-- ── Progress ────────────────────────────────────────────────────────────────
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

-- ── Band adjustment of skill thresholds + creating the day's quests ─────────
CREATE OR REPLACE FUNCTION private.quest_pct(p_t public.quest_templates, p_band integer) RETURNS integer
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN p_t.metric IN ('mode_pct', 'diff_score', 'long_pct') AND p_t.pct IS NOT NULL THEN least(100, p_t.pct + (p_band - 1) * 2)
    WHEN p_t.metric = 'speed_run' AND p_t.pct IS NOT NULL THEN greatest(10, round(p_t.pct * (1 - 0.04 * (p_band - 1)))::int)
    ELSE p_t.pct END
$$;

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
    INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp)
    VALUES (p_uid, p_day, v_slot, v_t.code, v_tier, v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct(v_t, v_band),
            v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, v_gold, v_xp)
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
        'min_pct', q.min_pct, 'min_q', q.min_q,
        'progress', least(private.quest_progress(p_uid, p_day, q), q.target), 'claimed', q.claimed,
        'reward_gold', COALESCE(q.reward_gold, CASE q.tier WHEN 'easy' THEN cfg('quest.easy.gold', 100)::int WHEN 'medium' THEN cfg('quest.medium.gold', 200)::int ELSE 0 END),
        'reward_xp', COALESCE(q.reward_xp, CASE q.tier WHEN 'medium' THEN cfg('quest.medium.xp', 60)::int ELSE 0 END))
        ORDER BY q.slot) FROM public.user_daily_quests q WHERE q.user_id = p_uid AND q.day = p_day), '[]'::jsonb))
$$;

REVOKE ALL ON FUNCTION private.quest_progress(uuid, date, public.user_daily_quests), private.quest_pct(public.quest_templates, integer),
  private.ensure_daily_quests(uuid, date), private.quest_json(uuid, date) FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
