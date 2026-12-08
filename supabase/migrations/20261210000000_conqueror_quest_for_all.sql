-- Conqueror quest for everyone: every player gets the slot-4 quest so non-Conquerors see it (locked, as an upsell).
-- claim_conqueror_chest (20261209000000_conqueror_quest.sql) still refuses non-Conquerors.
-- Also fixes testing with the app's dev Conqueror toggle (the server never made the quest for a non-Conqueror account).
-- Run after 20261209000000_conqueror_quest.sql. Today's quests get slot 4 on the next load.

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

  -- Conqueror quest (slot 4), for everyone: non-Conquerors see it locked (an upsell), only Conquerors can open its chest
  IF NOT EXISTS (SELECT 1 FROM public.user_daily_quests WHERE user_id = p_uid AND day = p_day AND slot = 4) THEN
    v_t := private.pick_quest(p_uid, p_day, 'hard', v_codes);
    IF v_t.code IS NULL THEN
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, 'conqueror_fallback', 'hard', 'correct', 40, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    ELSE
      INSERT INTO public.user_daily_quests(user_id, day, slot, code, tier, metric, target, pct, mode, arg, min_pct, min_q, band, reward_gold, reward_xp)
      VALUES (p_uid, p_day, 4, v_t.code, 'hard', v_t.metric, private.quest_target(p_uid, p_day, v_t), private.quest_pct(v_t, v_band),
              v_t.mode, v_t.arg, v_t.min_pct, v_t.min_q, v_band, 0, 0)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
END $$;
