-- DESTRUCTIVE, one-time: revert the old (bought) Nightmare unlock. RUN AFTER 20261216000000_dark_scroll_fragments.sql.
-- Nightmare now unlocks only through the Dark Scroll fragments. Agreed with the owner on 2026-12-14:
--   * no gold refund for the 66,666 paid
--   * remove the unlock, the nightmare_complete quest claim and the Beast Mark avatar
--   * players who assembled the scroll from all 5 fragments are left alone
--   * gold already paid out (25k quest, 500k "There is only one.") is not taken back; the true_conqueror claim stays
-- Preview first: run the SELECT at the bottom (commented out) before running the rest.

DO $$
DECLARE v_ids uuid[];
BEGIN
  SELECT COALESCE(array_agg(u.user_id), '{}') INTO v_ids
  FROM public.user_unlocked_items u
  WHERE u.item_id = 'upgrade_nightmare'
    AND (SELECT count(*) FROM public.user_scroll_fragments f WHERE f.user_id = u.user_id) < 5;

  DELETE FROM public.user_unlocked_items
  WHERE item_id IN ('upgrade_nightmare', 'png_beast_mark') AND user_id = ANY (v_ids);

  DELETE FROM public.user_achievements
  WHERE achievement_id = 'nightmare_complete' AND user_id = ANY (v_ids);

  -- Anyone wearing the Beast Mark goes back to the default avatar
  UPDATE public.profiles SET avatar_emoji = 'png_explorer_male'
  WHERE avatar_emoji = 'png_beast_mark' AND id = ANY (v_ids);

  RAISE NOTICE 'Nightmare revert: % players', cardinality(v_ids);
END $$;

-- Preview (run alone, before the block above):
-- SELECT p.username,
--        EXISTS (SELECT 1 FROM public.user_achievements a WHERE a.user_id = p.id AND a.achievement_id = 'nightmare_complete') completed,
--        EXISTS (SELECT 1 FROM public.user_unlocked_items i WHERE i.user_id = p.id AND i.item_id = 'png_beast_mark') beast_mark,
--        p.avatar_emoji = 'png_beast_mark' wearing_it
-- FROM public.user_unlocked_items u JOIN public.profiles p ON p.id = u.user_id
-- WHERE u.item_id = 'upgrade_nightmare'
--   AND (SELECT count(*) FROM public.user_scroll_fragments f WHERE f.user_id = u.user_id) < 5;
