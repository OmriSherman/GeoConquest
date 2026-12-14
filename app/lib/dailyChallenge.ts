import { supabase } from './supabase';
import { t } from './i18n';
import { Country } from '../types';

export type DcKind = 'palette' | 'zoom' | 'neighbours';

export interface DcQuestionStatus {
  q: 1 | 2 | 3;
  kind: DcKind;
  variant: 'shape' | 'flag' | null;
  status: 'pending' | 'answered';
  correct?: boolean;
  guess?: string | null;
  answer?: string;
  gold?: number;
  xp?: number;
  elapsed_ms?: number;
}

export interface DcStatus {
  day: string;
  resets_in: number;
  time_limit: number;
  streak: number;
  best: number;
  done: boolean;
  correct: number;
  gold: number;
  xp: number;
  ticket_bonus: number;
  questions: DcQuestionStatus[];
  // from migration 20261211000000 (absent before it runs)
  locked?: boolean;        // free player who already played on another day this week
  weekly_limit?: boolean;  // free player under the once-a-week rule
  next_free_in?: number;   // seconds to next Monday 00:00 UTC
  level_mult?: number;
}

export interface DcQuestion {
  q: number;
  kind: DcKind;
  variant: 'shape' | 'flag' | null;
  seed: number;
  cca2: string | null;      // palette + zoom target (null for neighbours: that would be the answer)
  shown: string[] | null;   // neighbours: the tiles to draw
  remaining_ms: number;
  hints?: number;           // hints already used on this question (resume)
}

export interface DcHint { level: number; region: string | null; cca2: string | null }

export interface DcAnswerResult {
  correct: boolean;
  answer: string;
  gold: number;
  xp: number;
  ticket: number;
  done: boolean;
  streak: number;
}

export async function fetchDcStatus(): Promise<DcStatus> {
  const { data, error } = await supabase.rpc('get_daily_challenge');
  if (error || !data) throw new Error(error?.message ?? 'No data');
  return data as DcStatus;
}

export async function startDcQuestion(q: number): Promise<DcQuestion> {
  const { data, error } = await supabase.rpc('start_daily_challenge_question', { p_q: q });
  if (error || !data) throw new Error(error?.message ?? 'No data');
  return data as DcQuestion;
}

export async function getDcHint(q: number, level: number): Promise<DcHint> {
  const { data, error } = await supabase.rpc('daily_challenge_hint', { p_q: q, p_level: level });
  if (error || !data) throw new Error(error?.message ?? 'No data');
  return data as DcHint;
}

export async function answerDcQuestion(q: number, guess: string | null): Promise<DcAnswerResult> {
  const { data, error } = await supabase.rpc('answer_daily_challenge', { p_q: q, p_guess: guess });
  if (error || !data) throw new Error(error?.message ?? 'No data');
  return data as DcAnswerResult;
}

// ─── Palette ────────────────────────────────────────────────────────────────

export const PALETTE_HEX: Record<string, string> = {
  white: '#FFFFFF', black: '#1A1A1A', red: '#BE202D', maroon: '#73122D', orange: '#F58220', yellow: '#FCD116',
  green: '#009A44', darkgreen: '#005028', lightblue: '#4FB0E5', blue: '#193CA0', darkblue: '#002654',
  purple: '#7D3CA0', brown: '#8B5A2B', grey: '#8C8C8C', other: '#4B4B63',
};

// eslint-disable-next-line @typescript-eslint/no-var-requires
const PALETTES = require('../assets/data/flag-palettes.json') as Record<string, [string, number][]>;

export function paletteFor(cca2: string): { color: string; key: string; pct: number }[] {
  return (PALETTES[cca2] ?? []).map(([key, pct]) => ({ key, pct, color: PALETTE_HEX[key] ?? '#888' }));
}

// ─── Typed answers: autocomplete + forgiving spelling ──────────────────────

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Edit distance where swapping two neighbouring letters counts as one slip (optimal string alignment).
function lev(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

export interface NameIndex { cca2: string; label: string; keys: string[] }

/** Names to match against: the localised name plus the English one, so both languages work. */
export function buildNameIndex(localized: Country[], english: Country[]): NameIndex[] {
  const en = new Map(english.map((c) => [c.cca2, c.name]));
  return localized.map((c) => ({ cca2: c.cca2, label: c.name, keys: [...new Set([norm(c.name), norm(en.get(c.cca2) ?? c.name)])] }));
}

/** Up to 5 suggestions for what the player has typed so far. */
export function suggest(index: NameIndex[], input: string): NameIndex[] {
  const q = norm(input);
  if (q.length < 1) return [];
  const starts = index.filter((e) => e.keys.some((k) => k.startsWith(q) || k.split(' ').some((w) => w.startsWith(q))));
  const rest = index.filter((e) => !starts.includes(e) && e.keys.some((k) => k.includes(q)));
  const list = [...starts, ...rest];
  if (list.length === 0 && q.length >= 3) {
    return index.map((e) => ({ e, d: Math.min(...e.keys.map((k) => lev(q, k))) })).filter((x) => x.d <= Math.max(1, Math.floor(q.length / 4)))
      .sort((a, b) => a.d - b.d).slice(0, 3).map((x) => x.e);
  }
  return list.slice(0, 5);
}

/** The country the typed text means, or null when it is not clear (so the one guess is never wasted). */
export function resolveGuess(index: NameIndex[], input: string): NameIndex | null {
  const q = norm(input);
  if (!q) return null;
  const exact = index.filter((e) => e.keys.includes(q));
  if (exact.length === 1) return exact[0];
  const scored = index.map((e) => ({ e, d: Math.min(...e.keys.map((k) => lev(q, k))) })).sort((a, b) => a.d - b.d);
  const limit = Math.max(1, Math.floor(q.length / 4));
  if (scored[0] && scored[0].d <= limit && (!scored[1] || scored[1].d > scored[0].d)) return scored[0].e;
  return null;
}

// ─── Icons + share (spoiler-free, no emoji) ────────────────────────────────

export const KIND_IMAGE: Record<DcKind, any> = {
  palette: require('../../assets/avatars/flags.png'),
  zoom: require('../../assets/avatars/border.png'),
  neighbours: require('../../assets/avatars/compass.png'),
};

export function shareText(s: DcStatus): string {
  const mark = (q: DcQuestionStatus) => (q.status === 'answered' ? (q.correct ? 'O' : 'X') : '-');
  return [
    `GeoConquest ${t('dailyChallenge.title')} ${s.day}`,
    s.questions.map((q) => `${t(`dailyChallenge.${q.kind}`)} [${mark(q)}]`).join('  '),
    `${s.correct}/3` + (s.streak > 0 ? ` - ${t('dailyChallenge.streak', { n: s.streak })}` : ''),
  ].join('\n');
}
