-- Conqueror monthly Mythic Chest now STACKS: each new month a Conqueror opens the app adds +1 (before: reset to 1, unopened chests were lost).
-- Only one chest per month the user actually visits (a month with no app open is not paid out later, so resubscribing after a long break gives no backlog).
-- Same function as 052_conqueror_mythic_balance.sql; the only change is "mythic_monthly_chests = mythic_monthly_chests + 1".
CREATE OR REPLACE FUNCTION public.sync_mythic_chest_entitlement()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid := auth.uid(); p public.profiles%ROWTYPE; month_key text := to_char((now() AT TIME ZONE 'UTC'),'YYYY-MM');
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id=uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF p.is_conquerer AND p.mythic_month_key IS DISTINCT FROM month_key THEN
    UPDATE public.profiles SET mythic_monthly_chests=mythic_monthly_chests+1, mythic_monthly_opened=0, mythic_month_key=month_key WHERE id=uid;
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
