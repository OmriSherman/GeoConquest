import React, { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { tourKey, track } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import { t } from '../lib/i18n';
import { listenWelcome } from '../lib/welcomeReminder';

const guideExpressions = [
  require('../../assets/mascots/captain_compass_happy.png'),
  require('../../assets/mascots/captain_compass_win.png'),
  require('../../assets/mascots/captain_compass_happy.png'),
  require('../../assets/mascots/captain_compass_urgent.png'),
];
const routes = ['Passport', 'Passport', 'Quizzes', 'Leaderboard'];
type Props = { bottom: number; navigate: (screen: string, params?: object) => void };
export default function StarterTour({ bottom, navigate }: Props) {
  const { user } = useAuth();
  const uid = user?.id;
  const [step, setStep] = useState(-1);
  const copy = starterCopy();
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    setStep(-1);
    if (!uid) return;
    let active = true;
    void AsyncStorage.getItem(tourKey(uid))
      .then((v) => {
        if (active && v !== null) {
          const index = Number(v);
          if (!Number.isInteger(index) || !routes[index]) return;
          navigate(routes[index], index < 2 ? { tab: index === 1 ? 'quests' : 'main' } : undefined);
          setStep(index);
        }
      })
      .catch(() => {});
    const stop = listenWelcome(() => navigate('Passport', { tab: 'main' }));
    return () => {
      active = false;
      stop?.();
    };
  }, [uid]);
  useEffect(() => {
    if (step >= 0 && step < routes.length) track('walkthrough_step', { step: step + 1 });
  }, [step]);
  if (!uid || !routes[step]) return null;
  function advance(next: number) {
    const done = !routes[next];
    setStep(done ? -1 : next);
    writes.current = writes.current.then(() =>
      done ? AsyncStorage.removeItem(tourKey(uid!)) : AsyncStorage.setItem(tourKey(uid!), String(next))
    ).catch(() => {});
    if (done) navigate('Passport', { tab: 'main' });
    else navigate(routes[next], next === 1 ? { tab: 'quests' } : undefined);
  }
  return (
    <View style={[s.panel, { bottom: bottom + 6 }]}>
      <View style={s.header}>
        <Image source={guideExpressions[step]} style={s.avatar} accessible={false} resizeMode="contain"/>
        <Text style={s.title}>{t(['tabs.passport', 'passport.quests', 'tabs.quizzes', 'tabs.challenges'][step])}</Text>
        <Text style={s.progress}>{step + 1} / {routes.length}</Text>
      </View>
      <Text accessibilityLiveRegion="polite" style={s.body}>{[copy.map, copy.goals, copy.locks, copy.challenges][step]}</Text>
      <TouchableOpacity accessibilityRole="button" style={s.next} onPress={() => advance(step + 1)}>
        <Text style={s.nextText}>{step === 3 ? t('login.done') : t('onboarding.next')}</Text>
      </TouchableOpacity>
    </View>
  );
}
const s = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
    borderRadius: 18,
    backgroundColor: '#1b2041',
    borderColor: '#ffd75d',
    borderWidth: 1,
    elevation: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  title: { flex: 1, color: '#ffd75d', fontSize: 15, fontWeight: '800' },
  progress: { color: '#c2c7e0', fontSize: 12, fontWeight: '700' },
  body: { color: 'white', fontSize: 15, lineHeight: 21, marginTop: 6 },
  next: { alignSelf: 'flex-end', marginTop: 6, minHeight: 44, justifyContent: 'center', backgroundColor: '#ffd75d', borderRadius: 12, paddingHorizontal: 20 },
  nextText: { color: '#17172c', fontSize: 15, fontWeight: '800' },
});
