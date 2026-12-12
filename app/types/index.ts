import { cfg } from '../lib/gameConfig';

// ─── User & Auth ─────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  username: string;
  gold_balance: number;
  xp: number;
  country: string | null;
  email?: string;
  has_onboarded: boolean;
  avatar_emoji: string; // character avatar emoji
  avatar_flag: string;  // flag/badge emoji
  max_quiz_turns?: number;
  login_streak?: number;
  last_reward_claim?: string;
  is_conquerer?: boolean;
  conqueror_plan?: 'unlimited' | 'monthly' | 'yearly' | null;
  mythic_chests?: number;
  mythic_monthly_chests?: number;
  mythic_bonus_chests?: number;
  mythic_monthly_opened?: number;
  mythic_dust?: number;
  mythic_month_key?: string | null;
  mythic_lifetime_bonus_claimed?: boolean;
  tickets?: number;
  quiz_count?: number;
  referred_by?: string | null;
  referral_bonus_claimed?: boolean;
  completed_speed_detective?: boolean;
  completed_ground_invasion?: boolean;
  maps?: number;
  maps_next_refill_at?: string | null;
  maps_ad_used_at?: string | null;
  maps_ad_count?: number;
  created_at: string;
}

// ─── Countries ────────────────────────────────────────────────────────────────

export interface Country {
  name: string;
  cca2: string; // ISO 3166-1 alpha-2
  cca3: string; // ISO 3166-1 alpha-3
  ccn3?: string; // ISO numeric code
  flagUrl: string;
  borders: string[]; // array of cca3 codes from RestCountries
  region: string;
  population: number;
  area: number; // km²
  capital: string; // capital city
}

/** Convert ISO 3166-1 alpha-2 code to flag emoji (e.g. 'IL' → 🇮🇱) */
export function cca2ToFlagEmoji(cca2: string): string {
  if (!cca2 || cca2.length !== 2) return '🏳️';
  const codePoints = cca2
    .toUpperCase()
    .split('')
    .map((c) => 0x1f1e6 + c.charCodeAt(0) - 65);
  return String.fromCodePoint(...codePoints);
}

/** Price to purchase a country = max(min, ceil(area * factor)) gold; both numbers come from game_config. */
export function getCountryPrice(area: number): number {
  return Math.max(cfg('shop.country.min'), Math.ceil(area * cfg('shop.country.area_factor')));
}

export interface OwnedCountry {
  id: string;
  user_id: string;
  country_code: string; // cca2
  purchased_at: string;
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────

export type QuizType = 'flag' | 'shape' | 'borders' | 'millionaire' | 'capitals' | 'nightmare' | 'trail' | 'gauntlet' | 'draw' | 'compass' | 'remix';

export interface QuizResult {
  id: string;
  user_id: string;
  quiz_type: QuizType;
  score: number;
  gold_earned: number;
  played_at: string;
}

export interface QuizQuestion {
  country: Country;
  options: Country[]; // 4 options, includes correct answer
  correctIndex: number;
  mode?: 'standard' | 'reverse';
}

export interface QuizSession {
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  goldEarned: number;
  answers: (number | null)[]; // index of selected answer per question
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  id: string;
  username: string;
  avatar_emoji: string;
  avatar_flag: string;
  xp: number;
  owned_count?: number;
  owned_area?: number;   // km²
  conquest_pct?: number; // % of Earth's land area owned
  is_conquerer?: boolean;
  quiz_count?: number;
  avatar_count?: number;
}

// ─── Navigation ───────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Auth: undefined;
  ChooseUsername: undefined;
  Main: undefined;
  Premium: undefined;
  MythicChest: undefined;
  DailyChallenge: undefined;
  Settings: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Passport: { tab?: 'main' | 'stamps' | 'quests' | 'collection' | 'wonders'; highlightId?: string } | undefined;
  Quizzes: undefined;
  Shop: undefined;
  Leaderboard: undefined;
};

export type QuizStackParamList = {
  QuizMenu: undefined;
  FlagQuiz: { mode?: 'standard' | 'easy' } | undefined;
  ShapeQuiz: undefined;
  BordersQuiz: undefined;
  CapitalsQuiz: undefined;
  TrailQuiz: undefined;
  MillionaireQuiz: undefined;
  NightmareQuiz: undefined;
  DarkScroll: undefined;
  Gauntlet: undefined;
  BorderDrawQuiz: undefined;
  CompassQuiz: undefined;
  PigmentHunt: undefined;
  RemixQuiz: undefined;
  QuizResults: {
    score: number;
    total: number;
    goldEarned: number;
    quizType: QuizType;
    quizMode?: 'standard' | 'easy';
    elapsedSeconds?: number;
    rewardMultiplier?: number;
    serverExtra?: Record<string, number | string>; // mode facts the server needs (trail lives, millionaire outcome, draw ratings, ...)
    answers?: { c: string; ok: boolean; t?: number }[]; // per-question log (standard modes) for Daily Quests
    comboExtra?: number; // sum over correct answers of (streak - 1); the server uses it for the combo bonus
    tierAccent?: string;
    tierLabel?: string;
    tierBg?: string;
    millionairePowerUpsUsed?: boolean;
    xpOverride?: number;
    difficulty?: 'easy' | 'medium' | 'hard';
    penaltyPercent?: number; // Nightmare loss: % of gold taken (1-10)
    repeatWin?: boolean; // Nightmare: won again after the first time
  };
};

// ─── Millionaire Quiz ─────────────────────────────────────────────────────────

export type MillionaireQuestionType = 'flag' | 'shape' | 'capital' | 'capital_reverse' | 'flag_reverse' | 'shape_reverse' | 'border_yes' | 'border_no' | 'area_largest';

export interface MillionaireQuestion {
  type: MillionaireQuestionType;
  difficulty: number;          // 1–10
  questionText: string;
  subjectCountry: Country;     // country the question is about
  options: string[];           // 4 text labels (country names)
  optionCountries: Country[];  // parallel array, used for flag display and 50/50
  correctIndex: number;
  flagUrl?: string;            // set when type === 'flag'
  goldReward: number;          // from the ladder
  rotation?: 0 | 90 | 180 | 270; // display rotation for nightmare mode
}

export const MILLIONAIRE_GOLD_LADDER: number[] = [
  25, 50, 100, 150, 250, 375, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 10000,
];

// 0-indexed: safe after correctly answering question at these indices (Q5 and Q10)
export const MILLIONAIRE_SAFE_ZONES: number[] = [4, 9];

// ─── Gold Economy ─────────────────────────────────────────────────────────────

export const GOLD_REWARDS: Record<QuizType, number> = {
  flag: 10,
  shape: 15,
  borders: 20,
  capitals: 18,
  trail: 22,
  millionaire: 25, // base; scales per level
  nightmare: 50000,
  gauntlet: 0,    // per-round gold is calculated dynamically in GauntletScreen
  draw: 0,        // per-question gold calculated dynamically based on drawing accuracy
  compass: 50,
  remix: 16,   // mirror game_config quiz.gold.remix (Conqueror-only Remix quiz)
};
