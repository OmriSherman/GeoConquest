// One-off: builds supabase/migrations/20261107000000_daily_sales.sql.
// Daily 50% sale, NO item list to maintain: the server picks from what the shop already has:
//   avatars  = game_config rows 'avatar.price.<id>' (every priced avatar; new avatars join automatically)
//   conq     = those with 'avatar.conq.<id>' = 1        (seeded below for today's Conqueror avatars)
//   skipped  = 'avatar.nosale.<id>' = 1                  (tier-2/3, level-locked, quest/chest/mythic: seeded below)
//   flags    = country flags built from the countries table; countries = the countries table (price formula).
// This script only seeds the conq / nosale flags for the avatars that exist today (from app/lib/avatarData.ts).
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const root = path.join(__dirname, '..', 'supabase', 'migrations');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');

const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'lib', 'avatarData.ts'), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const mod = { exports: {} };
const stubs = { './gameConfig': { cfg: (k, f) => f ?? 0 }, './dailyChest': { CHEST_AVATARS: [] } };
new Function('require', 'module', 'exports', js)((p) => { if (!stubs[p]) throw new Error('unexpected import ' + p); return stubs[p]; }, mod, mod.exports);
const { CUSTOM_AVATARS } = mod.exports;
const NOT_BUYABLE = new Set(['png_angry_man', 'png_osi_boi', 'png_freegle', 'png_euro_bro', 'png_triboi', 'png_divine_high_king', 'png_divine_high_queen', 'png_world_ender', 'png_rotten_crown', 'png_meme_relic_frog']);
const buyable = (a) => a.price > 0 && !a.questOnly && !a.cosmetic && !a.requiresId && !a.requiresLevel && !NOT_BUYABLE.has(a.key) && !/Mythic|Daily Chest/.test(a.culture || '');
const conq = CUSTOM_AVATARS.filter(a => buyable(a) && a.isPremiumSubscription).map(a => a.key);
const nosale = CUSTOM_AVATARS.filter(a => !buyable(a)).map(a => a.key);
if (!conq.length) throw new Error('no conq avatars found');

const shop = read('20260928000000_server_priced_shop.sql');
const sales = read('20261106000000_shop_sales.sql');
function slice(text, a, b) { const i = text.indexOf(a); if (i < 0) throw new Error('missing ' + a); const j = b ? text.indexOf(b, i) : text.length; if (j < 0) throw new Error('missing ' + b); return text.slice(i, j); }
function patch(fn, from, to) { if (!fn.includes(from)) throw new Error('patch target missing: ' + from); return fn.replace(from, () => to); }

let avatar = slice(sales, 'CREATE OR REPLACE FUNCTION public.purchase_avatar_item(', 'CREATE OR REPLACE FUNCTION public.purchase_quiz_upgrade(');
avatar = patch(avatar, "  -- 3) last resort",
  "  -- 2b) country flags (regional-indicator emoji) have no config row: server price = shop.flag.country_price (default 1000, same as the app)\n" +
  "  IF v_expected_cost IS NULL AND p_item_type = 'flag' AND char_length(p_item_id) = 2 AND ascii(substr(p_item_id, 1, 1)) BETWEEN 127462 AND 127487 THEN\n" +
  "    v_expected_cost := cfg('shop.flag.country_price', 1000)::integer;\n  END IF;\n\n  -- 3) last resort");
let country = slice(shop, 'CREATE OR REPLACE FUNCTION public.purchase_country(', '-- ── purchase_countries');
country = patch(country, "  v_price := GREATEST(cfg('shop.country.min', 20), CEIL(v_area * cfg('shop.country.area_factor', 0.01)))::INTEGER;",
  "  v_price := GREATEST(cfg('shop.country.min', 20), CEIL(v_area * cfg('shop.country.area_factor', 0.01)))::INTEGER;\n  v_price := private.sale_price(v_price, 'country:' || p_country_code);   -- Feature 10 sale");
let countries = slice(shop, 'CREATE OR REPLACE FUNCTION public.purchase_countries(', '-- ── purchase_quiz_upgrade');
countries = patch(countries, "SELECT c.cca2, GREATEST(cfg('shop.country.min', 20), CEIL(c.area * cfg('shop.country.area_factor', 0.01)))::INTEGER AS price",
  "SELECT c.cca2, private.sale_price(GREATEST(cfg('shop.country.min', 20), CEIL(c.area * cfg('shop.country.area_factor', 0.01)))::INTEGER, 'country:' || c.cca2) AS price");

const q = (x) => "'" + String(x).replace(/'/g, "''") + "'";
const seed = [
  ...conq.map(k => `  ('avatar.conq.${k}', 1, 'Sales', 'Conqueror-only avatar (the daily Conqueror sale picks from these)', 0, 1)`),
  ...nosale.map(k => `  ('avatar.nosale.${k}', 1, 'Sales', 'Never on the daily sale (tier 2/3, level-locked, quest / chest / mythic)', 0, 1)`),
];

const head = `-- Feature 10: Events - part 3: the DAILY 50% shop sale. RUN AFTER 20261105 and 20261106.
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
${seed.join(',\n')}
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
`;
const out = (head + avatar + country + countries + "\nREVOKE ALL ON FUNCTION public.purchase_countries(text[]) FROM PUBLIC;\nGRANT EXECUTE ON FUNCTION public.purchase_countries(text[]) TO authenticated;\nNOTIFY pgrst, 'reload schema';\n").replace(/\n/g, '\r\n');
fs.writeFileSync(path.join(root, '20261107000000_daily_sales.sql'), out);
console.log('written', out.length, '| conq:', conq.length, '| nosale:', nosale.length);
