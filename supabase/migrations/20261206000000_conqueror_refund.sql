-- Conqueror refunds: a refunded / charged-back purchase must end the membership and take back the unspent perks.
--   * apply_conqueror_refund()  - called by the revenuecat-webhook (CANCELLATION with cancel_reason CUSTOMER_SUPPORT)
--                                 and by the conqueror-verify edge function (server-side safety net).
--   * apply_conqueror_event()   - same as before, but an ended subscription now also drops its unopened monthly chest.
-- What can be taken back: Conqueror status, unopened chests, tickets, and optionally some gold (config below).
-- What can NOT be taken back automatically: rewards already opened/spent. conqueror_refund_count / conqueror_refunded_at
-- let you find those accounts: select id, username, conqueror_refunded_at from profiles where conqueror_refund_count > 0;
-- The lifetime bonus flags stay TRUE after a refund, so buy -> refund -> buy again never pays the bonus twice.
-- Safe to re-run. Needs 20261001000000_conqueror_webhook.sql first.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS conqueror_refund_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS conqueror_refunded_at timestamptz;

INSERT INTO public.game_config(key, value, category, description, min_value, max_value)
VALUES ('refund.lifetime_tickets_clawback', 10, 'System', 'Tickets taken back when a lifetime Conqueror purchase is refunded (never below 0).', 0, 1000)
ON CONFLICT (key) DO NOTHING;
INSERT INTO public.game_config(key, value, category, description, min_value, max_value)
VALUES ('refund.lifetime_gold_clawback', 0, 'System', 'Gold taken back when a lifetime Conqueror purchase is refunded (never below 0). Covers chest gold already opened.', 0, 100000000)
ON CONFLICT (key) DO NOTHING;
INSERT INTO public.game_config(key, value, category, description, min_value, max_value)
VALUES ('feature.rc_verify', 0, 'System', '1 = the conqueror-verify edge function re-checks every Conqueror against RevenueCat when the app opens. Flip only after RC_SECRET_KEY is set and the function is deployed.', 0, 1)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.apply_conqueror_refund(p_user uuid, p_plan text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_current_plan text;
  v_lifetime boolean;
BEGIN
  SELECT conqueror_plan INTO v_current_plan FROM public.profiles WHERE id = p_user FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ignored', 'no such user'); END IF;
  -- refund of a subscription must not touch a lifetime purchase the user also owns
  IF p_plan <> 'unlimited' AND v_current_plan = 'unlimited' THEN RETURN jsonb_build_object('ignored', 'lifetime owner'); END IF;
  v_lifetime := (p_plan = 'unlimited');

  PERFORM set_config('app.allow_conqueror_update', 'on', TRUE);
  UPDATE public.profiles SET
    is_conquerer = FALSE,
    conqueror_plan = NULL,
    conqueror_expires_at = now(),
    conqueror_refund_count = conqueror_refund_count + 1,
    conqueror_refunded_at = now(),
    -- the monthly Conqueror chest goes with the membership; for a refunded lifetime the 3 bonus chests go too
    mythic_monthly_chests = 0,
    mythic_bonus_chests = CASE WHEN v_lifetime THEN GREATEST(0, COALESCE(mythic_bonus_chests, 0) - 3) ELSE COALESCE(mythic_bonus_chests, 0) END,
    tickets = CASE WHEN v_lifetime THEN GREATEST(0, COALESCE(tickets, 0) - cfg('refund.lifetime_tickets_clawback', 10)::int) ELSE tickets END,
    gold_balance = CASE WHEN v_lifetime THEN GREATEST(0, COALESCE(gold_balance, 0) - cfg('refund.lifetime_gold_clawback', 0)::bigint) ELSE gold_balance END
  WHERE id = p_user;
  UPDATE public.profiles SET mythic_chests = COALESCE(mythic_bonus_chests, 0) WHERE id = p_user;
  RETURN jsonb_build_object('user', p_user, 'refunded', TRUE, 'plan', p_plan);
END;
$function$;
REVOKE ALL ON FUNCTION public.apply_conqueror_refund(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_conqueror_refund(uuid, text) TO service_role;

-- apply_conqueror_event: identical to 20261001000000, except an ended subscription also removes the unopened monthly chest.
CREATE OR REPLACE FUNCTION public.apply_conqueror_event(p_user uuid, p_plan text, p_active boolean, p_expires timestamptz)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_bonus_claimed boolean;
  v_current_plan text;
BEGIN
  IF p_plan NOT IN ('unlimited', 'monthly') THEN RAISE EXCEPTION 'Invalid conqueror plan'; END IF;
  SELECT COALESCE(conqueror_lifetime_bonus_claimed, FALSE), conqueror_plan INTO v_bonus_claimed, v_current_plan
  FROM public.profiles WHERE id = p_user FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ignored', 'no such user'); END IF;

  PERFORM set_config('app.allow_conqueror_update', 'on', TRUE);
  IF p_active THEN
    IF p_plan = 'unlimited' THEN
      UPDATE public.profiles SET
        is_conquerer = TRUE, conqueror_plan = 'unlimited', conqueror_expires_at = NULL,
        tickets = COALESCE(tickets, 0) + CASE WHEN v_bonus_claimed THEN 0 ELSE 10 END,
        conqueror_lifetime_bonus_claimed = TRUE
      WHERE id = p_user;
    ELSE
      UPDATE public.profiles SET
        is_conquerer = TRUE,
        conqueror_plan = CASE WHEN conqueror_plan = 'unlimited' THEN 'unlimited' ELSE 'monthly' END,
        conqueror_expires_at = CASE WHEN conqueror_plan = 'unlimited' THEN NULL ELSE p_expires END
      WHERE id = p_user;
    END IF;
  ELSE
    -- Expiration of a subscription never removes a lifetime purchase.
    IF v_current_plan IS DISTINCT FROM 'unlimited' THEN
      UPDATE public.profiles SET is_conquerer = FALSE, conqueror_plan = NULL, conqueror_expires_at = p_expires,
        mythic_monthly_chests = 0 WHERE id = p_user;
      UPDATE public.profiles SET mythic_chests = COALESCE(mythic_bonus_chests, 0) WHERE id = p_user;
    END IF;
  END IF;
  RETURN jsonb_build_object('user', p_user, 'active', p_active, 'plan', p_plan);
END;
$function$;
REVOKE ALL ON FUNCTION public.apply_conqueror_event(uuid, text, boolean, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_conqueror_event(uuid, text, boolean, timestamptz) TO service_role;
