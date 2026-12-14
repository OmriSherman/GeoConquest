import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { supabase } from './supabase';

// Feature 10: Events. The server decides what is running (table `events`, RPC get_active_events); the app only shows it.
// Rewards and sale prices are applied on the server, so nothing here can be faked.
// Tolerant of a missing migration: the RPC errors, the list stays empty and nothing is shown.

export interface GameEvent {
  id: string;
  kind: 'double_rewards' | 'sale';
  target: string;           // double_rewards: quiz type. sale: avatars | avatar:<id> | countries | countries:<continent> | tickets | upgrades | potions
  multiplier: number;
  discount_pct: number;
  bonus_gold_pct: number;
  starts_at: string;
  ends_at: string;
}

/** The event colour (double-rewards badge, banners, sale borders). */
export const EVENT_COLOR = '#00E5FF';

let events: GameEvent[] = [];
let version = 0;
let lastLoad = 0;
let started = false;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function publish(next: GameEvent[]) {
  events = next;
  version++;
  listeners.forEach(l => l());
  // reload right when the first running event ends, so banners disappear on time
  if (endTimer) clearTimeout(endTimer);
  const ends = next.map(e => Date.parse(e.ends_at)).filter(n => n > Date.now());
  if (ends.length) endTimer = setTimeout(() => { void loadEvents(true); }, Math.min(...ends) - Date.now() + 1500);
}

export async function loadEvents(force = false) {
  if (!force && Date.now() - lastLoad < 30000) return;
  lastLoad = Date.now();
  try {
    const { data, error } = await supabase.rpc('get_active_events');
    if (error || !Array.isArray(data)) return;
    publish((data as any[]).map(e => ({ ...e, multiplier: Number(e.multiplier), discount_pct: Number(e.discount_pct), bonus_gold_pct: Number(e.bonus_gold_pct) })));
  } catch {}
}

function start() {
  if (started) return;
  started = true;
  AppState.addEventListener('change', s => { if (s === 'active') void loadEvents(); });
}

/** Active events; loads on first use and whenever the app returns to the foreground. */
export function useEvents(): GameEvent[] {
  const [v, setV] = useState(version);
  useEffect(() => {
    start();
    void loadEvents();
    const l = () => setV(version);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  // stable between changes (screens use it as an effect dependency); ended events are dropped by the reload scheduled in publish()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => events.filter(e => Date.parse(e.ends_at) > Date.now()), [v]);
}

/** The double-rewards event running for this quiz type, if any. */
export function doubleFor(list: GameEvent[], quizType: string): GameEvent | undefined {
  return list.find(e => e.kind === 'double_rewards' && e.target === quizType);
}

export const SCREEN_TO_QUIZ_TYPE: Record<string, string> = {
  FlagQuiz: 'flag', ShapeQuiz: 'shape', CapitalsQuiz: 'capitals', BordersQuiz: 'borders',
  TrailQuiz: 'trail', BorderDrawQuiz: 'draw', CompassQuiz: 'compass', RemixQuiz: 'remix',
};

/** The sale (best discount) covering a shop item. Targets: 'avatars' | 'avatar:<id>' | 'countries' | 'countries:<continent>' | 'tickets' | 'upgrades' | 'potions'. */
export function saleFor(list: GameEvent[], ...targets: (string | null | undefined)[]): GameEvent | undefined {
  const ts = targets.filter(Boolean) as string[];
  return list.filter(e => e.kind === 'sale' && e.discount_pct > 0 && ts.includes(e.target)).sort((a, b) => b.discount_pct - a.discount_pct)[0];
}

export function salePrice(price: number, sale?: GameEvent): number {
  return sale ? Math.max(1, Math.round(price * (100 - sale.discount_pct) / 100)) : price;
}

/** "5h 12m" / "12m 30s" */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}m ${String(sec).padStart(2, '0')}s`;
}

/** Re-renders every second while `endsAt` is in the future; returns ms left. */
export function useCountdown(endsAt?: string): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  return endsAt ? Math.max(0, Date.parse(endsAt) - now) : 0;
}
