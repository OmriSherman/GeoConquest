-- Daily Quests v6: 24 new quest templates for the newer features (Passport stamps, Gem Hunt, Daily Challenge, Compass, Map Maker)
-- plus level-checkpoint quests (400 / 500 / 600) and a per-template BONUS reward.
-- RUN AFTER 20261026000000_weekly_challenge.sql and 20261031000000_pigment_hunt.sql (and everything before them).
--
--   quest_templates.min_level               only offered to players at or above this level (level checkpoints)
--   quest_templates.bonus_gold/xp/tickets   extra reward on top of the tier reward. Copied onto the player's quest when it is created.
--                                           Easy / Medium: paid by claim_daily_quest. Hard: paid together with the Daily Chest.
--                                           Gold and XP are doubled for Conqueror, tickets are not.
--   New metrics (all derived server-side, nothing the app reports):
--     stamp_found    Passport stamps collected today (luck: stamp.chance_pct per correct answer)
--     stamp_hunt     different countries answered correctly today that you had no stamp for before today
--     hunt_play / hunt_win / hunt_best / hunt_correct   Gem Hunt runs started / won today, best run, correct answers over all runs
--     dc_nohint / dc_fast   Daily Challenge answers right without hints / within pct seconds (the 20261020 cleanup had removed these)
--     dc_flawless    all Daily Challenge questions right, no hints, each within pct seconds
--     mode_plays     play N quizzes of a mode (mode_played only ever meant 1)
--   Gem Hunt quests are only offered to players who can start a hunt right now (Wonders unlocked, enough tickets).
-- Quests created before this migration keep working (their bonus is 0).

ALTER TABLE public.quest_templates   ADD COLUMN IF NOT EXISTS min_level integer;
ALTER TABLE public.quest_templates   ADD COLUMN IF NOT EXISTS bonus_gold integer NOT NULL DEFAULT 0;
ALTER TABLE public.quest_templates   ADD COLUMN IF NOT EXISTS bonus_xp integer NOT NULL DEFAULT 0;
ALTER TABLE public.quest_templates   ADD COLUMN IF NOT EXISTS bonus_tickets integer NOT NULL DEFAULT 0;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS bonus_gold integer NOT NULL DEFAULT 0;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS bonus_xp integer NOT NULL DEFAULT 0;
ALTER TABLE public.user_daily_quests ADD COLUMN IF NOT EXISTS bonus_tickets integer NOT NULL DEFAULT 0;

-- ── Can this player start a Gem Hunt right now? ─────────────────────────────
CREATE OR REPLACE FUNCTION private.hunt_ok(p_uid uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF to_regprocedure('private.hunt_target(uuid)') IS NULL THEN RETURN false; END IF;
  PERFORM private.hunt_target(p_uid);   -- raises when Wonders are locked or finished
  RETURN cfg('wonders.test_mode', 0) = 1
      OR COALESCE((SELECT tickets FROM public.profiles WHERE id = p_uid), 0) >= cfg('wonders.hunt_tickets', 30);
EXCEPTION WHEN OTHERS THEN RETURN false;
END $$;

-- ── Progress for the new metrics (wraps the existing function; everything else goes to it unchanged) ──
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'quest_progress')
     AND NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'quest_progress_w') THEN
    ALTER FUNCTION private.quest_progress(uuid, date, public.user_daily_quests) RENAME TO quest_progress_w;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION private.quest_progress(p_uid uuid, p_day date, q public.user_daily_quests) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v integer := 0;
BEGIN
  IF q.metric = 'stamp_found' THEN
    SELECT count(*)::int INTO v FROM public.user_stamps WHERE user_id = p_uid AND (found_at AT TIME ZONE 'UTC')::date = p_day;
  ELSIF q.metric = 'stamp_hunt' THEN
    SELECT count(DISTINCT a.cca2)::int INTO v FROM public.quiz_answers a
    WHERE a.user_id = p_uid AND a.day = p_day AND a.ok
      AND NOT EXISTS (SELECT 1 FROM public.user_stamps s WHERE s.user_id = p_uid AND s.cca2 = a.cca2 AND (s.found_at AT TIME ZONE 'UTC')::date < p_day);
  ELSIF q.metric = 'hunt_play' THEN
    SELECT count(*)::int INTO v FROM public.hunt_runs WHERE user_id = p_uid AND (created_at AT TIME ZONE 'UTC')::date = p_day;
  ELSIF q.metric = 'hunt_win' THEN
    SELECT count(*)::int INTO v FROM public.hunt_runs WHERE user_id = p_uid AND (created_at AT TIME ZONE 'UTC')::date = p_day AND status = 'won';
  ELSIF q.metric = 'hunt_best' THEN
    SELECT COALESCE(max(CASE WHEN status = 'won' THEN jsonb_array_length(questions) ELSE current - 1 END), 0)::int INTO v
    FROM public.hunt_runs WHERE user_id = p_uid AND (created_at AT TIME ZONE 'UTC')::date = p_day;
  ELSIF q.metric = 'hunt_correct' THEN
    SELECT COALESCE(sum(CASE WHEN status = 'won' THEN jsonb_array_length(questions) ELSE current - 1 END), 0)::int INTO v
    FROM public.hunt_runs WHERE user_id = p_uid AND (created_at AT TIME ZONE 'UTC')::date = p_day;
  ELSIF q.metric = 'dc_nohint' THEN
    SELECT count(*)::int INTO v FROM public.daily_challenge_runs WHERE user_id = p_uid AND day = p_day AND correct AND COALESCE(hints, 0) = 0;
  ELSIF q.metric = 'dc_fast' THEN
    SELECT count(*)::int INTO v FROM public.daily_challenge_runs WHERE user_id = p_uid AND day = p_day AND correct AND elapsed_ms <= q.pct * 1000;
  ELSIF q.metric = 'dc_flawless' THEN
    SELECT CASE WHEN count(*) >= 3 AND count(*) = count(*) FILTER (WHERE correct AND COALESCE(hints, 0) = 0 AND elapsed_ms <= q.pct * 1000)
                THEN 1 ELSE 0 END INTO v
    FROM public.daily_challenge_runs WHERE user_id = p_uid AND day = p_day AND answered_at IS NOT NULL;
  ELSIF q.metric = 'perfect' THEN
    -- (the 20261021 rewrite of quest_progress dropped this one)
    SELECT count(*)::int INTO v FROM public.quiz_results
    WHERE user_id = p_uid AND (played_at AT TIME ZONE 'UTC')::date = p_day
      AND quiz_type IN ('flag', 'shape', 'capitals', 'borders') AND total_questions >= 10 AND score = total_questions;
  ELSIF q.metric = 'mode_plays' THEN
    SELECT count(*)::int INTO v FROM public.quiz_results
    WHERE user_id = p_uid AND (played_at AT TIME ZONE 'UTC')::date = p_day AND quiz_type = q.mode;
  ELSE
    RETURN private.quest_progress_w(p_uid, p_day, q);
  END IF;
  RETURN COALESCE(v, 0);
END $$;

-- ── Picking: level checkpoints + Gem Hunt eligibility (otherwise identical to the retention version) ──
CREATE OR REPLACE FUNCTION private.pick_quest(p_uid uuid, p_day date, p_tier text, p_exclude text[]) RETURNS public.quest_templates
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_rookie boolean := COALESCE((SELECT created_at > now() - make_interval(days => cfg('quest.rookie_days', 3)::int)
                                FROM public.profiles WHERE id = p_uid), false);
  v_modes integer := private.quest_modes_count(p_uid);
  v_turns integer := COALESCE((SELECT max_quiz_turns FROM public.profiles WHERE id = p_uid), 10);
  v_recent text[] := COALESCE((SELECT array_agg(DISTINCT code) FROM public.user_daily_quests
                               WHERE user_id = p_uid AND day >= p_day - 3 AND day < p_day), '{}');
  v_lvl integer := public.level_from_xp(COALESCE((SELECT xp FROM public.profiles WHERE id = p_uid), 0));
  v_hunt boolean := private.hunt_ok(p_uid);
  v_t public.quest_templates;
BEGIN
  SELECT t.* INTO v_t FROM public.quest_templates t
  WHERE t.enabled AND t.tier = p_tier AND t.weight > 0 AND t.code <> ALL (p_exclude)
    AND (NOT v_rookie OR t.rookie_ok)
    AND private.quest_mode_ok(p_uid, t.mode)
    AND (t.min_level IS NULL OR v_lvl >= t.min_level)
    AND (left(t.metric, 5) <> 'hunt_' OR v_hunt)
    AND (t.metric <> 'distinct_modes' OR t.target <= v_modes)
    AND (t.metric <> 'long_pct' OR v_turns >= t.arg::int)
    AND (t.metric <> 'beat_best' OR EXISTS (SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode
                                             AND (r.played_at AT TIME ZONE 'UTC')::date < p_day))
  ORDER BY power(random(), 1.0 / (t.weight
      * CASE WHEN t.mode IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM public.quiz_results r WHERE r.user_id = p_uid AND r.quiz_type = t.mode AND r.played_at > now() - interval '7 days'
        ) THEN 2 ELSE 1 END
      * CASE WHEN t.code = ANY (v_recent) THEN 0.1 ELSE 1 END)) DESC
  LIMIT 1;
  RETURN v_t;
END $$;

-- ── Creating the day's quests: copy the template's bonus onto the player's quest ──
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
END $$;

-- ── Claiming: Easy / Medium pay the bonus ───────────────────────────────────
CREATE OR REPLACE FUNCTION public.claim_daily_quest(p_slot integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date;
  q public.user_daily_quests; v_conq numeric := 1; v_gold integer := 0; v_xp integer := 0; v_tix integer := 0;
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
  v_gold := round((COALESCE(q.reward_gold, CASE p_slot WHEN 1 THEN cfg('quest.easy.gold', 100) ELSE cfg('quest.medium.gold', 200) END) + q.bonus_gold) * v_conq)::integer;
  v_xp := round(((CASE WHEN p_slot = 2 THEN COALESCE(q.reward_xp, cfg('quest.medium.xp', 0)) ELSE 0 END) + q.bonus_xp) * v_conq)::integer;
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

-- ── Daily Chest (Hard quest): same as before, plus the Hard quest's bonus ──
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
  -- the Hard quest's own bonus (separate from the chest so the chest animation stays the same)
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

-- ── What the app sees: adds the bonus ───────────────────────────────────────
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
        'reward_maps', CASE WHEN q.tier = 'easy' THEN cfg('quest.maps', 2)::int ELSE 0 END,
        'bonus_gold', q.bonus_gold, 'bonus_xp', q.bonus_xp, 'bonus_tickets', q.bonus_tickets)
        ORDER BY q.slot) FROM public.user_daily_quests q WHERE q.user_id = p_uid AND q.day = p_day), '[]'::jsonb))
$$;

-- ── The 24 templates ────────────────────────────────────────────────────────
-- (code, tier, metric, target, pct, mode, min_level, weight, rookie_ok, bonus_gold, bonus_xp, bonus_tickets)
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, min_level, weight, rookie_ok, bonus_gold, bonus_xp, bonus_tickets) VALUES
  -- PASSPORT / STAMPS (4). The stamp drop is luck (0.3% per correct answer): a big bonus, Medium so a miss never blocks the Daily Chest.
  ('stamp_found_m',  'medium', 'stamp_found',  1,  NULL, NULL,      NULL, 4, false,  400, 0, 1),
  ('stamp_hunt_e',   'easy',   'stamp_hunt',   5,  NULL, NULL,      NULL, 5, true,    50, 0, 0),
  ('stamp_hunt_m',   'medium', 'stamp_hunt',  15,  NULL, NULL,      NULL, 5, false,  100, 0, 0),
  ('stamp_hunt_h',   'hard',   'stamp_hunt',  40,  NULL, NULL,      NULL, 5, false,  300, 0, 1),
  -- GEM HUNT / WONDERS (5): only offered when a hunt can be started
  ('hunt_play_m',    'medium', 'hunt_play',    1,  NULL, NULL,      NULL, 6, false,  150, 0, 1),
  ('hunt_best_m',    'medium', 'hunt_best',    8,  NULL, NULL,      NULL, 5, false,  250, 0, 0),
  ('hunt_best_h',    'hard',   'hunt_best',   13,  NULL, NULL,      NULL, 5, false,  600, 0, 1),
  ('hunt_correct_h', 'hard',   'hunt_correct', 25, NULL, NULL,      NULL, 4, false,  800, 0, 2),
  ('hunt_win_h',     'hard',   'hunt_win',     1,  NULL, NULL,      NULL, 5, false, 1000, 0, 3),
  -- DAILY CHALLENGE (4)
  ('dc_fast_e',      'easy',   'dc_fast',      1,  15,   NULL,      NULL, 5, true,    25, 0, 0),
  ('dc_nohint_m',    'medium', 'dc_nohint',    2,  NULL, NULL,      NULL, 5, false,   75, 0, 0),
  ('dc_fast_m',      'medium', 'dc_fast',      1,  10,   NULL,      NULL, 5, false,   75, 0, 0),
  ('dc_flawless_h',  'hard',   'dc_flawless',  1,  12,   NULL,      NULL, 5, false,  300, 0, 0),
  -- COMPASS (3) and MAP MAKER (3)
  ('cp_bull2_e',     'easy',   'bullseyes',    2,  NULL, 'compass', NULL, 5, false,   25, 0, 0),
  ('cp_plays3_m',    'medium', 'mode_plays',   3,  NULL, 'compass', NULL, 5, false,   50, 0, 0),
  ('cp_pct100_h',    'hard',   'compass_pct',  1,  100,  'compass', NULL, 4, false,  200, 0, 0),
  ('dr_perf_e',      'easy',   'draw_perfects', 1, NULL, 'draw',    NULL, 5, false,   25, 0, 0),
  ('dr_plays3_m',    'medium', 'mode_plays',   3,  NULL, 'draw',    NULL, 5, false,   50, 0, 0),
  ('dr_perf12_h',    'hard',   'draw_perfects', 12, NULL, 'draw',   NULL, 4, false,  200, 0, 0),
  -- LEVEL CHECKPOINTS (5): high weight so a level 400 / 500 / 600 player sees them often
  ('lv400_perf_m',   'medium', 'perfect',      2,  NULL, NULL,      400,  30, false,  750, 0, 0),
  ('lv400_stamp_h',  'hard',   'stamp_hunt',  60,  NULL, NULL,      400,  30, false, 1000, 0, 1),
  ('lv500_perf_h',   'hard',   'perfect',      3,  NULL, NULL,      500,  30, false, 1500, 0, 1),
  ('lv500_hunt_m',   'medium', 'hunt_play',    2,  NULL, NULL,      500,  30, false, 1000, 0, 1),
  ('lv600_perf_h',   'hard',   'perfect',      5,  NULL, NULL,      600,  40, false, 3000, 0, 3)
ON CONFLICT (code) DO NOTHING;

REVOKE ALL ON FUNCTION private.hunt_ok(uuid), private.quest_progress(uuid, date, public.user_daily_quests),
  private.pick_quest(uuid, date, text, text[]), private.ensure_daily_quests(uuid, date), private.quest_json(uuid, date)
  FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
