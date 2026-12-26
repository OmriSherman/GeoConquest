import { cancelWelcome } from '../lib/welcomeReminder';
import { bindStarter, starterKey, tourKey, track } from '../lib/retention';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert, Platform, Share } from 'react-native';
import { Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import * as AppleAuthentication from 'expo-apple-authentication';
import { supabase } from '../lib/supabase';
import { cfg, isMissingRpc } from '../lib/gameConfig';
import { maxQuizTurns } from '../lib/xpSystem';
import { Profile } from '../types';
import type { ChestState } from '../lib/dailyChest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACHIEVEMENTS_DATA } from '../lib/achievementsData';
import { STORE_NAME, STORE_URL } from '../lib/storeLinks';
import { identifyUser as rcIdentifyUser, logoutUser as rcLogoutUser, hasActiveEntitlement } from '../lib/revenueCat';
import { DEV_MODE, DEV_UNLOCKED_ITEM_IDS } from '../lib/devMode';
import { claimAdReward, setAdUserId } from '../lib/rewardedAds';
import { t } from '../lib/i18n';

// ─── Offline cache helpers ────────────────────────────────────────────────────

export const PROFILE_CACHE_KEY = (uid: string) => `@geoquest/profile_cache_${uid}`;
const MUTATIONS_KEY = (uid: string) => `@geoquest/pending_mutations_${uid}`;
const NEXT_QUIZ_BOOST_KEY = (uid: string) => `@geoquest/next_quiz_boost_${uid}`;
const DEV_CONQUEROR_KEY = '@geoquest/dev_conqueror_enabled';
const DEV_OWN_ALL_KEY = '@geoquest/dev_own_all_items';
const DAY_MS = 24 * 60 * 60 * 1000;

type PendingMutation =
  | { type: 'add_gold'; delta: number }
  | { type: 'add_xp'; delta: number }
  | { type: 'add_tickets'; delta: number }
  | { type: 'daily_reward_sync'; newStreak: number; claimedAt: string };

const QUEST_REWARD_AVATAR_TO_ACHIEVEMENT_IDS = ACHIEVEMENTS_DATA.reduce((map, achievement) => {
  const rewardItems = achievement.rewardItems ?? (achievement.rewardItem ? [achievement.rewardItem] : []);
  for (const rewardItem of rewardItems) {
    if (rewardItem.type !== 'avatar') continue;
    const existing = map.get(rewardItem.itemId) ?? [];
    map.set(rewardItem.itemId, [...existing, achievement.id]);
  }
  return map;
}, new Map<string, string[]>());

export async function enqueueMutation(userId: string, mutation: PendingMutation) {
  const key = MUTATIONS_KEY(userId);
  const raw = await AsyncStorage.getItem(key);
  const list: PendingMutation[] = raw ? JSON.parse(raw) : [];
  list.push(mutation);
  await AsyncStorage.setItem(key, JSON.stringify(list));
}

/** Called on reconnect. Applies queued offline mutations to the freshly-fetched DB profile. */
async function processPendingMutations(userId: string, fresh: Profile): Promise<Profile> {
  try {
    const key = MUTATIONS_KEY(userId);
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fresh;
    const list: PendingMutation[] = JSON.parse(raw);
    if (!list.length) return fresh;

    let goldDelta = 0, xpDelta = 0, ticketDelta = 0;
    let dailySync: { newStreak: number; claimedAt: string } | null = null;

    for (const m of list) {
      if (m.type === 'add_gold') goldDelta += m.delta;
      if (m.type === 'add_xp') xpDelta += m.delta;
      if (m.type === 'add_tickets') ticketDelta += m.delta;
      if (m.type === 'daily_reward_sync') dailySync = { newStreak: m.newStreak, claimedAt: m.claimedAt };
    }

    const payload: Record<string, unknown> = {};
    const updated = { ...fresh };

    if (goldDelta > 0) {
      updated.gold_balance = fresh.gold_balance + goldDelta;
      payload.gold_balance = updated.gold_balance;
    }
    if (xpDelta > 0) {
      updated.xp = (fresh.xp ?? 0) + xpDelta;
      payload.xp = updated.xp;
    }
    if (ticketDelta > 0) {
      updated.tickets = (fresh.tickets ?? 0) + ticketDelta;
      payload.tickets = updated.tickets;
    }
    if (dailySync && dailySync.newStreak > (fresh.login_streak ?? 0)) {
      updated.login_streak = dailySync.newStreak;
      updated.last_reward_claim = dailySync.claimedAt;
      payload.login_streak = updated.login_streak;
      payload.last_reward_claim = updated.last_reward_claim;
    }

    if (Object.keys(payload).length > 0) {
      const { error } = await supabase.from('profiles').update(payload).eq('id', userId);
      if (error) return fresh; // keep queue intact if DB update failed
    }

    await AsyncStorage.removeItem(key);
    return updated;
  } catch {
    return fresh;
  }
}

function utcDateKey(date: Date): string {
  return date.toISOString().split('T')[0];
}

function shouldResetLoginStreak(lastRewardClaim?: string | null): boolean {
  if (!lastRewardClaim) return false;
  const claimDateKey = utcDateKey(new Date(lastRewardClaim));
  const yesterdayKey = utcDateKey(new Date(Date.now() - DAY_MS));
  // If last claim is older than yesterday, at least one full UTC day was missed.
  return claimDateKey < yesterdayKey;
}

function normalizeMissedDayStreak(profile: Profile): { normalized: Profile; changed: boolean } {
  if (!shouldResetLoginStreak(profile.last_reward_claim ?? null)) {
    return { normalized: profile, changed: false };
  }
  if ((profile.login_streak ?? 0) === 0) {
    return { normalized: profile, changed: false };
  }
  return {
    normalized: { ...profile, login_streak: 0 },
    changed: true,
  };
}

async function reconcileQuestRewardAvatarOwnership(userId: string, unlockedItemIds: Set<string>): Promise<Set<string>> {
  if (unlockedItemIds.size === 0 || QUEST_REWARD_AVATAR_TO_ACHIEVEMENT_IDS.size === 0) {
    return unlockedItemIds;
  }

  try {
    const { data: achievementsData, error: achievementsError } = await supabase
      .from('user_achievements')
      .select('achievement_id')
      .eq('user_id', userId);

    if (achievementsError) {
      console.warn('[Auth] Failed to validate quest-reward avatars:', achievementsError.message);
      return unlockedItemIds;
    }

    const claimedAchievementIds = new Set((achievementsData ?? []).map((row: any) => row.achievement_id));
    const invalidQuestRewardAvatars = Array.from(unlockedItemIds).filter((itemId) => {
      const requiredAchievementIds = QUEST_REWARD_AVATAR_TO_ACHIEVEMENT_IDS.get(itemId);
      if (!requiredAchievementIds) return false;
      return !requiredAchievementIds.some((achievementId) => claimedAchievementIds.has(achievementId));
    });

    if (invalidQuestRewardAvatars.length === 0) return unlockedItemIds;

    const { error: deleteError } = await supabase
      .from('user_unlocked_items')
      .delete()
      .eq('user_id', userId)
      .in('item_id', invalidQuestRewardAvatars);

    if (deleteError) {
      console.warn('[Auth] Failed to remove invalid quest-reward avatars:', deleteError.message);
      return unlockedItemIds;
    }

    const cleanedSet = new Set(unlockedItemIds);
    invalidQuestRewardAvatars.forEach((itemId) => cleanedSet.delete(itemId));
    return cleanedSet;
  } catch (error) {
    console.warn('[Auth] Failed to reconcile quest-reward avatars:', error);
    return unlockedItemIds;
  }
}

// Required for OAuth session completion on iOS
WebBrowser.maybeCompleteAuthSession();

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  needsUsername: boolean;
  signUp: (email: string, password: string) => Promise<{ user: User | null; session: Session | null }>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
  setUsername: (username: string, avatarEmoji?: string, avatarFlag?: string, country?: string | null, referralCode?: string | null) => Promise<void>;
  purchaseAvatarItem: (itemType: 'avatar' | 'flag', itemId: string, cost: number) => Promise<void>;
  claimAchievement: (achievementId: string, rewardGold: number, rewardItems?: { type: 'avatar' | 'flag' | 'item'; itemId: string }[], rewardTickets?: number) => Promise<void>;
  purchaseQuizUpgrade: (newTurns: number, cost: number) => Promise<void>;
  disabledUpgrades: Set<string>;
  selectExpedition: (turns: 10 | 20 | 30) => Promise<void>;
  toggleUpgrade: (id: string) => Promise<void>;
  effectiveMaxTurns: number;
  dailyRewardAvailable: boolean;
  setDailyRewardAvailable: React.Dispatch<React.SetStateAction<boolean>>;
  claimDailyReward: () => Promise<ChestState>;
  refreshProfile: () => Promise<void>;
  addXP: (amount: number) => Promise<void>;
  addGold: (amount: number) => Promise<void>;
  incrementQuizCount: () => Promise<{ claimed: boolean; goldAwarded: number }>;
  shareReferralLink: () => Promise<void>;
  unlockedItems: Set<string>;
  refreshUnlockedItems: () => Promise<void>;
  pendingAvatarNotification: boolean;
  clearAvatarNotification: () => void;
  refreshQuestStatus: () => Promise<void>;
  spendTicket: () => Promise<void>;
  addTickets: (amount: number) => Promise<void>;
  purchaseTicket: (cost: number) => Promise<void>;
  purchaseTickets: (amount: number, cost: number) => Promise<void>;
  ticketAdsRemaining: number;
  ticketAdReward: (claim?: boolean) => Promise<number>;
  purchaseConqueror: (plan: 'unlimited' | 'monthly' | 'yearly') => Promise<void>;
  devConquerorEnabled: boolean;
  setDevConquerorEnabled: (enabled: boolean) => Promise<void>;
  devOwnAllItems: boolean;
  setDevOwnAllItems: (enabled: boolean) => Promise<void>;
  nextQuizBoostActive: boolean;
  setNextQuizBoostActive: (active: boolean) => Promise<void>;
  consumeNextQuizBoost: () => Promise<boolean>;
  maps: number;
  mapsNextRefillAt: Date | null;
  mapsAdsUsedToday: number;
  deductMap: () => Promise<boolean>;
  refundMap: () => Promise<boolean>;
  grantAdMap: () => Promise<void>;
  syncMaps: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsUsername, setNeedsUsername] = useState(false);
  const [disabledUpgrades, setDisabledUpgrades] = useState<Set<string>>(new Set());
  const [dailyRewardAvailable, setDailyRewardAvailable] = useState(false);
  const [unlockedItemsRaw, setUnlockedItems] = useState<Set<string>>(new Set());
  const [pendingAvatarNotification, setPendingAvatarNotification] = useState(false);
  const [nextQuizBoostActive, setNextQuizBoostActiveState] = useState(false);
  const [maps, setMaps] = useState(5);
  const [ticketAdState, setTicketAdState] = useState({ remaining: 3, date: '' });
  const ticketAdsRemaining = ticketAdState.date === new Date().toISOString().slice(0, 10) ? ticketAdState.remaining : 3;
  const [mapsNextRefillAt, setMapsNextRefillAt] = useState<Date | null>(null);
  const [devConquerorEnabled, setDevConquerorEnabledState] = useState(true);
  const [devOwnAllItems, setDevOwnAllItemsState] = useState(true);
  // DEV: 'own all' unlocks every item; otherwise only real items + upgrades (so every mode stays playable).
  const unlockedItems = React.useMemo(() => {
    if (!DEV_MODE) return unlockedItemsRaw;
    const ids = [...DEV_UNLOCKED_ITEM_IDS].filter(id => (devOwnAllItems || id.startsWith('upgrade_')));
    return new Set([...unlockedItemsRaw, ...ids]);
  }, [unlockedItemsRaw, devOwnAllItems]);

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  //
  // onAuthStateChange is the primary source of truth for session state.
  // However, in React Native the INITIAL_SESSION event fires only after
  // AsyncStorage resolves, which can be slow. To avoid getting stuck on the
  // loading spinner indefinitely, we also call getSession() as a narrow
  // fallback: if it returns null we can safely unblock loading right away.
  // We never call fetchProfile from getSession() — onAuthStateChange owns that.

  useEffect(() => {
    if (DEV_MODE) {
      AsyncStorage.getItem(DEV_CONQUEROR_KEY).then(value => {
        if (value !== null) setDevConquerorEnabledState(value === '1');
      });
      AsyncStorage.getItem(DEV_OWN_ALL_KEY).then(value => {
        if (value !== null) setDevOwnAllItemsState(value === '1');
      });
    }
    AsyncStorage.getItem('@disabled_upgrades').then(val => {
      if (DEV_MODE) setDisabledUpgrades(new Set());
      else if (val) setDisabledUpgrades(new Set(JSON.parse(val)));
    });

    // 1. Check active session immediately purely from storage
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      if (!currentSession) {
        setProfile(null);
        setNeedsUsername(false);
        setLoading(false);
      }
    });

    // 2. Listen for auth changes (login, logout, token refresh)
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession);
        if (!newSession) {
          setProfile(null);
          setNeedsUsername(false);
          setLoading(false);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // 3. Independent effect: Whenever `session` changes to a valid user, fetch their profile
  useEffect(() => {
    if (session?.user) {
      setLoading(true);
      
      const isGoogle = session.user.app_metadata?.provider === 'google';
      const userId = session.user.id;

      rcIdentifyUser(userId).catch(() => {});

      fetchProfile(userId)
        .then(() => {
          // Detect country if it's the very first Google login and we don't have one
          if (isGoogle) return detectAndSetCountry(session.user);
        })
        .catch((err) => console.warn('[Auth] Post-login profile error:', err))
        .finally(() => setLoading(false));
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) {
      setNextQuizBoostActiveState(false);
      return;
    }
    AsyncStorage.getItem(NEXT_QUIZ_BOOST_KEY(session.user.id))
      .then((raw) => setNextQuizBoostActiveState(raw === '1'))
      .catch(() => setNextQuizBoostActiveState(false));
  }, [session?.user?.id]);

  useEffect(() => {
    if (!profile?.id) return;

    const run = async () => {
      await consumeReferralBonusNotifications(true);
    };

    const initialTimer = setTimeout(run, 1200);
    const intervalId = setInterval(run, 60000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalId);
    };
  }, [profile?.id]);

  useEffect(() => {
    if (!DEV_MODE || !profile) return;
    setProfile(prev => prev ? {
      ...prev,
      is_conquerer: devConquerorEnabled,
      conqueror_plan: devConquerorEnabled ? 'unlimited' : null,
    } : prev);
  }, [devConquerorEnabled, profile?.id]);

  // ── Helpers ────────────────────────────────────────────────────────────────

  function applyMapsFromProfile(p: Profile) {
    const MAX_MAPS = 5;
    const REFILL_MS = 2 * 60 * 60 * 1000;
    let count = Math.min(Math.max(p.maps ?? MAX_MAPS, 0), MAX_MAPS);
    let refillAt = p.maps_next_refill_at ? new Date(p.maps_next_refill_at).getTime() : null;
    const now = Date.now();

    while (count < MAX_MAPS && refillAt !== null && refillAt <= now) {
      count++;
      refillAt = refillAt + REFILL_MS;
    }
    if (count >= MAX_MAPS) refillAt = null;

    setMaps(count);
    setMapsNextRefillAt(refillAt ? new Date(refillAt) : null);
  }

  function applyProfileToState(p: Profile) {
    const devProfile = DEV_MODE
      ? { ...p, gold_balance: 1_000_000_000, xp: 1_000_000, tickets: 1_000_000, max_quiz_turns: 30, is_conquerer: devConquerorEnabled, conqueror_plan: devConquerorEnabled ? 'unlimited' as const : null, mythic_chests: 7 }
      : p;
    setProfile(devProfile);
    if (p.last_reward_claim) {
      const lastDate = new Date(p.last_reward_claim).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];
      setDailyRewardAvailable(lastDate < today);
    } else {
      setDailyRewardAvailable(true);
    }
    setNeedsUsername(!p.has_onboarded);
    applyMapsFromProfile(devProfile);
  }

  async function persistCachedProfilePatch(userId: string, patch: Partial<Profile>) {
    try {
      const raw = await AsyncStorage.getItem(PROFILE_CACHE_KEY(userId));
      if (!raw) return;
      const cached = JSON.parse(raw) as Profile;
      await AsyncStorage.setItem(PROFILE_CACHE_KEY(userId), JSON.stringify({ ...cached, ...patch }));
    } catch {}
  }

  async function syncProfileCurrencyState(userId: string, gold: number, tickets: number) {
    setProfile(prev => prev ? { ...prev, gold_balance: gold, tickets } : prev);
    await persistCachedProfilePatch(userId, { gold_balance: gold, tickets });
  }

  async function syncProfileGoldState(userId: string, gold: number, extraPatch?: Partial<Profile>) {
    setProfile(prev => prev ? { ...prev, gold_balance: gold, ...extraPatch } : prev);
    await persistCachedProfilePatch(userId, { gold_balance: gold, ...(extraPatch ?? {}) });
  }

  async function fetchProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (!error && data) {
      // Apply any queued offline mutations onto the fresh DB values
      let p = await processPendingMutations(userId, data as Profile);

      // Reset streak immediately when a day was missed (don't wait for next claim call).
      const { normalized, changed } = normalizeMissedDayStreak(p);
      p = normalized;
      if (changed) {
        supabase
          .from('profiles')
          .update({ login_streak: 0 })
          .eq('id', userId)
          .then(({ error: streakError }) => {
            if (streakError) console.warn('[Auth] Failed to persist streak reset:', streakError.message);
          });
      }

      // Persist updated profile to cache
      AsyncStorage.setItem(PROFILE_CACHE_KEY(userId), JSON.stringify(p)).catch(() => {});

      applyProfileToState(p);

      if (!DEV_MODE && p.is_conquerer) {
        const { data: mythicData, error: mythicError } = await supabase.rpc('sync_mythic_chest_entitlement');
        if (!mythicError && mythicData) {
          setProfile(prev => prev ? {
            ...prev,
            mythic_chests: Number(mythicData.mythic_chests ?? prev.mythic_chests ?? 0),
            mythic_month_key: mythicData.mythic_month_key ?? prev.mythic_month_key ?? null,
            mythic_lifetime_bonus_claimed: Boolean(mythicData.mythic_lifetime_bonus_claimed ?? prev.mythic_lifetime_bonus_claimed),
          } : prev);
        }
      }

      // Server re-checks an existing Conqueror against RevenueCat (refund / missed expiry); the server decides, never the client.
      if (!DEV_MODE && p.is_conquerer && cfg('feature.rc_verify') === 1) {
        supabase.functions.invoke('conqueror-verify').then(({ data }) => {
          if ((data as any)?.revoked) void refreshProfile();
        }).catch(() => {});
      }

      // Sync RevenueCat entitlement → backend if out of sync
      if (!p.is_conquerer) {
        hasActiveEntitlement().then(async (active) => {
          if (active) {
            try { await purchaseConqueror('monthly'); } catch {}
          }
        }).catch(() => {});
      }

      // Load unlocked items into cache
      supabase.from('user_unlocked_items').select('item_id').eq('user_id', userId).then(async (res) => {
        if (!res.error && res.data) {
          const unlockedSet = new Set(res.data.map((r: { item_id: string }) => r.item_id));
          const reconciledSet = DEV_MODE ? unlockedSet : await reconcileQuestRewardAvatarOwnership(userId, unlockedSet);
          setUnlockedItems(reconciledSet);
        }
      });

    } else if (error?.code === 'PGRST116') {
      // Profile doesn't exist — needs onboarding
      setNeedsUsername(true);
      setDailyRewardAvailable(false);
    } else {
      // Network error or unexpected failure — try the local cache
      try {
        const raw = await AsyncStorage.getItem(PROFILE_CACHE_KEY(userId));
        if (raw) {
          applyProfileToState(JSON.parse(raw) as Profile);
        } else {
          setNeedsUsername(false);
          setDailyRewardAvailable(false);
        }
      } catch {
        setNeedsUsername(false);
        setDailyRewardAvailable(false);
      }
    }
  }

  async function refreshProfile() {
    const userId = profile?.id ?? session?.user?.id;
    if (!userId) return;
    await fetchProfile(userId);
  }


  // Common language-only locales → country mapping
  const LANG_TO_COUNTRY: Record<string, string> = {
    he: 'IL', ja: 'JP', ko: 'KR', zh: 'CN', vi: 'VN', th: 'TH',
    uk: 'UA', ka: 'GE', hy: 'AM', az: 'AZ', et: 'EE', lv: 'LV',
    lt: 'LT', is: 'IS', sq: 'AL', mk: 'MK', bs: 'BA', sr: 'RS',
    hr: 'HR', sl: 'SI', sk: 'SK', cs: 'CZ', hu: 'HU', bg: 'BG',
    el: 'GR', tr: 'TR', hi: 'IN', bn: 'BD', ta: 'IN', te: 'IN',
    ml: 'IN', kn: 'IN', mr: 'IN', gu: 'IN', pa: 'IN', ur: 'PK',
    fa: 'IR', ar: 'SA', sw: 'KE', am: 'ET', my: 'MM', km: 'KH',
    lo: 'LA', ne: 'NP', si: 'LK', mn: 'MN', fi: 'FI', da: 'DK',
    nb: 'NO', nn: 'NO', sv: 'SE',
  };

  async function detectAndSetCountry(user: User) {
    const rawMeta = user.user_metadata ?? {};
    const locale = rawMeta.locale as string | undefined;

    // console.log('[Auth] Detecting country from metadata:', JSON.stringify(rawMeta));

    let countryCode: string | null = null;

    if (locale) {
      // Try parsing 'en-IL', 'en_US', 'pt-BR' etc.
      if (locale.length >= 4) {
        const separator = locale.includes('-') ? '-' : locale.includes('_') ? '_' : null;
        if (separator) {
          const parts = locale.split(separator);
          if (parts.length >= 2 && parts[1].length === 2) {
            countryCode = parts[1].toUpperCase();
          }
        }
      }

      // Fall back to language-to-country mapping for 2-letter locale codes
      if (!countryCode && locale.length === 2) {
        countryCode = LANG_TO_COUNTRY[locale.toLowerCase()] ?? null;
      }
    }

    // console.log('[Auth] Detected country:', countryCode, 'from locale:', locale);

    if (countryCode) {
      const { data: current } = await supabase
        .from('profiles')
        .select('country')
        .eq('id', user.id)
        .single();

      if (current && !current.country) {
        const { error } = await supabase
          .from('profiles')
          .update({ country: countryCode })
          .eq('id', user.id);

        if (!error) {
          setProfile((prev) => prev ? { ...prev, country: countryCode } : prev);
          // console.log('[Auth] Country set to:', countryCode);
        }
      }
    }
  }

  // ── Auth Actions ───────────────────────────────────────────────────────────
  async function signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function signInWithGoogle() {
    if (Platform.OS === 'web') {
      const redirectTo = window.location.origin;
      // console.log('[Auth] Web OAuth — redirectTo:', redirectTo);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      // console.log('[Auth] signInWithOAuth result:', { url: data?.url, error });
      if (error) throw error;
      return;
    }

    // Native (iOS / Android)
    // Use the custom scheme directly to prevent Expo Go from intercepting `exp://` as an OTA update
    const redirectUri = 'geoconquest://auth/callback';
    console.log('[Auth] Native redirectUri:', redirectUri);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUri,
        skipBrowserRedirect: true,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) throw error;
    if (!data.url) throw new Error('No OAuth URL returned from Supabase');

    // console.log('[Auth] Opening browser for OAuth...');
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
    // console.log('[Auth] Browser result type:', result.type);

    if (result.type === 'success') {
      const { url } = result;

      if (url.includes('#access_token=')) {
        // Implicit flow — extract tokens from hash fragment
        const hash = url.split('#')[1] ?? '';
        const params = new URLSearchParams(hash);
        const access_token = params.get('access_token') ?? '';
        const refresh_token = params.get('refresh_token') ?? '';
        const { error: sessionError } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });
        if (sessionError) throw sessionError;
      } else {
        // PKCE flow — exchange auth code for session
        const codeMatch = url.match(/[?&]code=([^&]+)/);
        if (codeMatch) {
          const code = codeMatch[1];
          const { error: sessionError } = await supabase.auth.exchangeCodeForSession(code);
          if (sessionError) throw sessionError;
        } else {
          throw new Error('No authorization code found in redirect URL.');
        }
      }
    } else if (result.type === 'dismiss' || result.type === 'cancel') {
      // On some Android configurations the browser closes but OAuth actually
      // completed (the deep link was handled natively). Check if Supabase
      // already has a valid session before treating this as an error.
      const { data: { session: existingSession } } = await supabase.auth.getSession();
      if (!existingSession) {
        // Genuinely cancelled — do nothing, just return to login screen
        // console.log('[Auth] OAuth dismissed/cancelled with no session');
      }
      // If a session exists, onAuthStateChange already fired and will handle it
    } else {
      Alert.alert('OAuth Result', `type: ${result.type}\n\nredirectUri:\n${redirectUri}`);
    }
  }

  async function signInWithApple() {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
    if (!credential.identityToken) throw new Error('Apple Sign In did not return an identity token.');
    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });
    if (error) throw error;
  }

  async function signOut() {
    await cancelWelcome().catch(() => {});
    try {
      if (profile?.id) {
        AsyncStorage.multiRemove([PROFILE_CACHE_KEY(profile.id), MUTATIONS_KEY(profile.id), NEXT_QUIZ_BOOST_KEY(profile.id)]).catch(() => {});
      }
      await supabase.auth.signOut();
      await rcLogoutUser();
    } catch (error) {
      console.warn('Sign out warning:', error);
    } finally {
      setSession(null);
      setProfile(null);
      setNeedsUsername(false);
    }
  }

  async function setUsernameAction(
    username: string,
    avatarEmoji?: string,
    avatarFlag?: string,
    country?: string | null,
    referralCode?: string | null
  ) {
    if (!session?.user) return;
    const userId = session.user.id;
    const nextAvatar = avatarEmoji || 'png_explorer_male';

    // Hard guard: quest-reward avatars can only be equipped if unlocked.
    const requiredQuestAchievements = QUEST_REWARD_AVATAR_TO_ACHIEVEMENT_IDS.get(nextAvatar);
    if (requiredQuestAchievements && !unlockedItems.has(nextAvatar)) {
      throw new Error('This avatar is locked. Complete and claim its quest reward first.');
    }

    await bindStarter(userId);
    // Check if profile exists
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();

    const updateData: any = {
      username,
      avatar_emoji: nextAvatar,
      avatar_flag: avatarFlag || '🏴‍☠️',
      email: session.user.email,
      has_onboarded: true,
    };
    if (country !== undefined) updateData.country = country;
    if (referralCode && referralCode.toLowerCase() !== username.trim().toLowerCase()) {
      updateData.referred_by = referralCode;
    }

    if (existing) {
      // Update existing profile
      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId);
      if (error) throw error;
    } else {
      // Create new profile
      const { error } = await supabase
        .from('profiles')
        .insert({ id: userId, ...updateData, gold_balance: 500 });
      if (error) throw error;
    }

    // Persist the conquest before entering the app. Keep the pending reward on
    // network failure so WelcomeChest can retry safely on the Passport.
    try {
      const raw = await AsyncStorage.getItem(starterKey(userId));
      if (raw) {
        const pending = JSON.parse(raw);
        await supabase.rpc('starter_reward', {
          p_score: pending.score,
          p_second: pending.second ?? 0,
          p_open: false,
        });
        // WelcomeChest confirms the saved country, refreshes game data, then clears the pending entry.
      }
    } catch {
      // Registration can complete offline after profile creation.
    }
    await AsyncStorage.setItem(tourKey(userId), '0').catch(() => {});

    setProfile((prev) => ({
      ...(prev || { id: userId, gold_balance: 500, created_at: new Date().toISOString(), has_onboarded: false }),
      username,
      avatar_emoji: nextAvatar,
      avatar_flag: avatarFlag || '🏴‍☠️',
      email: session.user.email,
      has_onboarded: true,
      country: country ?? prev?.country ?? null,
      referred_by: referralCode ?? prev?.referred_by ?? null,
      referral_bonus_claimed: prev?.referral_bonus_claimed ?? false,
    } as Profile));
    track('auth_completed');
    setNeedsUsername(false);
  }

  async function purchaseAvatarItem(itemType: 'avatar' | 'flag', itemId: string, cost: number) {
    if (!profile) return;

    const { error } = await supabase.rpc('purchase_avatar_item', {
      p_item_type: itemType,
      p_item_id: itemId,
      p_cost: cost,
    });

    if (error) throw error;

    const { data: freshProfile, error: refreshError } = await supabase
      .from('profiles')
      .select('gold_balance, tickets')
      .eq('id', profile.id)
      .single();

    if (!refreshError && freshProfile) {
      await syncProfileCurrencyState(
        profile.id,
        Number((freshProfile as any).gold_balance ?? 0),
        Number((freshProfile as any).tickets ?? profile.tickets ?? 0),
      );
    }

    setUnlockedItems(prev => new Set([...prev, itemId]));
  }

  async function claimAchievement(achievementId: string, rewardGold: number, rewardItems?: { type: 'avatar' | 'flag' | 'item'; itemId: string }[], rewardTickets?: number) {
    if (!profile) return;

    // claim_quest: server decides gold + tickets (from game_config) and verifies the quest. Old DB -> claim_achievement.
    let serverGrantedTickets = false;
    let { data, error } = await supabase.rpc('claim_quest', { p_achievement_id: achievementId });
    if (error && isMissingRpc(error)) {
      ({ data, error } = await supabase.rpc('claim_achievement', {
        p_achievement_id: achievementId,
        p_reward_amount: rewardGold,
      }));
    } else if (!error) {
      serverGrantedTickets = true;
    }

    const alreadyClaimed = !!error?.message?.includes('already claimed');

    if (error && !alreadyClaimed) {
      throw error;
    }

    // Only update gold balance if not already claimed (gold was already granted)
    if (!alreadyClaimed && data && data.length > 0) {
      setProfile((prev) => prev ? { ...prev, gold_balance: data[0].new_balance, ...(data[0].new_tickets != null ? { tickets: data[0].new_tickets } : {}) } : prev);
    }

    // Unlock reward items if provided — always attempt, insert is idempotent (23505 = already owned)
    let grantedAvatar = false;
    for (const item of rewardItems ?? []) {
      const { error: unlockError } = await supabase.from('user_unlocked_items').insert(
        { user_id: profile.id, item_id: item.itemId, item_type: item.type }
      );
      if (unlockError && unlockError.code !== '23505') {
        throw new Error(`Reward item could not be unlocked: ${unlockError.message}`);
      }
      setUnlockedItems(prev => new Set([...prev, item.itemId]));
      if (item.type === 'avatar') grantedAvatar = true;
    }
    if (grantedAvatar) setPendingAvatarNotification(true);

    // Grant ticket rewards — skip if already claimed (tickets were already granted)
    if (!alreadyClaimed && !serverGrantedTickets && rewardTickets && rewardTickets > 0) {
      await applyProfileCurrencyDelta(0, rewardTickets);
    }

    // If it was already claimed and items were all already owned too, surface the error
    if (alreadyClaimed && (rewardItems ?? []).length === 0) {
      throw new Error('This achievement has already been claimed.');
    }
  }

  async function purchaseQuizUpgrade(newTurns: number, cost: number) {
    if (!profile) return;

    const { error } = await supabase.rpc('purchase_quiz_upgrade', {
      p_new_turns: newTurns,
      p_cost: cost,
    });

    if (error) {
      if (error.message.includes('already owned')) {
        throw new Error('You already own this upgrade.');
      }
      throw error;
    }

    const { data: freshProfile, error: refreshError } = await supabase
      .from('profiles')
      .select('gold_balance, tickets')
      .eq('id', profile.id)
      .single();

    if (!refreshError && freshProfile) {
      await syncProfileGoldState(profile.id, Number((freshProfile as any).gold_balance ?? 0), {
        max_quiz_turns: newTurns,
      });
      return;
    }

    setProfile(prev => prev ? { ...prev, max_quiz_turns: newTurns } : prev);
  }


  async function applyProfileCurrencyDelta(goldDelta: number, ticketDelta: number): Promise<{ gold: number; tickets: number }> {
    const userId = profile?.id ?? session?.user?.id;
    if (!userId) return { gold: 0, tickets: 0 };
    if (goldDelta === 0 && ticketDelta === 0) {
      return { gold: profile?.gold_balance ?? 0, tickets: profile?.tickets ?? 0 };
    }

    const rpcResult = await supabase.rpc('apply_profile_currency_delta', {
      p_gold_delta: goldDelta,
      p_ticket_delta: ticketDelta,
    });

    if (!rpcResult.error) {
      const row = Array.isArray(rpcResult.data) ? rpcResult.data[0] : rpcResult.data;
      const gold = Number((row as any)?.gold_balance ?? profile?.gold_balance ?? 0);
      const tickets = Number((row as any)?.tickets ?? profile?.tickets ?? 0);
      await syncProfileCurrencyState(userId, gold, tickets);
      return { gold, tickets };
    }

    const { data: currentRow, error: readError } = await supabase
      .from('profiles')
      .select('gold_balance, tickets')
      .eq('id', userId)
      .single();

    if (readError) throw rpcResult.error;

    const currentGold = Number((currentRow as any)?.gold_balance ?? 0);
    const currentTickets = Number((currentRow as any)?.tickets ?? 0);
    const gold = currentGold + goldDelta;
    const tickets = currentTickets + ticketDelta;

    if (gold < 0) throw new Error('Not enough gold.');
    if (tickets < 0) throw new Error('Not enough tickets.');

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ gold_balance: gold, tickets })
      .eq('id', userId);

    if (updateError) throw updateError;

    await syncProfileCurrencyState(userId, gold, tickets);
    return { gold, tickets };
  }

  async function claimDailyReward(): Promise<ChestState> {
    if (!profile) throw new Error('Sign in to open your daily chest.');
    const { data, error } = await supabase.rpc('claim_daily_chest');
    if (error) throw new Error('Could not open your chest. Check your connection and try again.');
    if (!data) throw new Error('No chest response. Please try again.');
    setDailyRewardAvailable(false);
    // A refresh failure must never turn a committed grant into a failed claim.
    await refreshProfile().catch(() => {});
    await refreshUnlockedItems().catch(() => {});
    return data as ChestState;
  }

  async function addGold(amount: number) {
    if (amount === 0 || DEV_MODE) return;
    await applyProfileCurrencyDelta(amount, 0);
  }

  async function spendTicket() {
    if (!profile || DEV_MODE) return;
    await applyProfileCurrencyDelta(0, -1);
  }

  async function addTickets(amount: number) {
    if (!profile || amount <= 0) return;
    await applyProfileCurrencyDelta(0, amount);
  }

  // Server prices the ticket purchase (purchase_tickets); the client-side `cost` is only a pre-check and the
  // fallback for databases where the 5b migration has not been run yet.
  async function purchaseTicketsFromServer(amount: number, cost: number) {
    if (!profile || DEV_MODE) return;
    if ((profile.gold_balance ?? 0) < cost) throw new Error('Not enough gold.');
    const { data, error } = await supabase.rpc('purchase_tickets', { p_amount: amount });
    if (error) {
      if (isMissingRpc(error)) { await applyProfileCurrencyDelta(-cost, amount); return; }
      throw new Error(/insufficient gold/i.test(error.message) ? 'Not enough gold.' : error.message);
    }
    const row = Array.isArray(data) ? data[0] : data;
    await syncProfileCurrencyState(profile.id, Number((row as any)?.new_gold ?? 0), Number((row as any)?.new_tickets ?? 0));
  }

  async function purchaseTickets(amount: number, cost: number) {
    await purchaseTicketsFromServer(amount, cost);
  }

  async function purchaseTicket(cost: number) {
    await purchaseTicketsFromServer(1, cost);
  }

  async function ticketAdReward(claim = false): Promise<number> {
    if (!profile) throw new Error('Sign in to earn tickets.');
    if (DEV_MODE) {
      if (claim && ticketAdsRemaining <= 0) throw new Error('You have claimed all 3 ad tickets today.');
      const remaining = ticketAdsRemaining - (claim ? 1 : 0);
      setTicketAdState({ remaining, date: new Date().toISOString().slice(0, 10) });
      if (claim) setProfile(prev => prev ? { ...prev, tickets: (prev.tickets ?? 0) + 1 } : prev);
      return remaining;
    }
    const call = async () => { const r = await supabase.rpc('ticket_ad_reward', { p_claim: claim }); if (r.error) throw r.error; return r; };
    const { data } = claim ? await claimAdReward(call) : await call();
    setTicketAdState({ remaining: data.remaining, date: data.date });
    if (claim) setProfile(prev => prev ? { ...prev, tickets: data.tickets } : prev);
    return data.remaining;
  }

  useEffect(() => { setAdUserId(profile?.id ?? null); }, [profile?.id]); // SSV user id + preload the first ad

  useEffect(() => {
    setTicketAdState({ remaining: 3, date: '' });
    if (!profile?.id || DEV_MODE) return;
    void ticketAdReward().catch(() => {});
    const timer = setInterval(() => { void ticketAdReward().catch(() => {}); }, 60000);
    return () => clearInterval(timer);
  }, [profile?.id]);

  async function purchaseConqueror(plan: 'unlimited' | 'monthly' | 'yearly') {
    if (!profile) throw new Error('Not authenticated');

    try {
      if (cfg('feature.rc_webhook') === 1) {
        // The RevenueCat webhook grants Conqueror on the server; wait for it (usually a couple of seconds).
        let active = false;
        for (let i = 0; i < 10 && !active; i++) {
          const { data: row } = await supabase.from('profiles').select('is_conquerer').eq('id', profile.id).single();
          active = !!(row as any)?.is_conquerer;
          if (!active) await new Promise(resolve => setTimeout(resolve, 1500));
        }
        if (!active) throw new Error('Your purchase went through, but activation is taking longer than usual. Reopen the app in a minute and Conqueror will be active.');
      } else {
        // Legacy path (until feature.rc_webhook = 1): the client asks the server to activate.
        const { data, error } = await supabase.rpc('activate_conqueror_subscription', {
          p_user_id: profile.id,
          p_plan: plan,
        });

        if (error) throw error;
        if (!data?.success) throw new Error(data?.error ?? 'Failed to activate subscription');
      }

      const { data: freshProfile } = await supabase
        .from('profiles')
        .select('gold_balance, tickets, is_conquerer, conqueror_plan, conqueror_lifetime_bonus_claimed')
        .eq('id', profile.id)
        .single();

      setProfile(prev => prev ? {
        ...prev,
        is_conquerer: true,
        ...(freshProfile ?? {}),
      } : prev);

      const { data: mythicData } = await supabase.rpc('sync_mythic_chest_entitlement');
      if (mythicData) {
        setProfile(prev => prev ? {
          ...prev,
          mythic_chests: Number(mythicData.mythic_chests ?? prev.mythic_chests ?? 0),
          mythic_monthly_chests: Number(mythicData.mythic_monthly_chests ?? prev.mythic_monthly_chests ?? 0),
          mythic_bonus_chests: Number(mythicData.mythic_bonus_chests ?? prev.mythic_bonus_chests ?? 0),
          mythic_monthly_opened: Number(mythicData.mythic_monthly_opened ?? prev.mythic_monthly_opened ?? 0),
          mythic_month_key: mythicData.mythic_month_key ?? prev.mythic_month_key ?? null,
          mythic_lifetime_bonus_claimed: Boolean(mythicData.mythic_lifetime_bonus_claimed ?? prev.mythic_lifetime_bonus_claimed),
        } : prev);
      }
    } catch (err: any) {
      throw new Error(err.message ?? 'Failed to activate Conqueror subscription');
    }
  }

  async function refreshUnlockedItems() {
    if (!profile) return;
    const { data, error } = await supabase.from('user_unlocked_items').select('item_id').eq('user_id', profile.id);
    if (!error && data) {
      const unlockedSet = new Set(data.map((r: { item_id: string }) => r.item_id));
      const reconciledSet = DEV_MODE ? unlockedSet : await reconcileQuestRewardAvatarOwnership(profile.id, unlockedSet);
      setUnlockedItems(reconciledSet);
    }
  }

  async function refreshQuestStatus() {
    if (!profile) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('completed_speed_detective, completed_ground_invasion')
      .eq('id', profile.id)
      .single();
    if (!error && data) {
      setProfile(prev => prev ? {
        ...prev,
        completed_speed_detective: data.completed_speed_detective,
        completed_ground_invasion: data.completed_ground_invasion,
      } : prev);
    }
  }

  function referralPopupMessage(totalGold: number, rewardsCount: number): string {
    if (rewardsCount <= 1) {
      return t('referralMsg.one', { gold: totalGold.toLocaleString() });
    }
    return t('referralMsg.many', { gold: totalGold.toLocaleString(), n: rewardsCount });
  }

  async function syncReferralBonusGold(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('gold_balance, referral_bonus_claimed')
      .eq('id', userId)
      .single();

    if (!error && data) {
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              gold_balance: Number((data as any).gold_balance ?? prev.gold_balance),
              referral_bonus_claimed: !!(data as any).referral_bonus_claimed,
            }
          : prev
      );
    }
  }

  async function consumeReferralBonusNotifications(showPopup: boolean): Promise<void> {
    const userId = profile?.id ?? session?.user?.id;
    if (!userId) return;

    const { data, error } = await supabase.rpc('consume_referral_bonus_notifications');
    if (error) return;

    const row = Array.isArray(data) ? data[0] : data;
    const totalGold = Number((row as any)?.total_gold ?? 0);
    const rewardsCount = Number((row as any)?.rewards_count ?? 0);

    if (rewardsCount <= 0 || totalGold <= 0) return;

    await syncReferralBonusGold(userId);

    if (showPopup) {
      Alert.alert(t('results.referralReward'), referralPopupMessage(totalGold, rewardsCount));
    }
  }

  async function claimReferralBonus(): Promise<{ claimed: boolean; goldAwarded: number }> {
    const { data, error } = await supabase.rpc('claim_referral_bonus');
    if (error) {
      console.warn('[Auth] Referral bonus RPC failed:', error.message);
      return { claimed: false, goldAwarded: 0 };
    }
    if (!data?.[0]?.success) {
      return { claimed: false, goldAwarded: 0 };
    }
    const goldAwarded = data[0].gold_awarded as number;
    setProfile(prev => prev ? {
      ...prev,
      gold_balance: prev.gold_balance + goldAwarded,
      referral_bonus_claimed: true,
    } : prev);
    return { claimed: true, goldAwarded };
  }

  async function incrementQuizCount(): Promise<{ claimed: boolean; goldAwarded: number }> {
    const userId = profile?.id ?? session?.user?.id;
    if (!userId) return { claimed: false, goldAwarded: 0 };

    let quizCount = profile?.quiz_count ?? 0;
    let referralBonusClaimed = !!profile?.referral_bonus_claimed;
    let referredBy = (profile as any)?.referred_by ?? null;

    const { data: latestProfile, error: latestProfileError } = await supabase
      .from('profiles')
      .select('quiz_count, referral_bonus_claimed, referred_by')
      .eq('id', userId)
      .single();

    if (!latestProfileError && latestProfile) {
      quizCount = Number((latestProfile as any).quiz_count ?? 0);
      referralBonusClaimed = !!(latestProfile as any).referral_bonus_claimed;
      referredBy = (latestProfile as any).referred_by ?? null;
    }

    const newCount = quizCount + 1;
    const { error } = await supabase
      .from('profiles')
      .update({ quiz_count: newCount })
      .eq('id', userId);
    if (error) {
      console.warn('[Auth] Failed to increment quiz_count:', error.message);
      if (!referralBonusClaimed && referredBy) {
        return claimReferralBonus();
      }
      return { claimed: false, goldAwarded: 0 };
    }

    setProfile(prev => prev ? { ...prev, quiz_count: newCount } : prev);
    if (!referralBonusClaimed && referredBy) {
      return claimReferralBonus();
    }
    return { claimed: false, goldAwarded: 0 };
  }

  async function shareReferralLink() {
    if (!profile?.username) return;
    const code = profile.username;
    const link = `geoconquest://refer?code=${encodeURIComponent(code)}`;
    try {
      await Share.share({
        message: t('share.invite', { code, store: STORE_NAME, url: STORE_URL, link }),
      });
    } catch {}
  }

  async function addXP(amount: number) {
    const userId = profile?.id ?? session?.user?.id;
    if (!userId || amount <= 0 || DEV_MODE) return;

    // Optimistic local update
    setProfile(prev => prev ? { ...prev, xp: (prev.xp ?? 0) + amount } : prev);

    const { data: currentRow, error: readError } = await supabase
      .from('profiles')
      .select('xp')
      .eq('id', userId)
      .single();

    if (readError) {
      if (profile?.id) {
        await enqueueMutation(profile.id, { type: 'add_xp', delta: amount });
      }
      return;
    }

    const currentXp = Number((currentRow as any)?.xp ?? 0);
    const newXP = currentXp + amount;

    const { error } = await supabase
      .from('profiles')
      .update({ xp: newXP })
      .eq('id', userId);

    if (error) {
      if (profile?.id) {
        await enqueueMutation(profile.id, { type: 'add_xp', delta: amount });
        const raw = await AsyncStorage.getItem(PROFILE_CACHE_KEY(profile.id));
        if (raw) {
          const cached = JSON.parse(raw);
          AsyncStorage.setItem(PROFILE_CACHE_KEY(profile.id), JSON.stringify({ ...cached, xp: newXP })).catch(() => {});
        }
      }
      return;
    }

    setProfile(prev => prev ? { ...prev, xp: newXP } : prev);
  }

  async function setNextQuizBoostActive(active: boolean) {
    if (!session?.user?.id) return;
    const key = NEXT_QUIZ_BOOST_KEY(session.user.id);
    if (active) {
      await AsyncStorage.setItem(key, '1');
    } else {
      await AsyncStorage.removeItem(key);
    }
    setNextQuizBoostActiveState(active);
  }

  async function consumeNextQuizBoost(): Promise<boolean> {
    if (!nextQuizBoostActive) return false;
    await setNextQuizBoostActive(false);
    return true;
  }

  // ── Maps ───────────────────────────────────────────────────────────────────

  async function syncMaps() {
    if (!profile || DEV_MODE) return;
    const { data, error } = await supabase.rpc('sync_maps_refill');
    if (error || !data) return;
    const count = Number((data as any).maps ?? maps);
    const refillIso: string | null = (data as any).maps_next_refill_at ?? null;
    setMaps(Math.min(count, 5));
    setMapsNextRefillAt(refillIso ? new Date(refillIso) : null);
    setProfile(prev => prev ? { ...prev, maps: count, maps_next_refill_at: refillIso } : prev);
  }

  async function deductMap(): Promise<boolean> {
    if (!profile) return false;
    if (profile.is_conquerer || unlockedItems.has('upgrade_infinite_maps')) return true; // Conqueror or the Unlimited Maps purchase
    if (DEV_MODE) {
      if (maps <= 0) throw new Error('No maps remaining'); // same error as the server
      const count = maps - 1;
      setMaps(count);
      setProfile(prev => prev ? { ...prev, maps: count } : prev);
      return true;
    }
    const { data, error } = await supabase.rpc('deduct_map');
    if (error) throw error;
    const count = Number((data as any).maps ?? 0);
    const refillIso: string | null = (data as any).maps_next_refill_at ?? null;
    setMaps(count);
    setMapsNextRefillAt(refillIso ? new Date(refillIso) : null);
    setProfile(prev => prev ? { ...prev, maps: count, maps_next_refill_at: refillIso } : prev);
    return true;
  }

  async function refundMap(): Promise<boolean> {
    if (!profile || profile.is_conquerer || unlockedItems.has('upgrade_infinite_maps')) return false;
    if (DEV_MODE) {
      const count = Math.min(5, maps + 1);
      setMaps(count);
      setProfile(prev => prev ? { ...prev, maps: count } : prev);
      return true;
    }
    const { data, error } = await supabase.rpc('refund_map');
    if (error || !data) return false;
    const count = Number((data as any).maps ?? maps);
    const refillIso: string | null = (data as any).maps_next_refill_at ?? null;
    setMaps(Math.min(count, 5));
    setMapsNextRefillAt(refillIso ? new Date(refillIso) : null);
    setProfile(prev => prev ? { ...prev, maps: count, maps_next_refill_at: refillIso } : prev);
    return Boolean((data as any).refunded);
  }

  async function grantAdMap() {
    if (!profile || DEV_MODE) return;
    const { data } = await claimAdReward(async () => { const r = await supabase.rpc('grant_ad_map'); if (r.error) throw r.error; return r; });
    const count = Number((data as any).maps ?? maps);
    const refillIso: string | null = (data as any).maps_next_refill_at ?? null;
    const adUsedAt: string | null = (data as any).ad_used_at ?? null;
    const adCount = Number((data as any).ad_count ?? 0);
    setMaps(Math.min(count, 5));
    setMapsNextRefillAt(refillIso ? new Date(refillIso) : null);
    setProfile(prev => prev ? { ...prev, maps: count, maps_next_refill_at: refillIso, maps_ad_used_at: adUsedAt, maps_ad_count: adCount } : prev);
  }

  const mapsAdsUsedToday = React.useMemo(() => {
    const adDate = profile?.maps_ad_used_at;
    if (!adDate) return 0;
    const today = new Date().toISOString().split('T')[0];
    if (adDate.split('T')[0] !== today) return 0;
    return profile?.maps_ad_count ?? 0;
  }, [profile?.maps_ad_used_at, profile?.maps_ad_count]);

  // ── Render ─────────────────────────────────────────────────────────────────
  // Radio-style pick of the active expedition size (owned tiers only take effect via effectiveMaxTurns).
  async function selectExpedition(turns: 10 | 20 | 30) {
    const next = new Set(disabledUpgrades);
    if (turns >= 20) next.delete('upgrade_level_2'); else next.add('upgrade_level_2');
    if (turns >= 30) next.delete('upgrade_level_3'); else next.add('upgrade_level_3');
    setDisabledUpgrades(next);
    await AsyncStorage.setItem('@disabled_upgrades', JSON.stringify([...next]));
  }

  async function toggleUpgrade(id: string) {
    const newSet = new Set(disabledUpgrades);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setDisabledUpgrades(newSet);
    await AsyncStorage.setItem('@disabled_upgrades', JSON.stringify([...newSet]));
  }

  async function setDevConquerorEnabled(enabled: boolean) {
    if (!DEV_MODE) return;
    setDevConquerorEnabledState(enabled);
    setProfile(prev => prev ? {
      ...prev,
      is_conquerer: enabled,
      conqueror_plan: enabled ? 'unlimited' : null,
    } : prev);
    await AsyncStorage.setItem(DEV_CONQUEROR_KEY, enabled ? '1' : '0');
  }

  async function setDevOwnAllItems(enabled: boolean) {
    if (!DEV_MODE) return;
    setDevOwnAllItemsState(enabled);
    await AsyncStorage.setItem(DEV_OWN_ALL_KEY, enabled ? '1' : '0');
  }

  // Define effectiveMaxTurns
  const effectiveMaxTurns = React.useMemo(() => {
    const max = maxQuizTurns(profile?.xp ?? 0, profile?.max_quiz_turns);
    if (!disabledUpgrades.has('upgrade_level_3') && max >= 30) return 30;
    if (!disabledUpgrades.has('upgrade_level_2') && max >= 20) return 20;
    return 10;
  }, [profile?.xp, profile?.max_quiz_turns, disabledUpgrades]);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        needsUsername,
        signUp,
        signIn,
        signInWithGoogle,
        signInWithApple,
        signOut,
        setUsername: setUsernameAction,
        purchaseAvatarItem,
        claimAchievement,
        purchaseQuizUpgrade,
        disabledUpgrades,
        toggleUpgrade,
        effectiveMaxTurns,
        selectExpedition,
        dailyRewardAvailable,
        setDailyRewardAvailable,
        claimDailyReward,
        refreshProfile,
        addXP,
        addGold,
        incrementQuizCount,
        shareReferralLink,
        unlockedItems,
        pendingAvatarNotification,
        clearAvatarNotification: () => setPendingAvatarNotification(false),
        refreshUnlockedItems,
        refreshQuestStatus,
        spendTicket,
        addTickets,
        purchaseTicket,
        purchaseTickets,
        ticketAdsRemaining,
        ticketAdReward,
        purchaseConqueror,
        devConquerorEnabled,
        setDevConquerorEnabled,
        devOwnAllItems,
        setDevOwnAllItems,
        nextQuizBoostActive,
        setNextQuizBoostActive,
        consumeNextQuizBoost,
        maps,
        mapsNextRefillAt,
        mapsAdsUsedToday,
        deductMap,
        refundMap,
        grantAdMap,
        syncMaps,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

// Local to the developer replay route. The actual Supabase session stays mounted.
export function ReplayAccount({children, onSignUp, onSaved}: {
  children: React.ReactNode; onSignUp:()=>void; onSaved:()=>void;
}) {
  const real = useAuth();
  if (!__DEV__) return null;
  const login = async () => onSignUp();
  return <AuthContext.Provider value={{
    ...real,
    profile: {id:'replay',xp:100,gold_balance:500,is_conquerer:false,created_at:new Date().toISOString()} as Profile,
    signIn:login, signInWithGoogle:login, signInWithApple:login,
    signUp:async () => { onSignUp(); return {user:null,session:null}; },
    setUsername:async () => onSaved(),
  }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
