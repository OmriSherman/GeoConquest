-- Wonders test mode. RUN AFTER 20261029000000_wonders.sql.
-- game_config key wonders.test_mode: 1 = skip the level + countries gate AND make pigments free, so the Wonders flow can be
-- tried without owning every country. Default 0 (off). Turn it back to 0 before release.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('wonders.test_mode', 0, 'Wonders', 'TESTING ONLY: 1 = no level/country gate and free pigments', 0, 1)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.wonder_pigment_cost(p_wonder text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_idx int; v_bought int := 0; v_w public.user_wonders; v_f numeric;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_idx := array_position(public.wonder_order(), p_wonder);
  IF v_idx IS NULL THEN RAISE EXCEPTION 'Unknown wonder'; END IF;
  IF cfg('wonders.test_mode', 0) = 1 THEN RETURN jsonb_build_object('gold', 0, 'tickets', 0); END IF;
  SELECT * INTO v_w FROM public.user_wonders WHERE user_id = v_uid AND wonder_id = p_wonder;
  IF FOUND THEN v_bought := bit_count(v_w.colors::bit(10)) + v_w.pigments; END IF;
  v_f := power(1 + cfg('wonders.wonder_growth_pct', 15) / 100.0, v_idx - 1)
       * (1 + cfg('wonders.pigment_growth_pct', 10) / 100.0 * v_bought);
  RETURN jsonb_build_object('gold', round(cfg('wonders.gold_base', 25000) * v_f)::int,
                            'tickets', ceil(cfg('wonders.tickets_base', 5) * v_f)::int);
END $$;

CREATE OR REPLACE FUNCTION public.buy_pigment(p_wonder text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_order text[] := public.wonder_order(); v_idx int; v_prof public.profiles;
  v_w public.user_wonders; v_cost jsonb; v_gold int; v_tix int; v_owned int; v_test boolean := cfg('wonders.test_mode', 0) = 1; i int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_idx := array_position(v_order, p_wonder);
  IF v_idx IS NULL THEN RAISE EXCEPTION 'Unknown wonder'; END IF;
  SELECT * INTO v_prof FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF NOT v_test THEN
    IF public.level_from_xp(COALESCE(v_prof.xp, 0)) < cfg('wonders.level_required', 100) THEN RAISE EXCEPTION 'Level too low'; END IF;
    SELECT count(*) INTO v_owned FROM public.owned_countries WHERE user_id = v_uid;
    IF v_owned < cfg('wonders.countries_required', 250) THEN RAISE EXCEPTION 'Not enough countries'; END IF;
  END IF;
  FOR i IN 1 .. v_idx - 1 LOOP
    IF NOT EXISTS (SELECT 1 FROM public.user_wonders WHERE user_id = v_uid AND wonder_id = v_order[i] AND completed_at IS NOT NULL) THEN
      RAISE EXCEPTION 'Wonder not active';
    END IF;
  END LOOP;
  INSERT INTO public.user_wonders(user_id, wonder_id) VALUES (v_uid, p_wonder) ON CONFLICT DO NOTHING;
  SELECT * INTO v_w FROM public.user_wonders WHERE user_id = v_uid AND wonder_id = p_wonder FOR UPDATE;
  IF v_w.completed_at IS NOT NULL OR bit_count(v_w.colors::bit(10)) + v_w.pigments >= 10 THEN RAISE EXCEPTION 'No pigments left'; END IF;
  v_cost := public.wonder_pigment_cost(p_wonder);
  v_gold := (v_cost->>'gold')::int; v_tix := (v_cost->>'tickets')::int;
  IF COALESCE(v_prof.gold_balance, 0) < v_gold THEN RAISE EXCEPTION 'Not enough gold'; END IF;
  IF COALESCE(v_prof.tickets, 0) < v_tix THEN RAISE EXCEPTION 'Not enough tickets'; END IF;
  UPDATE public.profiles SET gold_balance = gold_balance - v_gold, tickets = tickets - v_tix WHERE id = v_uid;
  UPDATE public.user_wonders SET pigments = pigments + 1 WHERE user_id = v_uid AND wonder_id = p_wonder;
  RETURN jsonb_build_object('pigments', v_w.pigments + 1, 'gold', v_gold, 'tickets', v_tix);
END $$;

REVOKE ALL ON FUNCTION public.wonder_pigment_cost(text), public.buy_pigment(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wonder_pigment_cost(text), public.buy_pigment(text) TO authenticated;
