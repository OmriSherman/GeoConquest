-- Pigment Hunt (Feature 12): the endgame quiz. RUN AFTER 20261030000000_wonders_test_mode.sql and 20261011000000_daily_challenge.sql.
--
-- 15 hard questions (game_config wonders.hunt_questions), ONE wrong answer or timeout ends the run. Winning = 1 pigment for the
-- active wonder. A try costs wonders.hunt_tickets tickets (30), paid when the run starts (free in wonders.test_mode).
-- Six question kinds: flag, capital, shape (pick one of 6, built by the app) + palette, zoom, neighbours (typed, like Daily Challenge).
-- The SERVER picks the countries (daily_challenge_pool, hard = diff >= wonders.hunt_min_diff), runs the clock and checks every answer.
--   start_pigment_hunt()    gate + charge + create the run (or resume the one in progress, no second charge)
--   start_hunt_question()   starts / resumes the clock of the current question and returns what the app draws
--   answer_hunt_question(g) ONE guess (null = time ran out); returns correct / answer / won / next position

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('wonders.hunt_questions', 15, 'Wonders', 'Pigment Hunt: number of questions (one mistake ends it)', 3, 50),
  ('wonders.hunt_tickets',   30, 'Wonders', 'Pigment Hunt: tickets per try',                           0, 10000),
  ('wonders.hunt_time',      20, 'Wonders', 'Pigment Hunt: seconds per question',                      5, 120),
  ('wonders.hunt_min_diff',   4, 'Wonders', 'Pigment Hunt: only countries at least this obscure (1 famous .. 10 obscure)', 1, 10)
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.hunt_runs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  wonder_id  text NOT NULL,
  questions  jsonb NOT NULL,
  current    integer NOT NULL DEFAULT 1,
  started_at timestamptz,                 -- clock of the current question (null until start_hunt_question)
  status     text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'won', 'lost'))
);
CREATE UNIQUE INDEX IF NOT EXISTS hunt_one_active ON public.hunt_runs(user_id) WHERE status = 'active';
ALTER TABLE public.hunt_runs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.hunt_runs FROM anon, authenticated;

CREATE SCHEMA IF NOT EXISTS private;

-- The wonder a pigment would go to, or an error saying why not.
CREATE OR REPLACE FUNCTION private.hunt_target(p_uid uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_order text[] := public.wonder_order(); v_w text; v_state public.user_wonders; v_xp bigint; v_owned int;
BEGIN
  IF cfg('wonders.test_mode', 0) <> 1 THEN
    SELECT COALESCE(xp, 0) INTO v_xp FROM public.profiles WHERE id = p_uid;
    IF public.level_from_xp(v_xp) < cfg('wonders.level_required', 100) THEN RAISE EXCEPTION 'Level too low'; END IF;
    SELECT count(*) INTO v_owned FROM public.owned_countries WHERE user_id = p_uid;
    IF v_owned < cfg('wonders.countries_required', 250) THEN RAISE EXCEPTION 'Not enough countries'; END IF;
  END IF;
  FOREACH v_w IN ARRAY v_order LOOP
    SELECT * INTO v_state FROM public.user_wonders WHERE user_id = p_uid AND wonder_id = v_w;
    IF NOT FOUND OR v_state.completed_at IS NULL THEN
      IF FOUND AND bit_count(v_state.colors::bit(10)) + v_state.pigments >= 10 THEN RAISE EXCEPTION 'No pigments left'; END IF;
      RETURN v_w;
    END IF;
  END LOOP;
  RAISE EXCEPTION 'All wonders finished';
END $$;

CREATE OR REPLACE FUNCTION private.hunt_pick(p_pool text, p_taken text[], p_mind int) RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT cca2 FROM (
    SELECT p.cca2, (p.diff >= p_mind) AS ok FROM public.daily_challenge_pool p WHERE p.kind = p_pool AND NOT (p.cca2 = ANY(p_taken))
  ) s ORDER BY ok DESC, random() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.start_pigment_hunt() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_run public.hunt_runs; v_limit_ms int := cfg('wonders.hunt_time', 20)::int * 1000;
  v_n int := cfg('wonders.hunt_questions', 15)::int; v_mind int := cfg('wonders.hunt_min_diff', 4)::int; v_cost int := cfg('wonders.hunt_tickets', 30)::int;
  v_wonder text; v_qs jsonb := '[]'::jsonb; v_taken text[] := '{}'; v_kinds text[] := ARRAY['flag', 'capital', 'shape', 'palette', 'zoom', 'neighbours'];
  v_kind text; v_pool text; v_cca2 text; i int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  SELECT * INTO v_run FROM public.hunt_runs WHERE user_id = v_uid AND status = 'active';
  IF FOUND THEN
    IF v_run.started_at IS NOT NULL AND (extract(epoch FROM (now() - v_run.started_at)) * 1000) > v_limit_ms + 5000 THEN
      UPDATE public.hunt_runs SET status = 'lost' WHERE id = v_run.id;   -- walked away mid-question: counts as a miss
    ELSE
      RETURN jsonb_build_object('resumed', true, 'current', v_run.current, 'total', jsonb_array_length(v_run.questions));
    END IF;
  END IF;
  v_wonder := private.hunt_target(v_uid);
  IF cfg('wonders.test_mode', 0) <> 1 AND v_cost > 0 THEN
    IF COALESCE((SELECT tickets FROM public.profiles WHERE id = v_uid), 0) < v_cost THEN RAISE EXCEPTION 'Not enough tickets'; END IF;
    UPDATE public.profiles SET tickets = tickets - v_cost WHERE id = v_uid;
  END IF;
  FOR i IN 1..v_n LOOP
    v_kind := v_kinds[1 + floor(random() * array_length(v_kinds, 1))::int];
    v_pool := CASE v_kind WHEN 'shape' THEN 'zoom' WHEN 'flag' THEN 'palette' WHEN 'capital' THEN 'palette' ELSE v_kind END;
    v_cca2 := private.hunt_pick(v_pool, v_taken, v_mind);
    IF v_cca2 IS NULL THEN RAISE EXCEPTION 'Pigment Hunt pool is empty'; END IF;
    v_taken := v_taken || v_cca2;
    v_qs := v_qs || jsonb_build_array(jsonb_build_object('q', i, 'kind', v_kind, 'cca2', v_cca2,
      'seed', floor(random() * 1000000000)::int,
      'variant', CASE WHEN v_kind = 'neighbours' THEN CASE WHEN random() < 0.5 THEN 'shape' ELSE 'flag' END END,
      'shown', CASE WHEN v_kind = 'neighbours' THEN
         (SELECT to_jsonb(array_agg(x)) FROM (SELECT x FROM unnest((SELECT nb FROM public.daily_challenge_borders WHERE cca2 = v_cca2)) x ORDER BY random() LIMIT 6) s)
       END));
  END LOOP;
  INSERT INTO public.hunt_runs(user_id, wonder_id, questions) VALUES (v_uid, v_wonder, v_qs);
  RETURN jsonb_build_object('resumed', false, 'current', 1, 'total', v_n);
END $$;

CREATE OR REPLACE FUNCTION public.start_hunt_question() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_run public.hunt_runs; v_pick jsonb; v_limit_ms int := cfg('wonders.hunt_time', 20)::int * 1000;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO v_run FROM public.hunt_runs WHERE user_id = v_uid AND status = 'active' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No active hunt'; END IF;
  IF v_run.started_at IS NULL THEN
    UPDATE public.hunt_runs SET started_at = now() WHERE id = v_run.id;
    v_run.started_at := now();
  END IF;
  SELECT e INTO v_pick FROM jsonb_array_elements(v_run.questions) e WHERE (e->>'q')::int = v_run.current;
  RETURN jsonb_build_object('q', v_run.current, 'total', jsonb_array_length(v_run.questions), 'kind', v_pick->>'kind',
    'variant', v_pick->'variant', 'seed', (v_pick->>'seed')::int,
    'cca2', CASE WHEN v_pick->>'kind' = 'neighbours' THEN NULL ELSE v_pick->>'cca2' END,   -- a Neighbours question must not reveal its answer
    'shown', v_pick->'shown',
    'remaining_ms', greatest(0, v_limit_ms - (extract(epoch FROM (now() - v_run.started_at)) * 1000)::int));
END $$;

CREATE OR REPLACE FUNCTION public.answer_hunt_question(p_guess text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_run public.hunt_runs; v_pick jsonb; v_limit_ms int := cfg('wonders.hunt_time', 20)::int * 1000;
  v_elapsed int; v_correct boolean := false; v_total int; v_won boolean := false;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  SELECT * INTO v_run FROM public.hunt_runs WHERE user_id = v_uid AND status = 'active' FOR UPDATE;
  IF NOT FOUND OR v_run.started_at IS NULL THEN RAISE EXCEPTION 'Question not started'; END IF;
  v_total := jsonb_array_length(v_run.questions);
  SELECT e INTO v_pick FROM jsonb_array_elements(v_run.questions) e WHERE (e->>'q')::int = v_run.current;
  v_elapsed := least((extract(epoch FROM (now() - v_run.started_at)) * 1000)::int, 600000);
  IF p_guess IS NOT NULL AND length(p_guess) = 2 AND v_elapsed <= v_limit_ms + 3000 THEN
    IF v_pick->>'kind' = 'neighbours' THEN
      v_correct := EXISTS (SELECT 1 FROM public.daily_challenge_borders b WHERE b.cca2 = upper(p_guess)
                           AND b.nb @> ARRAY(SELECT jsonb_array_elements_text(v_pick->'shown')));
    ELSE
      v_correct := upper(p_guess) = v_pick->>'cca2';
    END IF;
  END IF;
  IF NOT v_correct THEN
    UPDATE public.hunt_runs SET status = 'lost' WHERE id = v_run.id;
  ELSIF v_run.current >= v_total THEN
    UPDATE public.hunt_runs SET status = 'won' WHERE id = v_run.id;
    INSERT INTO public.user_wonders(user_id, wonder_id) VALUES (v_uid, v_run.wonder_id) ON CONFLICT DO NOTHING;
    UPDATE public.user_wonders SET pigments = pigments + 1
    WHERE user_id = v_uid AND wonder_id = v_run.wonder_id AND completed_at IS NULL AND bit_count(colors::bit(10)) + pigments < 10;
    v_won := true;
  ELSE
    UPDATE public.hunt_runs SET current = current + 1, started_at = NULL WHERE id = v_run.id;
  END IF;
  RETURN jsonb_build_object('correct', v_correct, 'answer', v_pick->>'cca2', 'won', v_won,
    'done', (NOT v_correct) OR v_won, 'current', v_run.current, 'total', v_total);
END $$;

REVOKE ALL ON FUNCTION public.start_pigment_hunt(), public.start_hunt_question(), public.answer_hunt_question(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_pigment_hunt(), public.start_hunt_question(), public.answer_hunt_question(text) TO authenticated;
REVOKE ALL ON FUNCTION private.hunt_target(uuid), private.hunt_pick(text, text[], int) FROM PUBLIC, anon, authenticated;
NOTIFY pgrst, 'reload schema';
