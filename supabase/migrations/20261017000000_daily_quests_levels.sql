-- Daily Quests v2: level bands, unlock-aware quests, no swapping, chest level bonus. RUN AFTER 20261016000000_daily_challenge_tickets.sql.
--
--   Level bands   1: level 1-9   2: 10-24   3: 25-49   4: 50+   (quest.band2_level / band3_level / band4_level)
--                 Each band raises quest TARGETS (quest.tmult.N) and Easy/Medium gold+XP REWARDS (quest.rmult.N).
--                 The Daily Chest keeps its streak tier; the band adds a gold/ticket bonus on top (quest.chest.N).
--   Unlock-aware  Quests only use modes the player can play (Capitals/Borders/Map Maker/Nightmare owned, Trail/Gauntlet/Compass level,
--                 Millionaire tickets) and "play N different modes" never asks for more modes than the player has.
--   Rewards       Snapshot on the quest row when it is created, so a level-up mid-day never changes a live quest.
--   Swapping      Removed (swap_daily_quest dropped).
-- To see the new rules today, delete today's rows:  DELETE FROM user_daily_quests WHERE day = (now() AT TIME ZONE 'UTC')::date;  (unclaimed ones only!)

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('quest.band2_level', 10, 'Quests', 'Level where quest band 2 starts', 1, 1000),
  ('quest.band3_level', 25, 'Quests', 'Level where quest band 3 starts', 1, 1000),
  ('quest.band4_level', 50, 'Quests', 'Level where quest band 4 starts', 1, 1000),
  ('quest.tmult.1', 1,    'Quests', 'Quest target multiplier, band 1', 0.5, 10),
  ('quest.tmult.2', 1.25, 'Quests', 'Quest target multiplier, band 2', 0.5, 10),
  ('quest.tmult.3', 1.5,  'Quests', 'Quest target multiplier, band 3', 0.5, 10),
  ('quest.tmult.4', 2,    'Quests', 'Quest target multiplier, band 4', 0.5, 10),
  ('quest.rmult.1', 1,    'Quests', 'Easy/Medium quest reward multiplier, band 1', 0.5, 20),
  ('quest.rmult.2', 1.5,  'Quests', 'Easy/Medium quest reward multiplier, band 2', 0.5, 20),
  ('quest.rmult.3', 2,    'Quests', 'Easy/Medium quest reward multiplier, band 3', 0.5, 20),
  ('quest.rmult.4', 3,    'Quests', 'Easy/Medium quest reward multiplier, band 4', 0.5, 20),
  ('quest.chest.1', 1,    'Quests', 'Daily Chest gold/ticket multiplier, band 1', 1, 10),
  ('quest.chest.2', 1.25, 'Quests', 'Daily Chest gold/ticket multiplier, band 2', 1, 10),
  ('quest.chest.3', 1.5,  'Quests', 'Daily Chest gold/ticket multiplier, band 3', 1, 10),
  ('quest.chest.4', 2,    'Quests', 'Daily Chest gold/ticket multiplier, band 4', 1, 10)
ON CONFLICT (key) DO NOTHING;

ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS band integer;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS reward_gold integer;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS reward_xp integer;

-- New templates for the newer modes (only handed to players who can play them)
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, weight, rookie_ok) VALUES
  ('play_draw_m',     'medium', 'mode_played', 1, NULL, 'draw',     8, false),
  ('play_gauntlet_h', 'hard',   'mode_played', 1, NULL, 'gauntlet', 6, false)
ON CONFLICT (code) DO NOTHING;

CREATE OR REPLACE FUNCTION private.quest_band(p_uid uuid) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE WHEN l >= cfg('quest.band4_level', 50) THEN 4 WHEN l >= cfg('quest.band3_level', 25) THEN 3
              WHEN l >= cfg('quest.band2_level', 10) THEN 2 ELSE 1 END
  FROM (SELECT public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) AS l) s
$$;

CREATE OR REPLACE FUNCTION private.quest_mult(p_kind text, p_band integer) RETURNS numeric
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT cfg('quest.' || p_kind || '.' || p_band,
    CASE p_kind WHEN 'tmult' THEN (ARRAY[1, 1.25, 1.5, 2])[p_band]
                WHEN 'rmult' THEN (ARRAY[1, 1.5, 2, 3])[p_band]
                ELSE (ARRAY[1, 1.25, 1.5, 2])[p_band] END)
$$;

CREATE OR REPLACE FUNCTION private.quest_mode_ok(p_uid uuid, p_mode text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN p_mode IS NULL OR p_mode IN ('flag', 'shape') THEN true
    WHEN p_mode = 'capitals'   THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_capitals')
    WHEN p_mode = 'borders'    THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_borders')
    WHEN p_mode = 'draw'       THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_border_draw')
    WHEN p_mode = 'nightmare'  THEN EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = p_uid AND item_id = 'upgrade_nightmare')
    WHEN p_mode = 'millionaire' THEN COALESCE((SELECT tickets FROM public.profiles WHERE id = p_uid), 0) > 0
    WHEN p_mode = 'trail'      THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.trail', 40)
    WHEN p_mode = 'gauntlet'   THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.gauntlet', 60)
    WHEN p_mode = 'compass'    THEN public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0)) >= cfg('level.compass', 60)
    ELSE false END
$$;

-- How many quiz modes can this player play right now?
CREATE OR REPLACE FUNCTION private.quest_modes_count(p_uid uuid) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT count(*)::int FROM unnest(ARRAY['flag','shape','capitals','borders','draw','nightmare','millionaire','trail','gauntlet','compass']) m
  WHERE private.quest_mode_ok(p_uid, m)
$$;

CREATE OR REPLACE FUNCTION private.pick_quest(p_uid uuid, p_day date, p_tier text, p_exclude text[]) RETURNS public.quest_templates
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_rookie boolean := COALESCE((SELECT created_at > now() - make_interval(days => cfg('quest.rookie_days', 3)::int)
                                FROM public.profiles WHERE id = p_uid), false);
  v_modes integer := private.quest_modes_count(p_uid);
  v_t public.quest_templates;
BEGIN
  SELECT t.* INTO v_t FROM public.quest_templates t
  WHERE t.enabled AND t.tier = p_tier AND t.weight > 0 AND t.code <> ALL (p_exclude)
    AND (NOT v_rookie OR t.rookie_ok)
    AND private.quest_mode_ok(p_uid, t.mode)
    AND (t.metric <> 'distinct_modes' OR t.target <= v_modes)
    AND (t.metric <> 'beat_best' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND (r.played_at AT TIME ZONE 'UTC')::date < p_day))
    AND (t.metric <> 'dc_play' OR to_regclass('public.daily_challenge_runs') IS NOT NULL)
  ORDER BY power(random(), 1.0 / (t.weight * CASE WHEN t.mode IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode AND r.played_at > now() - interval '7 days'
    ) THEN 2 ELSE 1 END)) DESC
  LIMIT 1;
  RETURN v_t;
END $$;

-- Targets grow with the level band. xp/gold quests also follow the player's own recent daily average.
CREATE OR REPLACE FUNCTION private.quest_target(p_uid uuid, p_day date, p_t public.quest_templates) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_avg numeric; v_tm numeric := private.quest_mult('tmult', private.quest_band(p_uid)); v_base integer;
BEGIN
  v_base := ceil(p_t.target * v_tm)::integer;
  IF p_t.metric IN ('xp', 'gold') AND p_t.pct IS NOT NULL THEN
    SELECT COALESCE(sum(CASE WHEN p_t.metric = 'xp' THEN xp_earned ELSE gold_earned END), 0) / 14.0 INTO v_avg
    FROM public.quiz_results WHERE user_id = p_uid AND played_at >= (p_day - 14)::timestamptz AND (played_at AT TIME ZONE 'UTC')::date < p_day;
    RETURN greatest(v_base, (ceil(v_avg * p_t.pct / 100.0 / 10.0) * 10)::integer);
  END IF;
  IF p_t.metric IN ('quizzes', 'correct', 'minutes', 'mode_correct') THEN RETURN v_base; END IF;
  IF p_t.metric = 'pct_count' THEN RETURN least(v_base, 6); END IF;
  IF p_t.metric = 'distinct_modes' THEN RETURN greatest(1, least(v_base, private.quest_modes_count(p_uid))); END IF;
  RETURN p_t.target;
END $$;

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
    CONTINUE WHEN v_t.code IS NULL;
    v_gold := CASE v_tier WHEN 'easy' THEN round(cfg('quest.easy.gold', 100) * v_rm)::integer
                          WHEN 'medium' THEN round(cfg('quest.medium.gold', 200) * v_rm)::integer ELSE 0 END;
    v_xp := CASE v_tier WHEN 'medium' THEN round(cfg('quest.medium.xp', 60) * v_rm)::integer ELSE 0 END;
    INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, band, reward_gold, reward_xp)
    VALUES (p_uid, p_day, v_slot, v_t.code, v_tier, v_t.metric, private.quest_target(p_uid, p_day, v_t), v_t.pct, v_t.mode, v_band, v_gold, v_xp)
    ON CONFLICT DO NOTHING;
    v_codes := v_codes || v_t.code;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION private.quest_json(p_uid uuid, p_day date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'server_date', p_day,
    'resets_in', extract(epoch FROM ((p_day + 1)::timestamp AT TIME ZONE 'UTC' - now()))::int,
    'band', private.quest_band(p_uid),
    'chest_bonus_pct', round((private.quest_mult('chest', private.quest_band(p_uid)) - 1) * 100)::int,
    'quests', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'slot', q.slot, 'tier', q.tier, 'code', q.code, 'metric', q.metric, 'target', q.target, 'pct', q.pct, 'mode', q.mode,
        'progress', least(private.quest_progress(p_uid, p_day, q), q.target), 'claimed', q.claimed,
        'reward_gold', COALESCE(q.reward_gold, CASE q.tier WHEN 'easy' THEN cfg('quest.easy.gold', 100)::int WHEN 'medium' THEN cfg('quest.medium.gold', 200)::int ELSE 0 END),
        'reward_xp', COALESCE(q.reward_xp, CASE q.tier WHEN 'medium' THEN cfg('quest.medium.xp', 60)::int ELSE 0 END))
        ORDER BY q.slot) FROM public.user_daily_quests q WHERE q.user_id = p_uid AND q.day = p_day), '[]'::jsonb))
$$;

CREATE OR REPLACE FUNCTION public.claim_daily_quest(p_slot integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  q public.user_daily_quests; v_conq numeric := 1; v_gold integer := 0; v_xp integer := 0;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_slot NOT IN (1, 2) THEN RAISE EXCEPTION 'The Hard quest reward is your Daily Chest'; END IF;
  IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid FOR UPDATE), false) THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = p_slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No such quest'; END IF;
  IF q.claimed THEN RAISE EXCEPTION 'Already claimed'; END IF;
  IF private.quest_progress(v_uid, v_day, q) < q.target THEN RAISE EXCEPTION 'Quest not complete'; END IF;
  v_gold := round(COALESCE(q.reward_gold, CASE p_slot WHEN 1 THEN cfg('quest.easy.gold', 100) ELSE cfg('quest.medium.gold', 200) END) * v_conq)::integer;
  IF p_slot = 2 THEN v_xp := round(COALESCE(q.reward_xp, cfg('quest.medium.xp', 60)) * v_conq)::integer; END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = p_slot;
  UPDATE public.profiles SET gold_balance = gold_balance + v_gold, xp = COALESCE(xp, 0) + v_xp WHERE id = v_uid;
  RETURN jsonb_build_object('gold', v_gold, 'xp', v_xp);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_quest(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_quest(integer) TO authenticated;

DROP FUNCTION IF EXISTS public.swap_daily_quest(integer);

-- The chest keeps its streak tier; the player's band adds extra gold / tickets when that is what the chest drops.
CREATE OR REPLACE FUNCTION public.claim_daily_chest() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; q public.user_daily_quests;
  v_res jsonb; v_kind text; v_qty integer; v_bonus integer := 0; v_cm numeric;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  PERFORM private.ensure_daily_quests(v_uid, v_day);
  SELECT * INTO q FROM public.user_daily_quests WHERE user_id = v_uid AND day = v_day AND slot = 3 FOR UPDATE;
  IF NOT FOUND OR q.claimed OR private.quest_progress(v_uid, v_day, q) < q.target THEN
    RAISE EXCEPTION 'Complete today''s Hard quest to open your Daily Chest';
  END IF;
  UPDATE public.user_daily_quests SET claimed = true WHERE user_id = v_uid AND day = v_day AND slot = 3;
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
  RETURN v_res || jsonb_build_object('level_bonus', v_bonus);
END $$;
REVOKE ALL ON FUNCTION public.claim_daily_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_chest() TO authenticated;

REVOKE ALL ON FUNCTION private.quest_band(uuid), private.quest_mult(text, integer), private.quest_modes_count(uuid),
  private.quest_mode_ok(uuid, text), private.pick_quest(uuid, date, text, text[]), private.quest_target(uuid, date, public.quest_templates),
  private.ensure_daily_quests(uuid, date), private.quest_json(uuid, date) FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
