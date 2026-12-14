-- Feature 4 (Passport), stage 2: stamps.
-- RUN AFTER 20261019000000_daily_quests_answer_log.sql (uses quiz_answers) and 20260927000000_game_config.sql.
--
--   user_stamps        one row per collected country stamp (a country can only be stamped once)
--   stamp_rolls        one row per quiz already rolled, so a quiz can never be rolled twice
--   roll_stamps(key)   after a quiz: every CORRECT answer (from the server-validated quiz_answers log) about a country the
--                      player has no stamp for rolls `stamp.chance_pct` percent. Returns the cca2 codes that dropped.
-- The chance is editable in the dashboard (game_config key stamp.chance_pct). Players cannot write these tables.

CREATE TABLE IF NOT EXISTS public.user_stamps (
  user_id  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cca2     text NOT NULL,
  found_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, cca2)
);
CREATE TABLE IF NOT EXISTS public.stamp_rolls (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  key     text NOT NULL,
  PRIMARY KEY (user_id, key)
);
ALTER TABLE public.user_stamps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stamp_rolls ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_stamps, public.stamp_rolls FROM anon, authenticated;
GRANT SELECT ON public.user_stamps TO authenticated;
DROP POLICY IF EXISTS "own stamps" ON public.user_stamps;
CREATE POLICY "own stamps" ON public.user_stamps FOR SELECT TO authenticated USING (user_id = auth.uid());

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('stamp.chance_pct', 0.3, 'Passport', 'Chance (%) that a correct answer drops that country''s stamp', 0, 100)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.roll_stamps(p_key text) RETURNS text[]
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_chance numeric; v_found text[] := '{}'; r record;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  INSERT INTO public.stamp_rolls(user_id, key) VALUES (v_uid, p_key) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RETURN '{}'; END IF; -- already rolled
  SELECT COALESCE((SELECT value FROM public.game_config WHERE key = 'stamp.chance_pct'), 0.3) INTO v_chance;
  FOR r IN
    SELECT a.cca2 FROM public.quiz_answers a
    WHERE a.user_id = v_uid AND a.key = p_key AND a.ok
      AND NOT EXISTS (SELECT 1 FROM public.user_stamps s WHERE s.user_id = v_uid AND s.cca2 = a.cca2)
    ORDER BY a.seq
  LOOP
    IF random() * 100 < v_chance THEN
      INSERT INTO public.user_stamps(user_id, cca2) VALUES (v_uid, r.cca2) ON CONFLICT DO NOTHING;
      IF FOUND THEN v_found := v_found || r.cca2; END IF;
    END IF;
  END LOOP;
  RETURN v_found;
END $$;
REVOKE ALL ON FUNCTION public.roll_stamps(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.roll_stamps(text) TO authenticated;
