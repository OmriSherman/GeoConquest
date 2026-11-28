-- Daily Challenge: developer replay + streak fix. RUN AFTER 20261011000000_daily_challenge.sql.
--
--   dev_reset_daily_challenge()  wipes YOUR runs for today and re-rolls today's questions so you can play again while testing.
--                                Does nothing (raises) unless game_config 'dc.dev_reset' = 1. Keep it at 0 in production.
--   answer_daily_challenge()     replaced: finishing a day twice (only possible with the dev reset) no longer resets the streak.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('dc.dev_reset', 0, 'Daily Challenge', 'TESTING ONLY: 1 lets players reset and replay today (the app only offers it in dev builds). Keep 0 in production.', 0, 1)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.dev_reset_daily_challenge() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_day date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF cfg('dc.dev_reset', 0) <> 1 THEN RAISE EXCEPTION 'Set game_config dc.dev_reset = 1 to allow resets'; END IF;
  DELETE FROM public.daily_challenge_runs WHERE user_id = auth.uid() AND day = v_day;
  DELETE FROM public.daily_challenge_days WHERE day = v_day;   -- new questions on the next call
END $$;
REVOKE ALL ON FUNCTION public.dev_reset_daily_challenge() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dev_reset_daily_challenge() TO authenticated;

CREATE OR REPLACE FUNCTION public.answer_daily_challenge(p_q integer, p_guess text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; v_pick jsonb; r public.daily_challenge_runs;
  v_limit_ms integer := cfg('dc.time_limit', 20)::int * 1000; v_elapsed integer; v_correct boolean := false;
  v_conq numeric := 1; v_speed numeric; v_gold integer := 0; v_xp integer := 0; v_ticket integer := 0;
  v_done integer; v_all boolean; v_streak integer := 0; v_last date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid FOR UPDATE), false) THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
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
    v_speed := 1 + cfg('dc.speed_bonus', 0.5) * greatest(0, 1 - v_elapsed::numeric / v_limit_ms);
    v_gold := round(cfg('dc.gold.correct', 100) * v_speed * v_conq)::integer;
    v_xp := round(cfg('dc.xp.correct', 40) * v_speed * v_conq)::integer;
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

NOTIFY pgrst, 'reload schema';
