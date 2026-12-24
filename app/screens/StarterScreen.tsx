import { shuffledCopy } from '../lib/shuffle';
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, useWindowDimensions, Animated, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StackScreenProps } from '@react-navigation/stack';
import { AuthStackParamList, cca2ToFlagEmoji, Country, QuizQuestion } from '../types';
import { getOfflineFullCountries } from '../lib/countryData';
import { INTRO, starterCountry, track } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import { t, useLocale } from '../lib/i18n';
import ConquestPreview from '../components/ConquestPreview';
import CountryShapeView from '../components/CountryShapeView';
import AnswerButton from '../components/AnswerButton';
import TopFallConfetti from '../components/TopFallConfetti';
import { playDingStreak, playWrong } from '../lib/audio';

// Famous countries only; wrong answers always come from other continents so they look nothing alike.
const easy = ['JP', 'IT', 'FR', 'BR', 'AU', 'US', 'IN', 'GB', 'EG', 'CN', 'CA', 'MX'];
type Kind = 'flag' | 'shape' | 'capital';
type Q = QuizQuestion & { kind?: Kind };
const intro: [string, Kind][] = [['JP', 'flag'], ['IT', 'shape'], ['FR', 'capital'], ['BR', 'flag'], ['AU', 'shape']];
const mix = <T,>(a: T[]) => shuffledCopy(a);

function introQuestions(countries: Country[]): Q[] {
  const pool = easy.map((code) => countries.find((c) => c.cca2 === code)!).filter(Boolean);
  return intro.map(([code, kind]) => {
    const country = pool.find((c) => c.cca2 === code)!;
    const options = mix([...mix(pool.filter((c) => c.region !== country.region)).slice(0, 3), country]);
    return { country, options, correctIndex: options.indexOf(country), kind };
  });
}

function Flag({ c, size }: { c: Country; size: number }) {
  const [bad, setBad] = useState(false);
  return c.flagUrl && !bad ? (
    <Image source={{ uri: c.flagUrl }} onError={() => setBad(true)} resizeMode="contain" style={{ width: size * 1.6, height: size, alignSelf: 'center' }} />
  ) : (
    <Text style={{ fontSize: size * 0.9, textAlign: 'center' }}>{cca2ToFlagEmoji(c.cca2)}</Text>
  );
}

type Run = {
  questions: Q[];
  index: number;
  score: number;
  claimed?: boolean;
  scene?: 'preview'|'save';
  second?: number; // Preserve earned rewards from older guest saves.
  picked?: number;
};

export type Replay = { start:'intro'|'country'|'preview'|'save'; score:number };
export default function StarterScreen({ navigation, replay }: StackScreenProps<AuthStackParamList, 'Starter'> & { replay?: Replay }) {
  const preview = typeof __DEV__ !== 'undefined' && __DEV__ ? replay : undefined;
  const locale = useLocale();
  const countries = React.useMemo(getOfflineFullCountries, [locale]);
  const [run, setRun] = useState<Run>();
  const writes = useRef(Promise.resolve());
  const copy = starterCopy();
  const {height} = useWindowDimensions();
  const compact = height < 740;
  const [reducedMotion,setReducedMotion] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged',setReducedMotion);
    return () => sub.remove();
  },[]);
  const combo = useRef(0);
  const pop = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;

  const [burst, setBurst] = useState(0);
  useEffect(() => {
    run?.questions.forEach((q) => q.country.flagUrl && Image.prefetch(q.country.flagUrl).catch(() => {}));
  }, [run?.questions]);

  function feel(right: boolean) {
    if (right) {
      combo.current += 1;
      void playDingStreak(combo.current);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (!reducedMotion) setBurst(n=>n+1);
      pop.setValue(reducedMotion ? 1 : 1.18);
      Animated.spring(pop, { toValue: 1, friction: 3, useNativeDriver: true }).start();

    } else {
      combo.current = 0;
      void playWrong();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      if (!reducedMotion) Animated.sequence([10, -10, 7, -7, 0].map((toValue) => Animated.timing(shake, { toValue, duration: 50, useNativeDriver: true }))).start();
    }
  }

  function save(next: Run) {
    setRun(next);
    if (!preview) writes.current = writes.current.then(()=>AsyncStorage.setItem(INTRO,JSON.stringify(next))).catch(()=>{});
  }

  useEffect(() => {
    let active = true;
    void (preview ? Promise.resolve(null) : AsyncStorage.getItem(INTRO))
      .catch(() => null)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          try {
            const saved = JSON.parse(raw);
            if (
              [5, 10].includes(saved.questions?.length) &&
              Number.isInteger(saved.index) &&
              saved.index >= 0 &&
              saved.index <= saved.questions.length
            ) {
              if (saved.questions.length === 10 && saved.claimed) {
                save({questions:introQuestions(countries),index:5,score:saved.score,claimed:true,
                  second:saved.second,scene:saved.index===10?'save':'preview'});
              } else if(saved.index===5 && !saved.claimed) {
                save({...saved,claimed:true,scene:'preview'});
              } else setRun(saved);
              return;
            }
          } catch {}
        }
        const questions = introQuestions(countries);
        if (preview && preview.start !== 'intro') {
          save({questions,index:5,score:preview.score,claimed:true,scene:preview.start==='save'?'save':'preview'});
          return;
        }
        save({ questions, index: 0, score: 0 });
        track('quiz_start', { mode: 'intro', round: 1 });
      });
    return () => {
      active = false;
    };
  }, [countries]);

  if (!run) return <View style={s.page} />;
  const savedQuestion = run.questions[run.index];
  const localized = (country: Country) => countries.find(c => c.cca2 === country.cca2) ?? country;
  const q = savedQuestion && {...savedQuestion, country:localized(savedQuestion.country), options:savedQuestion.options.map(localized)};
  const meta = {round:1,mode:'intro'};
  const code = starterCountry(run.score);
  const target = countries.find((c) => c.cca2 === code);
  const kind = q?.kind ?? 'flag';
  if (!q && target) return <ConquestPreview country={target} reduced={reducedMotion} finished={run.scene==='save'}
    onFinish={()=>save({...run,claimed:true,scene:'save'})}
    onSignup={()=>navigation.navigate('SignUp')} onLogin={()=>navigation.navigate('Login')}/>;
  const action = (label: string, onPress: () => void) => (
    <TouchableOpacity accessibilityRole="button" style={s.action} onPress={onPress}>
      <Text style={s.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.page}>
      <ScrollView scrollEnabled={!q} contentContainerStyle={[s.body,q && s.quizBody, q && compact && {gap:6,paddingVertical:6}]}>
        {typeof __DEV__ !== 'undefined' && __DEV__ && !preview && <TouchableOpacity style={{padding:10}} onPress={() => navigation.getParent()?.navigate('ExperienceLab')}>
          <Text style={{color:'#2ae8c8',textAlign:'center'}}>DEV · Replay first-time experience</Text>
        </TouchableOpacity>}
        <TouchableOpacity
          accessibilityRole="button"
          style={s.login}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={s.link}>{t('login.signIn')}</Text>
        </TouchableOpacity>
        {q ? (
          <>
            <Text style={s.label}>
              {t(kind === 'flag' ? 'quiz.flag' : kind === 'shape' ? 'quiz.shape' : 'quiz.capitals')} · {run.index + 1} / {run.questions.length}
            </Text>
            <View style={s.track}>
              <View style={[s.fill, { width: `${((run.index + 1) * 100) / run.questions.length}%` }]} />
            </View>
            <Text style={[s.title,s.prompt,compact && {fontSize:20}]} numberOfLines={2} adjustsFontSizeToFit>
              {kind === 'capital'
                ? t('capitalsQuiz.capitalOf', { country: q.country.name })
                : t(kind === 'shape' ? 'shapeQuiz.whichCountry' : 'flagQuiz.whichCountry')}
            </Text>
            <Animated.View style={[s.subject,{ transform: [{ scale: pop }, { translateX: shake }] }]}>
              {kind === 'shape' ? (
                <CountryShapeView countryCode={q.country.cca2} height={compact ? 85 : 125} color="#FFD700" />
              ) : (
                <Flag key={q.country.cca2} c={q.country} size={kind === 'capital' ? 55 : compact ? 70 : 100} />
              )}
            </Animated.View>
            <View style={s.answers}>
              {q.options.map((country,i) => <AnswerButton
                key={run.index+'-'+country.cca2}
                label={kind === 'capital' ? country.capital : country.name}
                state={run.picked === undefined ? 'default' : i === q.correctIndex ? 'correct' : i === run.picked ? 'wrong' : 'disabled'}
                style={[s.answer, {minHeight:compact?64:80},run.picked === undefined && {borderColor:['#4D96FF','#FF6B6B','#6BCB77','#FFD93D'][i]}]}
                onPress={()=>{
                  if (run.picked !== undefined) return;
                  if(run.index===0) track('first_answer',meta);
                  feel(i===q.correctIndex);
                  save({...run,picked:i});
                }}
              />)}
            </View>
            <View style={s.next}>
            {run.picked !== undefined &&
              action(run.index === run.questions.length - 1 ? '🎁  '+copy.reveal : t('onboarding.next'), () => {
                const score = run.score + Number(run.picked === q.correctIndex);
                const index = run.index + 1;
                const won = index===run.questions.length;
                save({ ...run, index, picked: undefined, score,claimed:won,scene:won?'preview':undefined });
                if (index === run.questions.length) {
                  track('quiz_finish', { ...meta, score, total: index });
                  track('country_conquered',{country:starterCountry(score),round:1});
                }
              })}
            </View>
          </>
        ) : null}
      </ScrollView>
      {burst > 0 && !reducedMotion && <TopFallConfetti key={burst} />}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#0a0a1a' },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
    gap: 12,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  quizBody: {flex:1,justifyContent:'flex-start',paddingVertical:10,gap:8},
  prompt: {fontSize:23,marginTop:0},
  subject: {flex:1,minHeight:70,justifyContent:'center'},
  answers: {flexDirection:'row',flexWrap:'wrap',gap:10},
  answer: {width:'48%',flexGrow:1,marginVertical:0,paddingHorizontal:8,paddingVertical:8},
  next: {height:66,justifyContent:'center'},
  login: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  link: { color: '#9dcaff', fontWeight: '700', fontSize: 16 },
  label: { color: '#ffd75d', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  track: { height: 6, borderRadius: 6, backgroundColor: '#262640' },
  fill: { height: 6, borderRadius: 6, backgroundColor: '#ffd75d' },
  title: { color: 'white', fontSize: 26, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  action: { marginTop: 8, backgroundColor: '#ffd75d', padding: 17, borderRadius: 16 },
  actionLabel: { fontSize: 18, fontWeight: '900', color: '#181528', textAlign: 'center' },
});
