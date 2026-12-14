-- 20/30-question runs unlock by level (free) instead of being bought.
-- 20 questions at level.expedition20 (25), 30 at level.expedition30 (40; was 25 as the buy requirement).
-- max_quiz_turns only ever goes up, so players who bought a tier keep it.
-- The app also derives the unlock from level on its own, so it works before this migration runs;
-- this keeps the server-side mission picking (private.pick_quest reads max_quiz_turns) in step.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('level.expedition20', 25, 'Levels', '20-question quiz runs unlock at this level', 0, 1000),
  ('level.expedition30', 40, 'Levels', '30-question quiz runs unlock at this level', 0, 1000)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, description = EXCLUDED.description;

CREATE OR REPLACE FUNCTION private.quiz_turns_for_level(p_level integer) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN p_level >= cfg('level.expedition30', 40) THEN 30
    WHEN p_level >= cfg('level.expedition20', 25) THEN 20
    ELSE 10 END;
$$;

CREATE OR REPLACE FUNCTION private.sync_quiz_turns() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  NEW.max_quiz_turns := GREATEST(COALESCE(NEW.max_quiz_turns, 10),
    private.quiz_turns_for_level(public.level_from_xp(COALESCE(NEW.xp, 0)::bigint)));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_sync_quiz_turns ON public.profiles;
CREATE TRIGGER profiles_sync_quiz_turns
  BEFORE INSERT OR UPDATE OF xp ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.sync_quiz_turns();

-- backfill existing players
UPDATE public.profiles p
SET max_quiz_turns = private.quiz_turns_for_level(public.level_from_xp(COALESCE(p.xp, 0)::bigint))
WHERE COALESCE(p.max_quiz_turns, 10) < private.quiz_turns_for_level(public.level_from_xp(COALESCE(p.xp, 0)::bigint));
