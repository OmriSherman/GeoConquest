-- Daily Challenge: every day for Conquerors, once a week (UTC Monday-Sunday) for everyone else; gold/XP scale with level.
-- RUN AFTER 20261210000000_conqueror_quest_for_all.sql (and everything before it).
--
--   dc.free_weekly   1 = non-Conquerors may play on only one day per week (0 turns the limit off)
--   dc.level_step    gold/XP bonus per level above 1 (0.01 = +1% per level)
--   dc.level_cap     highest level multiplier (3 = reached at level 201)
-- The level multiplier stacks with the Conqueror multiplier. The perfect-run ticket bonus does not scale.
-- Daily Quests no longer hand out Daily Challenge quests to a player who is locked out that day.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('dc.free_weekly', 1,    'Daily Challenge', '1 = non-Conquerors may play the Daily Challenge on one day per week', 0, 1),
  ('dc.level_step',  0.01, 'Daily Challenge', 'Daily Challenge gold/XP bonus per player level above 1', 0, 1),
  ('dc.level_cap',   3,    'Daily Challenge', 'Highest Daily Challenge level multiplier', 1, 20)
ON CONFLICT (key) DO NOTHING;

CREATE SCHEMA IF NOT EXISTS private;

-- True when a non-Conqueror already played on another day of this UTC week. Conqueror status is read from the server row only.
CREATE OR REPLACE FUNCTION private.dc_locked(p_uid uuid, p_day date) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT cfg('dc.free_weekly', 1) = 1
     AND NOT COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = p_uid), false)
     AND EXISTS (SELECT 1 FROM public.daily_challenge_runs
                 WHERE user_id = p_uid AND day >= date_trunc('week', p_day::timestamp)::date AND day < p_day);
$$;

CREATE OR REPLACE FUNCTION private.dc_level_mult(p_uid uuid) RETURNS numeric
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT least(cfg('dc.level_cap', 3),
               1 + cfg('dc.level_step', 0.01) * (public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) - 1));
$$;

-- Status adds: locked, weekly_limit (this player is under the free limit), next_free_in (seconds to next Monday UTC), level_mult.
CREATE OR REPLACE FUNCTION public.get_daily_challenge() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  RETURN private.dc_status(v_uid, v_day) || jsonb_build_object(
    'locked', private.dc_locked(v_uid, v_day),
    'weekly_limit', cfg('dc.free_weekly', 1) = 1 AND NOT COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid), false),
    'next_free_in', extract(epoch FROM ((date_trunc('week', v_day::timestamp) + interval '7 days') AT TIME ZONE 'UTC' - now()))::int,
    'level_mult', round(private.dc_level_mult(v_uid), 2));
END $$;
REVOKE ALL ON FUNCTION public.get_daily_challenge() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_daily_challenge() TO authenticated;

-- Same as 20261013000000_daily_challenge_hints.sql plus the weekly lock.
CREATE OR REPLACE FUNCTION public.start_daily_challenge_question(p_q integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; v_pick jsonb; r public.daily_challenge_runs;
  v_limit_ms integer := cfg('dc.time_limit', 20)::int * 1000;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_q NOT BETWEEN 1 AND 3 THEN RAISE EXCEPTION 'Invalid question'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF private.dc_locked(v_uid, v_day) THEN RAISE EXCEPTION 'DC_WEEKLY_LOCK'; END IF;
  SELECT e INTO v_pick FROM jsonb_array_elements(private.ensure_dc_day(v_day)) e WHERE (e->>'q')::int = p_q;
  IF p_q > 1 AND NOT EXISTS (SELECT 1 FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND q = p_q - 1 AND answered_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Answer the previous question first';
  END IF;
  INSERT INTO public.daily_challenge_runs(user_id, day, q, kind) VALUES (v_uid, v_day, p_q, v_pick->>'kind') ON CONFLICT DO NOTHING;
  SELECT * INTO r FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND q = p_q;
  IF r.answered_at IS NOT NULL THEN RAISE EXCEPTION 'Already answered'; END IF;
  RETURN jsonb_build_object('q', p_q, 'kind', v_pick->>'kind', 'variant', v_pick->'variant', 'seed', (v_pick->>'seed')::int,
    'cca2', CASE WHEN v_pick->>'kind' = 'neighbours' THEN NULL ELSE v_pick->>'cca2' END,
    'shown', v_pick->'shown', 'hints', r.hints,
    'remaining_ms', greatest(0, v_limit_ms - (extract(epoch FROM (now() - r.started_at)) * 1000)::int));
END $$;
REVOKE ALL ON FUNCTION public.start_daily_challenge_question(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_daily_challenge_question(integer) TO authenticated;

-- Same as 20261015000000_daily_challenge_rewards2.sql, with gold/XP times the level multiplier.
CREATE OR REPLACE FUNCTION public.answer_daily_challenge(p_q integer, p_guess text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; v_pick jsonb; r public.daily_challenge_runs;
  v_limit_ms integer := cfg('dc.time_limit', 20)::int * 1000; v_elapsed integer; v_correct boolean := false;
  v_conq numeric := 1; v_frac numeric; v_gold integer := 0; v_xp integer := 0; v_ticket integer := 0;
  v_done integer; v_all boolean; v_streak integer := 0; v_last date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid FOR UPDATE), false) THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
  v_conq := v_conq * private.dc_level_mult(v_uid);
  SELECT * INTO r FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND q = p_q FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Question not started'; END IF;
  IF r.answered_at IS NOT NULL THEN RAISE EXCEPTION 'Already answered'; END IF;
  SELECT e INTO v_pick FROM jsonb_array_elements(private.ensure_dc_day(v_day)) e WHERE (e->>'q')::int = p_q;
  v_elapsed := least((extract(epoch FROM (now() - r.started_at)) * 1000)::int, 600000);
  IF p_guess IS NOT NULL AND length(p_guess) = 2 AND v_elapsed <= v_limit_ms + 3000 THEN
    IF v_pick->>'kind' = 'neighbours' THEN
      v_correct := EXISTS (SELECT 1 FROM public.daily_challenge_borders b WHERE b.cca2 = upper(p_guess)
                           AND b.nb @> ARRAY(SELECT jsonb_array_elements_text(v_pick->'shown')));
    ELSE
      v_correct := upper(p_guess) = v_pick->>'cca2';
    END IF;
  END IF;
  IF v_correct THEN
    v_frac := greatest(0.1, 1 - (1 - cfg('dc.min_frac', 0.4)) * least(1, greatest(0, (v_elapsed - cfg('dc.full_secs', 5) * 1000)::numeric / (v_limit_ms - cfg('dc.full_secs', 5) * 1000)))
                            - cfg('dc.hint_penalty', 0.2) * r.hints);
    v_gold := round(cfg('dc.gold.max', 150) * v_frac * v_conq)::integer;
    v_xp := round(cfg('dc.xp.max', 60) * v_frac * v_conq)::integer;
  END IF;
  UPDATE public.daily_challenge_runs SET answered_at = now(), guess = upper(p_guess), correct = v_correct, elapsed_ms = v_elapsed, gold = v_gold, xp = v_xp
  WHERE user_id = v_uid AND day = v_day AND q = p_q;
  SELECT count(*), bool_and(correct) INTO v_done, v_all FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND answered_at IS NOT NULL;
  IF v_done = 3 THEN
    SELECT streak, last_day INTO v_streak, v_last FROM public.daily_challenge_streaks WHERE user_id = v_uid;
    v_streak := CASE WHEN v_last = v_day THEN COALESCE(v_streak, 1)
                     WHEN v_last = v_day - 1 THEN COALESCE(v_streak, 0) + 1 ELSE 1 END;
    INSERT INTO public.daily_challenge_streaks(user_id, streak, best, last_day) VALUES (v_uid, v_streak, v_streak, v_day)
    ON CONFLICT (user_id) DO UPDATE SET streak = v_streak, best = greatest(public.daily_challenge_streaks.best, v_streak), last_day = v_day;
    IF v_all THEN v_ticket := cfg('dc.ticket_bonus', 1)::int; END IF;
  END IF;
  IF v_gold > 0 OR v_xp > 0 OR v_ticket > 0 THEN
    UPDATE public.profiles SET gold_balance = gold_balance + v_gold, xp = COALESCE(xp, 0) + v_xp, tickets = COALESCE(tickets, 0) + v_ticket WHERE id = v_uid;
  END IF;
  RETURN jsonb_build_object('correct', v_correct, 'answer', v_pick->>'cca2', 'gold', v_gold, 'xp', v_xp, 'ticket', v_ticket,
    'done', v_done = 3, 'streak', v_streak);
END $$;
REVOKE ALL ON FUNCTION public.answer_daily_challenge(integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.answer_daily_challenge(integer, text) TO authenticated;

-- Same as 20261204000000_daily_quests_new_features.sql plus: no dc_* quests for a player locked out of today's challenge.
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

NOTIFY pgrst, 'reload schema';
