import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { t } from './i18n';
import type { ChestReward } from './dailyChest';

export type QuestTier = 'easy' | 'medium' | 'hard';

export interface DailyQuest {
  slot: 1 | 2 | 3 | 4;   // 4 = Conqueror quest (Hard, Conquerors only; reward: a chest one tier up)
  tier: QuestTier;
  code: string;
  metric: string;
  target: number;
  pct: number | null;
  mode: string | null;
  min_pct: number | null;   // accuracy needed (speed runs)
  min_q: number | null;     // exact question count (speed runs)
  arg: string | null;       // region (continent quests) or difficulty (difficulty quests)
  progress: number;
  claimed: boolean;
  reward_gold: number;   // snapshot taken when the quest was created (level band applied); Conqueror doubling is added on claim
  reward_xp: number;
  reward_maps: number;
  bonus_gold?: number;     // extra reward of "special" quests (Passport, Gem Hunt, level checkpoints...); Conqueror doubles gold / XP
  bonus_xp?: number;
  bonus_tickets?: number;
}

export interface DailyQuestsState {
  server_date: string;
  resets_in: number;
  band: number;
  chest_bonus_pct: number;  // extra gold/tickets the Daily Chest pays at this level
  quests: DailyQuest[];
}

export async function fetchDailyQuests(): Promise<DailyQuestsState> {
  const { data, error } = await supabase.rpc('get_daily_quests');
  if (error || !data) throw new Error(error?.message ?? 'No quest data');
  return data as DailyQuestsState;
}

export async function claimDailyQuest(slot: number): Promise<{ gold: number; xp: number; maps: number; tickets?: number }> {
  const { data, error } = await supabase.rpc('claim_daily_quest', { p_slot: slot });
  if (error || !data) throw new Error(error?.message ?? 'Could not claim');
  return data as { gold: number; xp: number; maps: number; tickets?: number };
}

/** Opens the Conqueror quest's chest (one tier above the Daily Chest countdown). */
export async function claimConquerorChest(): Promise<ChestReward> {
  const { data, error } = await supabase.rpc('claim_conqueror_chest');
  if (error || !data) throw new Error(error?.message ?? 'Could not open');
  return (data as { reward: ChestReward }).reward;
}

/**
 * Quests that are done but unclaimed and that we have not told the player about yet (remembered per day on this device).
 * Call after anything that can complete a quest; show a toast for what it returns.
 */
export async function newlyCompletedQuests(isConqueror = false): Promise<DailyQuest[]> {
  const state = await fetchDailyQuests();
  const key = `questNotified:${state.server_date}`;
  const seen: number[] = JSON.parse((await AsyncStorage.getItem(key)) ?? '[]');
  // the Conqueror quest only counts for Conquerors (others see it locked and cannot claim it)
  const fresh = state.quests.filter((q) => !q.claimed && q.progress >= q.target && !seen.includes(q.slot) && (q.slot !== 4 || isConqueror));
  if (fresh.length) await AsyncStorage.setItem(key, JSON.stringify([...seen, ...fresh.map((q) => q.slot)]));
  return fresh;
}

/** Quest title from the template's metric, so new templates reuse existing text. */
export function questTitle(q: DailyQuest): string {
  const mode = q.mode ? (q.mode === 'compass' ? t('compass.title') : t(`quiz.${q.mode}`)) : '';
  // Gauntlet missions store correct answers; a new stage starts every 10
  const n = q.metric === 'fast_quiz' ? 1 : q.metric === 'mode_best' && q.mode === 'gauntlet' ? Math.floor(q.target / 10) + 1 : q.target;
  const isDiff = q.metric === 'diff_score' || q.metric === 'mode_pct' || q.metric === 'perfect_mode';
  const arg = !q.arg ? '' : q.metric === 'long_pct' ? q.arg : t(isDiff ? `dailyQuests.diff.${q.arg}` : `dailyQuests.region.${q.arg}`);
  // Conqueror mission (slot 4): the difficulty stays a rule on the server but isn't written in the title
  if (q.slot === 4 && isDiff && q.arg) return t(`dailyQuests.metric.${q.metric === 'diff_score' ? 'diff_score_any' : q.metric}`, { count: n, n, pct: q.pct ?? 0, mode, acc: q.min_pct ?? 0, q: q.min_q ?? 0 });
  const key = (q.metric === 'mode_pct' || q.metric === 'perfect_mode') && q.arg ? `${q.metric}_diff`
    : q.metric === 'perfect_mode' && (q.mode === 'millionaire' || q.mode === 'nightmare') ? `perfect_mode_${q.mode}`
    : q.metric === 'mode_best' && (q.mode === 'millionaire' || q.mode === 'gauntlet') ? `mode_best_${q.mode}` : q.metric;
  return t(`dailyQuests.metric.${key}`, { count: n, n, pct: q.pct ?? 0, mode, arg, acc: q.min_pct ?? 0, q: q.min_q ?? 0 });
}

export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  return h > 0 ? `${h}h ${m}m` : `${m}m ${s % 60}s`;
}
