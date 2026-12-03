-- Gem Hunt: a won hunt also grants XP (game_config wonders.hunt_xp, default 5000). Returned as 'xp' by answer_hunt_question.
-- RUN AFTER 20261031000000_pigment_hunt.sql.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('wonders.hunt_xp', 5000, 'Wonders', 'Gem Hunt: XP for a won hunt', 0, 1000000)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.answer_hunt_question(p_guess text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_run public.hunt_runs; v_pick jsonb; v_limit_ms int := cfg('wonders.hunt_time', 20)::int * 1000;
  v_elapsed int; v_correct boolean := false; v_total int; v_won boolean := false; v_xp int := 0;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  SELECT * INTO v_run FROM public.hunt_runs WHERE user_id = v_uid AND status = 'active' FOR UPDATE;
  IF NOT FOUND OR v_run.started_at IS NULL THEN RAISE EXCEPTION 'Question not started'; END IF;
  v_total := jsonb_array_length(v_run.questions);
  SELECT e INTO v_pick FROM jsonb_array_elements(v_run.questions) e WHERE (e->>'q')::int = v_run.current;
  v_elapsed := least((extract(epoch FROM (now() - v_run.started_at)) * 1000)::int, 600000);
  IF p_guess IS NOT NULL AND length(p_guess) = 2 AND v_elapsed <= v_limit_ms + 3000 THEN
    IF v_pick->>'kind' = 'neighbours' THEN
      v_correct := EXISTS (SELECT 1 FROM public.daily_challenge_borders b WHERE b.cca2 = upper(p_guess)
                           AND b.nb @> ARRAY(SELECT jsonb_array_elements_text(v_pick->'shown')));
    ELSE
      v_correct := upper(p_guess) = v_pick->>'cca2';
    END IF;
  END IF;
  IF NOT v_correct THEN
    UPDATE public.hunt_runs SET status = 'lost' WHERE id = v_run.id;
  ELSIF v_run.current >= v_total THEN
    UPDATE public.hunt_runs SET status = 'won' WHERE id = v_run.id;
    INSERT INTO public.user_wonders(user_id, wonder_id) VALUES (v_uid, v_run.wonder_id) ON CONFLICT DO NOTHING;
    UPDATE public.user_wonders SET pigments = pigments + 1
    WHERE user_id = v_uid AND wonder_id = v_run.wonder_id AND completed_at IS NULL AND bit_count(colors::bit(10)) + pigments < 10;
    v_xp := cfg('wonders.hunt_xp', 5000)::int;
    UPDATE public.profiles SET xp = COALESCE(xp, 0) + v_xp WHERE id = v_uid;
    v_won := true;
  ELSE
    UPDATE public.hunt_runs SET current = current + 1, started_at = NULL WHERE id = v_run.id;
  END IF;
  RETURN jsonb_build_object('correct', v_correct, 'answer', v_pick->>'cca2', 'won', v_won,
    'done', (NOT v_correct) OR v_won, 'current', v_run.current, 'total', v_total, 'xp', v_xp);
END $$;

GRANT EXECUTE ON FUNCTION public.answer_hunt_question(text) TO authenticated;
NOTIFY pgrst, 'reload schema';
