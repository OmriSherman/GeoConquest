-- Daily Quests v3: retention-minded targets, long-quiz quests, fewer quest types. RUN AFTER 20261019000000_daily_quests_answer_log.sql.
--
--   Removed   "most gold / XP in one quiz", streak-in-a-row, first-time countries, redeem missed countries, and every Daily Challenge
--             quest (the challenge stays its own thing). The pick no longer scans quiz_answers, which keeps the database light.
--   Kept      continent quests (they use the quiz_answers log, read once per quest check).
--   New       long_pct: "score N% in a 20/30-question quiz", only for players who own that expedition size in the shop.
--   Maps      Free players have 5 maps that refill slowly, so Easy fits one session, while Medium and Hard need more quizzes than
--             5 maps (roughly 7 and 10) and so a second visit after a refill. Targets are capped per tier so the level bands can
--             never push them past what the map refill allows. Perfect scores refund the map, and Conqueror / infinite maps
--             players simply finish in one sitting.

DELETE FROM public.quest_templates WHERE code IN (
  'gold_one_m', 'gold_one_h', 'xp_one_m', 'xp_one_h', 'streak_e', 'streak_m', 'streak_h', 'new_m', 'new_h', 'weak_m', 'weak_h',
  'dc_play_m', 'dc_correct_e', 'dc_correct_m', 'dc_correct_h', 'dc_nohint_h', 'dc_fast_h');

-- Map-aware base targets (quizzes completed, correct answers, minutes played)
UPDATE public.quest_templates SET target = 7  WHERE code = 'quizzes_m';
UPDATE public.quest_templates SET target = 10 WHERE code = 'quizzes_h';
UPDATE public.quest_templates SET target = 6  WHERE code = 'quizzes_h_rk';
UPDATE public.quest_templates SET target = 50 WHERE code = 'correct_m';
UPDATE public.quest_templates SET target = 90 WHERE code = 'correct_h';
UPDATE public.quest_templates SET target = 60 WHERE code = 'correct_h_rk';
UPDATE public.quest_templates SET target = 3  WHERE code = 'pct_count_m';
UPDATE public.quest_templates SET target = 5  WHERE code = 'pct_count_h';
UPDATE public.quest_templates SET target = 14 WHERE code = 'minutes_m';
UPDATE public.quest_templates SET target = 25 WHERE code = 'minutes_h';

INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, arg, weight, rookie_ok) VALUES
  ('long20_m', 'medium', 'long_pct', 1, 80, NULL, '20', 8, false),
  ('long20_h', 'hard',   'long_pct', 1, 90, NULL, '20', 8, false),
  ('long30_h', 'hard',   'long_pct', 1, 80, NULL, '30', 8, false)
ON CONFLICT (code) DO NOTHING;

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
    WHEN 'perfect'        THEN count(*) FILTER (WHERE quiz_type IN ('flag', 'shape', 'capitals', 'borders') AND total_questions >= 10 AND score = total_questions)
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

CREATE OR REPLACE FUNCTION private.pick_quest(p_uid uuid, p_day date, p_tier text, p_exclude text[]) RETURNS public.quest_templates
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_rookie boolean := COALESCE((SELECT created_at > now() - make_interval(days => cfg('quest.rookie_days', 3)::int)
                                FROM public.profiles WHERE id = p_uid), false);
  v_modes integer := private.quest_modes_count(p_uid);
  v_turns integer := COALESCE((SELECT max_quiz_turns FROM public.profiles WHERE id = p_uid), 10);
  v_recent text[] := COALESCE((SELECT array_agg(DISTINCT code) FROM public.user_daily_quests
                               WHERE user_id = p_uid AND day >= p_day - 3 AND day < p_day), '{}');
  v_t public.quest_templates;
BEGIN
  SELECT t.* INTO v_t FROM public.quest_templates t
  WHERE t.enabled AND t.tier = p_tier AND t.weight > 0 AND t.code <> ALL (p_exclude)
    AND (NOT v_rookie OR t.rookie_ok)
    AND private.quest_mode_ok(p_uid, t.mode)
    AND (t.metric <> 'distinct_modes' OR t.target <= v_modes)
    AND (t.metric <> 'long_pct' OR v_turns >= t.arg::int)             -- only if the player owns that expedition size
    AND (t.metric <> 'beat_best' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND (r.played_at AT TIME ZONE 'UTC')::date < p_day))
  ORDER BY power(random(), 1.0 / (t.weight
      * CASE WHEN t.mode IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode AND r.played_at > now() - interval '7 days'
        ) THEN 2 ELSE 1 END
      * CASE WHEN t.code = ANY (v_recent) THEN 0.1 ELSE 1 END)) DESC
  LIMIT 1;
  RETURN v_t;
END $$;

-- Level bands raise the targets, but never past what the map refill allows in a day.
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
  IF p_t.metric = 'quizzes' THEN RETURN least(v_base, CASE p_t.tier WHEN 'easy' THEN 3 WHEN 'medium' THEN 9 ELSE 12 END); END IF;
  IF p_t.metric = 'correct' THEN RETURN least(v_base, CASE p_t.tier WHEN 'easy' THEN 20 WHEN 'medium' THEN 75 ELSE 120 END); END IF;
  IF p_t.metric = 'minutes' THEN RETURN least(v_base, CASE p_t.tier WHEN 'easy' THEN 8 WHEN 'medium' THEN 20 ELSE 35 END); END IF;
  IF p_t.metric IN ('mode_correct', 'continent_correct') THEN RETURN v_base; END IF;
  IF p_t.metric = 'pct_count' THEN RETURN least(v_base, 6); END IF;
  IF p_t.metric = 'distinct_modes' THEN RETURN greatest(1, least(v_base, private.quest_modes_count(p_uid))); END IF;
  RETURN p_t.target;
END $$;

REVOKE ALL ON FUNCTION private.quest_progress(uuid, date, public.user_daily_quests), private.pick_quest(uuid, date, text, text[]),
  private.quest_target(uuid, date, public.quest_templates) FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
