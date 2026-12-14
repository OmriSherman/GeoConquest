-- Feature 10: Events - part 3: the DAILY 50% shop sale. RUN AFTER 20261105 and 20261106.
-- Every UTC day the server puts on sale (events kind 'sale', source 'auto', discount event.sale_pct = 50%):
--   1 regular avatar, 1 Conqueror-only avatar, 3 country flags, 2 countries priced <= event.sale_country_max (14,000).
-- NOTHING TO MAINTAIN: the server picks from what the shop already has -
--   avatars  = every game_config row 'avatar.price.<id>' (a new avatar with a price row joins the rotation by itself)
--   Conqueror avatars = rows 'avatar.conq.<id>' = 1 (add this row for a new Conqueror-only avatar)
--   never on sale     = rows 'avatar.nosale.<id>' = 1 (tier 2/3, level-locked, quest/chest/mythic avatars; seeded below for the current ones)
--   flags = the country flags of the countries table, countries = the countries table. Both need no rows at all.
-- Never the same item two days in a row. Country flags are now priced by the server too (shop.flag.country_price, default 1000).
-- Replaces the weekly random sale: event.sale_auto is set to 0 (sales on tickets / upgrades / potions can still be added in the dashboard).
-- Safe to re-run.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('event.sale_pct',         50,    'Events', 'Discount (%) of the daily item sale (0 = no daily sale)', 0, 90),
  ('event.sale_country_max', 14000, 'Events', 'Countries priced above this are never put on the daily sale', 0, 10000000),
  ('event.sale_n_avatar',    1,     'Events', 'Regular avatars on the daily sale', 0, 10),
  ('event.sale_n_conq',      1,     'Events', 'Conqueror-only avatars on the daily sale', 0, 10),
  ('event.sale_n_flag',      3,     'Events', 'Country flags on the daily sale', 0, 10),
  ('event.sale_n_country',   2,     'Events', 'Countries on the daily sale', 0, 10),
  ('shop.flag.country_price', 1000, 'Shop',   'Price of a country flag', 0, 10000000)
ON CONFLICT (key) DO NOTHING;
UPDATE public.game_config SET value = 0, description = 'Weekly random sale on tickets/upgrades/potions (replaced by the daily item sale; 0 = off)' WHERE key = 'event.sale_auto';

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('avatar.conq.png_nana', 1, 'Sales', 'Conqueror-only avatar (the daily Conqueror sale picks from these)', 0, 1),
  ('avatar.conq.png_piga', 1, 'Sales', 'Conqueror-only avatar (the daily Conqueror sale picks from these)', 0, 1),
  ('avatar.conq.png_demon', 1, 'Sales', 'Conqueror-only avatar (the daily Conqueror sale picks from these)', 0, 1),
  ('avatar.conq.png_apple_a_day', 1, 'Sales', 'Conqueror-only avatar (the daily Conqueror sale picks from these)', 0, 1),
  ('avatar.conq.png_glitched_jester', 1, 'Sales', 'Conqueror-only avatar (the daily Conqueror sale picks from these)', 0, 1),
  ('avatar.nosale.png_explorer_male', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_explorer_female', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_explorer_dog', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_explorer_cat', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.svg_froglord', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.svg_lord_frog', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.svg_monke', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.svg_monk', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.svg_joosh', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.svg_oh_my_josh', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_incredible_lady', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_dayum_gurl', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_cheezus', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_lich', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_plague_doctor', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_skull', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_lmao', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_lmfao', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_grim_reaper', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_npc', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_doge', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_shocked_hamster', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_voodoo_doll', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_soul_jar', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_doomscroll_skull', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_cursed_usb_idol', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_cat_knight', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_rotten_crown', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_meme_relic_frog', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_angry_man', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_osi_boi', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_freegle', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_euro_bro', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_triboi', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_void_eye', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_beast_mark', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_divine_high_king', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_divine_high_queen', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_cosmic_armor', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_world_ender', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_void_herald', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_atlas_titan', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_eternal_emperor', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_void_ascendant', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_crucible', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_penguin_admiral', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_bear_berserker', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_doom_paladin', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_siege_lord', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_sorceress', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_farewell', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_cold_judgment', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_worldbreaker_empress', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_storm_navigator', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_mapless_heroine', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_mapless_hero', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_longitude_ronin', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_meridian_oracle', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_border_phantom', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_cosmic_pigeon', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_globe_eater', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1),
  ('avatar.nosale.png_conquest_frog', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION private.ensure_day_sales() RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_day date := (now() AT TIME ZONE 'UTC')::date;
  v_s timestamptz := v_day::timestamp AT TIME ZONE 'UTC';
  v_e timestamptz := (v_day + 1)::timestamp AT TIME ZONE 'UTC';
  v_pct integer := cfg('event.sale_pct', 50)::integer;
  v_cmax numeric := cfg('event.sale_country_max', 14000);
BEGIN
  IF v_pct <= 0 THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE kind = 'sale' AND source = 'auto' AND note = 'daily' AND starts_at = v_s) THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('events_day'));
  IF EXISTS (SELECT 1 FROM public.events WHERE kind = 'sale' AND source = 'auto' AND note = 'daily' AND starts_at = v_s) THEN RETURN; END IF;

  -- avatars: every priced avatar; Conqueror ones separately; not tier / quest / level-locked ones; not on yesterday's sale
  INSERT INTO public.events(kind, target, discount_pct, starts_at, ends_at, source, note)
  SELECT 'sale', 'avatar:' || r.id, v_pct, v_s, v_e, 'auto', 'daily' FROM (
    SELECT a.id, a.conq, row_number() OVER (PARTITION BY a.conq ORDER BY random()) AS rn FROM (
      SELECT substr(g.key, 14) AS id, EXISTS (SELECT 1 FROM public.game_config c WHERE c.key = 'avatar.conq.' || substr(g.key, 14) AND c.value = 1) AS conq
      FROM public.game_config g
      WHERE g.key LIKE 'avatar.price.%' AND g.value > 0
        AND NOT EXISTS (SELECT 1 FROM public.game_config n WHERE n.key = 'avatar.nosale.' || substr(g.key, 14) AND n.value = 1)
        AND NOT EXISTS (SELECT 1 FROM public.events y WHERE y.kind = 'sale' AND y.note = 'daily' AND y.target = 'avatar:' || substr(g.key, 14) AND y.starts_at >= v_s - interval '1 day' AND y.starts_at < v_s)
    ) a
  ) r
  WHERE (NOT r.conq AND r.rn <= cfg('event.sale_n_avatar', 1)) OR (r.conq AND r.rn <= cfg('event.sale_n_conq', 1));

  -- flags: the country flag emoji of a random country (regional indicators from the 2-letter code), not on yesterday's sale
  INSERT INTO public.events(kind, target, discount_pct, starts_at, ends_at, source, note)
  SELECT 'sale', 'avatar:' || f.flag, v_pct, v_s, v_e, 'auto', 'daily' FROM (
    SELECT chr(127397 + ascii(substr(c.cca2, 1, 1))) || chr(127397 + ascii(substr(c.cca2, 2, 1))) AS flag, row_number() OVER (ORDER BY random()) AS rn
    FROM public.countries c
    WHERE char_length(c.cca2) = 2
  ) f
  WHERE f.rn <= cfg('event.sale_n_flag', 3)
    AND NOT EXISTS (SELECT 1 FROM public.events y WHERE y.kind = 'sale' AND y.note = 'daily' AND y.target = 'avatar:' || f.flag AND y.starts_at >= v_s - interval '1 day' AND y.starts_at < v_s);

  -- countries, not the expensive ones
  INSERT INTO public.events(kind, target, discount_pct, starts_at, ends_at, source, note)
  SELECT 'sale', 'country:' || cca2, v_pct, v_s, v_e, 'auto', 'daily' FROM (
    SELECT c.cca2, row_number() OVER (ORDER BY random()) AS rn
    FROM public.countries c
    WHERE c.area IS NOT NULL
      AND GREATEST(cfg('shop.country.min', 20), CEIL(c.area * cfg('shop.country.area_factor', 0.01))) <= v_cmax
      AND NOT EXISTS (SELECT 1 FROM public.events y WHERE y.kind = 'sale' AND y.note = 'daily' AND y.target = 'country:' || c.cca2 AND y.starts_at >= v_s - interval '1 day' AND y.starts_at < v_s)
  ) r WHERE r.rn <= cfg('event.sale_n_country', 2);

  -- marker row so a day is only generated once
  INSERT INTO public.events(kind, target, discount_pct, starts_at, ends_at, source, note, cancelled)
  VALUES ('sale', 'day', 0, v_s, v_e, 'auto', 'daily', true);
END $$;
REVOKE ALL ON FUNCTION private.ensure_day_sales() FROM PUBLIC;

-- The reader the app calls: weekly double-rewards + the daily sale.
CREATE OR REPLACE FUNCTION public.get_active_events() RETURNS jsonb
  LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  PERFORM private.ensure_week_events();
  PERFORM private.ensure_day_sales();
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'target', target, 'multiplier', multiplier,
      'discount_pct', discount_pct, 'bonus_gold_pct', bonus_gold_pct, 'starts_at', starts_at, 'ends_at', ends_at) ORDER BY starts_at)
    FROM public.events WHERE NOT cancelled AND now() >= starts_at AND now() < ends_at), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.get_active_events() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_active_events() TO authenticated;

-- Server prices: country flags (regional-indicator emoji) and countries get the sale discount too.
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

CREATE OR REPLACE FUNCTION public.purchase_country(p_country_code text, p_cost integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_current_gold INTEGER;
  v_new_balance INTEGER;
  v_area DOUBLE PRECISION;
  v_price INTEGER;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT area INTO v_area FROM public.countries WHERE cca2 = p_country_code;
  IF v_area IS NULL THEN RAISE EXCEPTION 'Unknown country'; END IF;
  v_price := GREATEST(cfg('shop.country.min', 20), CEIL(v_area * cfg('shop.country.area_factor', 0.01)))::INTEGER;
  v_price := private.sale_price(v_price, 'country:' || p_country_code);   -- Feature 10 sale

  SELECT gold_balance INTO v_current_gold FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF v_current_gold IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF EXISTS (SELECT 1 FROM public.owned_countries WHERE user_id = v_user_id AND country_code = p_country_code) THEN
    RAISE EXCEPTION 'Country already owned';
  END IF;
  IF v_current_gold < v_price THEN RAISE EXCEPTION 'Insufficient gold'; END IF;

  v_new_balance := v_current_gold - v_price;
  UPDATE public.profiles SET gold_balance = v_new_balance WHERE id = v_user_id;
  INSERT INTO public.owned_countries (user_id, country_code) VALUES (v_user_id, p_country_code);
  RETURN v_new_balance;
END;
$function$;

CREATE OR REPLACE FUNCTION public.purchase_countries(p_codes text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID := auth.uid();
  v_gold INTEGER;
  v_total INTEGER;
  v_count INTEGER;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT gold_balance INTO v_gold FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF v_gold IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;

  CREATE TEMP TABLE _buy ON COMMIT DROP AS
    SELECT c.cca2, private.sale_price(GREATEST(cfg('shop.country.min', 20), CEIL(c.area * cfg('shop.country.area_factor', 0.01)))::INTEGER, 'country:' || c.cca2) AS price
    FROM public.countries c
    WHERE c.cca2 = ANY (p_codes)
      AND NOT EXISTS (SELECT 1 FROM public.owned_countries o WHERE o.user_id = v_user_id AND o.country_code = c.cca2);
  SELECT COALESCE(SUM(price), 0), COUNT(*) INTO v_total, v_count FROM _buy;
  IF v_count = 0 THEN RAISE EXCEPTION 'Nothing to buy'; END IF;
  IF v_gold < v_total THEN RAISE EXCEPTION 'Insufficient gold'; END IF;

  UPDATE public.profiles SET gold_balance = gold_balance - v_total WHERE id = v_user_id;
  INSERT INTO public.owned_countries (user_id, country_code) SELECT v_user_id, cca2 FROM _buy;
  RETURN jsonb_build_object('count', v_count, 'total', v_total, 'balance', v_gold - v_total);
END;
$function$;
REVOKE ALL ON FUNCTION public.purchase_countries(text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_countries(text[]) TO authenticated;


REVOKE ALL ON FUNCTION public.purchase_countries(text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_countries(text[]) TO authenticated;
NOTIFY pgrst, 'reload schema';
