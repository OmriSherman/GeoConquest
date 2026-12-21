-- Coordinate rollout with the new app at UTC reset. Slot 4 remains unchanged.
-- Preserve the former Medium payout (including band scaling) on Hard.
CREATE OR REPLACE FUNCTION private.ensure_daily_quests(p_uid uuid, p_day date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_tier text; v_slot integer; v_t public.quest_templates; v_band integer := private.quest_band(p_uid);
  v_rm numeric := private.quest_mult('rmult', private.quest_band(p_uid));
  v_gold integer; v_xp integer;
  v_codes text[] := COALESCE((SELECT array_agg(code) FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day), '{}');
BEGIN
  FOREACH v_tier IN ARRAY ARRAY['easy', 'medium', 'hard'] LOOP
    v_slot := CASE v_tier WHEN 'easy' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END;
    CONTINUE WHEN EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND slot = v_slot);
    v_t := private.pick_quest(p_uid, p_day, v_tier, v_codes);
    IF v_t.code IS NULL THEN
      IF v_tier = 'medium' THEN
        INSERT INTO public.user_daily_quests(user_id,day,slot,code,tier,metric,target,band,reward_gold,reward_xp)
        VALUES(p_uid,p_day,2,'medium_fallback','medium','correct',10,v_band,0,0) ON CONFLICT DO NOTHING;
      ELSIF v_tier = 'hard' THEN
        INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, band, reward_gold, reward_xp)
        VALUES (p_uid, p_day, 3, 'hard_fallback', 'hard', 'correct', 60, v_band, round(cfg('quest.medium.gold',200)*v_rm), round(cfg('quest.medium.xp',0)*v_rm))
        ON CONFLICT DO NOTHING;
      END IF;
      CONTINUE;
    END IF;
    v_gold := CASE v_tier WHEN 'easy' THEN round(cfg('quest.easy.gold', 100) * v_rm)::integer
                          WHEN 'hard' THEN round(cfg('quest.medium.gold', 200) * v_rm)::integer ELSE 0 END;
    v_xp := CASE v_tier WHEN 'hard' THEN round(cfg('quest.medium.xp', 0) * v_rm)::integer ELSE 0 END;
    INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp,
                                         bonus_gold, bonus_xp, bonus_tickets)
    VALUES (p_uid, p_day, v_slot, v_t.code, v_tier, v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct_for(p_uid, v_t, v_band, v_tier),
            v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, v_gold, v_xp, v_t.bonus_gold, v_t.bonus_xp, v_t.bonus_tickets)
    ON CONFLICT DO NOTHING;
    v_codes := v_codes || v_t.code;
  END LOOP;

  -- Conqueror mission (slot 4), for everyone: non-Conquerors see it locked (an upsell), only Conquerors can open its chest
  IF NOT EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND slot = 4) THEN
    v_t := private.pick_quest(p_uid, p_day, 'hard', v_codes);
    IF v_t.code IS NULL THEN
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, 'conqueror_fallback', 'hard', 'correct', 80, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    ELSE
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, v_t.code, 'hard', v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct_for(p_uid, v_t, v_band, 'hard'),
              v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
END $$;
CREATE OR REPLACE FUNCTION public.get_daily_chest() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  v_state jsonb; q public.user_daily_quests; v_done boolean := false;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM private.ensure_daily_quests(v_uid, v_day);
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = 2;
  IF FOUND THEN v_done := NOT q.claimed AND private.quest_progress(v_uid, v_day, q) >= q.target; END IF;
  v_state := private.daily_chest(false);
  RETURN v_state || jsonb_build_object('available', COALESCE((v_state->>'available')::boolean, false) AND v_done, 'medium_done', v_done);
END $$;
REVOKE ALL ON FUNCTION public.get_daily_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_daily_chest() TO authenticated;
CREATE OR REPLACE FUNCTION public.claim_daily_quest(p_slot integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  q public.user_daily_quests; v_conq numeric := 1; v_gold integer := 0; v_xp integer := 0; v_tix integer := 0;
  v_is_conq boolean; v_maps integer; v_new_maps integer; v_added integer := 0;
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
  v_xp := round(((CASE WHEN p_slot = 3 THEN COALESCE(q.reward_xp, cfg('quest.medium.xp', 0)) ELSE 0 END) + q.bonus_xp) * v_conq)::integer;
  v_tix := q.bonus_tickets;
  -- maps: Easy only; same capacity rule as the ad reward (never above 5; a full bag stops the refill clock)
  IF p_slot = 1 AND v_maps < 5 THEN
    v_new_maps := least(5, v_maps + cfg('quest.maps', 2)::int);
    v_added := v_new_maps - v_maps;
    UPDATE public.profiles SET maps = v_new_maps, maps_next_refill_at = CASE WHEN v_new_maps >= 5 THEN NULL ELSE maps_next_refill_at END WHERE id = v_uid;
  END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = p_slot;
  UPDATE public.profiles SET gold_balance = gold_balance + v_gold, xp = COALESCE(xp, 0) + v_xp, tickets = COALESCE(tickets, 0) + v_tix WHERE id = v_uid;
  RETURN jsonb_build_object('gold', v_gold, 'xp', v_xp, 'maps', v_added, 'tickets', v_tix);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_quest(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_quest(integer) TO authenticated;

-- ── Daily Chest (Medium quest): same as before, plus the Medium quest's bonus ──
CREATE OR REPLACE FUNCTION public.claim_daily_chest() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; q public.user_daily_quests;
  v_res jsonb; v_kind text; v_qty integer; v_bonus integer := 0; v_cm numeric;
  v_conq numeric := 1; v_bg integer; v_bx integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  PERFORM private.ensure_daily_quests(v_uid, v_day);
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = 2 FOR UPDATE;
  IF NOT FOUND OR q.claimed OR private.quest_progress(v_uid, v_day, q) < q.target THEN
    RAISE EXCEPTION 'Complete today''s Medium quest to open your Daily Chest';
  END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = 2;
  v_res := private.daily_chest(true);
  v_kind := v_res->'reward'->>'kind'; v_qty := COALESCE((v_res->'reward'->>'quantity')::int, 0);
  v_cm := private.quest_mult('chest', COALESCE(q.band, private.quest_band(v_uid)));
  IF v_kind IN ('gold', 'tickets') AND v_qty > 0 AND v_cm > 1 THEN
    v_bonus := round(v_qty * (v_cm - 1))::integer;
    IF v_bonus > 0 THEN
      IF v_kind = 'gold' THEN UPDATE public.profiles SET gold_balance = gold_balance + v_bonus WHERE id = v_uid;
      ELSE UPDATE public.profiles SET tickets = COALESCE(tickets, 0) + v_bonus WHERE id = v_uid; END IF;
      v_res := jsonb_set(v_res, '{reward,quantity}', to_jsonb(v_qty + v_bonus));
      UPDATE public.daily_chest_state SET reward = v_res->'reward' WHERE user_id = v_uid;
    END IF;
  END IF;
  -- the Medium quest's own bonus (separate from the chest so the chest animation stays the same)
  IF q.bonus_gold > 0 OR q.bonus_xp > 0 OR q.bonus_tickets > 0 THEN
    IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid), false) THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
    v_bg := round(q.bonus_gold * v_conq)::integer; v_bx := round(q.bonus_xp * v_conq)::integer;
    UPDATE public.profiles SET gold_balance = gold_balance + v_bg, xp = COALESCE(xp, 0) + v_bx, tickets = COALESCE(tickets, 0) + q.bonus_tickets WHERE id = v_uid;
    v_res := v_res || jsonb_build_object('quest_bonus', jsonb_build_object('gold', v_bg, 'xp', v_bx, 'tickets', q.bonus_tickets));
  END IF;
  RETURN v_res || jsonb_build_object('level_bonus', v_bonus);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_chest() TO authenticated;
