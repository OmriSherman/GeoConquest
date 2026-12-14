-- Conqueror quest: a 4th daily quest for Conquerors only. Hard difficulty (picked from the Hard pool, never the same
-- code as today's Hard quest). Its reward is a Daily Chest one tier above the one in the player's chest countdown
-- (capped at Legendary). Opening it does NOT touch the regular chest streak / progress.
-- Safe to run more than once. The app hides the row when this migration is missing.

-- 1. slot 4 allowed
ALTER TABLE public.user_daily_quests DROP CONSTRAINT IF EXISTS user_daily_quests_slot_check;
ALTER TABLE public.user_daily_quests ADD CONSTRAINT user_daily_quests_slot_check CHECK (slot BETWEEN 1 AND 4);

-- 2. creating the day's quests: same as 20261204000000_daily_quests_new_features.sql, plus slot 4 for Conquerors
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
      IF v_tier = 'hard' THEN
        INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, band, reward_gold, reward_xp)
        VALUES (p_uid, p_day, 3, 'hard_fallback', 'hard', 'correct', 30, v_band, 0, 0)
        ON CONFLICT DO NOTHING;
      END IF;
      CONTINUE;
    END IF;
    v_gold := CASE v_tier WHEN 'easy' THEN round(cfg('quest.easy.gold', 100) * v_rm)::integer
                          WHEN 'medium' THEN round(cfg('quest.medium.gold', 200) * v_rm)::integer ELSE 0 END;
    v_xp := CASE v_tier WHEN 'medium' THEN round(cfg('quest.medium.xp', 0) * v_rm)::integer ELSE 0 END;
    INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp,
                                         bonus_gold, bonus_xp, bonus_tickets)
    VALUES (p_uid, p_day, v_slot, v_t.code, v_tier, v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct(v_t, v_band),
            v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, v_gold, v_xp, v_t.bonus_gold, v_t.bonus_xp, v_t.bonus_tickets)
    ON CONFLICT DO NOTHING;
    v_codes := v_codes || v_t.code;
  END LOOP;

  -- Conqueror quest (slot 4): another Hard template; its only reward is the tier-up chest (no gold / bonus)
  IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = p_uid), false)
     AND NOT EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND slot = 4) THEN
    v_t := private.pick_quest(p_uid, p_day, 'hard', v_codes);
    IF v_t.code IS NULL THEN
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, 'conqueror_fallback', 'hard', 'correct', 40, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    ELSE
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, v_t.code, 'hard', v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct(v_t, v_band),
              v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
END $$;

-- 3. one chest roll of a given tier, without touching the daily chest streak (same odds / amounts as private.daily_chest)
CREATE OR REPLACE FUNCTION private.roll_chest_reward(p_uid uuid, p_tier integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  c public.daily_chest_tiers%ROWTYPE; roll integer := floor(random() * 100)::integer; idx integer := 1; cumulative integer := 0;
  kind text; amount integer := 1; avatar text; mult integer; reward jsonb;
BEGIN
  SELECT * INTO c FROM public.daily_chest_tiers WHERE tier = p_tier;
  WHILE idx <= 5 LOOP
    cumulative := cumulative + c.odds[idx]; EXIT WHEN roll < cumulative;
    idx := idx + 1;
  END LOOP;
  kind := (ARRAY['gold', 'tickets', 'xp_potion', 'gold_potion', 'avatar'])[idx];
  mult := CASE WHEN COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = p_uid), false) THEN 3 ELSE 1 END;
  reward := jsonb_build_object('tier', p_tier);
  IF kind = 'avatar' THEN
    SELECT a.avatar_id INTO avatar FROM public.daily_chest_avatars a
    WHERE a.tier <= p_tier AND NOT EXISTS (
      SELECT 1 FROM public.user_unlocked_items u WHERE u.user_id = p_uid AND u.item_type = 'avatar' AND u.item_id = a.avatar_id)
    ORDER BY random() LIMIT 1;
    IF avatar IS NULL THEN
      kind := 'gold'; reward := reward || jsonb_build_object('duplicate_fallback', true);
    ELSE
      PERFORM set_config('app.chest_avatar_grant', 'on', true);
      INSERT INTO public.user_unlocked_items(user_id, item_type, item_id) VALUES (p_uid, 'avatar', avatar);
      PERFORM set_config('app.chest_avatar_grant', 'off', true);
      reward := reward || jsonb_build_object('avatar_id', avatar);
    END IF;
  END IF;
  IF kind = 'gold' THEN
    amount := c.gold * mult;
    UPDATE public.profiles SET gold_balance = gold_balance + amount WHERE id = p_uid;
  ELSIF kind = 'tickets' THEN
    amount := c.tickets * mult;
    UPDATE public.profiles SET tickets = COALESCE(tickets, 0) + amount WHERE id = p_uid;
  ELSIF kind IN ('xp_potion', 'gold_potion') THEN
    INSERT INTO public.user_potions(user_id, kind, duration, quantity) VALUES (p_uid, kind, c.duration, 1)
    ON CONFLICT ON CONSTRAINT user_potions_pkey DO UPDATE SET quantity = public.user_potions.quantity + 1;
    reward := reward || jsonb_build_object('duration', c.duration, 'boost_percent', 50);
  END IF;
  RETURN reward || jsonb_build_object('kind', kind, 'quantity', amount);
END $$;
REVOKE ALL ON FUNCTION private.roll_chest_reward(uuid, integer) FROM PUBLIC, anon, authenticated;

-- 4. opening the Conqueror chest
CREATE OR REPLACE FUNCTION public.claim_conqueror_chest() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; q public.user_daily_quests; v_tier integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid AND is_conquerer FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'The Conqueror quest is for Conquerors'; END IF;
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = 4 FOR UPDATE;
  IF NOT FOUND OR q.claimed OR private.quest_progress(v_uid, v_day, q) < q.target THEN
    RAISE EXCEPTION 'Complete today''s Conqueror quest to open this chest';
  END IF;
  -- one tier above the chest in the countdown (the tier the regular Daily Chest shows right now)
  v_tier := least(6, COALESCE((private.daily_chest(false)->>'tier')::int, 1) + 1);
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = 4;
  RETURN jsonb_build_object('reward', private.roll_chest_reward(v_uid, v_tier));
END $$;
REVOKE ALL ON FUNCTION public.claim_conqueror_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_conqueror_chest() TO authenticated;
