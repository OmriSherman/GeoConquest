-- Cancelling Conqueror no longer keeps the monthly Mythic Chests: while is_conquerer is false the monthly stack is wiped.
-- (Bought / bonus chests - mythic_bonus_chests - stay, they were paid for separately.)
-- Same function as 20261207000000_mythic_monthly_stack.sql plus the ELSIF branch.
CREATE OR REPLACE FUNCTION public.sync_mythic_chest_entitlement()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid := auth.uid(); p public.profiles%ROWTYPE; month_key text := to_char((now() AT TIME ZONE 'UTC'),'YYYY-MM');
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id=uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF p.is_conquerer AND p.mythic_month_key IS DISTINCT FROM month_key THEN
    UPDATE public.profiles SET mythic_monthly_chests=mythic_monthly_chests+1, mythic_monthly_opened=0, mythic_month_key=month_key WHERE id=uid;
  ELSIF NOT p.is_conquerer AND (p.mythic_monthly_chests <> 0) THEN
    UPDATE public.profiles SET mythic_monthly_chests=0, mythic_monthly_opened=0 WHERE id=uid;
  END IF;
  SELECT * INTO p FROM public.profiles WHERE id=uid;
  IF p.conqueror_plan='unlimited' AND NOT p.mythic_lifetime_bonus_claimed THEN
    UPDATE public.profiles SET mythic_bonus_chests=mythic_bonus_chests+3, mythic_lifetime_bonus_claimed=true WHERE id=uid;
    SELECT * INTO p FROM public.profiles WHERE id=uid;
  END IF;
  UPDATE public.profiles SET mythic_chests=mythic_monthly_chests+mythic_bonus_chests WHERE id=uid;
  SELECT * INTO p FROM public.profiles WHERE id=uid;
  RETURN jsonb_build_object('mythic_chests',p.mythic_chests,'mythic_monthly_chests',p.mythic_monthly_chests,
    'mythic_bonus_chests',p.mythic_bonus_chests,'mythic_monthly_opened',p.mythic_monthly_opened,
    'mythic_dust',p.mythic_dust,'mythic_month_key',p.mythic_month_key,
    'mythic_lifetime_bonus_claimed',p.mythic_lifetime_bonus_claimed);
END $$;
GRANT EXECUTE ON FUNCTION public.sync_mythic_chest_entitlement() TO authenticated;
