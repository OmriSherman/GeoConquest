import { Image } from 'react-native';
import { Country, QuizQuestion } from '../types';
import { supabase } from './supabase';
import { getLocale } from './i18n';
import { isQuizEligibleCca2 } from './countryExclusions';

// Localized country names + capitals keyed by cca2 (generated; see scripts/gen-country-i18n.js).
const _countryI18n = require('../assets/data/country-i18n.json') as
  Record<string, Record<string, { name: string; capital: string }>>;

// Overlay localized name/capital for the active locale; re-sort by localized name.
// _cache stays the English base, so switching locale just re-overlays.
// Cached per locale and source list: localeCompare(x, locale) builds a collator on every call, which on Hermes
// made each non-English fetchCountries() take seconds (e.g. opening Gem Hunt in Hebrew).
let _localized: { list: Country[]; locale: string; out: Country[] } | null = null;
function localizeCountries(list: Country[]): Country[] {
  const locale = getLocale();
  const table = _countryI18n[locale];
  if (!table || locale === 'en') return list;
  if (_localized && _localized.list === list && _localized.locale === locale) return _localized.out;
  const collator = new Intl.Collator(locale);
  const out = list
    .map((c) => {
      const tr = table[c.cca2];
      return tr ? { ...c, name: tr.name || c.name, capital: tr.capital || c.capital } : c;
    })
    .sort((a, b) => collator.compare(a.name, b.name));
  _localized = { list, locale, out };
  return out;
}

// ─── Local flag overrides (for countries whose remote flags are wrong/unavailable) ──
// Resolved lazily to avoid boot-time issues
const LOCAL_FLAG_OVERRIDES: Record<string, () => string> = {
  AF: () => Image.resolveAssetSource(require('../../assets/flags/afghanistan.png')).uri,
};

function getLocalFlagUri(cca2: string): string | null {
  try {
    return LOCAL_FLAG_OVERRIDES[cca2]?.() ?? null;
  } catch {
    return null;
  }
}

// ─── Types (RestCountries API shape) ─────────────────────────────────────────

interface RestCountry {
  name: { common: string };
  cca2: string;
  cca3: string;
  ccn3?: string;
  flags: { png: string; svg: string };
  borders?: string[]; // cca3 codes
  region: string;
  population: number;
  area: number;
  capital?: string[];
}

// ─── In-memory cache ─────────────────────────────────────────────────────────

let _cache: Country[] | null = null;

// CCA3 → CCA2 lookup for resolving neighbor codes
let _cca3ToCca2: Record<string, string> = {};
let _ccn3ToCca2: Record<string, string> = {};

export function getCca3ToCca2Map(): Record<string, string> {
  return _cca3ToCca2;
}

export function getCcn3ToCca2Map(): Record<string, string> {
  return _ccn3ToCca2;
}

// ─── Fetch & Transform ────────────────────────────────────────────────────────

export async function fetchCountries(): Promise<Country[]> {
  if (_cache) return localizeCountries(_cache);

  // Try Supabase cache first
  const { data: cached } = await supabase
    .from('countries')
    .select('*')
    .order('name');

  if (cached && cached.length > 50) {
    // Check if cache has the new cca3 field — if not, it's stale
    const hasNewFields = cached.some((c: any) => c.cca3 && c.cca3.length > 0);
    const hasAfghanistan = cached.some((c: any) => c.cca2 === 'AF' && c.flag_url);

    if (!hasNewFields || !hasAfghanistan) {
      // Fall through to API fetch below
    } else {
      _cache = cached.map((c: any) => ({
        name: c.name,
        cca2: c.cca2,
        cca3: c.cca3 || '',
        ccn3: c.ccn3 || '',
        flagUrl: getLocalFlagUri(c.cca2) ?? c.flag_url,
        borders: c.borders ?? [],
        region: c.region,
        population: c.population ?? 0,
        area: c.area ?? 0,
        capital: c.capital || '',
      }));

      // Build CCA3→CCA2 and CCN3→CCA2 map
      for (const c of _cache!) {
        if (c.cca3) _cca3ToCca2[c.cca3] = c.cca2;
        if (c.ccn3) _ccn3ToCca2[c.ccn3] = c.cca2;
      }

      return localizeCountries(_cache);
    }
  }
  // Fetch from REST Countries API
  const res = await fetch(
    'https://restcountries.com/v3.1/all?fields=name,cca2,cca3,ccn3,flags,borders,region,population,area,capital'
  );
  if (!res.ok) throw new Error(`RestCountries fetch failed: ${res.status}`);

  const raw: RestCountry[] = await res.json();
  if (!Array.isArray(raw)) throw new Error(`RestCountries returned unexpected response`);

  _cache = raw
    .filter((c) => c.cca2 && c.name?.common && c.flags?.png)
    .map((c) => ({
      name: c.name.common,
      cca2: c.cca2,
      cca3: c.cca3 || '',
      ccn3: c.ccn3 || '',
      flagUrl: c.flags.png,
      borders: c.borders ?? [],
      region: c.region,
      population: c.population ?? 0,
      area: c.area ?? 0,
      capital: c.capital?.[0] || '',
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  // Build CCA3→CCA2 and CCN3→CCA2 map
  for (const c of _cache) {
    if (c.cca3) _cca3ToCca2[c.cca3] = c.cca2;
    if (c.ccn3) _ccn3ToCca2[c.ccn3] = c.cca2;
  }

  // Seed Supabase cache in background (don't block)
  seedSupabaseCache(_cache).catch(console.warn);

  return localizeCountries(_cache);
}

// ─── Seed Supabase ───────────────────────────────────────────────────────────

async function seedSupabaseCache(countries: Country[]) {
  const rows = countries.map((c) => ({
    cca2: c.cca2,
    cca3: c.cca3,
    ccn3: c.ccn3,
    name: c.name,
    flag_url: c.flagUrl,
    population: c.population,
    area: c.area,
    borders: c.borders,
    region: c.region,
    capital: c.capital,
    independent: true,
  }));

  // Upsert in batches of 50
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50);
    await supabase.from('countries').upsert(batch, { onConflict: 'cca2' });
  }
}

// ─── Offline Fallbacks ───────────────────────────────────────────────────────

const _flagsOffline = require('../assets/data/flags-offline.json') as Array<{ name: string; cca2: string }>;
const _countriesOffline = require('../assets/data/countries-offline.json') as Array<{
  name: string; cca2: string; cca3: string; ccn3: string;
  flagUrl: string; borders: string[]; region: string;
  population: number; area: number; capital: string;
}>;

/**
 * Returns minimal country list from the bundled flags-offline.json.
 * flagUrl is empty — quiz screens should show the flag emoji instead.
 * Available to ALL users when offline.
 */
export function getOfflineFlagCountries(): Country[] {
  return localizeCountries(_flagsOffline.map(c => ({
    name: c.name,
    cca2: c.cca2,
    cca3: '',
    ccn3: '',
    flagUrl: '',        // not available offline for free tier
    borders: [],
    region: '',
    population: 0,
    area: 0,
    capital: '',
  })));
}

/**
 * Returns full country list from the bundled countries-offline.json.
 * Includes capitals, borders, region, area — enough for all quizzes.
 * Only offered to Conqueror's Pass (premium) users when offline.
 */
export function getOfflineFullCountries(): Country[] {
  // Populate the lookup maps so WorldMapView & quiz screens work correctly
  for (const c of _countriesOffline) {
    if (c.cca3) _cca3ToCca2[c.cca3] = c.cca2;
    if (c.ccn3) _ccn3ToCca2[c.ccn3] = c.cca2;
  }
  return localizeCountries(_countriesOffline.map(c => ({
    name:       c.name,
    cca2:       c.cca2,
    cca3:       c.cca3,
    ccn3:       c.ccn3,
    flagUrl:    c.flagUrl,
    borders:    c.borders,
    region:     c.region,
    population: c.population,
    area:       c.area,
    capital:    c.capital,
  })));
}

/** English names by cca2, unsorted and built once: the second key set for typed answers (Daily Challenge, Gem Hunt). */
let _english: Country[] | null = null;
export function getEnglishCountries(): Country[] {
  return (_english ??= _countriesOffline as unknown as Country[]);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Returns `count` random countries different from `exclude`. */
export function getRandomCountries(
  all: Country[],
  exclude: Country,
  count: number
): Country[] {
  const pool = all.filter((c) => c.cca2 !== exclude.cca2 && isQuizEligibleCca2(c.cca2));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

type QuizBuildOptions = {
  reverseFirst?: boolean;
  // Difficulty hooks (see quizDifficulty.ts): which countries are asked / how close the wrong answers are
  pick?: (pool: Country[], count: number) => Country[];
  distract?: (correct: Country, pool: Country[], count: number) => Country[];
  easyNonBorder?: boolean;
  // Hard only: ~15% of questions get 6 answers instead of 4 (falls back to 4 if there aren't enough valid options)
  sixOptions?: boolean;
};

const SIX_OPTION_CHANCE = 0.15;

/** 3 wrong answers, or 5 for a six-answer question. */
function pickWrong(correct: Country, pool: Country[], o: QuizBuildOptions): Country[] {
  const six = !!o.sixOptions && Math.random() < SIX_OPTION_CHANCE;
  const get = (n: number) => (o.distract ? o.distract(correct, pool, n) : getRandomCountries(pool, correct, n));
  const wrong = get(six ? 5 : 3);
  return six && wrong.length < 5 ? wrong.slice(0, 3) : wrong;
}

/** Builds an N-question session array (no repeats). */
export function buildQuizQuestions(countries: Country[], count: number = 10, options: QuizBuildOptions = {}): QuizQuestion[] {
  const quizCountries = countries.filter((c) => isQuizEligibleCca2(c.cca2));
  const shuffled = [...quizCountries].sort(() => Math.random() - 0.5);
  const selected = options.pick ? options.pick(quizCountries, count) : shuffled.slice(0, count);

  return selected.map((country, index) => {
    const wrong = pickWrong(country, quizCountries, options);
    const answerOptions = [...wrong, country].sort(() => Math.random() - 0.5);
    const correctIndex = answerOptions.findIndex((o) => o.cca2 === country.cca2);
    return {
      country,
      options: answerOptions,
      correctIndex,
      mode: options.reverseFirst && Math.random() < 0.5 ? 'reverse' : 'standard',
    };
  });
}

/** Builds an N-question session for the Capitals Quiz */
export function buildCapitalsQuizQuestions(countries: Country[], count: number = 10, options: QuizBuildOptions = {}): QuizQuestion[] {
  const validTargets = countries.filter(c => isQuizEligibleCca2(c.cca2) && c.capital && c.capital.length > 0);
  const shuffled = [...validTargets].sort(() => Math.random() - 0.5);
  const selected = options.pick ? options.pick(validTargets, count) : shuffled.slice(0, count);

  return selected.map((country, index) => {
    const wrong = pickWrong(country, validTargets, options);
    const answerOptions = [...wrong, country].sort(() => Math.random() - 0.5);
    const correctIndex = answerOptions.findIndex((o) => o.cca2 === country.cca2);
    return {
      country,
      options: answerOptions,
      correctIndex,
      mode: options.reverseFirst && Math.random() < 0.5 ? 'reverse' : 'standard',
    };
  });
}

/** Builds an N-question session for the Borders Quiz */
export function buildBordersQuizQuestions(countries: Country[], count: number = 10, opts: QuizBuildOptions = {}) {
  const quizCountries = countries.filter((c) => isQuizEligibleCca2(c.cca2));
  // Only target countries with at least 3 borders, so we can pick 3 real borders
  const validTargets = quizCountries.filter(c => c.borders && c.borders.length >= 3);
  const shuffledTargets = [...validTargets].sort(() => Math.random() - 0.5);
  const selected = opts.pick ? opts.pick(validTargets, count) : shuffledTargets.slice(0, count);

  const cca3Map = getCca3ToCca2Map();

  return selected.map((targetCountry) => {
    // 1. Get real borders
    const actualBorderCca2s = targetCountry.borders
      .map(b => cca3Map[b])
      .filter((cca2): cca2 is string => !!cca2 && isQuizEligibleCca2(cca2)); // some borders might not map correctly if they are missing

    // Choose 3 real borders (5 for a six-answer question, when the country has that many)
    const six = !!opts.sixOptions && actualBorderCca2s.length >= 5 && Math.random() < SIX_OPTION_CHANCE;
    const shuffledBorders = [...actualBorderCca2s].sort(() => Math.random() - 0.5);
    const threeBorders = shuffledBorders.slice(0, six ? 5 : 3);
    const borderCountries = threeBorders
      .map(code => quizCountries.find(c => c.cca2 === code))
      .filter((c): c is Country => c !== undefined);

    // 2. Choose 1 non-border that is proximal (neighbor of a neighbor)
    const neighborsOfNeighborsCca3 = new Set<string>();
    borderCountries.forEach(bc => {
      if (bc.borders) {
        bc.borders.forEach(b => neighborsOfNeighborsCca3.add(b));
      }
    });

    const neighborsOfNeighborsCca2 = Array.from(neighborsOfNeighborsCca3)
      .map(b => cca3Map[b])
      .filter((cca2): cca2 is string => !!cca2 && isQuizEligibleCca2(cca2));

    // Easy: the odd one out is any non-neighbour in the world, not a near miss
    let candidateProxys = opts.easyNonBorder ? quizCountries.filter(
      c => c.cca2 !== targetCountry.cca2 && !actualBorderCca2s.includes(c.cca2)
    ) : quizCountries.filter(
      c => c.cca2 !== targetCountry.cca2 &&
        !actualBorderCca2s.includes(c.cca2) &&
        neighborsOfNeighborsCca2.includes(c.cca2)
    );

    // Fallback if no neighbors of neighbors exist (e.g., small clusters)
    if (candidateProxys.length === 0) {
      candidateProxys = quizCountries.filter(
        c => c.cca2 !== targetCountry.cca2 &&
          !actualBorderCca2s.includes(c.cca2) &&
          c.region === targetCountry.region
      );
    }

    // Deep fallback
    if (candidateProxys.length === 0) {
      candidateProxys = quizCountries.filter(
        c => c.cca2 !== targetCountry.cca2 && !actualBorderCca2s.includes(c.cca2)
      );
    }

    const randomNonBorder = candidateProxys[Math.floor(Math.random() * candidateProxys.length)];

    // 3. Assemble and shuffle options
    const options = [...borderCountries, randomNonBorder].sort(() => Math.random() - 0.5);

    // The correct answer is the ONE THAT DOES NOT BORDER
    const correctIndex = options.findIndex((o) => o.cca2 === randomNonBorder.cca2);

    return { country: targetCountry, options, correctIndex };
  });
}
