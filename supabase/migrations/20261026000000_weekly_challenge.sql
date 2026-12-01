-- Features 2 + 3: Weekly Challenge and the Weekly Winners announcement.
-- RUN AFTER 20261025000000_daily_quests_hard_fallback.sql (needs cfg(), level_from_xp(), quiz_answers, daily_challenge_pool/regions/borders,
-- quest_templates). Run it ONCE (it wraps private.quest_progress; a second run is skipped safely).
--
-- Every week (Monday 00:00 UTC - Sunday 23:59 UTC) has ONE format + one quiz mode, picked automatically (last week's format and mode
-- never repeat) or by hand: insert a row for a future week into weekly_challenges from the dashboard / SQL editor. Everyone plays the
-- same task and is ranked by a percentage / ratio, never by totals. Every difficulty counts, so an Easy-only player can win too.
--
--   C Consistency        % of the week's quizzes scoring >= 80%              (min 5 quizzes)
--   G Hard Mode          % correct answers in the week's mode, Hard difficulty only (min 30 answers)
--   K Continent Clash    % correct on one continent's countries              (min 15 answers)
--   M Perfect Rate       % of the week's quizzes that were 100%              (min 5 quizzes)
--   A Speed & Accuracy (points), N Compass Precision (degrees) and B Gold Efficiency (hard to explain, gameable) are built but switched off.
--   Re-enable one with: UPDATE weekly_formats SET enabled = true WHERE code = 'A';
-- Millionaire / Nightmare are not in the rotation yet (add them to weekly_formats.modes once a free entry exists).
--
-- Winners: the first call after the week closes ranks everybody ONCE (weekly_finalize), saves the result + each player's standing and
-- prize, and the popup only reads that. Prizes (game_config, weekly.*) are claimed with claim_weekly_prize(); gold is x Conqueror.
-- The old weekly XP leaderboard prize (award_weekly_leaderboard_rewards) is switched off so nobody is paid twice.

-- ── Config (dashboard-editable) ─────────────────────────────────────────────
INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('weekly.prize.gold.1',    9000, 'Weekly', 'Weekly Challenge 1st place: gold',   0, 10000000),
  ('weekly.prize.gold.2',    6000, 'Weekly', 'Weekly Challenge 2nd place: gold',   0, 10000000),
  ('weekly.prize.gold.3',    4500, 'Weekly', 'Weekly Challenge 3rd place: gold',   0, 10000000),
  ('weekly.prize.tickets.1',   15, 'Weekly', 'Weekly Challenge 1st place: tickets', 0, 1000),
  ('weekly.prize.tickets.2',   12, 'Weekly', 'Weekly Challenge 2nd place: tickets', 0, 1000),
  ('weekly.prize.tickets.3',    9, 'Weekly', 'Weekly Challenge 3rd place: tickets', 0, 1000),
  ('weekly.prize.gold.4_5',  1500, 'Weekly', 'Weekly Challenge 4th-5th place: gold', 0, 10000000),
  ('weekly.prize.gold.6_10',  300, 'Weekly', 'Weekly Challenge 6th-10th place: gold', 0, 10000000),
  ('weekly.prize.gold.rest',   50, 'Weekly', 'Weekly Challenge: gold for everyone ranked below 10th', 0, 1000000),
  ('weekly.eff.min_gold',   2000, 'Weekly', 'Gold Efficiency: gold you must earn this week to qualify', 0, 10000000),
  ('weekly.speed.slow',       12, 'Weekly', 'Speed & Accuracy: seconds per question that earn no speed bonus', 1, 120),
  ('weekly.speed.fast',        2, 'Weekly', 'Speed & Accuracy: seconds per question that earn the full speed bonus', 0, 60),
  ('weekly.speed.bonus',     0.5, 'Weekly', 'Speed & Accuracy: maximum speed bonus (0.5 = +50%)', 0, 5),
  ('weekly.fast_ms',        3000, 'Weekly', 'Lightning Round: an answer is "fast" below this many milliseconds', 500, 10000),
  ('weekly.cache_secs',       60, 'Weekly', 'How often the live weekly ranking is recalculated (seconds)', 10, 3600)
ON CONFLICT (key) DO NOTHING;

-- ── Tables ──────────────────────────────────────────────────────────────────
-- modes: the quiz modes a week of this format can use (NULL = no mode). weight: how often it is picked. min_n: qualifying minimum.
CREATE TABLE IF NOT EXISTS public.weekly_formats (
  code    text PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT true,
  weight  integer NOT NULL DEFAULT 10 CHECK (weight >= 0),
  modes   text[],
  min_n   integer NOT NULL DEFAULT 1
);
INSERT INTO public.weekly_formats(code, weight, modes, min_n) VALUES
  ('A', 14, ARRAY['flag','shape','capitals','borders','trail'], 3),
  ('B', 14, NULL, 1),
  ('C', 10, ARRAY['flag','shape','capitals','borders','trail'], 5),
  ('G',  8, ARRAY['flag','shape','capitals','borders'], 30),
  ('K',  8, ARRAY['flag','shape','capitals','borders'], 10),
  ('M',  8, ARRAY['flag','shape','capitals','borders','trail'], 5),
  ('N',  6, ARRAY['compass'], 3)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.weekly_challenges (
  week_start date PRIMARY KEY,                       -- the Monday (UTC)
  format     text NOT NULL REFERENCES public.weekly_formats(code),
  mode       text,
  arg        text,                                   -- K: the continent
  created_at timestamptz NOT NULL DEFAULT now()
);


-- live ranking cache (rebuilt at most every weekly.cache_secs) and the saved final result
CREATE TABLE IF NOT EXISTS public.weekly_board (
  week_start date NOT NULL, user_id uuid NOT NULL, rank integer NOT NULL, value numeric NOT NULL, n integer NOT NULL,
  PRIMARY KEY (week_start, user_id)
);
CREATE INDEX IF NOT EXISTS weekly_board_rank ON public.weekly_board (week_start, rank);
CREATE TABLE IF NOT EXISTS public.weekly_board_meta (week_start date PRIMARY KEY, computed_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS public.weekly_results (
  week_start   date PRIMARY KEY,
  format       text NOT NULL, mode text, arg text,
  player_count integer NOT NULL,
  finalized_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.weekly_standings (
  week_start date NOT NULL,
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rank       integer NOT NULL,
  value      numeric NOT NULL,
  n          integer NOT NULL,
  prize_gold integer NOT NULL DEFAULT 0,
  prize_tickets integer NOT NULL DEFAULT 0,
  claimed    boolean NOT NULL DEFAULT false,
  PRIMARY KEY (week_start, user_id)
);
CREATE INDEX IF NOT EXISTS weekly_standings_rank ON public.weekly_standings (week_start, rank);

-- Only percentage formats are in the rotation. (Safe to re-run: a not-yet-finished week that got a switched-off format is re-picked.)
UPDATE public.weekly_formats SET enabled = false WHERE code IN ('A', 'B', 'J', 'L', 'N');
UPDATE public.weekly_formats SET min_n = CASE code WHEN 'G' THEN 30 ELSE 10 END WHERE code IN ('G', 'K');     -- a 10-question quiz can qualify (answers, not quizzes)
DELETE FROM public.weekly_challenges c
  WHERE c.format IN ('A', 'B', 'J', 'L', 'N') AND c.week_start >= date_trunc('week', now() AT TIME ZONE 'UTC')::date
    AND NOT EXISTS (SELECT 1 FROM public.weekly_results r WHERE r.week_start = c.week_start);
DROP FUNCTION IF EXISTS public.submit_weekly_sprint(text);
DROP FUNCTION IF EXISTS private.weekly_sprint_targets(date);
DROP TABLE IF EXISTS public.weekly_sprint_runs;

ALTER TABLE public.weekly_formats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_board ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_board_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_standings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.weekly_formats, public.weekly_challenges, public.weekly_board,
              public.weekly_board_meta, public.weekly_results, public.weekly_standings FROM anon, authenticated;

-- ── Raw data the formats need ───────────────────────────────────────────────
ALTER TABLE public.quiz_results ADD COLUMN IF NOT EXISTS avg_err numeric;          -- Compass: average error in degrees
ALTER TABLE public.quiz_answers ADD COLUMN IF NOT EXISTS ms integer;               -- answer time (Lightning Round)

-- Same as before, but also keeps how long each answer took (the app sends it as "t", in ms).
CREATE OR REPLACE FUNCTION public.record_quiz_answers(p_key text, p_answers jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); r public.quiz_results; v_n integer; v_ok integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_answers IS NULL OR jsonb_typeof(p_answers) <> 'array' OR jsonb_array_length(p_answers) NOT BETWEEN 1 AND 40 THEN RETURN false; END IF;
  SELECT * INTO r FROM public.quiz_results WHERE user_id = v_uid AND client_result_key = p_key;
  IF NOT FOUND OR r.quiz_type NOT IN ('flag', 'shape', 'capitals', 'borders') THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM public.quiz_answers WHERE user_id = v_uid AND key = p_key) THEN RETURN true; END IF;
  v_n := jsonb_array_length(p_answers);
  SELECT count(*) INTO v_ok FROM jsonb_array_elements(p_answers) a WHERE COALESCE((a->>'ok')::boolean, false);
  IF v_n <> r.total_questions OR v_ok <> r.score THEN RETURN false; END IF;
  INSERT INTO public.quiz_answers(user_id, key, seq, day, mode, cca2, ok, ms)
  SELECT v_uid, p_key, (o - 1)::int, (r.played_at AT TIME ZONE 'UTC')::date, r.quiz_type, upper(left(a->>'c', 2)), COALESCE((a->>'ok')::boolean, false),
         CASE WHEN a->>'t' ~ '^[0-9]{1,6}$' THEN least((a->>'t')::int, 60000) END
  FROM jsonb_array_elements(p_answers) WITH ORDINALITY AS t(a, o)
  WHERE length(a->>'c') = 2
  ON CONFLICT DO NOTHING;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_quiz_answers(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_quiz_answers(text, jsonb) TO authenticated;

-- Compass: the app reports the average error of the quiz. It must be possible given the saved score
-- (score = rounds within 10 deg, the rest are 10-180 deg off), so it cannot be made up freely.
CREATE OR REPLACE FUNCTION public.record_quiz_error(p_key text, p_avg numeric) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); n integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  UPDATE public.quiz_results SET avg_err = round(p_avg, 2)
  WHERE user_id = v_uid AND client_result_key = p_key AND quiz_type = 'compass' AND avg_err IS NULL AND total_questions > 0
    AND p_avg BETWEEN 0 AND 180
    AND p_avg * total_questions >= (total_questions - score) * 10 - 0.5
    AND p_avg * total_questions <= score * 10 + (total_questions - score) * 180 + 0.5;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END $$;
REVOKE ALL ON FUNCTION public.record_quiz_error(text, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_quiz_error(text, numeric) TO authenticated;

-- Every gold decrease is logged (Gold Efficiency). A trigger cannot be bypassed by any purchase path.
-- (Losses such as the Nightmare penalty also count as gold spent; they are a gold sink too.)
CREATE TABLE IF NOT EXISTS public.gold_spend (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  at      timestamptz NOT NULL DEFAULT now(),
  amount  integer NOT NULL CHECK (amount > 0)
);
CREATE INDEX IF NOT EXISTS gold_spend_user_at ON public.gold_spend (user_id, at);
ALTER TABLE public.gold_spend ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.gold_spend FROM anon, authenticated;
CREATE OR REPLACE FUNCTION private.log_gold_spend() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  INSERT INTO public.gold_spend(user_id, amount) VALUES (NEW.id, OLD.gold_balance - NEW.gold_balance);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_gold_spend ON public.profiles;
CREATE TRIGGER trg_gold_spend AFTER UPDATE OF gold_balance ON public.profiles
  FOR EACH ROW WHEN (NEW.gold_balance < OLD.gold_balance) EXECUTE FUNCTION private.log_gold_spend();

-- ── Picking the week's challenge ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION private.ensure_weekly_challenge(p_week date) RETURNS public.weekly_challenges
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c public.weekly_challenges; prev public.weekly_challenges; f public.weekly_formats; v_mode text; v_arg text;
BEGIN
  SELECT * INTO c FROM public.weekly_challenges WHERE week_start = p_week;
  IF FOUND THEN RETURN c; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('weekly_pick'));
  SELECT * INTO c FROM public.weekly_challenges WHERE week_start = p_week;
  IF FOUND THEN RETURN c; END IF;
  SELECT * INTO prev FROM public.weekly_challenges WHERE week_start < p_week ORDER BY week_start DESC LIMIT 1;
  -- weighted random format, never the same as last week's
  SELECT * INTO f FROM public.weekly_formats WHERE enabled AND weight > 0 AND code IS DISTINCT FROM prev.format
    ORDER BY -ln(1.0 - random()) / weight LIMIT 1;
  IF NOT FOUND THEN SELECT * INTO f FROM public.weekly_formats WHERE enabled ORDER BY weight DESC LIMIT 1; END IF;
  IF NOT FOUND THEN RETURN c; END IF;     -- no format enabled: no challenge this week
  IF f.modes IS NOT NULL THEN
    SELECT m INTO v_mode FROM unnest(f.modes) m ORDER BY (m = prev.mode), random() LIMIT 1;   -- prefers a mode other than last week's
  END IF;
  IF f.code = 'K' THEN
    SELECT region INTO v_arg FROM (SELECT DISTINCT region FROM public.daily_challenge_regions WHERE region <> 'Antarctic') r ORDER BY random() LIMIT 1;
  END IF;
  INSERT INTO public.weekly_challenges(week_start, format, mode, arg) VALUES (p_week, f.code, v_mode, v_arg)
  ON CONFLICT (week_start) DO NOTHING;
  SELECT * INTO c FROM public.weekly_challenges WHERE week_start = p_week;
  RETURN c;
END $$;

-- ── Scoring ─────────────────────────────────────────────────────────────────
-- The week's results in a mode (every difficulty counts).
DROP FUNCTION IF EXISTS private.weekly_quizzes(date, text);
CREATE OR REPLACE FUNCTION private.weekly_quizzes(p_week date, p_mode text, p_uid uuid DEFAULT NULL) RETURNS SETOF public.quiz_results
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT r.* FROM public.quiz_results r
  WHERE r.played_at >= (p_week::text || ' 00:00:00+00')::timestamptz AND r.played_at < ((p_week + 7)::text || ' 00:00:00+00')::timestamptz
    AND r.quiz_type = p_mode AND r.total_questions > 0 AND (p_uid IS NULL OR r.user_id = p_uid);
$$;

-- value = the format's number; tie = tiebreak (lower wins; time of the last quiz); n = what qualified.
DROP FUNCTION IF EXISTS private.weekly_scores(date);
CREATE OR REPLACE FUNCTION private.weekly_scores(p_week date, p_uid uuid DEFAULT NULL) RETURNS TABLE(user_id uuid, value numeric, tie numeric, n integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  c public.weekly_challenges; f public.weekly_formats;
  w0 timestamptz := (p_week::text || ' 00:00:00+00')::timestamptz; w1 timestamptz := ((p_week + 7)::text || ' 00:00:00+00')::timestamptz;
  v_slow numeric := cfg('weekly.speed.slow', 12); v_fast numeric := cfg('weekly.speed.fast', 2);
BEGIN
  SELECT * INTO c FROM public.weekly_challenges WHERE week_start = p_week;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT * INTO f FROM public.weekly_formats WHERE code = c.format;

  IF c.format = 'A' THEN
    RETURN QUERY SELECT q.user_id,
        round(100.0 * sum(q.score) / sum(q.total_questions)
          * (1 + cfg('weekly.speed.bonus', 0.5) * least(1, greatest(0, (v_slow - sum(q.elapsed_seconds)::numeric / sum(q.total_questions)) / greatest(v_slow - v_fast, 0.1)))), 1),
        extract(epoch FROM max(q.played_at))::numeric, count(*)::integer
      FROM private.weekly_quizzes(p_week, c.mode, p_uid) q WHERE q.elapsed_seconds > 0
      GROUP BY q.user_id HAVING count(*) >= f.min_n;
  ELSIF c.format = 'B' THEN
    -- earned = quiz gold; counted spending = spending that came out of gold earned earlier THIS week (no old savings).
    -- deficit = the most the spending ever got ahead of the earnings; counted = total spent - deficit.
    RETURN QUERY
      WITH ev AS (
        SELECT r.user_id, r.played_at AS at, greatest(coalesce(r.gold_earned, 0), 0)::bigint AS e, 0::bigint AS s
        FROM public.quiz_results r WHERE r.played_at >= w0 AND r.played_at < w1
        UNION ALL
        SELECT g.user_id, g.at, 0, g.amount FROM public.gold_spend g WHERE g.at >= w0 AND g.at < w1
      ), run AS (
        SELECT ev.user_id, ev.at, sum(ev.e) OVER w AS ce, sum(ev.s) OVER w AS cs
        FROM ev WINDOW w AS (PARTITION BY ev.user_id ORDER BY ev.at, ev.s ROWS UNBOUNDED PRECEDING)
      ), cnt AS (
        SELECT run.user_id, run.at, run.ce, run.cs,
               run.cs - greatest(0, max(run.cs - run.ce) OVER (PARTITION BY run.user_id ORDER BY run.at, run.cs ROWS UNBOUNDED PRECEDING)) AS counted
        FROM run
      ), fin AS (
        SELECT cnt.user_id, max(cnt.ce) AS earned, max(cnt.counted) AS counted FROM cnt GROUP BY cnt.user_id
      ), fin2 AS (
        SELECT fin.*, (SELECT min(c2.at) FROM cnt c2 WHERE c2.user_id = fin.user_id AND c2.counted = fin.counted) AS reached FROM fin
      )
      SELECT fin2.user_id, round(100.0 * least(fin2.counted, fin2.earned) / fin2.earned, 1), extract(epoch FROM coalesce(fin2.reached, w1))::numeric, 1
      FROM fin2 WHERE fin2.earned >= cfg('weekly.eff.min_gold', 2000) AND fin2.earned > 0;
  ELSIF c.format = 'C' THEN
    RETURN QUERY SELECT q.user_id, round(100.0 * count(*) FILTER (WHERE 100 * q.score >= 80 * q.total_questions) / count(*), 1),
        extract(epoch FROM max(q.played_at))::numeric, count(*)::integer
      FROM private.weekly_quizzes(p_week, c.mode, p_uid) q GROUP BY q.user_id HAVING count(*) >= f.min_n;
  ELSIF c.format = 'M' THEN
    RETURN QUERY SELECT q.user_id, round(100.0 * count(*) FILTER (WHERE q.score = q.total_questions) / count(*), 1),
        extract(epoch FROM max(q.played_at))::numeric, count(*)::integer
      FROM private.weekly_quizzes(p_week, c.mode, p_uid) q GROUP BY q.user_id HAVING count(*) >= f.min_n;
  ELSIF c.format = 'G' THEN
    RETURN QUERY SELECT q.user_id, round(100.0 * sum(q.score) / sum(q.total_questions), 1), extract(epoch FROM max(q.played_at))::numeric, sum(q.total_questions)::integer
      FROM private.weekly_quizzes(p_week, c.mode, p_uid) q WHERE q.difficulty = 'hard'
      GROUP BY q.user_id HAVING sum(q.total_questions) >= f.min_n;
  ELSIF c.format = 'K' THEN
    RETURN QUERY SELECT q.user_id, round(100.0 * count(*) FILTER (WHERE a.ok) / count(*), 1), extract(epoch FROM max(q.played_at))::numeric, count(*)::integer
      FROM private.weekly_quizzes(p_week, c.mode, p_uid) q
      JOIN public.quiz_answers a ON a.user_id = q.user_id AND a.key = q.client_result_key
      JOIN public.daily_challenge_regions r ON r.cca2 = a.cca2 AND r.region = c.arg
      GROUP BY q.user_id HAVING count(*) >= f.min_n;
  ELSIF c.format = 'N' THEN
    RETURN QUERY SELECT q.user_id, round(sum(q.avg_err * q.total_questions) / sum(q.total_questions), 1),
        extract(epoch FROM max(q.played_at))::numeric, count(*)::integer
      FROM private.weekly_quizzes(p_week, 'compass', p_uid) q WHERE q.avg_err IS NOT NULL
      GROUP BY q.user_id HAVING count(*) >= f.min_n;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION private.weekly_ranked(p_week date) RETURNS TABLE(user_id uuid, value numeric, n integer, rnk integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_f text;
BEGIN
  SELECT format INTO v_f FROM public.weekly_challenges WHERE week_start = p_week;
  RETURN QUERY SELECT s.user_id, s.value, s.n,
      (row_number() OVER (ORDER BY CASE WHEN v_f = 'N' THEN s.value ELSE -s.value END, s.tie, s.user_id))::integer
    FROM private.weekly_scores(p_week) s;
END $$;

CREATE OR REPLACE FUNCTION private.weekly_refresh_board(p_week date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.weekly_board_meta WHERE week_start = p_week
             AND computed_at > now() - make_interval(secs => cfg('weekly.cache_secs', 60)::integer)) THEN RETURN; END IF;
  IF NOT pg_try_advisory_xact_lock(hashtext('weekly_board')) THEN RETURN; END IF;   -- someone else is rebuilding it
  DELETE FROM public.weekly_board WHERE week_start = p_week;
  INSERT INTO public.weekly_board(week_start, user_id, rank, value, n) SELECT p_week, r.user_id, r.rnk, r.value, r.n FROM private.weekly_ranked(p_week) r;
  INSERT INTO public.weekly_board_meta(week_start, computed_at) VALUES (p_week, now())
  ON CONFLICT (week_start) DO UPDATE SET computed_at = now();
END $$;

-- ── Final result: ranked once, saved ────────────────────────────────────────
CREATE OR REPLACE FUNCTION private.weekly_finalize(p_week date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c public.weekly_challenges; v_n integer;
BEGIN
  IF EXISTS (SELECT 1 FROM public.weekly_results WHERE week_start = p_week) THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('weekly_finalize'));
  IF EXISTS (SELECT 1 FROM public.weekly_results WHERE week_start = p_week) THEN RETURN; END IF;
  SELECT * INTO c FROM public.weekly_challenges WHERE week_start = p_week;
  IF NOT FOUND OR p_week + 7 > (now() AT TIME ZONE 'UTC')::date THEN RETURN; END IF;     -- unknown or not over yet
  INSERT INTO public.weekly_standings(week_start, user_id, rank, value, n, prize_gold, prize_tickets)
  SELECT p_week, r.user_id, r.rnk, r.value, r.n,
         (CASE WHEN r.rnk <= 3 THEN cfg('weekly.prize.gold.' || r.rnk, 0) WHEN r.rnk <= 5 THEN cfg('weekly.prize.gold.4_5', 1500)
               WHEN r.rnk <= 10 THEN cfg('weekly.prize.gold.6_10', 300) ELSE cfg('weekly.prize.gold.rest', 50) END)::integer,
         (CASE WHEN r.rnk <= 3 THEN cfg('weekly.prize.tickets.' || r.rnk, 0) ELSE 0 END)::integer
  FROM private.weekly_ranked(p_week) r;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  INSERT INTO public.weekly_results(week_start, format, mode, arg, player_count) VALUES (p_week, c.format, c.mode, c.arg, v_n);
  DELETE FROM public.weekly_board WHERE week_start = p_week;
END $$;

-- ── What the app calls ──────────────────────────────────────────────────────
-- This week: the challenge, the live top 100, my place and the prizes.
CREATE OR REPLACE FUNCTION public.get_weekly_challenge() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_week date := date_trunc('week', now() AT TIME ZONE 'UTC')::date;
  c public.weekly_challenges; f public.weekly_formats; v_me jsonb; v_top jsonb; v_total integer; v_played integer := 0; v_val numeric;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  c := private.ensure_weekly_challenge(v_week);
  IF c.week_start IS NULL THEN RETURN NULL; END IF;
  SELECT * INTO f FROM public.weekly_formats WHERE code = c.format;
  PERFORM private.weekly_refresh_board(v_week);
  SELECT count(*)::integer INTO v_total FROM public.weekly_board WHERE week_start = v_week;
  SELECT jsonb_agg(jsonb_build_object('rank', b.rank, 'user_id', b.user_id, 'value', b.value, 'n', b.n, 'username', p.username,
           'avatar_emoji', p.avatar_emoji, 'avatar_flag', p.avatar_flag, 'is_conquerer', COALESCE(p.is_conquerer, false),
           'level', public.level_from_xp(COALESCE(p.xp, 0)::bigint)) ORDER BY b.rank)
    INTO v_top
    FROM (SELECT * FROM public.weekly_board WHERE week_start = v_week ORDER BY rank LIMIT 100) b JOIN public.profiles p ON p.id = b.user_id;
  -- my own score is always live; only the list of other players is cached (rank = 1 + the cached players who are ahead of my live score)
  SELECT s.value INTO v_val FROM private.weekly_scores(v_week, v_uid) s LIMIT 1;
  IF FOUND THEN
    SELECT jsonb_build_object('rank', 1 + count(*), 'value', v_val) INTO v_me FROM public.weekly_board b
      WHERE b.week_start = v_week AND b.user_id <> v_uid AND (CASE WHEN c.format = 'N' THEN b.value < v_val ELSE b.value > v_val END);
  END IF;
  IF c.format = 'B' THEN
    SELECT COALESCE(sum(gold_earned), 0)::integer INTO v_played FROM public.quiz_results
      WHERE user_id = v_uid AND played_at >= (v_week::text || ' 00:00:00+00')::timestamptz AND played_at < ((v_week + 7)::text || ' 00:00:00+00')::timestamptz;
  ELSIF c.format = 'G' THEN       -- progress = Hard answers so far
    SELECT COALESCE(sum(q.total_questions), 0)::integer INTO v_played FROM private.weekly_quizzes(v_week, c.mode, v_uid) q WHERE q.difficulty = 'hard';
  ELSIF c.format = 'K' THEN       -- ... or in answers about the continent
    SELECT count(*)::integer INTO v_played FROM private.weekly_quizzes(v_week, c.mode) q
      JOIN public.quiz_answers a ON a.user_id = q.user_id AND a.key = q.client_result_key
      JOIN public.daily_challenge_regions r ON r.cca2 = a.cca2 AND r.region = c.arg
      WHERE q.user_id = v_uid;
  ELSE
    SELECT count(*)::integer INTO v_played FROM private.weekly_quizzes(v_week, c.mode) q WHERE q.user_id = v_uid;
  END IF;
  RETURN jsonb_build_object(
    'week_start', v_week, 'resets_in', extract(epoch FROM ((v_week + 7)::timestamp - (now() AT TIME ZONE 'UTC')))::integer,
    'format', c.format, 'mode', c.mode, 'arg', c.arg, 'min_n', f.min_n, 'min_gold', cfg('weekly.eff.min_gold', 2000)::integer,
    'total', v_total, 'top', COALESCE(v_top, '[]'::jsonb), 'me', v_me, 'played', v_played,
    'prizes', jsonb_build_object('gold', jsonb_build_array(cfg('weekly.prize.gold.1', 9000), cfg('weekly.prize.gold.2', 6000), cfg('weekly.prize.gold.3', 4500)),
                                 'tickets', jsonb_build_array(cfg('weekly.prize.tickets.1', 15), cfg('weekly.prize.tickets.2', 12), cfg('weekly.prize.tickets.3', 9)),
                                 'gold_4_5', cfg('weekly.prize.gold.4_5', 1500), 'gold_6_10', cfg('weekly.prize.gold.6_10', 300), 'gold_rest', cfg('weekly.prize.gold.rest', 50)),
    'conq_mult', cfg('conqueror.multiplier', 2));
END $$;
REVOKE ALL ON FUNCTION public.get_weekly_challenge() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_weekly_challenge() TO authenticated;

-- Last finished week: ranks it on first call (once), returns the challenge, the top 10 and my own result.
CREATE OR REPLACE FUNCTION public.get_weekly_results() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid(); v_cur date := date_trunc('week', now() AT TIME ZONE 'UTC')::date; v_week date;
  res public.weekly_results; v_top jsonb; v_me jsonb; v_wins integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT max(week_start) INTO v_week FROM public.weekly_challenges WHERE week_start < v_cur;
  IF v_week IS NULL THEN RETURN NULL; END IF;
  PERFORM private.weekly_finalize(v_week);
  SELECT * INTO res FROM public.weekly_results WHERE week_start = v_week;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT jsonb_agg(jsonb_build_object('rank', s.rank, 'user_id', s.user_id, 'value', s.value, 'username', p.username, 'avatar_emoji', p.avatar_emoji,
           'avatar_flag', p.avatar_flag, 'is_conquerer', COALESCE(p.is_conquerer, false), 'level', public.level_from_xp(COALESCE(p.xp, 0)::bigint),
           'prize_gold', s.prize_gold, 'prize_tickets', s.prize_tickets) ORDER BY s.rank)
    INTO v_top FROM public.weekly_standings s JOIN public.profiles p ON p.id = s.user_id WHERE s.week_start = v_week AND s.rank <= 10;
  SELECT jsonb_build_object('rank', s.rank, 'value', s.value, 'prize_gold', s.prize_gold, 'prize_tickets', s.prize_tickets, 'claimed', s.claimed,
           'top_pct', greatest(1, ceil(100.0 * s.rank / greatest(res.player_count, 1)))::integer)
    INTO v_me FROM public.weekly_standings s WHERE s.week_start = v_week AND s.user_id = v_uid;
  SELECT count(*)::integer INTO v_wins FROM public.weekly_standings WHERE user_id = v_uid AND rank = 1;
  RETURN jsonb_build_object('week_start', v_week, 'format', res.format, 'mode', res.mode, 'arg', res.arg, 'players', res.player_count,
           'top', COALESCE(v_top, '[]'::jsonb), 'me', v_me, 'wins', v_wins, 'conq_mult', cfg('conqueror.multiplier', 2));
END $$;
REVOKE ALL ON FUNCTION public.get_weekly_results() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_weekly_results() TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_weekly_prize(p_week date) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); s public.weekly_standings; v_gold integer; v_mult numeric := 1;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF COALESCE((SELECT is_conquerer FROM public.profiles WHERE id = v_uid FOR UPDATE), false) THEN v_mult := cfg('conqueror.multiplier', 2); END IF;
  SELECT * INTO s FROM public.weekly_standings WHERE week_start = p_week AND user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'No weekly prize'; END IF;
  IF s.claimed THEN RAISE EXCEPTION 'Already claimed'; END IF;
  v_gold := round(s.prize_gold * v_mult)::integer;
  UPDATE public.weekly_standings SET claimed = true WHERE week_start = p_week AND user_id = v_uid;
  UPDATE public.profiles SET gold_balance = COALESCE(gold_balance, 0) + v_gold, tickets = COALESCE(tickets, 0) + s.prize_tickets WHERE id = v_uid;
  RETURN jsonb_build_object('gold', v_gold, 'tickets', s.prize_tickets, 'rank', s.rank);
END $$;
REVOKE ALL ON FUNCTION public.claim_weekly_prize(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_weekly_prize(date) TO authenticated;

-- ── Daily Quest "Play this week's Weekly Challenge" ─────────────────────────
-- Wraps the existing quest_progress: only the new metric is handled here, everything else goes to the old function unchanged.
-- Someone who is below the level of the week's mode (e.g. Compass) gets credit for any quiz, so the quest is never impossible.
INSERT INTO public.quest_templates(code, tier, metric, target, pct, mode, weight, rookie_ok)
VALUES ('weekly_play_m', 'medium', 'weekly_play', 1, NULL, NULL, 6, false)
ON CONFLICT (code) DO NOTHING;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'quest_progress')
     AND NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'quest_progress_base') THEN
    ALTER FUNCTION private.quest_progress(uuid, date, public.user_daily_quests) RENAME TO quest_progress_base;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'private' AND p.proname = 'quest_progress_base') THEN
    EXECUTE $f$
      CREATE OR REPLACE FUNCTION private.quest_progress(p_uid uuid, p_day date, q public.user_daily_quests) RETURNS integer
      LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $b$
      DECLARE c public.weekly_challenges; v integer := 0; v_low boolean := false;
      BEGIN
        IF q.metric <> 'weekly_play' THEN RETURN private.quest_progress_base(p_uid, p_day, q); END IF;
        SELECT * INTO c FROM public.weekly_challenges WHERE week_start = date_trunc('week', p_day::timestamp)::date;
        IF c.mode IS NOT NULL THEN
          v_low := COALESCE((SELECT public.level_from_xp(COALESCE(xp, 0)::bigint) FROM public.profiles WHERE id = p_uid), 1) < cfg('level.' || c.mode, 0);
        END IF;
        SELECT count(*)::integer INTO v FROM public.quiz_results r
        WHERE r.user_id = p_uid AND (r.played_at AT TIME ZONE 'UTC')::date = p_day AND (c.mode IS NULL OR v_low OR r.quiz_type = c.mode);
        RETURN COALESCE(v, 0);
      END $b$ $f$;
    REVOKE ALL ON FUNCTION private.quest_progress(uuid, date, public.user_daily_quests) FROM PUBLIC, anon, authenticated;
  END IF;
END $$;

-- ── Switch off the old weekly XP prize (Q: replace) and lock the helpers ────
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT p.oid::regprocedure AS sig FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
           WHERE n.nspname = 'public' AND p.proname = 'award_weekly_leaderboard_rewards'
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', r.sig);
  END LOOP;
END $$;

REVOKE ALL ON FUNCTION private.ensure_weekly_challenge(date), private.weekly_quizzes(date, text, uuid),
  private.weekly_scores(date, uuid), private.weekly_ranked(date), private.weekly_refresh_board(date), private.weekly_finalize(date),
  private.log_gold_spend() FROM PUBLIC, anon, authenticated;

-- Optional: rank last week right after it closes, even if nobody has opened the app yet (needs the pg_cron extension).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.schedule('weekly-finalize', '5 0 * * 1', $c$SELECT private.weekly_finalize(date_trunc('week', now() AT TIME ZONE 'UTC')::date - 7)$c$);
  END IF;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

NOTIFY pgrst, 'reload schema';
