-- Fix: "invalid input syntax for type integer: "medium"" when loading Daily Missions.
-- pick_quest cast t.arg::int inside a plain AND, so Postgres may evaluate it on rows whose arg is a difficulty
-- ('easy'/'medium'/'hard', e.g. diff_score templates) and fail. A CASE guarantees the cast only runs for long_pct rows.
-- Same function as 20261217000000 otherwise. Safe to run more than once.
CREATE OR REPLACE FUNCTION private.pick_quest(p_uid uuid, p_day date, p_tier text, p_exclude text[]) RETURNS public.quest_templates
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_rookie boolean := COALESCE((SELECT created_at > now() - make_interval(days => cfg('quest.rookie_days', 3)::int)
                                FROM public.profiles WHERE id = p_uid), false);
  v_modes integer := private.quest_modes_count(p_uid);
  v_turns integer := COALESCE((SELECT max_quiz_turns FROM public.profiles WHERE id = p_uid), 10);
  v_recent text[] := COALESCE((SELECT array_agg(DISTINCT code) FROM public.user_daily_quests
                               WHERE user_id = p_uid AND day >= p_day - 3 AND day < p_day), '{}');
  v_lvl integer := public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0));
  v_hunt boolean := private.hunt_ok(p_uid);
  v_dc_locked boolean := private.dc_locked(p_uid, p_day);
  v_played7 text[] := COALESCE((SELECT array_agg(DISTINCT quiz_type) FROM public.quiz_results
                                WHERE user_id = p_uid AND played_at > now() - interval '7 days'), '{}');
  v_played text[] := COALESCE((SELECT array_agg(DISTINCT quiz_type) FROM public.quiz_results
                               WHERE user_id = p_uid AND (played_at AT TIME ZONE 'UTC')::date < p_day), '{}');
  v_unstamped integer := (SELECT count(*)::int FROM public.daily_challenge_regions)
                         - (SELECT count(*)::int FROM public.user_stamps WHERE user_id = p_uid);
  v_t public.quest_templates;
BEGIN
  SELECT t.* INTO v_t FROM public.quest_templates t
  WHERE t.enabled AND t.tier = p_tier AND t.weight > 0 AND t.code <> ALL (p_exclude)
    AND (NOT v_rookie OR t.rookie_ok)
    AND private.quest_mode_ok(p_uid, t.mode)
    AND (t.min_level IS NULL OR v_lvl >= t.min_level)
    AND (left(t.metric, 5) <> 'hunt_' OR v_hunt)
    AND (left(t.metric, 3) <> 'dc_' OR NOT v_dc_locked)
    AND (t.metric <> 'distinct_modes' OR t.target <= v_modes)
    AND (CASE WHEN t.metric = 'long_pct' THEN v_turns >= t.arg::int ELSE true END)
    AND (t.metric <> 'stamp_hunt' OR v_unstamped >= t.target * 3)
    -- tier rules: Easy only in modes played lately, Hard only in modes played before
    AND (p_tier <> 'easy' OR t.mode IS NULL OR t.mode = 'flag' OR t.mode = ANY (v_played7))
    AND (p_tier <> 'hard' OR t.mode IS NULL OR t.mode = 'flag' OR t.mode = ANY (v_played))
    AND (t.mode IS DISTINCT FROM 'nightmare' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = 'nightmare'
                                             AND r.total_questions > 0 AND r.score >= r.total_questions AND (r.played_at AT TIME ZONE 'UTC')::date < p_day))
    AND (t.metric <> 'beat_best' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND (r.played_at AT TIME ZONE 'UTC')::date < p_day AND r.total_questions > 0)
                                 AND NOT EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND r.total_questions > 0 AND r.score >= r.total_questions))
  ORDER BY power(random(), 1.0 / (t.weight
      * CASE WHEN p_tier = 'medium' AND t.mode IS NOT NULL AND NOT t.mode = ANY (v_played7) THEN 2 ELSE 1 END
      * CASE WHEN t.code = ANY (v_recent) THEN 0.1 ELSE 1 END)) DESC
  LIMIT 1;
  RETURN v_t;
END $$;

NOTIFY pgrst, 'reload schema';
