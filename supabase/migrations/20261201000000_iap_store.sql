-- IAP Store: one server-side catalog + one idempotent grant RPC for real-money consumables / one-time unlocks.
--   gold packs (gold_t1..t3), ticket packs (tickets_t1..t3), unlimited maps (unlimited_maps, non-consumable).
-- Mythic chest keeps its own RPC (grant_mythic_chest_purchase); Conqueror is granted by the RevenueCat webhook.
-- The amounts live HERE, not in the app. Edit the seed rows below to match the products you create in the stores.
-- NOTE: transaction_id comes from the client (same trust level as the mythic chest RPC). It stops double grants and
--   wrong amounts, but it is not a store-side receipt check; gold_balance is still directly writable (see Feature 5).
-- Safe to re-run. The app falls back to the old client-side grant if this migration is missing.

CREATE TABLE IF NOT EXISTS public.iap_products (
  product_id text PRIMARY KEY,
  kind       text NOT NULL CHECK (kind IN ('gold', 'tickets', 'unlimited_maps')),
  amount     integer NOT NULL DEFAULT 0,
  active     boolean NOT NULL DEFAULT true
);
ALTER TABLE public.iap_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.iap_products FROM PUBLIC, anon, authenticated;

INSERT INTO public.iap_products(product_id, kind, amount) VALUES
  ('gold_t1',        'gold',           20000),
  ('gold_t2',        'gold',          140000),
  ('gold_t3',        'gold',          500000),
  ('tickets_t1',     'tickets',            15),
  ('tickets_t2',     'tickets',            40),
  ('tickets_t3',     'tickets',          150),
  ('unlimited_maps', 'unlimited_maps',     0)
ON CONFLICT (product_id) DO NOTHING;

-- iap_purchase_receipts.granted_kind is free text, nothing to alter.

CREATE OR REPLACE FUNCTION public.grant_iap_purchase(p_transaction_id text, p_store text, p_product_id text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  prod public.iap_products%ROWTYPE;
  n integer := 0;
  bonus integer := 0;
  amt integer;
  res jsonb;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_transaction_id IS NULL OR length(trim(p_transaction_id)) = 0 THEN RAISE EXCEPTION 'Missing transaction id'; END IF;
  IF p_store NOT IN ('ios', 'android') THEN RAISE EXCEPTION 'Invalid store'; END IF;
  SELECT * INTO prod FROM public.iap_products WHERE product_id = p_product_id AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invalid product'; END IF;

  INSERT INTO public.iap_purchase_receipts(transaction_id, user_id, store, product_id, granted_kind)
  VALUES (p_transaction_id, uid, p_store, p_product_id, prod.kind)
  ON CONFLICT (transaction_id) DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;

  IF n > 0 THEN
    IF prod.kind = 'gold' THEN
      SELECT COALESCE(MAX(bonus_gold_pct), 0) INTO bonus FROM public.events
       WHERE kind = 'sale' AND NOT cancelled AND now() BETWEEN starts_at AND ends_at;
      amt := round(prod.amount * (1 + bonus / 100.0));
      UPDATE public.profiles SET gold_balance = COALESCE(gold_balance, 0) + amt WHERE id = uid;
    ELSIF prod.kind = 'tickets' THEN
      amt := prod.amount;
      UPDATE public.profiles SET tickets = COALESCE(tickets, 0) + amt WHERE id = uid;
    ELSE
      amt := 0;
      -- same item the level-100 gold upgrade writes; the app already honours it as "infinite maps"
      INSERT INTO public.user_unlocked_items(user_id, item_type, item_id)
      VALUES (uid, 'flag', 'upgrade_infinite_maps') ON CONFLICT DO NOTHING;
    END IF;
  END IF;

  SELECT jsonb_build_object('granted', n > 0, 'kind', prod.kind, 'amount', COALESCE(amt, 0),
                            'gold_balance', gold_balance, 'tickets', tickets)
    INTO res FROM public.profiles WHERE id = uid;
  RETURN res;
END
$$;
REVOKE ALL ON FUNCTION public.grant_iap_purchase(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grant_iap_purchase(text, text, text) TO authenticated;
