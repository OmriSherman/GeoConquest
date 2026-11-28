-- Daily Quests variety, step 1. RUN AFTER 20261017000000_daily_quests_levels.sql.
--
--   * Millionaire quests are offered even with 0 tickets (they are all simple: play one / answer a few questions).
--   * A template used in the last 3 days is 10x less likely to be picked again, so the same quest rarely repeats.

CREATE OR REPLACE FUNCTION private.quest_mode_ok(p_uid uuid, p_mode text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN p_mode IS NULL OR p_mode IN ('flag', 'shape', 'millionaire') THEN true
    WHEN p_mode = 'capitals'   THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_capitals')
    WHEN p_mode = 'borders'    THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_borders')
    WHEN p_mode = 'draw'       THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_border_draw')
    WHEN p_mode = 'nightmare'  THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_nightmare')
    WHEN p_mode = 'trail'      THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.trail', 40)
    WHEN p_mode = 'gauntlet'   THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.gauntlet', 60)
    WHEN p_mode = 'compass'    THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.compass', 60)
    ELSE false END
$$;

INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, weight, rookie_ok) VALUES
  ('play_millionaire_e',    'easy',   'mode_played',  1, NULL, 'millionaire', 5, false),
  ('play_millionaire_m',    'medium', 'mode_played',  1, NULL, 'millionaire', 6, false),
  ('correct_millionaire_m', 'medium', 'mode_correct',  5, NULL, 'millionaire', 6, false)
ON CONFLICT (code) DO NOTHING;

CREATE OR REPLACE FUNCTION private.pick_quest(p_uid uuid, p_day date, p_tier text, p_exclude text[]) RETURNS public.quest_templates
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_rookie boolean := COALESCE((SELECT created_at > now() - make_interval(days => cfg('quest.rookie_days', 3)::int)
                                FROM public.profiles WHERE id = p_uid), false);
  v_modes integer := private.quest_modes_count(p_uid);
  v_recent text[] := COALESCE((SELECT array_agg(DISTINCT code) FROM public.user_daily_quests
                               WHERE user_id = p_uid AND day >= p_day - 3 AND day < p_day), '{}');
  v_t public.quest_templates;
BEGIN
  SELECT t.* INTO v_t FROM public.quest_templates t
  WHERE t.enabled AND t.tier = p_tier AND t.weight > 0 AND t.code <> ALL (p_exclude)
    AND (NOT v_rookie OR t.rookie_ok)
    AND private.quest_mode_ok(p_uid, t.mode)
    AND (t.metric <> 'distinct_modes' OR t.target <= v_modes)
    AND (t.metric <> 'beat_best' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND (r.played_at AT TIME ZONE 'UTC')::date < p_day))
    AND (t.metric <> 'dc_play' OR to_regclass('public.daily_challenge_runs') IS NOT NULL)
  ORDER BY power(random(), 1.0 / (t.weight
      * CASE WHEN t.mode IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode AND r.played_at > now() - interval '7 days'
        ) THEN 2 ELSE 1 END
      * CASE WHEN t.code = ANY (v_recent) THEN 0.1 ELSE 1 END)) DESC
  LIMIT 1;
  RETURN v_t;
END $$;
REVOKE ALL ON FUNCTION private.quest_mode_ok(uuid, text), private.pick_quest(uuid, date, text, text[]) FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
