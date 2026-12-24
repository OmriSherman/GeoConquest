-- Keep the assigned gold and level band. Determine premium benefits at claim time.
CREATE OR REPLACE FUNCTION private.mission_xp(slot_no integer, band_no integer, premium boolean)
RETURNS integer LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT round(CASE WHEN slot_no = 1 AND premium THEN cfg('quest.easy.xp', 30)
                    WHEN slot_no = 3 AND NOT premium THEN cfg('quest.hard.xp', 60)
                    ELSE 0 END * private.quest_mult('rmult', coalesce(band_no, 1)))::integer
$$;
REVOKE ALL ON FUNCTION private.mission_xp(integer,integer,boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.quest_json(p_uid uuid, p_day date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  WITH player AS (SELECT coalesce(is_conquerer,false) AS premium FROM public.profiles WHERE id=p_uid)
  SELECT jsonb_build_object(
    'server_date', p_day,
    'resets_in', extract(epoch FROM ((p_day + 1)::timestamp AT TIME ZONE 'UTC' - now()))::int,
    'band', private.quest_band(p_uid),
    'chest_bonus_pct', round((private.quest_mult('chest', private.quest_band(p_uid)) - 1) * 100)::int,
    'quests', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'slot', q.slot, 'tier', q.tier, 'code', q.code, 'metric', q.metric, 'target', q.target, 'pct', q.pct, 'mode', q.mode, 'arg', q.arg,
        'min_pct', q.min_pct, 'min_q', q.min_q,
        'progress', least(private.quest_progress(p_uid, p_day, q), q.target), 'claimed', q.claimed,
        'reward_gold', COALESCE(q.reward_gold, CASE q.tier WHEN 'easy' THEN cfg('quest.easy.gold', 100)::int WHEN 'medium' THEN cfg('quest.medium.gold', 200)::int ELSE 0 END),
        'reward_xp', private.mission_xp(q.slot, q.band, player.premium),
        'reward_potion', q.slot = 3 AND player.premium,
        'reward_maps', CASE WHEN q.slot = 1 AND NOT player.premium THEN cfg('quest.maps', 2)::int ELSE 0 END,
        'bonus_gold', q.bonus_gold, 'bonus_xp', q.bonus_xp, 'bonus_tickets', q.bonus_tickets)
        ORDER BY q.slot) FROM public.user_daily_quests q CROSS JOIN player WHERE q.user_id = p_uid AND q.day = p_day), '[]'::jsonb))
$$;

CREATE OR REPLACE FUNCTION public.claim_daily_quest(p_slot integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  q public.user_daily_quests; v_conq numeric := 1; v_gold integer := 0; v_xp integer := 0; v_tix integer := 0;
  v_is_conq boolean; v_maps integer; v_new_maps integer; v_added integer := 0; v_potion text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_slot NOT IN (1, 3) THEN RAISE EXCEPTION 'The Medium quest reward is your Daily Chest'; END IF;
  SELECT COALESCE(is_conquerer, false), COALESCE(maps, 5) INTO v_is_conq, v_maps FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF v_is_conq THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = p_slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No such quest'; END IF;
  IF q.claimed THEN RAISE EXCEPTION 'Already claimed'; END IF;
  IF private.quest_progress(v_uid, v_day, q) < q.target THEN RAISE EXCEPTION 'Quest not complete'; END IF;
  v_gold := round((COALESCE(q.reward_gold, CASE p_slot WHEN 1 THEN cfg('quest.easy.gold', 100) ELSE cfg('quest.medium.gold', 200) END) + q.bonus_gold) * v_conq)::integer;
  v_xp := round((private.mission_xp(p_slot, q.band, v_is_conq) + q.bonus_xp) * v_conq)::integer;
  IF p_slot = 3 AND v_is_conq THEN
    v_potion := CASE WHEN random() < 0.5 THEN 'gold_potion' ELSE 'xp_potion' END;
    INSERT INTO public.user_potions(user_id,kind,duration,quantity) VALUES(v_uid,v_potion,2,1)
    ON CONFLICT ON CONSTRAINT user_potions_pkey DO UPDATE SET quantity=public.user_potions.quantity+1;
  END IF;
  v_tix := q.bonus_tickets;
  -- maps: Easy only; same capacity rule as the ad reward (never above 5; a full bag stops the refill clock)
  IF p_slot = 1 AND NOT v_is_conq AND v_maps < 5 THEN
    v_new_maps := least(5, v_maps + cfg('quest.maps', 2)::int);
    v_added := v_new_maps - v_maps;
    UPDATE public.profiles SET maps = v_new_maps, maps_next_refill_at = CASE WHEN v_new_maps >= 5 THEN NULL ELSE maps_next_refill_at END WHERE id = v_uid;
  END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = p_slot;
  UPDATE public.profiles SET gold_balance = gold_balance + v_gold, xp = COALESCE(xp, 0) + v_xp, tickets = COALESCE(tickets, 0) + v_tix WHERE id = v_uid;
  RETURN jsonb_build_object('gold', v_gold, 'xp', v_xp, 'maps', v_added, 'tickets', v_tix, 'potion', v_potion);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_quest(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_quest(integer) TO authenticated;
