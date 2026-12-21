// Website reward: playgeoconquest.com hands out WEB-XXXX codes (or geoconquest://reward?c=WEB-XXXX).
// The server (redeem_web_reward) decides the gold and allows one redemption per account.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { t } from './i18n';

export const PENDING_WEB_REWARD_KEY = '@pending_web_reward';

/** Code from a geoconquest://reward?c=... link, or null for any other link. */
export function webRewardCodeFromUrl(url: string): string | null {
  if (!/^[a-z]+:\/\/+reward\b/i.test(url)) return null;
  const m = url.match(/[?&]c=([^&#]+)/);
  return m?.[1] ? decodeURIComponent(m[1]) : null;
}

/** Redeems a code. Returns the result as a title/message pair ready for an alert. */
export async function redeemWebReward(code: string): Promise<{ ok: boolean; title: string; message: string }> {
  const { data, error } = await supabase.rpc('redeem_web_reward', { code: code.trim().toUpperCase() });
  if (!error) return { ok: true, title: t('reward.successTitle'), message: t('reward.success', { n: data?.gold_added ?? 0 }) };
  const msg = error.message ?? '';
  const message = msg.includes('Already redeemed') ? t('reward.already')
    : msg.includes('Invalid code') ? t('reward.invalid')
    : t('reward.failed');
  return { ok: false, title: t('common.error'), message };
}

/** Redeems a code saved from a deep link opened before sign-in. Clears it unless the request failed to reach the server. */
export async function redeemPendingWebReward() {
  const code = await AsyncStorage.getItem(PENDING_WEB_REWARD_KEY);
  if (!code) return null;
  const res = await redeemWebReward(code);
  if (res.ok || res.message !== t('reward.failed')) await AsyncStorage.removeItem(PENDING_WEB_REWARD_KEY);
  return res;
}
