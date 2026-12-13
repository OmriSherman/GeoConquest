-- Daily Missions redesign: clear tier rules + accuracy targets from the player's own results. RUN AFTER 20261216000000_dark_scroll_fragments.sql.
-- Safe to run more than once. Missions already created today keep their old values; to see the new rules today, delete today's
-- UNCLAIMED rows:  DELETE FROM user_daily_quests WHERE day = (now() AT TIME ZONE 'UTC')::date AND NOT claimed;
--
-- Tier rules
--   Easy    about one quiz, anyone can finish. Only modes the player played in the last 7 days (Flags always counts). No luck, no tickets.
--   Medium  6 quizzes (more than one 5-map bag, so a second visit) or a modest skill check. "Try a mode you have not played lately" lives here
--           (the x2 weight for unplayed modes now applies to Medium only).
--   Hard    a one-sitting skill challenge. Only modes the player has played before today (Flags always counts).
-- Personal accuracy targets (mode_pct, pct_count, diff_score, long_pct)
--   With 3+ quizzes of that kind in the last 14 days, the target is the player's average accuracy there
--     Easy -10 (60-85), Medium +0 (75-95), Hard +10 (85-100), rounded to 5.
--   Otherwise the template value + level band, as before (quest_pct).
-- Fixes
--   Millionaire needs a ticket again (it costs one to play). "Beat your best" is skipped when the best is already 100%.
--   "Beat your best" / "score 100% or more" are switched off. The fallback Hard mission is now harder than Medium.
-- General missions: only "complete N quizzes" (Easy 1, Medium 6, Hard 9) and "answer N correctly" stay.
--   Switched off: continents (depends on which questions come up), passport / stamps (luck), Daily Challenge (kept separate),
--   XP / gold and minutes (repeat "play more"; minutes rewards idling), distinct modes (the mode missions already vary).
-- Mission catalog per mode (every older mode-specific or accuracy template is switched off, level checkpoints stay)
--   Flags / Shapes / Capitals / Borders  score X% on a quiz difficulty:  Easy  70% on Easy
--                                        Medium  75% on Medium or 90% on Easy     Hard  80% on Hard or 95% on Medium
--                                        (new players' Hard: 100% on Easy Flags / Shapes)
--   Millionaire   Hard only: win a game              Nightmare  Hard only: complete it again, offered only after a first win
--   Map Maker     Easy 3 Great-or-better borders, Medium 3 Perfect, Hard 6 Perfect
--   Compass       Easy 5 good rounds (within 10 deg), Medium 3 bullseyes, Hard 6 bullseyes
--   Trail         finish with 1+ / 2+ / 3 lives left
--   Gauntlet      reach stage 2 / 3 / 4 (a stage every 10 correct answers; target stored as correct answers)
--   Gem Hunt      Medium: clear question 12 of a hunt (the final stretch), Hard: win a hunt

-- ── Templates ───────────────────────────────────────────────────────────────
UPDATE public.quest_templates SET enabled = false WHERE code IN ('stamp_found_m', 'best_pct_h');
UPDATE public.quest_templates SET enabled = false
WHERE (min_level IS NULL AND (mode IS NOT NULL OR metric IN ('mode_pct', 'perfect_mode', 'speed_run', 'mode_played', 'mode_plays', 'mode_correct',
         'mode_best', 'beat_best', 'compass_pct', 'bullseyes', 'compass_ace', 'trail_lives', 'draw_perfects', 'perfect_easy_flag', 'perfect',
         'pct_count', 'best_pct', 'long_pct', 'diff_score', 'fast_quiz') OR left(metric, 5) = 'hunt_'))
   OR code IN ('lv500_hunt_m', 'lv400_stamp_h');
-- Whitelist for the rest: besides the v2_ catalog and level checkpoints, only quiz-count and correct-answer missions stay
UPDATE public.quest_templates SET enabled = false
WHERE min_level IS NULL AND code NOT LIKE 'v2\_%' AND metric NOT IN ('quizzes', 'correct');
WITH m(mode, rk) AS (VALUES ('flag', true), ('shape', true), ('capitals', false), ('borders', false))
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, arg, weight, rookie_ok)
SELECT 'v2_' || mode || '_e_ed', 'easy',   'mode_pct', 1, 70,  mode, 'easy',   4, rk FROM m UNION ALL
SELECT 'v2_' || mode || '_m_md', 'medium', 'mode_pct', 1, 75,  mode, 'medium', 4, false FROM m UNION ALL
SELECT 'v2_' || mode || '_m_ed', 'medium', 'mode_pct', 1, 90,  mode, 'easy',   3, rk FROM m UNION ALL
SELECT 'v2_' || mode || '_h_hd', 'hard',   'mode_pct', 1, 80,  mode, 'hard',   4, false FROM m UNION ALL
SELECT 'v2_' || mode || '_h_md', 'hard',   'mode_pct', 1, 95,  mode, 'medium', 3, false FROM m UNION ALL
SELECT 'v2_' || mode || '_h_ed', 'hard',   'mode_pct', 1, 100, mode, 'easy',   2, true FROM m WHERE rk
ON CONFLICT (code) DO UPDATE SET enabled = true;
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, min_q, weight, rookie_ok, bonus_gold, bonus_tickets) VALUES
  ('v2_mm_h',   'hard',   'perfect_mode',  1, NULL, 'millionaire', NULL, 5, false, 0, 0),
  ('v2_nm_h',   'hard',   'perfect_mode',  1, NULL, 'nightmare',   NULL, 5, false, 0, 0),
  ('v2_dr_e',   'easy',   'draw_greats',   3, NULL, 'draw',        NULL, 5, false, 0, 0),
  ('v2_dr_m',   'medium', 'draw_perfects', 3, NULL, 'draw',        NULL, 5, false, 0, 0),
  ('v2_dr_h',   'hard',   'draw_perfects', 6, NULL, 'draw',        NULL, 5, false, 0, 0),
  ('v2_cp_e',   'easy',   'compass_good',  5, NULL, 'compass',     NULL, 5, false, 0, 0),
  ('v2_cp_m',   'medium', 'bullseyes',     3, NULL, 'compass',     NULL, 5, false, 0, 0),
  ('v2_cp_h',   'hard',   'bullseyes',     6, NULL, 'compass',     NULL, 5, false, 0, 0),
  ('v2_tr_e',   'easy',   'trail_lives',   1, NULL, 'trail',       1,    5, false, 0, 0),
  ('v2_tr_m',   'medium', 'trail_lives',   1, NULL, 'trail',       2,    5, false, 0, 0),
  ('v2_tr_h',   'hard',   'trail_lives',   1, NULL, 'trail',       3,    5, false, 0, 0),
  ('v2_ga_e',   'easy',   'mode_best',    10, NULL, 'gauntlet',    NULL, 5, false, 0, 0),
  ('v2_ga_m',   'medium', 'mode_best',    20, NULL, 'gauntlet',    NULL, 5, false, 0, 0),
  ('v2_ga_h',   'hard',   'mode_best',    30, NULL, 'gauntlet',    NULL, 5, false, 0, 0),
  ('v2_hunt_m', 'medium', 'hunt_best',    12, NULL, NULL,          NULL, 5, false, 250, 0),
  ('v2_hunt_h', 'hard',   'hunt_win',      1, NULL, NULL,          NULL, 5, false, 1000, 3),
  ('v2_quiz_h', 'hard',   'quizzes',       9, NULL, NULL,          NULL, 6, false, 0, 0)
ON CONFLICT (code) DO UPDATE SET enabled = true;
UPDATE public.quest_templates SET target = 6  WHERE code = 'quizzes_m';
UPDATE public.quest_templates SET target = 40 WHERE code = 'correct_m';

-- ── Progress for the two new metrics (wraps the existing function, same pattern as 20261204) ──
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'quest_progress_v6') THEN
    ALTER FUNCTION private.quest_progress(uuid, date, public.user_daily_quests) RENAME TO quest_progress_v6;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION private.quest_progress(p_uid uuid, p_day date, q public.user_daily_quests) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v integer := 0;
BEGIN
  IF q.metric = 'draw_greats' THEN        -- Map Maker borders rated Great or Perfect
    SELECT COALESCE(sum(COALESCE((extra->>'perfect')::int, 0) + COALESCE((extra->>'great')::int, 0)), 0)::int INTO v FROM public.quiz_results
    WHERE user_id = p_uid AND (played_at AT TIME ZONE 'UTC')::date = p_day AND quiz_type = 'draw';
  ELSIF q.metric = 'compass_good' THEN    -- Compass rounds within 10 deg (bullseyes included)
    SELECT COALESCE(sum(score), 0)::int INTO v FROM public.quiz_results
    WHERE user_id = p_uid AND (played_at AT TIME ZONE 'UTC')::date = p_day AND quiz_type = 'compass';
  ELSE
    RETURN private.quest_progress_v6(p_uid, p_day, q);
  END IF;
  RETURN COALESCE(v, 0);
END $$;

-- ── Modes: Millionaire costs a ticket to play ───────────────────────────────
CREATE OR REPLACE FUNCTION private.quest_mode_ok(p_uid uuid, p_mode text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN p_mode IS NULL OR p_mode IN ('flag', 'shape') THEN true
    WHEN p_mode = 'millionaire' THEN COALESCE((SELECT tickets FROM public.profiles WHERE id = p_uid), 0) > 0
    WHEN p_mode = 'capitals'   THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_capitals')
    WHEN p_mode = 'borders'    THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_borders')
    WHEN p_mode = 'draw'       THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_border_draw')
    WHEN p_mode = 'nightmare'  THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_nightmare')
    WHEN p_mode = 'trail'      THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.trail', 40)
    WHEN p_mode = 'gauntlet'   THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.gauntlet', 60)
    WHEN p_mode = 'compass'    THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.compass', 60)
    ELSE false END
$$;

-- ── Picking ─────────────────────────────────────────────────────────────────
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
    AND (t.metric <> 'long_pct' OR v_turns >= t.arg::int)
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

-- ── Personal accuracy target ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION private.quest_pct_for(p_uid uuid, p_t public.quest_templates, p_band integer, p_tier text) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_avg numeric; v_n integer;
BEGIN
  IF p_t.metric NOT IN ('mode_pct', 'pct_count', 'diff_score', 'long_pct') OR p_t.pct IS NULL THEN
    RETURN private.quest_pct(p_t, p_band);
  END IF;
  SELECT avg(100.0 * score / total_questions), count(*) INTO v_avg, v_n FROM public.quiz_results
  WHERE user_id = p_uid AND played_at > now() - interval '14 days' AND total_questions >= 5
    AND CASE WHEN p_t.metric = 'mode_pct' THEN quiz_type = p_t.mode ELSE quiz_type IN ('flag', 'shape', 'capitals', 'borders') END
    AND (p_t.arg IS NULL OR p_t.metric = 'long_pct' OR difficulty = p_t.arg);
  IF v_n < 3 THEN RETURN private.quest_pct(p_t, p_band); END IF;
  RETURN CASE p_tier
    WHEN 'easy'   THEN least(85,  greatest(60, round((v_avg - 10) / 5) * 5))
    WHEN 'medium' THEN least(95,  greatest(75, round(v_avg / 5) * 5))
    ELSE               least(100, greatest(85, round((v_avg + 10) / 5) * 5)) END::integer;
END $$;

-- ── Targets: quiz counts fixed, correct-answer caps by tier ──
CREATE OR REPLACE FUNCTION private.quest_target(p_uid uuid, p_day date, p_t public.quest_templates) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_tm numeric := private.quest_mult('tmult', private.quest_band(p_uid)); v_base integer;
BEGIN
  v_base := ceil(p_t.target * v_tm)::integer;
  -- quiz counts do not scale with level: Medium 6 / Hard 9 already need a second map bag
  IF p_t.metric = 'quizzes' THEN RETURN p_t.target; END IF;
  IF p_t.metric = 'correct' THEN RETURN least(v_base, CASE p_t.tier WHEN 'easy' THEN 20 WHEN 'medium' THEN 60 ELSE 120 END); END IF;
  IF p_t.metric IN ('mode_correct', 'continent_correct') THEN RETURN v_base; END IF;
  IF p_t.metric = 'pct_count' THEN RETURN least(v_base, 6); END IF;
  IF p_t.metric = 'distinct_modes' THEN RETURN greatest(1, least(v_base, private.quest_modes_count(p_uid))); END IF;
  RETURN p_t.target;
END $$;

-- ── Creating the day's missions (same as 20261210 + personal pct + harder fallbacks) ──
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
    IF v_t.code IS NULL THEN
      IF v_tier = 'hard' THEN
        INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, band, reward_gold, reward_xp)
        VALUES (p_uid, p_day, 3, 'hard_fallback', 'hard', 'correct', 60, v_band, 0, 0)
        ON CONFLICT DO NOTHING;
      END IF;
      CONTINUE;
    END IF;
    v_gold := CASE v_tier WHEN 'easy' THEN round(cfg('quest.easy.gold', 100) * v_rm)::integer
                          WHEN 'medium' THEN round(cfg('quest.medium.gold', 200) * v_rm)::integer ELSE 0 END;
    v_xp := CASE v_tier WHEN 'medium' THEN round(cfg('quest.medium.xp', 0) * v_rm)::integer ELSE 0 END;
    INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp,
                                         bonus_gold, bonus_xp, bonus_tickets)
    VALUES (p_uid, p_day, v_slot, v_t.code, v_tier, v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct_for(p_uid, v_t, v_band, v_tier),
            v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, v_gold, v_xp, v_t.bonus_gold, v_t.bonus_xp, v_t.bonus_tickets)
    ON CONFLICT DO NOTHING;
    v_codes := v_codes || v_t.code;
  END LOOP;

  -- Conqueror mission (slot 4), for everyone: non-Conquerors see it locked (an upsell), only Conquerors can open its chest
  IF NOT EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND slot = 4) THEN
    v_t := private.pick_quest(p_uid, p_day, 'hard', v_codes);
    IF v_t.code IS NULL THEN
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, 'conqueror_fallback', 'hard', 'correct', 80, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    ELSE
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, v_t.code, 'hard', v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct_for(p_uid, v_t, v_band, 'hard'),
              v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
END $$;

REVOKE ALL ON FUNCTION private.quest_mode_ok(uuid, text), private.pick_quest(uuid, date, text, text[]),
  private.quest_pct_for(uuid, public.quest_templates, integer, text), private.quest_target(uuid, date, public.quest_templates),
  private.ensure_daily_quests(uuid, date), private.quest_progress(uuid, date, public.user_daily_quests),
  private.quest_progress_v6(uuid, date, public.user_daily_quests) FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
