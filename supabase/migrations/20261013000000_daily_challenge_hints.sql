-- Daily Challenge hints. RUN AFTER 20261012000000_daily_challenge_dev_reset.sql.
--
--   daily_challenge_hint(q, level)   level 1 = the answer's continent, level 2 = also its first letter (the app derives the letter in the
--                                    player's language from the country code returned). Each hint used lowers that question's reward by
--                                    dc.hint_penalty (default 25% per hint), enforced here when the answer is scored.
--   start_daily_challenge_question   replaced: also returns how many hints are already used (so a resumed question keeps its penalty).
--   answer_daily_challenge           replaced: applies the hint penalty.

ALTER TABLE public.daily_challenge_runs ADD COLUMN IF NOT EXISTS hints integer NOT NULL DEFAULT 0;

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('dc.hint_penalty', 0.25, 'Daily Challenge', 'Reward lost per hint used on a question (0.25 = -25% each, 2 hints max)', 0, 0.5)
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.daily_challenge_regions (cca2 text PRIMARY KEY, region text NOT NULL);
ALTER TABLE public.daily_challenge_regions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.daily_challenge_regions FROM anon, authenticated;

-- @@REGIONS-START
INSERT INTO public.daily_challenge_regions(cca2, region) VALUES
('AF','Asia'),
('AX','Europe'),
('AL','Europe'),
('DZ','Africa'),
('AS','Oceania'),
('AD','Europe'),
('AO','Africa'),
('AI','Americas'),
('AQ','Antarctic'),
('AG','Americas'),
('AR','Americas'),
('AM','Asia'),
('AW','Americas'),
('AU','Oceania'),
('AT','Europe'),
('AZ','Asia'),
('BS','Americas'),
('BH','Asia'),
('BD','Asia'),
('BB','Americas'),
('BY','Europe'),
('BE','Europe'),
('BZ','Americas'),
('BJ','Africa'),
('BM','Americas'),
('BT','Asia'),
('BO','Americas'),
('BA','Europe'),
('BW','Africa'),
('BV','Antarctic'),
('BR','Americas'),
('IO','Africa'),
('VG','Americas'),
('BN','Asia'),
('BG','Europe'),
('BF','Africa'),
('BI','Africa'),
('KH','Asia'),
('CM','Africa'),
('CA','Americas'),
('CV','Africa'),
('BQ','Americas'),
('KY','Americas'),
('CF','Africa'),
('TD','Africa'),
('CL','Americas'),
('CN','Asia'),
('CX','Oceania'),
('CC','Oceania'),
('CO','Americas'),
('KM','Africa'),
('CK','Oceania'),
('CR','Americas'),
('HR','Europe'),
('CU','Americas'),
('CW','Americas'),
('CY','Europe'),
('CZ','Europe'),
('DK','Europe'),
('DJ','Africa'),
('DM','Americas'),
('DO','Americas'),
('CD','Africa'),
('EC','Americas'),
('EG','Africa'),
('SV','Americas'),
('GQ','Africa'),
('ER','Africa'),
('EE','Europe'),
('SZ','Africa'),
('ET','Africa'),
('FK','Americas'),
('FO','Europe'),
('FJ','Oceania'),
('FI','Europe'),
('FR','Europe'),
('GF','Americas'),
('PF','Oceania'),
('TF','Antarctic'),
('GA','Africa'),
('GM','Africa'),
('GE','Asia'),
('DE','Europe'),
('GH','Africa'),
('GI','Europe'),
('GR','Europe'),
('GL','Americas'),
('GD','Americas'),
('GP','Americas'),
('GU','Oceania'),
('GT','Americas'),
('GG','Europe'),
('GN','Africa'),
('GW','Africa'),
('GY','Americas'),
('HT','Americas'),
('HM','Antarctic'),
('HN','Americas'),
('HK','Asia'),
('HU','Europe'),
('IS','Europe'),
('IN','Asia'),
('ID','Asia'),
('IR','Asia'),
('IQ','Asia'),
('IE','Europe'),
('IM','Europe'),
('IL','Asia'),
('IT','Europe'),
('CI','Africa'),
('JM','Americas'),
('JP','Asia'),
('JE','Europe'),
('JO','Asia'),
('KZ','Asia'),
('KE','Africa'),
('KI','Oceania'),
('XK','Europe'),
('KW','Asia'),
('KG','Asia'),
('LA','Asia'),
('LV','Europe'),
('LB','Asia'),
('LS','Africa'),
('LR','Africa'),
('LY','Africa'),
('LI','Europe'),
('LT','Europe'),
('LU','Europe'),
('MO','Asia'),
('MG','Africa'),
('MW','Africa'),
('MY','Asia'),
('MV','Asia'),
('ML','Africa'),
('MT','Europe'),
('MH','Oceania'),
('MQ','Americas'),
('MR','Africa'),
('MU','Africa'),
('YT','Africa'),
('MX','Americas'),
('FM','Oceania'),
('MD','Europe'),
('MC','Europe'),
('MN','Asia'),
('ME','Europe'),
('MS','Americas'),
('MA','Africa'),
('MZ','Africa'),
('MM','Asia'),
('NA','Africa'),
('NR','Oceania'),
('NP','Asia'),
('NL','Europe'),
('NC','Oceania'),
('NZ','Oceania'),
('NI','Americas'),
('NE','Africa'),
('NG','Africa'),
('NU','Oceania'),
('NF','Oceania'),
('KP','Asia'),
('MK','Europe'),
('MP','Oceania'),
('NO','Europe'),
('OM','Asia'),
('PK','Asia'),
('PW','Oceania'),
('PS','Asia'),
('PA','Americas'),
('PG','Oceania'),
('PY','Americas'),
('PE','Americas'),
('PH','Asia'),
('PN','Oceania'),
('PL','Europe'),
('PT','Europe'),
('PR','Americas'),
('QA','Asia'),
('CG','Africa'),
('RE','Africa'),
('RO','Europe'),
('RU','Europe'),
('RW','Africa'),
('BL','Americas'),
('SH','Africa'),
('KN','Americas'),
('LC','Americas'),
('MF','Americas'),
('PM','Americas'),
('VC','Americas'),
('WS','Oceania'),
('SM','Europe'),
('ST','Africa'),
('SA','Asia'),
('SN','Africa'),
('RS','Europe'),
('SC','Africa'),
('SL','Africa'),
('SG','Asia'),
('SX','Americas'),
('SK','Europe'),
('SI','Europe'),
('SB','Oceania'),
('SO','Africa'),
('ZA','Africa'),
('GS','Antarctic'),
('KR','Asia'),
('SS','Africa'),
('ES','Europe'),
('LK','Asia'),
('SD','Africa'),
('SR','Americas'),
('SJ','Europe'),
('SE','Europe'),
('CH','Europe'),
('SY','Asia'),
('TW','Asia'),
('TJ','Asia'),
('TZ','Africa'),
('TH','Asia'),
('TL','Asia'),
('TG','Africa'),
('TK','Oceania'),
('TO','Oceania'),
('TT','Americas'),
('TN','Africa'),
('TR','Asia'),
('TM','Asia'),
('TC','Americas'),
('TV','Oceania'),
('UG','Africa'),
('UA','Europe'),
('AE','Asia'),
('GB','Europe'),
('US','Americas'),
('UM','Americas'),
('VI','Americas'),
('UY','Americas'),
('UZ','Asia'),
('VU','Oceania'),
('VA','Europe'),
('VE','Americas'),
('VN','Asia'),
('WF','Oceania'),
('EH','Africa'),
('YE','Asia'),
('ZM','Africa'),
('ZW','Africa')
ON CONFLICT DO NOTHING;
-- @@REGIONS-END

CREATE OR REPLACE FUNCTION public.daily_challenge_hint(p_q integer, p_level integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; r public.daily_challenge_runs; v_pick jsonb; v_level integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_level NOT IN (1, 2) THEN RAISE EXCEPTION 'Invalid hint'; END IF;
  SELECT * INTO r FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND q = p_q FOR UPDATE;
  IF NOT FOUND OR r.answered_at IS NOT NULL THEN RAISE EXCEPTION 'Question not active'; END IF;
  v_level := greatest(r.hints, least(p_level, r.hints + 1));   -- one level at a time; asking again for a used level is free
  IF v_level > r.hints THEN UPDATE public.daily_challenge_runs SET hints = v_level WHERE user_id = v_uid AND day = v_day AND q = p_q; END IF;
  SELECT e INTO v_pick FROM jsonb_array_elements(private.ensure_dc_day(v_day)) e WHERE (e->>'q')::int = p_q;
  RETURN jsonb_build_object('level', v_level,
    'region', (SELECT region FROM public.daily_challenge_regions WHERE cca2 = v_pick->>'cca2'),
    'cca2', CASE WHEN v_level >= 2 THEN v_pick->>'cca2' END);
END $$;
REVOKE ALL ON FUNCTION public.daily_challenge_hint(integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.daily_challenge_hint(integer, integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.start_daily_challenge_question(p_q integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; v_pick jsonb; r public.daily_challenge_runs;
  v_limit_ms integer := cfg('dc.time_limit', 20)::int * 1000;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_q NOT BETWEEN 1 AND 3 THEN RAISE EXCEPTION 'Invalid question'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  SELECT e INTO v_pick FROM jsonb_array_elements(private.ensure_dc_day(v_day)) e WHERE (e->>'q')::int = p_q;
  IF p_q > 1 AND NOT EXISTS (SELECT 1 FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND q = p_q - 1 AND answered_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Answer the previous question first';
  END IF;
  INSERT INTO public.daily_challenge_runs(user_id, day, q, kind) VALUES (v_uid, v_day, p_q, v_pick->>'kind') ON CONFLICT DO NOTHING;
  SELECT * INTO r FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND q = p_q;
  IF r.answered_at IS NOT NULL THEN RAISE EXCEPTION 'Already answered'; END IF;
  RETURN jsonb_build_object('q', p_q, 'kind', v_pick->>'kind', 'variant', v_pick->'variant', 'seed', (v_pick->>'seed')::int,
    'cca2', CASE WHEN v_pick->>'kind' = 'neighbours' THEN NULL ELSE v_pick->>'cca2' END,
    'shown', v_pick->'shown', 'hints', r.hints,
    'remaining_ms', greatest(0, v_limit_ms - (extract(epoch FROM (now() - r.started_at)) * 1000)::int));
END $$;
REVOKE ALL ON FUNCTION public.start_daily_challenge_question(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_daily_challenge_question(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.answer_daily_challenge(p_q integer, p_guess text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_day date := (now() AT TIME ZONE 'UTC')::date; v_pick jsonb; r public.daily_challenge_runs;
  v_limit_ms integer := cfg('dc.time_limit', 20)::int * 1000; v_elapsed integer; v_correct boolean := false;
  v_conq numeric := 1; v_speed numeric; v_hint numeric; v_gold integer := 0; v_xp integer := 0; v_ticket integer := 0;
  v_done integer; v_all boolean; v_streak integer := 0; v_last date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid FOR UPDATE), false) THEN v_conq := cfg('conqueror.multiplier', 2); END IF;
  SELECT * INTO r FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND q = p_q FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Question not started'; END IF;
  IF r.answered_at IS NOT NULL THEN RAISE EXCEPTION 'Already answered'; END IF;
  SELECT e INTO v_pick FROM jsonb_array_elements(private.ensure_dc_day(v_day)) e WHERE (e->>'q')::int = p_q;
  v_elapsed := least((extract(epoch FROM (now() - r.started_at)) * 1000)::int, 600000);
  IF p_guess IS NOT NULL AND length(p_guess) = 2 AND v_elapsed <= v_limit_ms + 3000 THEN
    IF v_pick->>'kind' = 'neighbours' THEN
      v_correct := EXISTS (SELECT 1 FROM public.daily_challenge_borders b WHERE b.cca2 = upper(p_guess)
                           AND b.nb @> ARRAY(SELECT jsonb_array_elements_text(v_pick->'shown')));
    ELSE
      v_correct := upper(p_guess) = v_pick->>'cca2';
    END IF;
  END IF;
  IF v_correct THEN
    v_speed := 1 + cfg('dc.speed_bonus', 0.5) * greatest(0, 1 - v_elapsed::numeric / v_limit_ms);
    v_hint := greatest(0, 1 - cfg('dc.hint_penalty', 0.25) * r.hints);
    v_gold := round(cfg('dc.gold.correct', 100) * v_speed * v_hint * v_conq)::integer;
    v_xp := round(cfg('dc.xp.correct', 40) * v_speed * v_hint * v_conq)::integer;
  END IF;
  UPDATE public.daily_challenge_runs SET answered_at = now(), guess = upper(p_guess), correct = v_correct, elapsed_ms = v_elapsed, gold = v_gold, xp = v_xp
  WHERE user_id = v_uid AND day = v_day AND q = p_q;
  SELECT count(*), bool_and(correct) INTO v_done, v_all FROM public.daily_challenge_runs WHERE user_id = v_uid AND day = v_day AND answered_at IS NOT NULL;
  IF v_done = 3 THEN
    SELECT streak, last_day INTO v_streak, v_last FROM public.daily_challenge_streaks WHERE user_id = v_uid;
    v_streak := CASE WHEN v_last = v_day THEN COALESCE(v_streak, 1)
                     WHEN v_last = v_day - 1 THEN COALESCE(v_streak, 0) + 1 ELSE 1 END;
    INSERT INTO public.daily_challenge_streaks(user_id, streak, best, last_day) VALUES (v_uid, v_streak, v_streak, v_day)
    ON CONFLICT (user_id) DO UPDATE SET streak = v_streak, best = greatest(public.daily_challenge_streaks.best, v_streak), last_day = v_day;
    IF v_all THEN v_ticket := cfg('dc.ticket_bonus', 1)::int; END IF;
  END IF;
  IF v_gold > 0 OR v_xp > 0 OR v_ticket > 0 THEN
    UPDATE public.profiles SET gold_balance = gold_balance + v_gold, xp = COALESCE(xp, 0) + v_xp, tickets = COALESCE(tickets, 0) + v_ticket WHERE id = v_uid;
  END IF;
  RETURN jsonb_build_object('correct', v_correct, 'answer', v_pick->>'cca2', 'gold', v_gold, 'xp', v_xp, 'ticket', v_ticket,
    'done', v_done = 3, 'streak', v_streak);
END $$;
REVOKE ALL ON FUNCTION public.answer_daily_challenge(integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.answer_daily_challenge(integer, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
