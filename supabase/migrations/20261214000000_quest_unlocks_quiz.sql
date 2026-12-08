-- Capitals and Borders unlock by quest alone (no more gold purchase after the quest):
--   Speed Detective (flag_mastery_30s) -> Capitals quiz (upgrade_capitals)
--   Ground Invasion (ground_invasion)   -> Borders quiz  (upgrade_borders)
-- Claiming the quest now grants the unlock item; players who already claimed are backfilled.
-- The item stays the source of truth, so the daily-quest mode checks keep working unchanged.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'claim_quest_unlock_base') THEN
    ALTER FUNCTION public.claim_quest(text) RENAME TO claim_quest_unlock_base;
    REVOKE ALL ON FUNCTION public.claim_quest_unlock_base(text) FROM PUBLIC, anon, authenticated;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.claim_quest(p_achievement_id text)
 RETURNS TABLE(success boolean, new_balance integer, new_tickets integer)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  RETURN QUERY SELECT * FROM public.claim_quest_unlock_base(p_achievement_id);
  INSERT INTO public.user_unlocked_items(user_id, item_type, item_id)
  SELECT auth.uid(), 'flag', m.item
  FROM (VALUES ('flag_mastery_30s', 'upgrade_capitals'), ('ground_invasion', 'upgrade_borders')) AS m(quest, item)
  WHERE m.quest = p_achievement_id
    AND EXISTS (SELECT 1 FROM public.user_achievements a WHERE a.user_id = auth.uid() AND a.achievement_id = m.quest)
    AND NOT EXISTS (SELECT 1 FROM public.user_unlocked_items u WHERE u.user_id = auth.uid() AND u.item_id = m.item);
END $$;
REVOKE ALL ON FUNCTION public.claim_quest(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_quest(text) TO authenticated;

-- Backfill: quest already claimed but the quiz never bought
INSERT INTO public.user_unlocked_items(user_id, item_type, item_id)
SELECT DISTINCT a.user_id, 'flag', m.item
FROM public.user_achievements a
JOIN (VALUES ('flag_mastery_30s', 'upgrade_capitals'), ('ground_invasion', 'upgrade_borders')) AS m(quest, item) ON m.quest = a.achievement_id
WHERE NOT EXISTS (SELECT 1 FROM public.user_unlocked_items u WHERE u.user_id = a.user_id AND u.item_id = m.item);

NOTIFY pgrst, 'reload schema';
