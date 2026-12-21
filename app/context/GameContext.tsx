import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { isMissingRpc } from '../lib/gameConfig';
import { Country, getCountryPrice } from '../types';
import { useAuth } from './AuthContext';
import { ACHIEVEMENTS_DATA } from '../lib/achievementsData';
import { t as tr } from '../lib/i18n'; // aliased: 't' is a loop variable below

const OWNED_KEY = (uid: string) => `@geoquest/owned_countries_${uid}`;

// Empire thresholds that trigger a quest-complete toast
const EMPIRE_THRESHOLDS: Record<number, string> = {
  1: 'First Conquest',
  5: 'Growing Empire',
  10: 'Imperial Ambitions',
  25: 'World Power',
  50: 'Global Hegemon',
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface GameContextValue {
  goldBalance: number;
  loadGameData: () => Promise<void>;
  ownedCountries: string[]; // array of cca2 codes
  loadingGame: boolean;
  questToast: string | null;
  questHighlightId: string | null;
  addGold: (amount: number) => Promise<void>;
  purchaseCountry: (country: Country) => Promise<void>;
  bulkPurchaseCountries: (countries: Country[]) => Promise<{ count: number; totalCost: number }>;
  isOwned: (cca2: string) => boolean;
  canAfford: (price: number) => boolean;
  clearQuestToast: () => void;
  triggerQuestToast: (message: string, achievementId?: string) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const GameContext = createContext<GameContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, addGold: updateGoldBalance, refreshProfile } = useAuth();
  const goldBalance = profile?.gold_balance ?? 0;

  const [ownedCountries, setOwnedCountries] = useState<string[]>([]);
  const [loadingGame, setLoadingGame] = useState(true);
  const [questToast, setQuestToast] = useState<string | null>(null);
  const [questHighlightId, setQuestHighlightId] = useState<string | null>(null);
  const clearQuestToast = useCallback(() => { setQuestToast(null); setQuestHighlightId(null); }, []);
  const triggerQuestToast = useCallback((message: string, achievementId?: string) => {
    setQuestToast(message);
    setQuestHighlightId(achievementId ?? null);
  }, []);

  // Track which empire thresholds we've already toasted this session
  const toastedThresholds = useRef<Set<number>>(new Set());
  const prevOwnedCountRef = useRef(0);

  // ── Bootstrap ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!user) {
      setOwnedCountries([]);
      setLoadingGame(false);
      return;
    }
    loadGameData();
  }, [user]);

  // Check empire thresholds whenever ownedCountries grows
  useEffect(() => {
    const newCount = ownedCountries.length;
    const prevCount = prevOwnedCountRef.current;
    prevOwnedCountRef.current = newCount;

    if (newCount <= prevCount) return; // no new purchase

    for (const [threshold, title] of Object.entries(EMPIRE_THRESHOLDS)) {
      const t = Number(threshold);
      if (newCount >= t && !toastedThresholds.current.has(t)) {
        toastedThresholds.current.add(t);
        const ach = ACHIEVEMENTS_DATA.find(a => a.title === title);
        triggerQuestToast(
          ach ? tr('questToast.claim', { title: tr(`questData.${ach.id}.title`, { defaultValue: ach.title }) }) : tr('questToast.completeNamed', { title }),
          ach?.id,
        );
        break;
      }
    }
  }, [ownedCountries.length]);

  async function loadGameData() {
    if (!user) return;
    setLoadingGame(true);
    try {
      const { data: owned, error } = await supabase
        .from('owned_countries')
        .select('country_code')
        .eq('user_id', user.id);

      if (!error && owned) {
        const codes = owned.map((r: { country_code: string }) => r.country_code);
        setOwnedCountries(codes);
        // Cache for offline use
        AsyncStorage.setItem(OWNED_KEY(user.id), JSON.stringify(codes)).catch(() => {});
        // Pre-seed already-crossed thresholds so we don't toast on load
        for (const threshold of Object.keys(EMPIRE_THRESHOLDS).map(Number)) {
          if (codes.length >= threshold) {
            toastedThresholds.current.add(threshold);
          }
        }
      } else {
        throw error ?? new Error('Failed to load owned countries');
      }
    } catch {
      // Network failure — load from cache
      try {
        const raw = await AsyncStorage.getItem(OWNED_KEY(user.id));
        if (raw) {
          const codes: string[] = JSON.parse(raw);
          setOwnedCountries(codes);
          for (const threshold of Object.keys(EMPIRE_THRESHOLDS).map(Number)) {
            if (codes.length >= threshold) toastedThresholds.current.add(threshold);
          }
        }
      } catch {}
    } finally {
      setLoadingGame(false);
    }
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  const addGold = useCallback(
    async (amount: number) => {
      await updateGoldBalance(amount);
    },
    [updateGoldBalance]
  );

  const purchaseCountry = useCallback(
    async (country: Country) => {
      if (!user || !profile) return;
      const price = getCountryPrice(country.area);
      const currentGold = profile.gold_balance ?? 0;

      if (currentGold < price) {
        throw new Error('Not enough gold');
      }
      if (ownedCountries.includes(country.cca2)) {
        throw new Error('Country already owned');
      }

      // Server prices the purchase (purchase_country) and takes the gold + records ownership in one transaction.
      const rpc = await supabase.rpc('purchase_country', { p_country_code: country.cca2, p_cost: price });
      if (!rpc.error) {
        await refreshProfile().catch(() => {});
        setOwnedCountries(prev => {
          if (prev.includes(country.cca2)) return prev;
          const next = [...prev, country.cca2];
          AsyncStorage.setItem(OWNED_KEY(user.id), JSON.stringify(next)).catch(() => {});
          return next;
        });
        return;
      }
      if (!isMissingRpc(rpc.error)) throw new Error(/insufficient gold/i.test(rpc.error.message) ? 'Not enough gold' : rpc.error.message);

      await updateGoldBalance(-price);

      const purchaseRes = await supabase
        .from('owned_countries')
        .insert({ user_id: user.id, country_code: country.cca2 });

      if (purchaseRes.error) {
        try {
          await updateGoldBalance(price);
        } catch (refundError) {
          console.warn('[Game] Failed to refund gold after country purchase error:', refundError);
        }
        throw purchaseRes.error;
      }

      setOwnedCountries(prev => {
        if (prev.includes(country.cca2)) return prev;
        const next = [...prev, country.cca2];
        AsyncStorage.setItem(OWNED_KEY(user.id), JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [user, profile, ownedCountries, updateGoldBalance, refreshProfile]
  );

  const bulkPurchaseCountries = useCallback(
    async (countries: Country[]): Promise<{ count: number; totalCost: number }> => {
      if (!user || !profile) throw new Error('Not authenticated');

      // Filter out already-owned, sort cheapest first, accumulate until gold runs out
      let remaining = profile.gold_balance ?? 0;
      const toBuy: Country[] = [];
      const sorted = [...countries]
        .filter(c => !ownedCountries.includes(c.cca2))
        .sort((a, b) => getCountryPrice(a.area) - getCountryPrice(b.area));

      for (const c of sorted) {
        const price = getCountryPrice(c.area);
        if (remaining < price) break;
        toBuy.push(c);
        remaining -= price;
      }

      if (toBuy.length === 0) throw new Error('Not enough gold to buy any country');

      const totalCost = toBuy.reduce((sum, c) => sum + getCountryPrice(c.area), 0);

      const bulk = await supabase.rpc('purchase_countries', { p_codes: toBuy.map(c => c.cca2) });
      if (!bulk.error) {
        const res = bulk.data as { count: number; total: number };
        await refreshProfile().catch(() => {});
        setOwnedCountries(prev => {
          const next = [...prev, ...toBuy.map(c => c.cca2).filter(code => !prev.includes(code))];
          AsyncStorage.setItem(OWNED_KEY(user.id), JSON.stringify(next)).catch(() => {});
          return next;
        });
        return { count: Number(res?.count ?? toBuy.length), totalCost: Number(res?.total ?? totalCost) };
      }
      if (!isMissingRpc(bulk.error)) throw new Error(/insufficient gold/i.test(bulk.error.message) ? 'Not enough gold' : bulk.error.message);

      await updateGoldBalance(-totalCost);

      const rows = toBuy.map(c => ({ user_id: user.id, country_code: c.cca2 }));
      const { error } = await supabase.from('owned_countries').insert(rows);

      if (error) {
        try { await updateGoldBalance(totalCost); } catch {}
        throw error;
      }

      setOwnedCountries(prev => {
        const newCodes = toBuy.map(c => c.cca2).filter(code => !prev.includes(code));
        const next = [...prev, ...newCodes];
        AsyncStorage.setItem(OWNED_KEY(user.id), JSON.stringify(next)).catch(() => {});
        return next;
      });

      return { count: toBuy.length, totalCost };
    },
    [user, profile, ownedCountries, updateGoldBalance]
  );

  // ── Helpers ────────────────────────────────────────────────────────────────

  const isOwned = useCallback(
    (cca2: string) => ownedCountries.includes(cca2),
    [ownedCountries]
  );

  const canAfford = useCallback(
    (price: number) => (profile?.gold_balance ?? 0) >= price,
    [profile?.gold_balance]
  );

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <GameContext.Provider
      value={{
        goldBalance, ownedCountries, loadingGame, loadGameData,
        addGold, purchaseCountry, bulkPurchaseCountries, isOwned, canAfford,
        questToast, questHighlightId, clearQuestToast, triggerQuestToast,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
