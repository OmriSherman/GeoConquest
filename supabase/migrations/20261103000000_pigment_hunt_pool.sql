-- Pigment Hunt: bigger question pool + fewer repeats.
-- RUN AFTER 20261102000000_pigment_hunt_region.sql. Flag and capital questions now draw from ALL countries (not just the ~116 of the palette pool);
-- shape stays on the zoom pool; palette/zoom/neighbours keep their own pools. Countries from the player's last 3 hunts are avoided (relaxed only if a pool runs dry).

CREATE OR REPLACE FUNCTION private.hunt_pick2(p_pool text, p_taken text[], p_recent text[], p_mind int) RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT cca2 FROM (
    SELECT c.cca2, (p_pool = 'all' OR p.diff >= p_mind) AS ok, NOT (c.cca2 = ANY(p_recent)) AS fresh
    FROM (SELECT cca2 FROM public.daily_challenge_regions WHERE p_pool = 'all' AND cca2 <> 'PS'
          UNION SELECT cca2 FROM public.daily_challenge_pool WHERE kind = p_pool) c
    LEFT JOIN public.daily_challenge_pool p ON p.cca2 = c.cca2 AND p.kind = p_pool
    WHERE NOT (c.cca2 = ANY(p_taken))
  ) s ORDER BY fresh DESC, ok DESC, random() LIMIT 1;
$$;
REVOKE ALL ON FUNCTION private.hunt_pick2(text, text[], text[], int) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.start_pigment_hunt() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_run public.hunt_runs; v_limit_ms int := cfg('wonders.hunt_time', 20)::int * 1000;
  v_n int := cfg('wonders.hunt_questions', 15)::int; v_mind int := cfg('wonders.hunt_min_diff', 4)::int; v_cost int := cfg('wonders.hunt_tickets', 30)::int;
  v_wonder text; v_qs jsonb := '[]'::jsonb; v_taken text[] := '{}'; v_kinds text[] := ARRAY['flag', 'capital', 'shape']; v_dc text[] := ARRAY['zoom', 'neighbours', 'palette'];
  v_kind text; v_pool text; v_cca2 text; v_recent text[]; i int;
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
  SELECT COALESCE(array_agg(DISTINCT e->>'cca2'), '{}') INTO v_recent FROM (SELECT questions FROM public.hunt_runs WHERE user_id = v_uid ORDER BY created_at DESC LIMIT 3) r, jsonb_array_elements(r.questions) e WHERE e->>'kind' <> 'neighbours';
  FOR i IN 1..v_n LOOP
    -- the Daily Challenge types are the hardest, so they come LAST (questions n-2, n-1, n); before that only pick-one questions
    IF i > v_n - 3 THEN v_kind := v_dc[i - (v_n - 3)];
    ELSE v_kind := v_kinds[1 + floor(random() * array_length(v_kinds, 1))::int]; END IF;
    v_pool := CASE v_kind WHEN 'shape' THEN 'zoom' WHEN 'flag' THEN 'all' WHEN 'capital' THEN 'all' ELSE v_kind END;
    v_cca2 := private.hunt_pick2(v_pool, v_taken, v_recent, v_mind);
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
