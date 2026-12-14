-- Millionaire Swap becomes a per-run purchase: 500 gold buys one Swap for the next run.
-- Players who already own the permanent upgrade (upgrade_millionaire_skip) keep a free Swap every run (client-side check).
-- ponytail: the run itself is not tracked server-side; the charge is the only thing the server enforces.
INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('millionaire.swap_price', 500, 'Shop', 'Gold for one Millionaire Swap (one run)', 0, 100000)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.buy_millionaire_swap() RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_cost int := cfg('millionaire.swap_price', 500); v_gold int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT gold_balance INTO v_gold FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF COALESCE(v_gold, 0) < v_cost THEN RAISE EXCEPTION 'Not enough gold'; END IF;
  UPDATE public.profiles SET gold_balance = gold_balance - v_cost WHERE id = v_uid RETURNING gold_balance INTO v_gold;
  RETURN v_gold;
END $$;

REVOKE ALL ON FUNCTION public.buy_millionaire_swap() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.buy_millionaire_swap() TO authenticated;
NOTIFY pgrst, 'reload schema';
