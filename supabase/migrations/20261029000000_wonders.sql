-- Feature 12 (Endgame: Wonders). RUN AFTER 20260927000000_game_config.sql and 20260928000000_server_priced_shop.sql (level_from_xp).
--
--   user_wonders             one row per player+wonder: colors = bitmask (bit i = layer i unlocked), pigments = bought but not yet applied
--   buy_pigment(wonder)      gate (level + all countries), only the ACTIVE wonder, consumes gold + tickets, banks one pigment
--   apply_pigment(wonder)    spends a pigment, picks a random LOCKED colour on the server, completes the wonder at 10/10
--   wonder_pigment_cost(w)   {gold, tickets} for the player's next pigment of that wonder
-- Wonders are played in the order below; a wonder is "active" once the previous one is completed.
-- All numbers are in game_config (dashboard). To test, lower wonders.level_required / wonders.countries_required.

CREATE TABLE IF NOT EXISTS public.user_wonders (
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wonder_id    text NOT NULL,
  colors       integer NOT NULL DEFAULT 0 CHECK (colors BETWEEN 0 AND 1023),
  pigments     integer NOT NULL DEFAULT 0 CHECK (pigments >= 0),
  completed_at timestamptz,
  PRIMARY KEY (user_id, wonder_id)
);
ALTER TABLE public.user_wonders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_wonders FROM anon, authenticated;
GRANT SELECT ON public.user_wonders TO authenticated;
DROP POLICY IF EXISTS "own wonders" ON public.user_wonders;
CREATE POLICY "own wonders" ON public.user_wonders FOR SELECT TO authenticated USING (user_id = auth.uid());

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('wonders.level_required',     100,    'Wonders', 'Level needed to unlock Wonders',                         1, 1000),
  ('wonders.countries_required', 250,    'Wonders', 'Owned countries needed to unlock Wonders',               0, 1000),
  ('wonders.gold_base',          25000,  'Wonders', 'Gold for the first pigment of the first wonder',         0, 100000000),
  ('wonders.tickets_base',       5,      'Wonders', 'Tickets for the first pigment of the first wonder',      0, 100000),
  ('wonders.wonder_growth_pct',  15,     'Wonders', 'Cost increase (%) per wonder after the first',           0, 1000),
  ('wonders.pigment_growth_pct', 10,     'Wonders', 'Cost increase (%) per pigment already bought in a wonder', 0, 1000)
ON CONFLICT (key) DO NOTHING;

-- play order (index = difficulty step); keep in sync with scripts/wonders/wonders.json
CREATE OR REPLACE FUNCTION public.wonder_order() RETURNS text[] LANGUAGE sql IMMUTABLE AS $$
  SELECT ARRAY['taj-mahal','christ-redeemer','angkor-wat','ha-long-bay','great-wall','machu-picchu','petra','colosseum','great-pyramid','victoria-falls'];
$$;

CREATE OR REPLACE FUNCTION public.wonder_pigment_cost(p_wonder text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_idx int; v_bought int := 0; v_w public.user_wonders; v_f numeric;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_idx := array_position(public.wonder_order(), p_wonder);
  IF v_idx IS NULL THEN RAISE EXCEPTION 'Unknown wonder'; END IF;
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
  v_w public.user_wonders; v_cost jsonb; v_gold int; v_tix int; v_owned int; i int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_idx := array_position(v_order, p_wonder);
  IF v_idx IS NULL THEN RAISE EXCEPTION 'Unknown wonder'; END IF;
  SELECT * INTO v_prof FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF public.level_from_xp(COALESCE(v_prof.xp, 0)) < cfg('wonders.level_required', 100) THEN RAISE EXCEPTION 'Level too low'; END IF;
  SELECT count(*) INTO v_owned FROM public.owned_countries WHERE user_id = v_uid;
  IF v_owned < cfg('wonders.countries_required', 250) THEN RAISE EXCEPTION 'Not enough countries'; END IF;
  -- only the active wonder: every earlier wonder must be completed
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

CREATE OR REPLACE FUNCTION public.apply_pigment(p_wonder text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_w public.user_wonders; v_locked int[]; v_layer int; v_colors int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO v_w FROM public.user_wonders WHERE user_id = v_uid AND wonder_id = p_wonder FOR UPDATE;
  IF NOT FOUND OR v_w.pigments < 1 OR v_w.completed_at IS NOT NULL THEN RAISE EXCEPTION 'No pigment to apply'; END IF;
  SELECT array_agg(b) INTO v_locked FROM generate_series(0, 9) b WHERE (v_w.colors & (1 << b)) = 0;
  IF v_locked IS NULL THEN RAISE EXCEPTION 'Wonder already full'; END IF;
  v_layer := v_locked[1 + floor(random() * array_length(v_locked, 1))::int];
  v_colors := v_w.colors | (1 << v_layer);
  UPDATE public.user_wonders SET colors = v_colors, pigments = pigments - 1,
    completed_at = CASE WHEN v_colors = 1023 THEN now() ELSE NULL END
  WHERE user_id = v_uid AND wonder_id = p_wonder;
  RETURN jsonb_build_object('layer', v_layer, 'colors', v_colors, 'completed', v_colors = 1023);
END $$;

REVOKE ALL ON FUNCTION public.wonder_pigment_cost(text), public.buy_pigment(text), public.apply_pigment(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wonder_pigment_cost(text), public.buy_pigment(text), public.apply_pigment(text) TO authenticated;
