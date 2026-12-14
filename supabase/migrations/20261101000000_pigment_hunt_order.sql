-- Pigment Hunt: the three Daily Challenge question types (palette, zoom, neighbours) now come LAST (questions 13, 14, 15 of 15).
-- RUN AFTER 20261031000000_pigment_hunt.sql. Replaces start_pigment_hunt(); a run already in progress keeps its old question order.

CREATE OR REPLACE FUNCTION public.start_pigment_hunt() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_run public.hunt_runs; v_limit_ms int := cfg('wonders.hunt_time', 20)::int * 1000;
  v_n int := cfg('wonders.hunt_questions', 15)::int; v_mind int := cfg('wonders.hunt_min_diff', 4)::int; v_cost int := cfg('wonders.hunt_tickets', 30)::int;
  v_wonder text; v_qs jsonb := '[]'::jsonb; v_taken text[] := '{}'; v_kinds text[] := ARRAY['flag', 'capital', 'shape']; v_dc text[] := ARRAY['palette', 'zoom', 'neighbours'];
  v_kind text; v_pool text; v_cca2 text; i int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  SELECT * INTO v_run FROM public.hunt_runs WHERE user_id = v_uid AND status = 'active';
  IF FOUND THEN
    IF v_run.started_at IS NOT NULL AND (extract(epoch FROM (now() - v_run.started_at)) * 1000) > v_limit_ms + 5000 THEN
      UPDATE public.hunt_runs SET status = 'lost' WHERE id = v_run.id;   -- walked away mid-question: counts as a miss
    ELSE
      RETURN jsonb_build_object('resumed', true, 'current', v_run.current, 'total', jsonb_array_length(v_run.questions));
    END IF;
  END IF;
  v_wonder := private.hunt_target(v_uid);
  IF cfg('wonders.test_mode', 0) <> 1 AND v_cost > 0 THEN
    IF COALESCE((SELECT tickets FROM public.profiles WHERE id = v_uid), 0) < v_cost THEN RAISE EXCEPTION 'Not enough tickets'; END IF;
    UPDATE public.profiles SET tickets = tickets - v_cost WHERE id = v_uid;
  END IF;
  FOR i IN 1..v_n LOOP
    -- the Daily Challenge types are the hardest, so they come LAST (questions n-2, n-1, n); before that only pick-one questions
    IF i > v_n - 3 THEN v_kind := v_dc[i - (v_n - 3)];
    ELSE v_kind := v_kinds[1 + floor(random() * array_length(v_kinds, 1))::int]; END IF;
    v_pool := CASE v_kind WHEN 'shape' THEN 'zoom' WHEN 'flag' THEN 'palette' WHEN 'capital' THEN 'palette' ELSE v_kind END;
    v_cca2 := private.hunt_pick(v_pool, v_taken, v_mind);
    IF v_cca2 IS NULL THEN RAISE EXCEPTION 'Pigment Hunt pool is empty'; END IF;
    v_taken := v_taken || v_cca2;
    v_qs := v_qs || jsonb_build_array(jsonb_build_object('q', i, 'kind', v_kind, 'cca2', v_cca2,
      'seed', floor(random() * 1000000000)::int,
      'variant', CASE WHEN v_kind = 'neighbours' THEN CASE WHEN random() < 0.5 THEN 'shape' ELSE 'flag' END END,
      'shown', CASE WHEN v_kind = 'neighbours' THEN
         (SELECT to_jsonb(array_agg(x)) FROM (SELECT x FROM unnest((SELECT nb FROM public.daily_challenge_borders WHERE cca2 = v_cca2)) x ORDER BY random() LIMIT 6) s)
       END));
  END LOOP;
  INSERT INTO public.hunt_runs(user_id, wonder_id, questions) VALUES (v_uid, v_wonder, v_qs);
  RETURN jsonb_build_object('resumed', false, 'current', 1, 'total', v_n);
END $$;

REVOKE ALL ON FUNCTION public.start_pigment_hunt() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_pigment_hunt() TO authenticated;
NOTIFY pgrst, 'reload schema';
