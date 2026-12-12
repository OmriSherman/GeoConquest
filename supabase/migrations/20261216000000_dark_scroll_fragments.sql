-- The Dark Scroll is no longer bought: it is assembled from five fragments (Nightmare quiz unlock = item upgrade_nightmare).
-- RUN AFTER 20261214000000_quest_unlocks_quiz.sql.
--
--   level   reach level scroll.level (66)                 claim_scroll_fragment('level')
--   gold    pay scroll.gold (66,666) gold                 claim_scroll_fragment('gold')
--   tickets pay scroll.tickets (16) tickets               claim_scroll_fragment('tickets')
--   hidden  found by long-pressing the "???" card         claim_scroll_fragment('hidden')
--   quest   the Sharpshooter quest (compass_bull_20) claimed   claim_scroll_fragment('quest')
-- assemble_dark_scroll() needs all five and grants upgrade_nightmare. Direct gold purchase of the scroll is closed.
-- Everything is editable in game_config. Players cannot write the table.

CREATE TABLE IF NOT EXISTS public.user_scroll_fragments (
  user_id  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  frag     text NOT NULL CHECK (frag IN ('level', 'gold', 'tickets', 'hidden', 'quest')),
  found_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, frag)
);
ALTER TABLE public.user_scroll_fragments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_scroll_fragments FROM anon, authenticated;
GRANT SELECT ON public.user_scroll_fragments TO authenticated;
DROP POLICY IF EXISTS "own fragments" ON public.user_scroll_fragments;
CREATE POLICY "own fragments" ON public.user_scroll_fragments FOR SELECT TO authenticated USING (user_id = auth.uid());

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('scroll.level',    66,    'Dark Scroll', 'Level that gives the Level fragment',                    1, 1000),
  ('scroll.gold',     66666, 'Dark Scroll', 'Gold price of the Gold fragment',                        0, 100000000),
  ('scroll.tickets',  16,    'Dark Scroll', 'Ticket price of the Tickets fragment',                   0, 1000)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.get_scroll_state() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  RETURN jsonb_build_object(
    'frags', COALESCE((SELECT jsonb_agg(frag) FROM public.user_scroll_fragments WHERE user_id = v_uid), '[]'::jsonb),
    'quest_done', EXISTS (SELECT 1 FROM public.user_achievements WHERE user_id = v_uid AND achievement_id = 'compass_bull_20'));
END $$;
REVOKE ALL ON FUNCTION public.get_scroll_state() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_scroll_state() TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_scroll_fragment(p_frag text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid(); v_gold integer; v_tickets integer; v_xp bigint; v_cost integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_frag NOT IN ('level', 'gold', 'tickets', 'hidden', 'quest') THEN RAISE EXCEPTION 'Invalid fragment'; END IF;
  IF EXISTS (SELECT 1 FROM public.user_scroll_fragments WHERE user_id = v_uid AND frag = p_frag) THEN RETURN true; END IF;
  SELECT COALESCE(gold_balance, 0), COALESCE(tickets, 0), COALESCE(xp, 0) INTO v_gold, v_tickets, v_xp
    FROM public.profiles WHERE id = v_uid FOR UPDATE;

  IF p_frag = 'level' THEN
    IF public.level_from_xp(v_xp) < cfg('scroll.level', 66) THEN RAISE EXCEPTION 'Level too low'; END IF;
  ELSIF p_frag = 'gold' THEN
    v_cost := cfg('scroll.gold', 66666);
    IF v_gold < v_cost THEN RAISE EXCEPTION 'Not enough gold'; END IF;
    UPDATE public.profiles SET gold_balance = v_gold - v_cost WHERE id = v_uid;
  ELSIF p_frag = 'tickets' THEN
    v_cost := cfg('scroll.tickets', 16);
    IF v_tickets < v_cost THEN RAISE EXCEPTION 'Not enough tickets'; END IF;
    UPDATE public.profiles SET tickets = v_tickets - v_cost WHERE id = v_uid;
  ELSIF p_frag = 'quest' THEN
    IF NOT EXISTS (SELECT 1 FROM public.user_achievements WHERE user_id = v_uid AND achievement_id = 'compass_bull_20') THEN
      RAISE EXCEPTION 'Quest not claimed';
    END IF;
  END IF; -- 'hidden': found by the player in the app, nothing to check

  INSERT INTO public.user_scroll_fragments(user_id, frag) VALUES (v_uid, p_frag) ON CONFLICT DO NOTHING;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.claim_scroll_fragment(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_scroll_fragment(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.assemble_dark_scroll() RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF (SELECT count(*) FROM public.user_scroll_fragments WHERE user_id = v_uid) < 5 THEN RAISE EXCEPTION 'Fragments missing'; END IF;
  INSERT INTO public.user_unlocked_items(user_id, item_type, item_id)
  SELECT v_uid, 'flag', 'upgrade_nightmare'
  WHERE NOT EXISTS (SELECT 1 FROM public.user_unlocked_items WHERE user_id = v_uid AND item_id = 'upgrade_nightmare');
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.assemble_dark_scroll() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assemble_dark_scroll() TO authenticated;

-- Close the direct gold purchase (wrapper around the existing purchase RPC)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'purchase_avatar_item_base') THEN
    ALTER FUNCTION public.purchase_avatar_item(text, text, integer) RENAME TO purchase_avatar_item_base;
    REVOKE ALL ON FUNCTION public.purchase_avatar_item_base(text, text, integer) FROM PUBLIC, anon, authenticated;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.purchase_avatar_item(p_item_type text, p_item_id text, p_cost integer) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF p_item_id = 'upgrade_nightmare' THEN RAISE EXCEPTION 'The Dark Scroll cannot be bought'; END IF;
  RETURN public.purchase_avatar_item_base(p_item_type, p_item_id, p_cost);
END $$;
REVOKE ALL ON FUNCTION public.purchase_avatar_item(text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.purchase_avatar_item(text, text, integer) TO authenticated;

NOTIFY pgrst, 'reload schema';
