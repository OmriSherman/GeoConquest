-- Feature 4 (Passport), stage 2b: roll a stamp per correct answer, mid-quiz.
-- RUN AFTER 20261027000000_passport_stamps.sql.
--
--   roll_stamp(cca2)   called by the app right after a correct answer. Rolls stamp.chance_pct for that country if the player
--                      has no stamp for it yet. Returns true when the stamp dropped.
-- The server cannot see the quiz, so it cannot verify the answer was right. To keep a modified app from farming stamps,
-- rolls are rate limited per player (stamp.max_rolls_per_hour, default 300 = about 30 quizzes of 10 correct answers).
--
-- stamp.chance_pct is 0.3 (percent): each correct answer about a not-yet-owned country has a 0.3% chance to drop its stamp.

CREATE TABLE IF NOT EXISTS public.stamp_roll_log (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS stamp_roll_log_user_at ON public.stamp_roll_log (user_id, at);
ALTER TABLE public.stamp_roll_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.stamp_roll_log FROM anon, authenticated;

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('stamp.chance_pct', 0.3, 'Passport', 'Chance (%) that a correct answer drops that country''s stamp', 0, 100),
  ('stamp.max_rolls_per_hour', 300, 'Passport', 'Anti-cheat: max stamp rolls per player per hour', 1, 100000)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value WHERE public.game_config.key = 'stamp.chance_pct';

CREATE OR REPLACE FUNCTION public.roll_stamp(p_cca2 text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_cc text := upper(p_cca2); v_chance numeric; v_max integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF v_cc !~ '^[A-Z]{2}$' THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM public.user_stamps WHERE user_id = v_uid AND cca2 = v_cc) THEN RETURN false; END IF;
  SELECT COALESCE((SELECT value FROM public.game_config WHERE key = 'stamp.max_rolls_per_hour'), 300)::int INTO v_max;
  DELETE FROM public.stamp_roll_log WHERE user_id = v_uid AND at < now() - interval '1 hour';
  IF (SELECT count(*) FROM public.stamp_roll_log WHERE user_id = v_uid) >= v_max THEN RETURN false; END IF;
  INSERT INTO public.stamp_roll_log(user_id) VALUES (v_uid);
  SELECT COALESCE((SELECT value FROM public.game_config WHERE key = 'stamp.chance_pct'), 0.3) INTO v_chance;
  IF random() * 100 >= v_chance THEN RETURN false; END IF;
  INSERT INTO public.user_stamps(user_id, cca2) VALUES (v_uid, v_cc) ON CONFLICT DO NOTHING;
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.roll_stamp(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.roll_stamp(text) TO authenticated;
