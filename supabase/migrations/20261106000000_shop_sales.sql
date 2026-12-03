-- Feature 10: Events - part 2: shop sales. RUN AFTER 20261105000000_events.sql.
-- A sale is an events row (kind 'sale', target, discount_pct, optional bonus_gold_pct for real-money gold packs).
-- Targets: avatars | avatar:<id> | tickets | upgrades | potions. The SERVER applies the discount when it prices a purchase, so it
-- cannot be faked; the app only displays the sale price. Best discount wins when several sales match an item.
-- Not covered yet: countries, crates (open_crate) - they keep their normal prices.
-- Safe to re-run.

CREATE OR REPLACE FUNCTION private.sale_pct(VARIADIC p_targets text[]) RETURNS integer
  LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT COALESCE(max(discount_pct), 0) FROM public.events
  WHERE kind = 'sale' AND NOT cancelled AND target = ANY (p_targets) AND now() >= starts_at AND now() < ends_at
$$;

CREATE OR REPLACE FUNCTION private.sale_price(p_price integer, VARIADIC p_targets text[]) RETURNS integer
  LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT CASE WHEN private.sale_pct(VARIADIC p_targets) = 0 THEN p_price
    ELSE GREATEST(1, round(p_price * (100 - private.sale_pct(VARIADIC p_targets)) / 100.0)::integer) END
$$;
GRANT EXECUTE ON FUNCTION private.sale_pct(text[]), private.sale_price(integer, text[]) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.purchase_avatar_item(p_item_type text, p_item_id text, p_cost integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_current_gold INTEGER;
  v_xp BIGINT;
  v_is_conquerer BOOLEAN;
  v_expected_cost INTEGER;
  v_price INTEGER;
  v_level_req INTEGER;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_item_type NOT IN ('avatar', 'flag') THEN RAISE EXCEPTION 'Invalid item type'; END IF;
  IF p_item_type = 'avatar' AND p_item_id = ANY (ARRAY[
    'png_angry_man','png_osi_boi','png_freegle','png_euro_bro','png_triboi',
    'png_divine_high_king','png_divine_high_queen','png_world_ender',
    'png_rotten_crown','png_meme_relic_frog'
  ]) THEN RAISE EXCEPTION 'Quest reward items cannot be purchased'; END IF;

  -- 1) price + level from game_config
  IF p_item_type = 'flag' AND p_item_id LIKE 'upgrade\_%' THEN
    SELECT value::integer INTO v_expected_cost FROM public.game_config WHERE key = 'shop.upgrade.' || substr(p_item_id, 9);
    v_level_req := CASE p_item_id
      WHEN 'upgrade_nightmare'     THEN cfg('level.dark_scroll', 33)
      WHEN 'upgrade_infinite_maps' THEN cfg('level.infinite_maps', 100)
      ELSE 0 END;
  ELSE
    SELECT value::integer INTO v_expected_cost FROM public.game_config WHERE key = 'avatar.price.' || p_item_id;
    v_level_req := cfg('avatar.level.' || p_item_id, 0);
  END IF;

  -- 2) fall back to the older server-side tables if there is no config row
  IF v_expected_cost IS NULL AND p_item_type = 'avatar' THEN
    SELECT price INTO v_expected_cost FROM public.daily_chest_avatars WHERE avatar_id = p_item_id;
  END IF;
  IF v_expected_cost IS NULL AND p_item_type = 'flag' THEN
    v_expected_cost := CASE p_item_id
      WHEN 'upgrade_capitals'         THEN 2000
      WHEN 'upgrade_borders'          THEN 2000
      WHEN 'upgrade_nightmare'        THEN 66666
      WHEN 'upgrade_infinite_maps'    THEN 50000
      WHEN 'upgrade_millionaire_skip' THEN 30000
      WHEN 'upgrade_border_draw'      THEN 50000
    END;
  END IF;

  -- 3) last resort (unlisted item): trust a positive client price, as before
  IF v_expected_cost IS NULL THEN
    IF p_cost IS NULL OR p_cost <= 0 THEN RAISE EXCEPTION 'Invalid price'; END IF;
    v_price := p_cost;
  ELSE
    -- Feature 10: sale on upgrades / avatars (price is server-side, so the discount is too)
    v_price := private.sale_price(v_expected_cost, CASE WHEN p_item_type = 'flag' AND p_item_id LIKE 'upgrade%' THEN 'upgrades' ELSE 'avatars' END, 'avatar:' || p_item_id);
  END IF;
  IF v_price <= 0 THEN RAISE EXCEPTION 'Invalid price'; END IF;

  SELECT gold_balance, COALESCE(xp, 0), COALESCE(is_conquerer, FALSE) INTO v_current_gold, v_xp, v_is_conquerer
  FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF v_current_gold IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;

  IF v_level_req > 0 AND public.level_from_xp(v_xp) < v_level_req THEN
    RAISE EXCEPTION 'Level % required', v_level_req;
  END IF;
  IF p_item_type = 'avatar' AND p_item_id = ANY (ARRAY[
    'png_nana','png_piga','png_demon','png_apple_a_day','png_glitched_jester'
  ]) AND NOT v_is_conquerer THEN RAISE EXCEPTION 'Conqueror subscription required for this avatar'; END IF;
  IF v_current_gold < v_price THEN RAISE EXCEPTION 'Insufficient gold'; END IF;
  IF EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = v_user_id AND item_type = p_item_type AND item_id = p_item_id) THEN
    RAISE EXCEPTION 'Item already unlocked';
  END IF;

  UPDATE public.profiles SET gold_balance = gold_balance - v_price WHERE id = v_user_id;
  PERFORM set_config('app.avatar_shop_grant', 'on', true);
  INSERT INTO public.user_unlocked_items(user_id, item_type, item_id) VALUES (v_user_id, p_item_type, p_item_id);
  PERFORM set_config('app.avatar_shop_grant', 'off', true);
  RETURN TRUE;
END;
$function$;

CREATE OR REPLACE FUNCTION public.purchase_quiz_upgrade(p_new_turns integer, p_cost integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_current_gold INTEGER;
  v_current_turns INTEGER;
  v_xp BIGINT;
  v_price INTEGER;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_new_turns NOT IN (20, 30) THEN RAISE EXCEPTION 'Unknown upgrade'; END IF;
  v_price := cfg('shop.quiz_turns.' || p_new_turns, CASE p_new_turns WHEN 20 THEN 2000 ELSE 5000 END)::INTEGER;
  v_price := private.sale_price(v_price, 'upgrades');

  SELECT gold_balance, max_quiz_turns, COALESCE(xp, 0) INTO v_current_gold, v_current_turns, v_xp
  FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF v_current_gold IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;

  IF p_new_turns = 30 AND public.level_from_xp(v_xp) < cfg('level.expedition30', 25) THEN
    RAISE EXCEPTION 'Level % required', cfg('level.expedition30', 25)::INTEGER;
  END IF;
  IF v_current_turns >= p_new_turns THEN RAISE EXCEPTION 'Upgrade already owned or surpassed'; END IF;
  IF v_current_gold < v_price THEN RAISE EXCEPTION 'Insufficient gold'; END IF;

  UPDATE public.profiles
  SET gold_balance = gold_balance - v_price, max_quiz_turns = p_new_turns
  WHERE id = v_user_id;
  RETURN TRUE;
END;
$function$;

CREATE OR REPLACE FUNCTION public.purchase_tickets(p_amount integer)
 RETURNS TABLE(new_gold integer, new_tickets integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID := auth.uid();
  v_price INTEGER;
  v_gold INTEGER;
  v_tickets INTEGER;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_price := CASE p_amount
    WHEN 1 THEN cfg('shop.ticket.price', 500)
    WHEN 5 THEN cfg('shop.ticket_pack.price', 2200)
  END::INTEGER;
  IF v_price IS NULL OR v_price <= 0 THEN RAISE EXCEPTION 'Unknown ticket pack'; END IF;
  v_price := private.sale_price(v_price, 'tickets');

  SELECT COALESCE(gold_balance, 0), COALESCE(tickets, 0) INTO v_gold, v_tickets
  FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF v_gold < v_price THEN RAISE EXCEPTION 'Insufficient gold'; END IF;

  UPDATE public.profiles SET gold_balance = v_gold - v_price, tickets = v_tickets + p_amount WHERE id = v_user_id;
  RETURN QUERY SELECT v_gold - v_price, v_tickets + p_amount;
END;
$function$;
REVOKE ALL ON FUNCTION public.purchase_tickets(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_tickets(integer) TO authenticated;

CREATE OR REPLACE FUNCTION private.purchase_regular_potion(p_kind text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 uid uuid := auth.uid();
 price integer;
 balance integer;
 total_xp integer;
 player_level integer := 1;
 remaining_xp integer;
 needed integer;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
 IF p_kind NOT IN ('gold_potion','xp_potion') THEN RAISE EXCEPTION 'Invalid potion'; END IF;

 SELECT gold_balance, xp INTO balance, total_xp FROM public.profiles WHERE id = uid FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;

 remaining_xp := greatest(coalesce(total_xp, 0), 0);
 LOOP
  needed := round(100 * power(player_level::numeric, 0.807))::integer;
  EXIT WHEN remaining_xp < needed;
  remaining_xp := remaining_xp - needed;
  player_level := player_level + 1;
 END LOOP;

 price := CASE p_kind
  WHEN 'gold_potion' THEN 500 + player_level * 10
  WHEN 'xp_potion' THEN 1000 + player_level * 20
 END;
 price := private.sale_price(price, 'potions');

 IF balance < price THEN RAISE EXCEPTION 'Insufficient gold'; END IF;
 UPDATE public.profiles SET gold_balance = gold_balance - price WHERE id = uid;
 INSERT INTO public.user_potions(user_id, kind, duration, quantity, boost_percent)
 VALUES(uid, p_kind, 3, 1, 50)
 ON CONFLICT(user_id, kind, duration) DO UPDATE SET quantity = public.user_potions.quantity + 1, boost_percent = 50;
END
$$;


REVOKE ALL ON FUNCTION public.purchase_tickets(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_tickets(integer) TO authenticated;
NOTIFY pgrst, 'reload schema';
