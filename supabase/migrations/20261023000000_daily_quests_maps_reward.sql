-- Daily Quests: Easy and Medium quests pay gold + maps (no more Medium XP). RUN AFTER 20261022000000_daily_quests_every_mode.sql.
--
--   quest.maps (2)       maps granted per Easy / Medium quest, capped at the normal 5-map limit (same rule as the ad reward)
--   quest.medium.xp -> 0 new Medium quests no longer pay XP (quests already created today keep their old reward)
--   claim_daily_quest    also grants the maps and reports how many were actually added (0 when the map bag is already full)
--   quest_json           adds reward_maps to every quest

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('quest.maps', 2, 'Quests', 'Maps granted for each claimed Easy / Medium quest (capped at 5 maps)', 0, 5)
ON CONFLICT (key) DO NOTHING;
UPDATE public.game_config SET value = 0 WHERE key = 'quest.medium.xp';

CREATE OR REPLACE FUNCTION public.claim_daily_quest(p_slot integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  q public.user_daily_quests; v_conq numeric := 1; v_gold integer := 0; v_xp integer := 0;
  v_is_conq boolean; v_maps integer; v_new_maps integer; v_added integer := 0;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_slot NOT IN (1, 2) THEN RAISE EXCEPTION 'The Hard quest reward is your Daily Chest'; END IF;
  SELECT COALESCE(is_conquerer, false), COALESCE(maps, 5) INTO v_is_conq, v_maps FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF v_is_conq THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = p_slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No such quest'; END IF;
  IF q.claimed THEN RAISE EXCEPTION 'Already claimed'; END IF;
  IF private.quest_progress(v_uid, v_day, q) < q.target THEN RAISE EXCEPTION 'Quest not complete'; END IF;
  v_gold := round(COALESCE(q.reward_gold, CASE p_slot WHEN 1 THEN cfg('quest.easy.gold', 100) ELSE cfg('quest.medium.gold', 200) END) * v_conq)::integer;
  IF p_slot = 2 THEN
    v_xp := round(COALESCE(q.reward_xp, cfg('quest.medium.xp', 0)) * v_conq)::integer;
  END IF;
  -- maps: same capacity rule as the ad reward (never above 5; a full bag stops the refill clock)
  IF v_maps < 5 THEN
    v_new_maps := least(5, v_maps + cfg('quest.maps', 2)::int);
    v_added := v_new_maps - v_maps;
    UPDATE public.profiles SET maps = v_new_maps, maps_next_refill_at = CASE WHEN v_new_maps >= 5 THEN NULL ELSE maps_next_refill_at END WHERE id = v_uid;
  END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = p_slot;
  UPDATE public.profiles SET gold_balance = gold_balance + v_gold, xp = COALESCE(xp, 0) + v_xp WHERE id = v_uid;
  RETURN jsonb_build_object('gold', v_gold, 'xp', v_xp, 'maps', v_added);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_quest(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_quest(integer) TO authenticated;

CREATE OR REPLACE FUNCTION private.quest_json(p_uid uuid, p_day date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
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
        'reward_xp', COALESCE(q.reward_xp, 0),
        'reward_maps', CASE WHEN q.tier IN ('easy', 'medium') THEN cfg('quest.maps', 2)::int ELSE 0 END)
        ORDER BY q.slot) FROM public.user_daily_quests q WHERE q.user_id = p_uid AND q.day = p_day), '[]'::jsonb))
$$;
REVOKE ALL ON FUNCTION private.quest_json(uuid, date) FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
