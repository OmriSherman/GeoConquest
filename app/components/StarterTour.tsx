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
      <View style={s.guideRow}>
        <View style={s.guide}>
          <Image source={guideExpressions[step]}
            style={s.avatar} accessible={false} resizeMode="contain"/>
          <Text style={s.guideName}>Captain Compass</Text>
        </View>
        <View style={s.bubble}>
          <View style={s.tail}/>
          <Text style={s.title}>
            {step + 1} / {routes.length} · {t(['tabs.passport', 'passport.quests', 'tabs.quizzes', 'tabs.challenges'][step])}
          </Text>
          <Text accessibilityLiveRegion="polite" style={s.body}>{[copy.map, copy.goals, copy.locks, copy.challenges][step]}</Text>
        </View>
      </View>
      <View style={s.row}>
        <TouchableOpacity accessibilityRole="button" style={s.button} onPress={() => advance(routes.length)}>
          <Text style={s.body}>{copy.skip}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" style={[s.button,s.next]} onPress={() => advance(step + 1)}>
          <Text style={s.nextText}>{step === 3 ? t('login.done') : t('onboarding.next')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 12,
    right: 12,
    padding: 16,
    paddingBottom: 4,
    borderRadius: 20,
    backgroundColor: '#1b2041',
    borderColor: '#ffd75d',
    borderWidth: 1.5,
    elevation: 10,
  },
  guideRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  guide: { width: 72, alignItems: 'center', gap: 6 },
  avatar: { width: 72, height: 72, borderRadius: 36 },
  guideName: { color: '#ffd75d', fontSize: 11, fontWeight: '800', textAlign: 'center' },
  bubble: { flex: 1, backgroundColor: '#30365b', borderRadius: 16, padding: 12 },
  tail: { position: 'absolute', start: -5, top: 30, width: 12, height: 12, backgroundColor: '#30365b', transform: [{ rotate: '45deg' }] },
  next: { backgroundColor: '#ffd75d', borderRadius: 12, paddingHorizontal: 24 },
  nextText: { color: '#17172c', fontSize: 16, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, marginBottom: 8 },
  button: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 6 },
  title: { color: '#ffd75d', fontSize: 16, fontWeight: '800' },
  body: { color: 'white', fontSize: 16, lineHeight: 22, marginTop: 5 },
});
