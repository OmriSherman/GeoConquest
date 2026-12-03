-- Pigment Hunt: the typed questions (palette, zoom, neighbours) also return the continent of the answer, shown as a hint.
-- RUN AFTER 20261031000000_pigment_hunt.sql (needs daily_challenge_regions from 20261013000000_daily_challenge_hints.sql).
-- The continent is given for free (no hint penalty): it only narrows the typed answer, it never names the country.

CREATE OR REPLACE FUNCTION public.start_hunt_question() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_run public.hunt_runs; v_pick jsonb; v_limit_ms int := cfg('wonders.hunt_time', 20)::int * 1000; v_region text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO v_run FROM public.hunt_runs WHERE user_id = v_uid AND status = 'active' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No active hunt'; END IF;
  IF v_run.started_at IS NULL THEN
    UPDATE public.hunt_runs SET started_at = now() WHERE id = v_run.id;
    v_run.started_at := now();
  END IF;
  SELECT e INTO v_pick FROM jsonb_array_elements(v_run.questions) e WHERE (e->>'q')::int = v_run.current;
  IF v_pick->>'kind' IN ('palette', 'zoom', 'neighbours') THEN
    SELECT region INTO v_region FROM public.daily_challenge_regions WHERE cca2 = v_pick->>'cca2';
  END IF;
  RETURN jsonb_build_object('q', v_run.current, 'total', jsonb_array_length(v_run.questions), 'kind', v_pick->>'kind',
    'variant', v_pick->'variant', 'seed', (v_pick->>'seed')::int,
    'cca2', CASE WHEN v_pick->>'kind' = 'neighbours' THEN NULL ELSE v_pick->>'cca2' END,
    'shown', v_pick->'shown', 'region', v_region,
    'remaining_ms', greatest(0, v_limit_ms - (extract(epoch FROM (now() - v_run.started_at)) * 1000)::int));
END $$;
REVOKE ALL ON FUNCTION public.start_hunt_question() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_hunt_question() TO authenticated;
NOTIFY pgrst, 'reload schema';
