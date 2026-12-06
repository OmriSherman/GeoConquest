-- Ticket prices back to 2,000 (1) / 8,500 (5). The server reads these from game_config, so the app display must match.
UPDATE public.game_config SET value = 2000 WHERE key = 'shop.ticket.price';
UPDATE public.game_config SET value = 8500 WHERE key = 'shop.ticket_pack.price';

-- 40-ticket pack: 56,000 gold (1,400 each vs 2,000 single / 1,700 in the 5-pack)
INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('shop.ticket_pack40.price', 56000, 'Shop', 'Gold price of the 40-ticket pack', 1, 10000000)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

CREATE OR REPLACE FUNCTION public.purchase_tickets(p_amount integer)
 RETURNS TABLE(new_gold integer, new_tickets integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID := auth.uid();
  v_price INTEGER;
  v_gold INTEGER;
  v_tickets INTEGER;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_price := CASE p_amount
    WHEN 1 THEN cfg('shop.ticket.price', 2000)
    WHEN 5 THEN cfg('shop.ticket_pack.price', 8500)
    WHEN 40 THEN cfg('shop.ticket_pack40.price', 56000)
  END::INTEGER;
  IF v_price IS NULL OR v_price <= 0 THEN RAISE EXCEPTION 'Unknown ticket pack'; END IF;
  v_price := private.sale_price(v_price, 'tickets');

  SELECT COALESCE(gold_balance, 0), COALESCE(tickets, 0) INTO v_gold, v_tickets
  FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF v_gold < v_price THEN RAISE EXCEPTION 'Insufficient gold'; END IF;

  UPDATE public.profiles SET gold_balance = v_gold - v_price, tickets = v_tickets + p_amount WHERE id = v_user_id;
  RETURN QUERY SELECT v_gold - v_price, v_tickets + p_amount;
END;
$function$;
REVOKE ALL ON FUNCTION public.purchase_tickets(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_tickets(integer) TO authenticated;
