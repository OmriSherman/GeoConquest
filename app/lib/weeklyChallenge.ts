import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { t } from './i18n';
import { isMissingRpc } from './gameConfig';

export type WeeklyFormat = 'A' | 'B' | 'C' | 'G' | 'K' | 'M' | 'N';

export interface WeeklyRow {
  rank: number;
  user_id: string;
  value: number;
  username: string;
  avatar_emoji: string;
  avatar_flag: string;
  is_conquerer: boolean;
  level: number;
  prize_gold?: number;
  prize_tickets?: number;
}

export interface WeeklyChallenge {
  week_start: string;
  resets_in: number;
  format: WeeklyFormat;
  mode: string | null;
  arg: string | null;
  min_n: number;
  min_gold: number;
  total: number;
  top: WeeklyRow[];
  me: { rank: number; value: number } | null;
  played: number;
  prizes: { gold: number[]; tickets: number[]; gold_4_5: number; gold_6_10: number; gold_rest: number };
  conq_mult: number;
}

export interface WeeklyResults {
  week_start: string;
  format: WeeklyFormat;
  mode: string | null;
  arg: string | null;
  players: number;
  top: WeeklyRow[];
  me: { rank: number; value: number; prize_gold: number; prize_tickets: number; claimed: boolean; top_pct: number } | null;
  wins: number;
  conq_mult: number;
}

/** null = the weekly migration has not been run (the Leaderboard then keeps its old weekly tab). */
export async function fetchWeekly(): Promise<WeeklyChallenge | null> {
  const { data, error } = await supabase.rpc('get_weekly_challenge');
  if (isMissingRpc(error)) return null;
  if (error) throw new Error(error.message);
  return (data as WeeklyChallenge | null) ?? null;
}

export async function fetchWeeklyResults(): Promise<WeeklyResults | null> {
  const { data, error } = await supabase.rpc('get_weekly_results');
  if (error) return null;
  return (data as WeeklyResults | null) ?? null;
}

// The modal and tab may see the same pending result. The server locks the
// standings row, so a previously collected prize is already in the wallet.
export async function collectWeeklyReward(week: string) {
  try { await claimWeeklyPrize(week); }
  catch (error) {
    if (!(error instanceof Error && error.message === 'Already claimed')) throw error;
  }
}

export async function claimWeeklyPrize(week: string): Promise<{ gold: number; tickets: number; rank: number }> {
  const { data, error } = await supabase.rpc('claim_weekly_prize', { p_week: week });
  if (error || !data) throw new Error(error?.message ?? 'Could not claim');
  return data as { gold: number; tickets: number; rank: number };
}

// ─── Display helpers ────────────────────────────────────────────────────────

export const FORMAT_ICON: Record<WeeklyFormat, any> = {
  A: require('../../assets/avatars/lightning.png'),
  B: require('../../assets/avatars/gold_bag.png'),
  C: require('../../assets/avatars/hourglass.png'),
  G: require('../../assets/avatars/skull.png'),
  K: require('../../assets/avatars/globe.png'),
  M: require('../../assets/avatars/star.png'),
  N: require('../../assets/avatars/compass.png'),
};

export function modeName(mode: string | null): string {
  if (!mode) return '';
  return mode === 'compass' ? t('compass.title') : t(`quiz.${mode}`);
}

export function weeklyTitle(c: { format: WeeklyFormat; mode: string | null }): string {
  const base = t(`weekly.fmt.${c.format}`);
  return c.mode ? `${base} - ${modeName(c.mode)}` : base;
}

export function weeklyDescription(c: { format: WeeklyFormat; mode: string | null; arg: string | null; min_n?: number; min_gold?: number }): string {
  const arg = c.arg ? t(`dailyChallenge.region.${c.arg}`) : '';
  return t(`weekly.desc.${c.format}`, { mode: modeName(c.mode), arg, n: c.min_n ?? 1, gold: (c.min_gold ?? 0).toLocaleString() });
}

/** The format's number in its own unit: percent for most, points for Speed & Accuracy, degrees for Compass Precision. */
export function formatWeeklyValue(format: WeeklyFormat, v: number): string {
  if (format === 'N') return `${v.toFixed(1)}°`;
  if (format === 'A') return `${v.toFixed(1)} ${t('weekly.pts')}`;
  return `${v.toFixed(1)}%`;
}

/** Above 10,000: two decimals, truncated (12,449 -> 12.44K, 2,239,000 -> 2.23M) so a balance never reads higher than it is. */
export function compactNumber(n: number): string {
  const a = Math.abs(n);
  const fmt = (unit: number, suffix: string) => (Math.trunc(n / (unit / 100)) / 100).toFixed(2) + suffix;
  if (a >= 1e9) return fmt(1e9, 'B');
  if (a >= 1e6) return fmt(1e6, 'M');
  if (a >= 1e4) return fmt(1e3, 'K');
  return n.toLocaleString();
}

export function weeklyCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

// ─── Unseen results: the Leaderboard tab shows a red dot, and opening the Leaderboard shows the announcement ─────────────
let announcement: WeeklyResults | null = null;
const listeners = new Set<() => void>();
export function setAnnouncement(r: WeeklyResults | null) { announcement = r; listeners.forEach((l) => l()); }
export function useWeeklyAnnouncement(): WeeklyResults | null {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => announcement);
}

// ─── "Seen" memory for the winners popup ────────────────────────────────────
export async function weeklySeen(uid: string, week: string): Promise<boolean> {
  return (await AsyncStorage.getItem(`weeklySeen:${uid}:${week}`)) === '1';
}
export async function markWeeklySeen(uid: string, week: string) {
  await AsyncStorage.setItem(`weeklySeen:${uid}:${week}`, '1');
}
