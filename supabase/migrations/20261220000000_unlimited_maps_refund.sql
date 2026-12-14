-- Unlimited Maps refunds: a refunded purchase takes the unlock away again (back to the 5-map limit),
-- a reversed refund gives it back. Called only by the revenuecat-webhook edge function (service role).
-- The receipt row stays, so the same transaction can never be granted twice by grant_iap_purchase.
-- Find refunded buyers: select user_id, refunded_at from iap_purchase_receipts where refunded_at is not null;
-- Safe to re-run. Needs 20261201000000_iap_store.sql first.

ALTER TABLE public.iap_purchase_receipts ADD COLUMN IF NOT EXISTS refunded_at timestamptz;

CREATE OR REPLACE FUNCTION public.set_unlimited_maps_owned(p_user uuid, p_owned boolean)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user) THEN
    RETURN jsonb_build_object('ignored', 'no such user');
  END IF;
  IF p_owned THEN
    INSERT INTO public.user_unlocked_items(user_id, item_type, item_id)
    VALUES (p_user, 'flag', 'upgrade_infinite_maps') ON CONFLICT DO NOTHING;
    UPDATE public.iap_purchase_receipts SET refunded_at = NULL
     WHERE user_id = p_user AND product_id = 'unlimited_maps';
  ELSE
    DELETE FROM public.user_unlocked_items
     WHERE user_id = p_user AND item_type = 'flag' AND item_id = 'upgrade_infinite_maps';
    UPDATE public.iap_purchase_receipts SET refunded_at = now()
     WHERE user_id = p_user AND product_id = 'unlimited_maps' AND refunded_at IS NULL;
  END IF;
  RETURN jsonb_build_object('user', p_user, 'owned', p_owned);
END
$$;
REVOKE ALL ON FUNCTION public.set_unlimited_maps_owned(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_unlimited_maps_owned(uuid, boolean) TO service_role;
