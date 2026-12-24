import React, { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { tourKey, track } from '../lib/retention';
import {firstExperience} from '../lib/locales/firstExperience';
import {starterCopy} from '../lib/starterCopy';
import { t, useLocale } from '../lib/i18n';
import { playTick } from '../lib/audio';
import { SafeAreaView } from 'react-native-safe-area-context';
import DailyRewardModal from './DailyRewardModal';
import {listenTourStart, setTourFocus} from '../lib/tourControl';
import { listenWelcome } from '../lib/welcomeReminder';

const portraits = [
  require('../../assets/mascots/captain_compass_happy.png'),
  require('../../assets/mascots/captain_compass_win.png'),
  require('../../assets/mascots/captain_compass_happy.png'),
  require('../../assets/mascots/captain_compass_urgent.png'),
];
const slides = [
  {route:'Passport',params:{tab:'main'},portrait:1},
  {route:'Passport',params:{tab:'main'},portrait:0},
  {route:'Passport',params:{tab:'quests'},portrait:1},
  {route:'Passport',params:{tab:'collection'},portrait:0},
  {route:'Quizzes',params:{screen:'QuizMenu',params:{tourSection:'missions'}},portrait:1},
  {route:'Quizzes',params:{screen:'QuizMenu',params:{tourSection:'missions'}},portrait:3},
  {route:'Quizzes',params:{screen:'QuizMenu',params:{tourSection:'locks'}},portrait:2},
  {route:'Shop',params:{initialTab:'countries'},portrait:0},
  {route:'Shop',params:{initialTab:'avatars'},portrait:0},
  {route:'Leaderboard',params:undefined,portrait:1},
  {route:'Leaderboard',params:undefined,portrait:3},
  {route:'Passport',params:{tab:'main'},portrait:1},
] as const;
type Props = { bottom: number; navigate: (screen: string, params?: object) => void };
export default function StarterTour({ bottom, navigate }: Props) {
  const { user } = useAuth();
  const uid = user?.id;
  const copy = firstExperience[useLocale()];
  const labels = starterCopy();
  const [step, setStep] = useState(-1);
  const [confirmSkip,setConfirmSkip] = useState(false);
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
    const stopTour = listenTourStart(() => {
      setConfirmSkip(false);
      setStep(0);
      navigate('Passport',{tab:'main'});
    });
    const stop = listenWelcome(() => navigate('Passport', { tab: 'main' }));
    return () => {
      active = false;
      stop?.();
      stopTour();
    };
  }, [uid]);
  useEffect(() => {
    if (step >= 0 && step < slides.length) track('walkthrough_step', { step: step + 1 });
  }, [step]);
  useEffect(() => {
    setTourFocus(step < 0 ? null : step === 10 ? 'qualification' : 'general');
    return ()=>setTourFocus(null);
  },[step]);
  if (!uid || !slides[step]) return null;
  function advance(next: number) {
    setConfirmSkip(false);
    const done = !slides[next];
    setStep(done ? -1 : next);
    writes.current = writes.current.then(() =>
      done ? AsyncStorage.removeItem(tourKey(uid!)) : AsyncStorage.setItem(tourKey(uid!), String(next))
    ).catch(() => {});
    if (done) navigate(step === slides.length - 1 && !confirmSkip ? 'Quizzes' : 'Passport', step === slides.length - 1 && !confirmSkip ? {screen:'FlagQuiz',params:{mode:'standard'}} : {tab:'main'});
    else navigate(slides[next].route, slides[next].params);
  }
  const opening = step === 0;
  const closing = step === slides.length - 1;
  const content = <>
    <View style={s.header}>
      <Image source={portraits[slides[step].portrait]} style={opening ? s.largeAvatar : s.avatar} accessible={false} resizeMode="contain"/>
      {!opening && <Text style={s.title}>{copy.slides[step][0]}</Text>}
      {!opening && <Text style={s.progress}>{step + 1} / {slides.length}</Text>}
    </View>
    {opening && <Text style={s.openingTitle}>{copy.slides[step][0]}</Text>}
    <Text accessibilityLiveRegion="polite" style={[s.body,opening && s.openingBody]}>
      {confirmSkip ? copy.confirm : copy.slides[step][1].split('*').map((part,i) =>
        i % 2 ? <Text key={i} style={{fontWeight:'800'}}>{part}</Text> : part)}
    </Text>
    <View style={s.controls}>
      {confirmSkip ? <>
        <TouchableOpacity accessibilityRole="button" style={s.secondary} onPress={()=>advance(slides.length)}><Text style={s.secondaryText}>{labels.skip}</Text></TouchableOpacity>
        <View style={{flex:1}}/>
        <TouchableOpacity accessibilityRole="button" style={s.next} onPress={()=>setConfirmSkip(false)}><Text style={s.nextText}>{copy.keep}</Text></TouchableOpacity>
      </> : <>
        {!closing && <TouchableOpacity accessibilityRole="button" style={s.secondary} onPress={()=>setConfirmSkip(true)}><Text style={s.secondaryText}>{labels.skip}</Text></TouchableOpacity>}
        <View style={{flex:1}}/>
        {!opening && !closing && <TouchableOpacity accessibilityRole="button" style={s.secondary} onPress={()=>advance(step-1)}><Text style={s.secondaryText}>{t('onboarding.back')}</Text></TouchableOpacity>}
        <TouchableOpacity accessibilityRole="button" style={s.next} onPress={()=>{void playTick(); advance(step+1);}}><Text style={s.nextText}>{opening ? copy.go : closing ? labels.play : t('onboarding.next')}</Text></TouchableOpacity>
      </>}
    </View>
  </>;
  if (step === 5) return <DailyRewardModal tourFooter={<View style={[s.panel,{position:'relative',left:0,right:0}]}>{content}</View>} onTourClose={()=>advance(6)}/>;
  return opening ? <SafeAreaView style={s.opening}>
    <ScrollView contentContainerStyle={s.openingContent}>{content}</ScrollView>
  </SafeAreaView> : <View style={[s.panel,{bottom:bottom+6}]}>{content}</View>;

}
const s = StyleSheet.create({
  opening: {...StyleSheet.absoluteFillObject, backgroundColor:'#101429',zIndex:30,elevation:20},
  openingContent: {flexGrow:1,justifyContent:'center',padding:28,gap:20},
  largeAvatar: {width:180,height:180,borderRadius:90,alignSelf:'center'},
  openingTitle: {color:'#FFD700',fontSize:30,fontWeight:'900',textAlign:'center'},
  openingBody: {fontSize:18,lineHeight:27,textAlign:'center'},

  panel: {
    position: 'absolute',
    left: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
    borderRadius: 18,
    backgroundColor: '#1b2041',
    borderColor: '#FFD700',
    borderWidth: 1,
    elevation: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent:'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  title: { flex: 1, color: '#FFD700', fontSize: 15, fontWeight: '800' },
  progress: { color: '#c2c7e0', fontSize: 12, fontWeight: '700' },
  body: { color: 'white', fontSize: 15, lineHeight: 21, marginTop: 6 },
  controls: {flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:4,marginTop:6},
  secondary: {minHeight:44,justifyContent:'center',paddingHorizontal:8},
  secondaryText: {color:'#c2c7e0',fontSize:14,fontWeight:'600'},
  next: { minHeight: 44, justifyContent: 'center', backgroundColor: '#FFD700', borderRadius: 12, paddingHorizontal: 20 },
  nextText: { color: '#17172c', fontSize: 15, fontWeight: '800' },
});
