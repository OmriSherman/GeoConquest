import React, { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { tourKey, track } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import { t } from '../lib/i18n';
import { listenWelcome } from '../lib/welcomeReminder';

const portraits = [
  require('../../assets/mascots/captain_compass_happy.png'),
  require('../../assets/mascots/captain_compass_win.png'),
  require('../../assets/mascots/captain_compass_happy.png'),
  require('../../assets/mascots/captain_compass_urgent.png'),
];
const slides = [
  { route: 'Passport', params: {tab:'main'}, title: 'tabs.passport', body: 'map', portrait: 0 },
  { route: 'Passport', params: {tab:'quests'}, title: 'passport.quests', body: 'goals', portrait: 1 },
  { route: 'Passport', params: {tab:'collection'}, title: 'passport.collection', body: 'collection', portrait: 0 },
  { route: 'Quizzes', params: {screen:'QuizMenu',params:{tourSection:'missions'}}, title: 'dailyQuests.title', body: 'missions', portrait: 1 },
  { route: 'Quizzes', params: {screen:'QuizMenu',params:{tourSection:'locks'}}, title: 'tabs.quizzes', body: 'locks', portrait: 2 },
  { route: 'Shop', params: {initialTab:'countries'}, title: 'shop.countries', body: 'countries', portrait: 0 },
  { route: 'Leaderboard', params: undefined, title: 'tabs.challenges', body: 'challenges', portrait: 3 },
] as const;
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
          if (!Number.isInteger(index) || !slides[index]) return;
          navigate(slides[index].route, slides[index].params);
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
    if (step >= 0 && step < slides.length) track('walkthrough_step', { step: step + 1 });
  }, [step]);
  if (!uid || !slides[step]) return null;
  function advance(next: number) {
    const done = !slides[next];
    setStep(done ? -1 : next);
    writes.current = writes.current.then(() =>
      done ? AsyncStorage.removeItem(tourKey(uid!)) : AsyncStorage.setItem(tourKey(uid!), String(next))
    ).catch(() => {});
    if (done) navigate('Passport', { tab: 'main' });
    else navigate(slides[next].route, slides[next].params);
  }
  return (
    <View style={[s.panel, { bottom: bottom + 6 }]}>
      <View style={s.header}>
        <Image source={portraits[slides[step].portrait]} style={s.avatar} accessible={false} resizeMode="contain"/>
        <Text style={s.title}>{t(slides[step].title)}</Text>
        <Text style={s.progress}>{step + 1} / {slides.length}</Text>
      </View>
      <Text accessibilityLiveRegion="polite" style={s.body}>{copy[slides[step].body]}</Text>
      <View style={s.controls}>
      <TouchableOpacity accessibilityRole="button" style={s.secondary} onPress={() => advance(slides.length)}>
        <Text style={s.secondaryText}>{copy.skip}</Text>
      </TouchableOpacity>
      <View style={{flex:1}}/>
      {step > 0 && <TouchableOpacity accessibilityRole="button" style={s.secondary} onPress={() => advance(step - 1)}>
        <Text style={s.secondaryText}>{t('onboarding.back')}</Text>
      </TouchableOpacity>}
      <TouchableOpacity accessibilityRole="button" style={s.next} onPress={() => advance(step + 1)}>
        <Text style={s.nextText}>{step === slides.length - 1 ? t('login.done') : t('onboarding.next')}</Text>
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
  controls: {flexDirection:'row',alignItems:'center',gap:8,marginTop:6},
  secondary: {minHeight:44,justifyContent:'center',paddingHorizontal:8},
  secondaryText: {color:'#c2c7e0',fontSize:14,fontWeight:'600'},
  next: { minHeight: 44, justifyContent: 'center', backgroundColor: '#ffd75d', borderRadius: 12, paddingHorizontal: 20 },
  nextText: { color: '#17172c', fontSize: 15, fontWeight: '800' },
});
