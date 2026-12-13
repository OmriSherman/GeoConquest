-- Daily Chest: Conquerors no longer climb tiers twice as fast (they already get a second chest a day from the Conqueror mission),
-- and the Conqueror mission's chest is the same tier as today's Daily Chest (it was one tier higher). RUN AFTER 20261217000000.
-- Safe to run more than once. Existing tiers and progress are kept; progress 0-1 of a Conqueror's old 2-day step carries into the 4-day step.

-- 1. private.daily_chest: same as 20260914204541, but every player needs 4 claims per tier
CREATE OR REPLACE FUNCTION private.daily_chest(p_claim boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
<<chest_claim>>
DECLARE
 uid uuid := auth.uid(); today date := (now() AT TIME ZONE 'UTC')::date;
 s public.daily_chest_state%ROWTYPE; cfg public.daily_chest_tiers%ROWTYPE;
 p public.profiles%ROWTYPE; reward jsonb; available boolean; roll integer;
 idx integer := 1; cumulative integer := 0; kind text; amount integer; avatar text;
 days_per_upgrade integer; mult integer; next_tier integer; next_progress integer;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
 SELECT * INTO p FROM public.profiles WHERE id=uid FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
 days_per_upgrade := 4;
 INSERT INTO public.daily_chest_state(user_id,tier,progress,last_claim_date)
 VALUES(uid, least(6,greatest(1,coalesce(p.login_streak,0)/4+1)),
   CASE WHEN coalesce(p.login_streak,0)>=20 THEN 0 ELSE coalesce(p.login_streak,0)%4 END,
   (p.last_reward_claim AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING;
 SELECT * INTO s FROM public.daily_chest_state WHERE user_id=uid FOR UPDATE;
 available := greatest(s.last_claim_date,(p.last_reward_claim AT TIME ZONE 'UTC')::date) IS NULL
   OR greatest(s.last_claim_date,(p.last_reward_claim AT TIME ZONE 'UTC')::date)<today;
 next_tier := s.tier; next_progress := s.progress;
 IF available THEN
   IF s.last_claim_date < today-1 THEN
     next_tier := greatest(1,s.tier-1); next_progress := 0;
   END IF;
   IF next_tier<6 THEN
     next_progress := next_progress+1;
     IF next_progress>=days_per_upgrade THEN next_tier:=next_tier+1; next_progress:=0; END IF;
   END IF;
 END IF;
 IF p_claim AND available THEN
   SELECT * INTO cfg FROM public.daily_chest_tiers WHERE tier=next_tier;
   roll := floor(random()*100)::integer;
   WHILE idx<=5 LOOP
     cumulative:=cumulative+cfg.odds[idx]; EXIT WHEN roll<cumulative;
     idx:=idx+1;
   END LOOP;
   kind := (ARRAY['gold','tickets','xp_potion','gold_potion','avatar'])[idx];
   mult := CASE WHEN coalesce(p.is_conquerer,false) THEN 3 ELSE 1 END;
   amount := 1;
   reward := jsonb_build_object('kind',kind,'quantity',amount,'tier',next_tier);
   IF kind='avatar' THEN
     SELECT a.avatar_id INTO avatar FROM public.daily_chest_avatars a
     WHERE a.tier<=next_tier AND NOT EXISTS (
       SELECT 1 FROM public.user_unlocked_items u WHERE u.user_id=uid AND u.item_type='avatar' AND u.item_id=a.avatar_id)
     ORDER BY random() LIMIT 1;
     IF avatar IS NULL THEN
       kind:='gold'; reward:=reward||jsonb_build_object('duplicate_fallback',true);
     ELSE
       PERFORM set_config('app.chest_avatar_grant','on',true);
       INSERT INTO public.user_unlocked_items(user_id,item_type,item_id) VALUES(uid,'avatar',avatar);
       PERFORM set_config('app.chest_avatar_grant','off',true);
       reward:=reward||jsonb_build_object('avatar_id',avatar);
     END IF;
   END IF;
   IF kind='gold' THEN
     amount:=cfg.gold*mult;
     UPDATE public.profiles SET gold_balance=gold_balance+amount WHERE id=uid;
   ELSIF kind='tickets' THEN
     amount:=cfg.tickets*mult;
     UPDATE public.profiles SET tickets=coalesce(tickets,0)+amount WHERE id=uid;
   ELSIF kind IN ('xp_potion','gold_potion') THEN
     INSERT INTO public.user_potions(user_id,kind,duration,quantity) VALUES(uid,kind,cfg.duration,1)
     ON CONFLICT ON CONSTRAINT user_potions_pkey DO UPDATE SET quantity=public.user_potions.quantity+1;
     reward:=reward||jsonb_build_object('duration',cfg.duration,'boost_percent',50);
   END IF;
   reward:=reward||jsonb_build_object('kind',kind,'quantity',amount);
   UPDATE public.daily_chest_state SET tier=next_tier,progress=next_progress,last_claim_date=today,
     reward=chest_claim.reward WHERE user_id=uid;
   UPDATE public.profiles SET last_reward_claim=now(), login_streak=
     CASE WHEN (p.last_reward_claim AT TIME ZONE 'UTC')::date=today-1 THEN coalesce(p.login_streak,0)+1 ELSE 1 END WHERE id=uid;
   s.reward:=reward; s.last_claim_date:=today; available:=false;
 END IF;
 RETURN jsonb_build_object('tier',next_tier,'progress',next_progress,'last_claim_date',s.last_claim_date,
   'days_per_upgrade',days_per_upgrade,'available',available,'reward',s.reward,'server_date',today);
END $$;

-- 2. the Conqueror chest: same tier as the Daily Chest shown right now (not one above)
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
  v_tier := least(6, greatest(1, COALESCE((private.daily_chest(false)->>'tier')::int, 1)));
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = 4;
  RETURN jsonb_build_object('reward', private.roll_chest_reward(v_uid, v_tier));
END $$;
REVOKE ALL ON FUNCTION public.claim_conqueror_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_conqueror_chest() TO authenticated;

NOTIFY pgrst, 'reload schema';
