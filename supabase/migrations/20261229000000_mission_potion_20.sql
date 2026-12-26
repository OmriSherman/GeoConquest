-- Conqueror Hard mission potion: +20% for 3 quizzes (was the default +50% for 2). Still one potion, Gold or XP at random.
-- Run after 20261227010000_mission_rewards.sql. Safe to run more than once. Potions players already own are not changed.
BEGIN;

-- Bags were keyed by kind + duration, so a 20% / 3-quiz potion would merge with the shop's 50% / 3-quiz one.
ALTER TABLE public.user_potions DROP CONSTRAINT IF EXISTS user_potions_pkey;
ALTER TABLE public.user_potions ADD CONSTRAINT user_potions_pkey PRIMARY KEY (user_id, kind, duration, boost_percent);

-- One-line changes to the live functions (everything else in them stays as deployed). Stops if a function is not the expected version.
DO $do$
DECLARE r record; def text;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('private.purchase_regular_potion(text)', 'ON CONFLICT(user_id, kind, duration) DO', 'ON CONFLICT(user_id, kind, duration, boost_percent) DO'),
    ('private.grant_mythic_reward(uuid,text,text)', 'ON CONFLICT(user_id,kind,duration) DO', 'ON CONFLICT(user_id,kind,duration,boost_percent) DO'),
    ('public.claim_daily_quest(integer)', '(user_id,kind,duration,quantity) VALUES(v_uid,v_potion,2,1)', '(user_id,kind,duration,quantity,boost_percent) VALUES(v_uid,v_potion,3,1,20)'),
    ('private.quest_json(uuid,date)', '''reward_potion'', q.slot = 3 AND player.premium,', '''reward_potion'', q.slot = 3 AND player.premium, ''potion_boost'', 20, ''potion_quizzes'', 3,')
  ) AS p(fn, old_text, new_text) LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.new_text IN def) > 0;
    IF position(r.old_text IN def) = 0 THEN RAISE EXCEPTION '% is not the expected version', r.fn; END IF;
    EXECUTE replace(def, r.old_text, r.new_text);
  END LOOP;
END $do$;

-- Using a potion can now say which strength. Older app versions don't send it: they use the strongest one of that duration.
DROP FUNCTION IF EXISTS public.activate_potion(text, integer);
DROP FUNCTION IF EXISTS private.activate_potion(text, integer);
CREATE OR REPLACE FUNCTION private.activate_potion(p_kind text, p_duration integer, p_boost integer DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE uid uuid := auth.uid(); b integer; remaining_uses integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = uid FOR UPDATE;
  SELECT boost_percent INTO b FROM public.user_potions
  WHERE user_id = uid AND kind = p_kind AND duration = p_duration AND quantity > 0 AND (p_boost IS NULL OR boost_percent = p_boost)
  ORDER BY boost_percent DESC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No potion available'; END IF;
  SELECT remaining INTO remaining_uses FROM public.active_potions WHERE user_id = uid AND kind = p_kind AND boost_percent = b;
  IF coalesce(remaining_uses, 0) + p_duration > 50 THEN RAISE EXCEPTION 'This potion stack can hold up to 50 quiz uses'; END IF;
  UPDATE public.user_potions SET quantity = quantity - 1 WHERE user_id = uid AND kind = p_kind AND duration = p_duration AND boost_percent = b;
  INSERT INTO public.active_potions(user_id, kind, remaining, boost_percent, activated_at)
  VALUES (uid, p_kind, p_duration, b, clock_timestamp())
  ON CONFLICT (user_id, kind, boost_percent) DO UPDATE
  SET remaining = public.active_potions.remaining + excluded.remaining, activated_at = excluded.activated_at;
END $$;
CREATE OR REPLACE FUNCTION public.activate_potion(p_kind text, p_duration integer, p_boost integer DEFAULT NULL) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$ SELECT private.activate_potion(p_kind, p_duration, p_boost) $$;
REVOKE ALL ON FUNCTION private.activate_potion(text, integer, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.activate_potion(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.activate_potion(text, integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.activate_potion(text, integer, integer) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
