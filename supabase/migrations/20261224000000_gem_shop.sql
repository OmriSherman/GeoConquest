-- Gem Shop: the Shop's Countries tab becomes "Gems" once a player owns every country. RUN AFTER 20261030000000_wonders_test_mode.sql.
--
--   Materials (stackable, bulk allowed)   buy_gem_material(item, qty)
--     diamond   gemshop.diamond_gold   100,000
--     crucible  gemshop.crucible_gold   20,000
--     scroll    gemshop.scroll_tickets  66 tickets (a Dark Scroll copy used for crafting; NOT the Nightmare unlock)
-- Safe to re-run (everything is IF NOT EXISTS / ON CONFLICT / CREATE OR REPLACE).
--   A gem (Wonders pigment)  buy_pigment(wonder): 500,000 gold + 50 tickets + 3 diamonds + 1 crucible + 1 scroll
-- Both need level wonders.level_required (100) and wonders.countries_required (250) countries, as before.
-- This replaces the old rising gold+ticket price of buy_pigment everywhere (Passport now links to the Shop).

CREATE TABLE IF NOT EXISTS public.user_gem_items (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item    text NOT NULL CHECK (item IN ('diamond', 'crucible', 'scroll')),
  qty     integer NOT NULL DEFAULT 0 CHECK (qty >= 0),
  PRIMARY KEY (user_id, item)
);
ALTER TABLE public.user_gem_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_gem_items FROM anon, authenticated;
GRANT SELECT ON public.user_gem_items TO authenticated;
DROP POLICY IF EXISTS "own gem items" ON public.user_gem_items;
CREATE POLICY "own gem items" ON public.user_gem_items FOR SELECT TO authenticated USING (user_id = auth.uid());

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('gemshop.diamond_gold',  100000, 'Gem Shop', 'Gold price of one Diamond',        0, 100000000),
  ('gemshop.crucible_gold', 20000,  'Gem Shop', 'Gold price of one Crucible',       0, 100000000),
  ('gemshop.scroll_tickets', 66,    'Gem Shop', 'Ticket price of one Dark Scroll',  0, 100000),
  ('gemshop.gem_gold',      500000, 'Gem Shop', 'Gem: gold',                        0, 100000000),
  ('gemshop.gem_tickets',   50,     'Gem Shop', 'Gem: tickets',                     0, 100000),
  ('gemshop.gem_diamonds',  3,      'Gem Shop', 'Gem: Diamonds used',               0, 100),
  ('gemshop.gem_crucibles', 1,      'Gem Shop', 'Gem: Crucibles used',              0, 100),
  ('gemshop.gem_scrolls',   1,      'Gem Shop', 'Gem: Dark Scrolls used',           0, 100)
ON CONFLICT (key) DO NOTHING;

-- Level + countries gate shared by both RPCs (skipped in wonders.test_mode)
CREATE OR REPLACE FUNCTION private.assert_gem_shop(p_uid uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF cfg('wonders.test_mode', 0) = 1 THEN RETURN; END IF;
  IF public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) < cfg('wonders.level_required', 100) THEN
    RAISE EXCEPTION 'Level too low';
  END IF;
  IF (SELECT count(*) FROM public.owned_countries WHERE user_id = p_uid) < cfg('wonders.countries_required', 250) THEN
    RAISE EXCEPTION 'Not enough countries';
  END IF;
END $$;
REVOKE ALL ON FUNCTION private.assert_gem_shop(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.buy_gem_material(p_item text, p_qty integer) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_cost bigint; v_gold integer; v_tix integer; v_qty integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_item NOT IN ('diamond', 'crucible', 'scroll') THEN RAISE EXCEPTION 'Invalid item'; END IF;
  IF p_qty IS NULL OR p_qty < 1 OR p_qty > 100 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
  PERFORM private.assert_gem_shop(v_uid);
  SELECT COALESCE(gold_balance, 0), COALESCE(tickets, 0) INTO v_gold, v_tix FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF p_item = 'scroll' THEN   -- the Dark Scroll costs tickets, the others gold
    v_cost := cfg('gemshop.scroll_tickets', 66)::bigint * p_qty;
    IF v_tix < v_cost THEN RAISE EXCEPTION 'Not enough tickets'; END IF;
    UPDATE public.profiles SET tickets = tickets - v_cost WHERE id = v_uid;
  ELSE
    v_cost := cfg('gemshop.' || p_item || '_gold', 0)::bigint * p_qty;
    IF v_gold < v_cost THEN RAISE EXCEPTION 'Not enough gold'; END IF;
    UPDATE public.profiles SET gold_balance = gold_balance - v_cost WHERE id = v_uid;
  END IF;
  INSERT INTO public.user_gem_items(user_id, item, qty) VALUES (v_uid, p_item, p_qty)
  ON CONFLICT (user_id, item) DO UPDATE SET qty = public.user_gem_items.qty + EXCLUDED.qty
  RETURNING qty INTO v_qty;
  RETURN v_qty;
END $$;
REVOKE ALL ON FUNCTION public.buy_gem_material(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.buy_gem_material(text, integer) TO authenticated;

-- Flat recipe (shown by the app from game_config; kept for old callers)
CREATE OR REPLACE FUNCTION public.wonder_pigment_cost(p_wonder text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object('gold', cfg('gemshop.gem_gold', 500000)::int, 'tickets', cfg('gemshop.gem_tickets', 50)::int,
    'diamonds', cfg('gemshop.gem_diamonds', 3)::int, 'crucibles', cfg('gemshop.gem_crucibles', 1)::int, 'scrolls', cfg('gemshop.gem_scrolls', 1)::int);
$$;

CREATE OR REPLACE FUNCTION public.buy_pigment(p_wonder text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_order text[] := public.wonder_order(); v_idx int; v_prof public.profiles; v_w public.user_wonders;
  v_gold int := cfg('gemshop.gem_gold', 500000); v_tix int := cfg('gemshop.gem_tickets', 50);
  v_need jsonb := jsonb_build_object('diamond', cfg('gemshop.gem_diamonds', 3)::int, 'crucible', cfg('gemshop.gem_crucibles', 1)::int, 'scroll', cfg('gemshop.gem_scrolls', 1)::int);
  v_item text; i int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_idx := array_position(v_order, p_wonder);
  IF v_idx IS NULL THEN RAISE EXCEPTION 'Unknown wonder'; END IF;
  PERFORM private.assert_gem_shop(v_uid);
  SELECT * INTO v_prof FROM public.profiles WHERE id = v_uid FOR UPDATE;
  FOR i IN 1 .. v_idx - 1 LOOP
    IF NOT EXISTS (SELECT 1 FROM public.user_wonders WHERE user_id = v_uid AND wonder_id = v_order[i] AND completed_at IS NOT NULL) THEN
      RAISE EXCEPTION 'Wonder not active';
    END IF;
  END LOOP;
  INSERT INTO public.user_wonders(user_id, wonder_id) VALUES (v_uid, p_wonder) ON CONFLICT DO NOTHING;
  SELECT * INTO v_w FROM public.user_wonders WHERE user_id = v_uid AND wonder_id = p_wonder FOR UPDATE;
  IF v_w.completed_at IS NOT NULL OR bit_count(v_w.colors::bit(10)) + v_w.pigments >= 10 THEN RAISE EXCEPTION 'No pigments left'; END IF;
  IF COALESCE(v_prof.gold_balance, 0) < v_gold THEN RAISE EXCEPTION 'Not enough gold'; END IF;
  IF COALESCE(v_prof.tickets, 0) < v_tix THEN RAISE EXCEPTION 'Not enough tickets'; END IF;
  FOR v_item IN SELECT jsonb_object_keys(v_need) LOOP
    IF COALESCE((SELECT qty FROM public.user_gem_items WHERE user_id = v_uid AND item = v_item FOR UPDATE), 0) < (v_need->>v_item)::int THEN
      RAISE EXCEPTION 'Not enough %', v_item;
    END IF;
  END LOOP;
  FOR v_item IN SELECT jsonb_object_keys(v_need) LOOP
    UPDATE public.user_gem_items SET qty = qty - (v_need->>v_item)::int WHERE user_id = v_uid AND item = v_item;
  END LOOP;
  UPDATE public.profiles SET gold_balance = gold_balance - v_gold, tickets = tickets - v_tix WHERE id = v_uid;
  UPDATE public.user_wonders SET pigments = pigments + 1 WHERE user_id = v_uid AND wonder_id = p_wonder;
  RETURN jsonb_build_object('pigments', v_w.pigments + 1, 'gold', v_gold, 'tickets', v_tix);
END $$;

REVOKE ALL ON FUNCTION public.wonder_pigment_cost(text), public.buy_pigment(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wonder_pigment_cost(text), public.buy_pigment(text) TO authenticated;

NOTIFY pgrst, 'reload schema';
