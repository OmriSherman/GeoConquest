import React, { useCallback, useState } from 'react';
import { Alert, AppState, Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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

export default function WelcomeChest() {
  const { user, refreshProfile } = useAuth();
  const { loadGameData } = useGame();
  const [ready, setReady] = useState<boolean>();
  const [week, setWeek] = useState<{ days: number; streak: number; bonus: boolean }>();
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [reward, setReward] = useState(0);
  const [failed, setFailed] = useState(false);
  const copy = starterCopy();
  const uid = user!.id;

  const check = useCallback(
    async (open = false) => {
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
        <Image source={reward ? CHEST_TIERS[2].open : CHEST_TIERS[2].closed} style={s.image} />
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
              ? '🪙  +' + reward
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
        {(failed || ready || week?.bonus || canRemind || reward > 0) && (
          <TouchableOpacity
            disabled={busy}
            style={s.button}
            onPress={async () => {
              if (failed || ready || week?.bonus) return check(!!ready || !!week?.bonus);
              if (reward) return setReward(0);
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
