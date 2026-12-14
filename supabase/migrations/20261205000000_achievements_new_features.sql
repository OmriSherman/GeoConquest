-- 24 new Quests (the big achievements in the Passport > Quests tab) for Passport stamps, Wonders, Gem Hunt, Daily Challenge,
-- Compass, Map Maker and Levels 400 / 500 / 600.
-- RUN AFTER 20260928000000_server_priced_shop.sql (claim_quest), 20261022000000_daily_quests_every_mode.sql (quiz_results.extra),
-- 20261027000000_passport_stamps.sql, 20261029000000_wonders.sql and 20261031000000_pigment_hunt.sql.
--
--   game_config              reward gold / tickets / target of every new quest (editable in the dashboard; claim_quest requires the rows)
--   get_achievement_stats()  the player's own counters, so the app can draw progress bars
--   assert_quest_done()      now also checks the new quests on the server (wrapper; everything else goes to the old function)
-- Level quests (level_400 / 500 / 600) are verified by the existing level check once their target row exists.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value)
SELECT 'quest.' || a.id || k.suffix,
       CASE k.suffix WHEN '.gold' THEN a.gold WHEN '.tickets' THEN a.tickets ELSE a.target END,
       'Quests', a.title || ': ' || k.label,
       0, CASE k.suffix WHEN '.gold' THEN 100000000 WHEN '.tickets' THEN 1000 ELSE 1000000000 END
FROM (VALUES
  --  id                 title                 target   gold   tickets
  ('stamp_1',          'First Stamp',              1,    2000,   1),
  ('stamp_5',          'Frequent Flyer',           5,    5000,   2),
  ('stamp_15',         'Seasoned Traveler',       15,   15000,   5),
  ('stamp_40',         'Passport Full',           40,   50000,  15),
  ('wonder_1',         'Brush of Wonder',          1,   25000,   0),
  ('wonder_3',         'Wonder Painter',           3,   75000,  10),
  ('wonder_6',         'Wonder Curator',           6,  200000,   0),
  ('wonder_10',        'Wonder Master',           10,  500000,  40),
  ('hunt_1',           'Gem Hunter',               1,   10000,   3),
  ('hunt_5',           'Gem Seeker',               5,   30000,   8),
  ('hunt_15',          'Gem Hoarder',             15,   90000,  15),
  ('hunt_30',          'Gem Legend',              30,  200000,  30),
  ('dc_streak_7',      'Week Warrior',             7,    5000,   2),
  ('dc_streak_30',     'Habit Formed',            30,   25000,   8),
  ('dc_correct_100',   'Daily Scholar',          100,   15000,   5),
  ('compass_bull_20',  'Sharpshooter',            20,   10000,   3),
  ('compass_bull_50', 'True North',              50,   40000,  10),
  ('compass_triple',    'Perfect Bearing',          3,   15000,   5),
  ('draw_perf_20',     'Steady Hand',             20,   10000,   3),
  ('draw_perf_50',    'Master Cartographer',     50,   40000,  10),
  ('draw_plays_50',    'Map Maker Regular',       50,   12000,   4),
  ('level_400',        'Realm Breaker',          400,       0,  40),
  ('level_500',        'Titan of Knowledge',     500,       0,  50),
  ('level_600',        'The Last Horizon',       600,       0,  60)
) AS a(id, title, target, gold, tickets)
CROSS JOIN (VALUES ('.gold', 'gold reward'), ('.tickets', 'ticket reward'), ('.target', 'target to reach')) AS k(suffix, label)
ON CONFLICT (key) DO NOTHING;

-- Gems (Gem Hunt pigments) paid on top of gold / tickets
INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('quest.wonder_1.gems',  1, 'Quests', 'Brush of Wonder: gem reward',     0, 100),
  ('quest.wonder_6.gems',  1, 'Quests', 'Wonder Curator: gem reward',      0, 100),
  ('quest.level_400.gems', 1, 'Quests', 'Realm Breaker: gem reward',       0, 100),
  ('quest.level_500.gems', 1, 'Quests', 'Titan of Knowledge: gem reward',  0, 100),
  ('quest.level_600.gems', 1, 'Quests', 'The Last Horizon: gem reward',    0, 100)
ON CONFLICT (key) DO NOTHING;

-- ── The player's counters ───────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION private.achievement_stats(p_uid uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'stamps',         (SELECT count(*) FROM public.user_stamps WHERE user_id = p_uid),
    'wonders_done',   (SELECT count(*) FROM public.user_wonders WHERE user_id = p_uid AND completed_at IS NOT NULL),
    'hunt_wins',      (SELECT count(*) FROM public.hunt_runs WHERE user_id = p_uid AND status = 'won'),
    'dc_best_streak', COALESCE((SELECT best FROM public.daily_challenge_streaks WHERE user_id = p_uid), 0),
    'dc_correct',     (SELECT count(*) FROM public.daily_challenge_runs WHERE user_id = p_uid AND correct),
    'compass_bulls',  COALESCE((SELECT sum((extra->>'bullseye')::int) FROM public.quiz_results WHERE user_id = p_uid AND quiz_type = 'compass'), 0),
    'compass_best',   COALESCE((SELECT max((extra->>'bullseye')::int) FROM public.quiz_results WHERE user_id = p_uid AND quiz_type = 'compass'), 0),
    'draw_perfects',  COALESCE((SELECT sum((extra->>'perfect')::int) FROM public.quiz_results WHERE user_id = p_uid AND quiz_type = 'draw'), 0),
    'draw_plays',     (SELECT count(*) FROM public.quiz_results WHERE user_id = p_uid AND quiz_type = 'draw'))
$$;
REVOKE ALL ON FUNCTION private.achievement_stats(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_achievement_stats() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  RETURN private.achievement_stats(auth.uid());
END $$;
REVOKE ALL ON FUNCTION public.get_achievement_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_achievement_stats() TO authenticated;

-- ── Gems: +1 pigment on the wonder the player is currently painting (same cap as winning a Gem Hunt) ──
CREATE OR REPLACE FUNCTION private.grant_gems(p_uid uuid, p_n integer) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_w text; i integer;
BEGIN
  IF p_n <= 0 OR to_regprocedure('private.hunt_target(uuid)') IS NULL THEN RETURN; END IF;
  BEGIN
    v_w := private.hunt_target(p_uid);   -- the active wonder; raises when Wonders are locked or finished
  EXCEPTION WHEN OTHERS THEN RETURN;
  END;
  INSERT INTO public.user_wonders(user_id, wonder_id) VALUES (p_uid, v_w) ON CONFLICT DO NOTHING;
  FOR i IN 1..p_n LOOP
    UPDATE public.user_wonders SET pigments = pigments + 1
    WHERE user_id = p_uid AND wonder_id = v_w AND completed_at IS NULL AND bit_count(colors::bit(10)) + pigments < 10;
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION private.grant_gems(uuid, integer) FROM PUBLIC, anon, authenticated;

-- claim_quest: unchanged (gold + tickets), then the gems
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'claim_quest')
     AND NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'claim_quest_base') THEN
    ALTER FUNCTION public.claim_quest(text) RENAME TO claim_quest_base;
    REVOKE ALL ON FUNCTION public.claim_quest_base(text) FROM PUBLIC, anon, authenticated;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.claim_quest(p_achievement_id text)
 RETURNS TABLE(success boolean, new_balance integer, new_tickets integer)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  RETURN QUERY SELECT * FROM public.claim_quest_base(p_achievement_id);
  PERFORM private.grant_gems(auth.uid(), cfg('quest.' || p_achievement_id || '.gems', 0)::integer);
END $$;
REVOKE ALL ON FUNCTION public.claim_quest(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_quest(text) TO authenticated;

-- ── Server-side check when a quest is claimed ───────────────────────────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'assert_quest_done')
     AND NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'assert_quest_done_base') THEN
    ALTER FUNCTION private.assert_quest_done(uuid, text) RENAME TO assert_quest_done_base;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION private.assert_quest_done(p_user uuid, p_id text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_stat text := CASE
    WHEN p_id LIKE 'stamp\_%' THEN 'stamps'          WHEN p_id LIKE 'wonder\_%' THEN 'wonders_done'
    WHEN p_id LIKE 'hunt\_%'  THEN 'hunt_wins'       WHEN p_id LIKE 'dc\_streak\_%' THEN 'dc_best_streak'
    WHEN p_id LIKE 'dc\_correct\_%' THEN 'dc_correct' WHEN p_id LIKE 'compass\_bull\_%' THEN 'compass_bulls'
    WHEN p_id = 'compass_triple' THEN 'compass_best'  WHEN p_id LIKE 'draw\_perf\_%' THEN 'draw_perfects'
    WHEN p_id LIKE 'draw\_plays\_%' THEN 'draw_plays' END;
  v_target numeric := (SELECT value FROM public.game_config WHERE key = 'quest.' || p_id || '.target');
BEGIN
  IF v_stat IS NULL OR v_target IS NULL THEN
    PERFORM private.assert_quest_done_base(p_user, p_id);
    RETURN;
  END IF;
  IF COALESCE((private.achievement_stats(p_user)->>v_stat)::numeric, 0) < v_target THEN RAISE EXCEPTION 'Quest not completed'; END IF;
END $$;
REVOKE ALL ON FUNCTION private.assert_quest_done(uuid, text) FROM PUBLIC;

NOTIFY pgrst, 'reload schema';
