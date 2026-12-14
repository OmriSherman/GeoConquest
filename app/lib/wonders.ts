import { supabase } from './supabase';
import { WONDERS, Wonder } from './wondersData';

// Wonders (Feature 12). All state lives on the server (user_wonders + buy_pigment / apply_pigment RPCs);
// every call tolerates the migration not being run yet.

/** Play order. MUST match public.wonder_order() in 20261029000000_wonders.sql. */
export const WONDER_ORDER = ['taj-mahal', 'christ-redeemer', 'angkor-wat', 'ha-long-bay', 'great-wall', 'machu-picchu', 'petra', 'colosseum', 'great-pyramid', 'victoria-falls'];

export const ORDERED_WONDERS: Wonder[] = WONDER_ORDER.map((id) => WONDERS.find((w) => w.id === id)).filter((w): w is Wonder => !!w);

export const WONDER_LEVEL_REQ = 100; // display fallback; the server value (game_config) decides
export const WONDER_COUNTRIES_REQ = 250;

export interface WonderState { colors: number; pigments: number; completed: boolean }

export function popcount(mask: number): number {
  let n = 0;
  for (let i = 0; i < 10; i++) if (mask & (1 << i)) n++;
  return n;
}

export function unlockedLayers(mask: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 10; i++) if (mask & (1 << i)) out.push(i);
  return out;
}

export async function fetchMyWonders(): Promise<Record<string, WonderState>> {
  try {
    const { data, error } = await supabase.from('user_wonders').select('wonder_id, colors, pigments, completed_at');
    if (error || !data) return {};
    const out: Record<string, WonderState> = {};
    for (const r of data as any[]) out[r.wonder_id] = { colors: r.colors, pigments: r.pigments, completed: !!r.completed_at };
    return out;
  } catch {
    return {};
  }
}

/** The wonder being painted: first in play order that is not completed (null when all 10 are done). */
export function activeWonder(state: Record<string, WonderState>): Wonder | null {
  return ORDERED_WONDERS.find((w) => !state[w.id]?.completed) ?? null;
}

/** Throws the server's message (Not enough gold, ...) so the caller can show it. */
export async function buyPigment(wonderId: string): Promise<void> {
  const { error } = await supabase.rpc('buy_pigment', { p_wonder: wonderId });
  if (error) throw new Error(error.message);
}

// ─── Gem Shop materials (see 20261224000000_gem_shop.sql) ───
export type GemItem = 'diamond' | 'crucible' | 'scroll';
export const GEM_ITEMS: GemItem[] = ['diamond', 'crucible', 'scroll'];

/** Owned materials; all zero when the migration hasn't been run. */
export async function fetchGemItems(): Promise<Record<GemItem, number>> {
  const out: Record<GemItem, number> = { diamond: 0, crucible: 0, scroll: 0 };
  try {
    const { data } = await supabase.from('user_gem_items').select('item, qty');
    for (const r of (data ?? []) as any[]) if (r.item in out) out[r.item as GemItem] = r.qty;
  } catch {}
  return out;
}

export async function buyGemMaterial(item: GemItem, qty: number): Promise<void> {
  const { error } = await supabase.rpc('buy_gem_material', { p_item: item, p_qty: qty });
  if (error) throw new Error(error.message);
}

export async function applyPigment(wonderId: string): Promise<{ layer: number; colors: number; completed: boolean }> {
  const { data, error } = await supabase.rpc('apply_pigment', { p_wonder: wonderId });
  if (error) throw new Error(error.message);
  return data as { layer: number; colors: number; completed: boolean };
}

// ─── Pigment Hunt (server picks the questions and checks every answer; see 20261031000000_pigment_hunt.sql) ───

export interface HuntQuestion {
  q: number;
  total: number;
  kind: 'flag' | 'capital' | 'shape' | 'palette' | 'zoom' | 'neighbours';
  variant: 'shape' | 'flag' | null;
  seed: number;
  cca2: string | null;
  shown: string[] | null;
  region?: string | null; // continent of the answer (typed questions)
  remaining_ms: number;
}
export interface HuntResult { correct: boolean; answer: string; won: boolean; done: boolean; current: number; total: number; xp?: number }

export async function startPigmentHunt(): Promise<{ resumed: boolean; current: number; total: number }> {
  const { data, error } = await supabase.rpc('start_pigment_hunt');
  if (error || !data) throw new Error(error?.message ?? 'No data');
  return data as { resumed: boolean; current: number; total: number };
}
export async function startHuntQuestion(): Promise<HuntQuestion> {
  const { data, error } = await supabase.rpc('start_hunt_question');
  if (error || !data) throw new Error(error?.message ?? 'No data');
  return data as HuntQuestion;
}
export async function answerHuntQuestion(guess: string | null): Promise<HuntResult> {
  const { data, error } = await supabase.rpc('answer_hunt_question', { p_guess: guess });
  if (error || !data) throw new Error(error?.message ?? 'No data');
  return data as HuntResult;
}
