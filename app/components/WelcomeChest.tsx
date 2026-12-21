import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Alert, Animated, AppState, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import { supabase } from '../lib/supabase';
import { starterKey, track } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import { cancelWelcome, enableWelcome, reminderEnabled } from '../lib/welcomeReminder';
import { CHEST_TIERS } from '../lib/dailyChest';
import { t } from '../lib/i18n';
import { playChestBurst, playChestRumble, playXpGain } from '../lib/audio';
import TopFallConfetti from './TopFallConfetti';

export default function WelcomeChest({preview}: {preview?: {day:number;streak:number;claimed:boolean}}) {
  const demo = __DEV__ ? preview : undefined;
  const { user, refreshProfile } = useAuth();
  const { loadGameData } = useGame();
  const [ready, setReady] = useState<boolean>();
  const [week, setWeek] = useState<{ days: number; streak: number; bonus: boolean }>();
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [reward, setReward] = useState(0);
  const [failed, setFailed] = useState(false);
  const copy = starterCopy();
  const uid = demo ? 'replay' : user!.id;
  const wobble = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState(0);

  // Chest pops open: burst sound, success buzz, confetti and the gold ticking up.
  useEffect(() => {
    if (!reward) return;
    setShown(0);
    void playChestBurst(reward >= 500);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    let stop = false;
    const start = Date.now();
    void playXpGain(900, 12, () => stop);
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / 900);
      setShown(Math.round(reward * p));
      if (p === 1) clearInterval(id);
    }, 30);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [reward]);

  async function openChest() {
    setBusy(true);
    try {
      void playChestRumble();
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      await new Promise<void>((done) =>
        Animated.sequence([0.6, -0.6, 0.9, -0.9, 1, -1, 0].map((toValue) => Animated.timing(wobble, { toValue, duration: 90, useNativeDriver: true }))).start(() => done()),
      );
      await check(true);
    } finally {
      setBusy(false);
    }
  }

  const check = useCallback(
    async (open = false) => {
      if (demo) {
        const {day,streak,claimed} = demo;
        const gold = open && !claimed ? [0,0,500,100,150,200,250,500][day] : 0;
        setReady(day === 1 ? false : day === 2 && !claimed && !open ? true : undefined);
        setWeek({days:day,streak,bonus:day > 2 && !claimed && !open});
        if (gold) {
          setReward(gold);
          if (day === 2) track('welcome_chest',{gold});
        }
        return;
      }
      setBusy(true);
      try {
        const raw = await AsyncStorage.getItem(starterKey(uid));
        const pending = raw && JSON.parse(raw);
        const { data, error } = await supabase.rpc('starter_reward', {
          p_score: pending?.score ?? null,
          p_second: pending?.second ?? null,
          p_open: open,
        });
        if (error) throw error;
        if (raw && data.country) await AsyncStorage.removeItem(starterKey(uid));
        setWeek(data.country ? { days: data.days, streak: data.streak, bonus: data.bonus_ready } : undefined);
        if (data.gold || data.bonus || (raw && data.country)) {
          await Promise.all([refreshProfile(), loadGameData()]);
        }
        if (data.gold || data.bonus) {
          setReward(data.gold + data.bonus);
          if (data.gold) track('welcome_chest', { gold: data.gold });
        }
        setReady(data.pending ? false : data.ready ? true : undefined);
        if (!data.pending) await cancelWelcome().catch(() => {});
        setEnabled(await reminderEnabled(uid));
        setFailed(false);
      } catch {
        setFailed(!!(await AsyncStorage.getItem(starterKey(uid)).catch(() => null)));
        if (open) Alert.alert(t('common.error'));
      } finally {
        setBusy(false);
      }
    },
    [uid],
  );

  useFocusEffect(
    useCallback(() => {
      void check();
      if (demo) return;
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'active') void check();
      });
      return () => sub.remove();
    }, [check]),
  );
  if (!failed && ready === undefined && !reward && !week) return null;
  const canRemind = Platform.OS !== 'web' && !reward && ready === false && !failed;
  return (
    <View style={s.panel}>
      {(ready !== undefined || reward > 0) && (
        <Animated.Image
          source={reward ? CHEST_TIERS[2].open : CHEST_TIERS[2].closed}
          style={[s.image, { transform: [{ rotate: wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] }) }] }]}
        />
      )}
      <View style={{ flex: 1 }}>
        {week && (
          <Text style={s.link}>
            🔥 {week.streak} · {copy.days} {Math.min(7, week.days)} / 7
          </Text>
        )}
        {week && week.days < 7 && (
          <View style={{ flexDirection: 'row', gap: 4, marginVertical: 8 }}>
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <View
                key={day}
                style={{
                  height: 5,
                  flex: 1,
                  borderRadius: 4,
                  backgroundColor: day <= week.days ? '#ffda63' : '#494967',
                }}
              />
            ))}
          </View>
        )}
        <Text style={s.title}>
          {failed
            ? t('common.error')
            : reward
              ? '🪙  +' + shown
              : ready
                ? copy.ready
                : ready === false
                  ? copy.tomorrow
                  : week?.bonus
                    ? t('dailyQuests.rewardToast')
                    : week && week.days === 1
                      ? copy.play
                      : week && week.days < 7
                        ? copy.play + '  →  🪙 +' + [0, 0, 100, 150, 200, 250, 500][week.days]
                        : ''}
        </Text>
        {reward > 0 && <TopFallConfetti key={reward} />}
        {(failed || ready || week?.bonus || canRemind || reward > 0) && (
          <TouchableOpacity
            disabled={busy}
            style={s.button}
            onPress={async () => {
              if (ready || week?.bonus) return openChest();
              if (failed) return check();
              if (reward) return setReward(0);
              if (demo) { setEnabled(!enabled); track('notif_permission',{status:enabled?'cancelled':'granted'}); return; }
              setBusy(true);
              try {
                if (enabled) {
                  await cancelWelcome();
                  setEnabled(false);
                } else setEnabled(await enableWelcome(uid));
              } catch {
                Alert.alert(t('common.error'));
              } finally {
                setBusy(false);
              }
            }}
          >
            <Text style={s.link}>
              {failed
                ? t('common.retry')
                : reward
                  ? t('login.done')
                  : ready
                    ? copy.open
                    : week?.bonus
                      ? t('dailyQuests.claim')
                      : enabled
                        ? '✓ ' + copy.remind
                        : copy.remind}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  panel: {
    backgroundColor: '#212044',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    gap: 14,
    marginBottom: 12,
  },
  image: { width: 74, height: 74, resizeMode: 'contain' },
  title: { fontWeight: '800', fontSize: 17, color: '#fff' },
  link: { fontWeight: '800', fontSize: 16, color: '#ffda63' },
  button: { minHeight: 44, justifyContent: 'center' },
});
