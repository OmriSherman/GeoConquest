import { shuffledCopy } from './shuffle';
// Remix (Conqueror only): a quiz built from the player's own mix of basic quiz types, continents and directions.
// Questions come from the regular quizzes' own builders, so each one looks exactly like it does in its own quiz.
import { Country, QuizQuestion } from '../types';
import { buildBordersQuizQuestions, buildCapitalsQuizQuestions, buildQuizQuestions } from './countryData';
import { filterQuizCountries, filterShapeQuizCountries } from './quizCountryFilters';

export type RemixType = 'flag' | 'shape' | 'capitals' | 'borders';
export type RemixDir = 'regular' | 'reverse';
export const REMIX_TYPES: RemixType[] = ['flag', 'shape', 'capitals', 'borders'];
export const REMIX_REGIONS = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
export const REMIX_DIRS: RemixDir[] = ['regular', 'reverse'];

/** reverse: Flags/Shapes name → pick the flag/shape; Capitals country → pick the capital. Borders is always regular (odd one out). */
export interface RemixQuestion extends QuizQuestion { kind: RemixType; reverse: boolean }

const shuffle = <T,>(a: T[]) => shuffledCopy(a);

export function buildRemixQuestions(all: Country[], types: RemixType[], regions: string[], dirs: RemixDir[], count: number): RemixQuestion[] {
  const world = filterQuizCountries(all);
  const pool = world.filter((c) => regions.includes(c.region));
  const pickDir = () => (dirs.length > 1 ? Math.random() < 0.5 : dirs[0] === 'reverse');
  const lists: Partial<Record<RemixType, RemixQuestion[]>> = {};
  for (const kind of types) {
    const base: QuizQuestion[] =
      kind === 'flag' ? buildQuizQuestions(pool, count)
      : kind === 'shape' ? buildQuizQuestions(filterShapeQuizCountries(pool), count)
      : kind === 'capitals' ? buildCapitalsQuizQuestions(pool, count)
      // targets from the chosen continents; the odd one out may come from anywhere
      : buildBordersQuizQuestions(world, count, { pick: (v, n) => shuffle(v.filter((c) => regions.includes(c.region))).slice(0, n) });
    lists[kind] = base.flatMap((q): RemixQuestion[] => {
      const reverse = kind === 'borders' ? false : pickDir(); // Borders has no reverse question, like its own quiz
      return [{ ...q, mode: reverse ? 'reverse' : 'standard', kind, reverse }];
    });
  }
  // interleave the types at random, one question per country
  const out: RemixQuestion[] = [];
  const used = new Set<string>();
  let open = types.filter((k) => lists[k]!.length > 0);
  while (out.length < count && open.length > 0) {
    const k = open[Math.floor(Math.random() * open.length)];
    const q = lists[k]!.shift()!;
    if (!used.has(q.country.cca2)) { used.add(q.country.cca2); out.push(q); }
    open = open.filter((x) => lists[x]!.length > 0);
  }
  return out;
}
