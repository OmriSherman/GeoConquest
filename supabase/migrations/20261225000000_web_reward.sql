-- Website reward: a player who finishes a free quiz on playgeoconquest.com gets a code (WEB-XXXX) or the deep link
-- geoconquest://reward?c=WEB-XXXX, and redeems it once in the app for bonus gold.
-- RUN AFTER 20261224000000_gem_shop.sql.
-- The website is static (no backend), so a code cannot be signed: the server checks only its format.
-- ponytail: format-only check, so this is effectively a one-per-account install bonus. Add an HMAC tail
-- (website Pages Function signs, this RPC verifies) if codes start being shared around.

INSERT INTO public.game_config(key, value, category, description, min_value, max_value) VALUES
  ('web.reward_gold', 500, 'Rewards', 'Gold for redeeming a playgeoconquest.com reward code (once per account)', 0, 100000)
ON CONFLICT (key) DO NOTHING;

CREATE SCHEMA IF NOT EXISTS private;
CREATE TABLE IF NOT EXISTS private.web_reward_redemptions (
  user_id     uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, -- PK = one redemption per user
  code        text NOT NULL,
  gold        integer NOT NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.redeem_web_reward(code text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  uid uuid := auth.uid();
  v_code text := upper(btrim(coalesce(code, '')));
  v_add integer := GREATEST(public.cfg('web.reward_gold', 500)::integer, 0); -- amount is server-side only
  v_gold integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF v_code !~ '^WEB-[A-Z0-9]{4,8}$' THEN RAISE EXCEPTION 'Invalid code'; END IF;
  INSERT INTO private.web_reward_redemptions(user_id, code, gold) VALUES (uid, v_code, v_add)
  ON CONFLICT (user_id) DO NOTHING;
  IF NOT FOUND THEN RAISE EXCEPTION 'Already redeemed'; END IF;
  UPDATE public.profiles SET gold_balance = gold_balance + v_add WHERE id = uid RETURNING gold_balance INTO v_gold;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  RETURN jsonb_build_object('gold_added', v_add, 'new_gold', v_gold);
END $$;
REVOKE ALL ON FUNCTION public.redeem_web_reward(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.redeem_web_reward(text) TO authenticated;

NOTIFY pgrst, 'reload schema';
