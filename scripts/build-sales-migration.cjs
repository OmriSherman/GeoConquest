// One-off: builds supabase/migrations/20261106000000_shop_sales.sql from the current purchase functions,
// adding the sale discount (events kind 'sale') to the server-side price. RUN AFTER 20261105000000_events.sql.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'supabase', 'migrations');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const shop = read('20260928000000_server_priced_shop.sql');
const potion = read('20260919223319_scaled_potion_shop_prices.sql');

function slice(text, startMarker, endMarker) {
  const a = text.indexOf(startMarker);
  if (a < 0) throw new Error('missing ' + startMarker);
  const b = endMarker ? text.indexOf(endMarker, a) : text.length;
  if (b < 0) throw new Error('missing end ' + endMarker);
  return text.slice(a, b);
}
function patch(fn, from, to) {
  if (!fn.includes(from)) throw new Error('patch target missing: ' + from);
  return fn.replace(from, to);
}

let avatar = slice(shop, 'CREATE OR REPLACE FUNCTION public.purchase_avatar_item(', '-- ── purchase_country');
avatar = patch(avatar, "    v_price := v_expected_cost;\n  END IF;",
  "    -- Feature 10: sale on upgrades / avatars (price is server-side, so the discount is too)\n" +
  "    v_price := private.sale_price(v_expected_cost, CASE WHEN p_item_type = 'flag' AND p_item_id LIKE 'upgrade%' THEN 'upgrades' ELSE 'avatars' END, 'avatar:' || p_item_id);\n  END IF;");

let upgrade = slice(shop, 'CREATE OR REPLACE FUNCTION public.purchase_quiz_upgrade(', '-- ── purchase_tickets');
upgrade = patch(upgrade, "ELSE 5000 END)::INTEGER;\n", "ELSE 5000 END)::INTEGER;\n  v_price := private.sale_price(v_price, 'upgrades');\n");

let tickets = slice(shop, 'CREATE OR REPLACE FUNCTION public.purchase_tickets(', '-- ── quest verification');
tickets = patch(tickets, "RAISE EXCEPTION 'Unknown ticket pack'; END IF;\n", "RAISE EXCEPTION 'Unknown ticket pack'; END IF;\n  v_price := private.sale_price(v_price, 'tickets');\n");

let pot = slice(potion, 'CREATE OR REPLACE FUNCTION private.purchase_regular_potion(', 'REVOKE ALL');
pot = patch(pot, " END;\n\n IF balance < price", " END;\n price := private.sale_price(price, 'potions');\n\n IF balance < price");

const head = `-- Feature 10: Events - part 2: shop sales. RUN AFTER 20261105000000_events.sql.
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

`;
const grants = `
REVOKE ALL ON FUNCTION public.purchase_tickets(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_tickets(integer) TO authenticated;
NOTIFY pgrst, 'reload schema';
`;
const out = (head + avatar + upgrade + tickets + pot + grants).replace(/\n/g, '\r\n');
fs.writeFileSync(path.join(root, '20261106000000_shop_sales.sql'), out);
console.log('written', out.length);
