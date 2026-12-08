-- Mascot avatars: server prices + level, and the devil ("Whatever..") is Conqueror-only.
INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('avatar.price.png_devil_unimpressed', 50000, 'Avatars & flags', 'Whatever.. (devil) price', 0, 10000000),
  ('avatar.level.png_devil_unimpressed', 60, 'Levels', 'Whatever.. (devil) minimum level', 0, 1000),
  ('avatar.price.png_pip', 3000, 'Avatars & flags', 'Pip price', 0, 10000000),
  ('avatar.price.png_madame_merchant', 4500, 'Avatars & flags', 'Madame Merchant price', 0, 10000000),
  ('avatar.price.png_captain_compass', 6000, 'Avatars & flags', 'Captain Compass price', 0, 10000000),
  ('avatar.price.png_atlas', 7500, 'Avatars & flags', 'Atlas price', 0, 10000000)
ON CONFLICT (key) DO NOTHING;

-- Same as 20261107000000_daily_sales.sql, plus png_devil_unimpressed in the Conqueror-only list.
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

  -- 2b) country flags (regional-indicator emoji) have no config row: server price = shop.flag.country_price (default 1000, same as the app)
  IF v_expected_cost IS NULL AND p_item_type = 'flag' AND char_length(p_item_id) = 2 AND ascii(substr(p_item_id, 1, 1)) BETWEEN 127462 AND 127487 THEN
    v_expected_cost := cfg('shop.flag.country_price', 1000)::integer;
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
    'png_nana','png_piga','png_demon','png_apple_a_day','png_glitched_jester','png_devil_unimpressed'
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
