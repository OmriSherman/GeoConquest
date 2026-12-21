import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, useWindowDimensions, Animated, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StackScreenProps } from '@react-navigation/stack';
import { AuthStackParamList, cca2ToFlagEmoji, Country, QuizQuestion } from '../types';
import { buildQuizQuestions, getOfflineFullCountries } from '../lib/countryData';
import { INTRO, starterCountry, track } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import { t } from '../lib/i18n';
import ConquestMap, {CAPTURE_MS} from '../components/ConquestMap';
import WorldMapView from '../components/WorldMapView';
import CountryShapeView from '../components/CountryShapeView';
import AnswerButton from '../components/AnswerButton';
import EarningsStrip from '../components/EarningsStrip';
import TopFallConfetti from '../components/TopFallConfetti';
import { playDingStreak, playGoldGain, playSuccess, playWrong, playXpGain } from '../lib/audio';

// Famous countries only; wrong answers always come from other continents so they look nothing alike.
const easy = ['JP', 'IT', 'FR', 'BR', 'AU', 'US', 'IN', 'GB', 'EG', 'CN', 'CA', 'MX'];
type Kind = 'flag' | 'shape' | 'capital';
type Q = QuizQuestion & { kind?: Kind };
const intro: [string, Kind][] = [['JP', 'flag'], ['IT', 'shape'], ['FR', 'capital'], ['BR', 'flag'], ['AU', 'shape']];
const mix = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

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

/** Ticks a number up from 0 with the results-screen tick sound; ends on a gold chime when asked. */
function useCountUp(target: number, active: boolean, chime: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return setN(0);
    let stop = false;
    const start = Date.now();
    const ms = 900;
    void playXpGain(ms, 12, () => stop);
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / ms);
      setN(Math.round(target * p));
      if (p < 1) return;
      clearInterval(id);
      if (chime && target > 0 && !stop) void playGoldGain();
    }, 30);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [target, active, chime]);
  return n;
}

type Run = {
  questions: Q[];
  index: number;
  score: number;
  claimed?: boolean;
  second?: number;
  picked?: number;
};

export type Replay = { start:'intro'|'country'|'second'|'save'; score:number };
export default function StarterScreen({ navigation, replay }: StackScreenProps<AuthStackParamList, 'Starter'> & { replay?: Replay }) {
  const preview = typeof __DEV__ !== 'undefined' && __DEV__ ? replay : undefined;
  const [countries] = useState(getOfflineFullCountries);
  const [run, setRun] = useState<Run>();
  const busy = useRef(false);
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
  const [goldFx, setGoldFx] = useState(0);
  const [burst, setBurst] = useState(0);
  const [landing,setLanding] = useState(false);
  const claimFade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!landing) return;
    const timer = setTimeout(() => {
      setLanding(false);
      void playSuccess();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (!reducedMotion) setBurst(n=>n+1);
      Animated.timing(claimFade,{toValue:1,duration:reducedMotion?0:380,useNativeDriver:true}).start();
    }, reducedMotion ? 0 : CAPTURE_MS);
    return () => clearTimeout(timer);
  },[landing,reducedMotion,claimFade]);
  const done = !!run && !run.questions[run.index];
  const xp = useCountUp(100 + 5 * (run?.second ?? 0), done && run?.second !== undefined, false);
  const gold = useCountUp(10 * (run?.second ?? 0), done && run?.second !== undefined, true);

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
      setGoldFx((n) => n + 1);
    } else {
      combo.current = 0;
      void playWrong();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      if (!reducedMotion) Animated.sequence([10, -10, 7, -7, 0].map((toValue) => Animated.timing(shake, { toValue, duration: 50, useNativeDriver: true }))).start();
    }
  }

  function save(next: Run) {
    if (busy.current) return;
    busy.current = true;
    setRun(next);
    if (preview) { busy.current = false; return; }
    void AsyncStorage.setItem(INTRO, JSON.stringify(next))
      .catch(() => {})
      .finally(() => {
        busy.current = false;
      });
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
              setRun(saved);
              return;
            }
          } catch {}
        }
        const questions = introQuestions(countries);
        if (preview && preview.start !== 'intro') {
          if (preview.start === 'country') save({questions, index:5,score:preview.score});
          else {
            const finished = preview.start === 'save';
            save({questions:buildQuizQuestions(countries,10),index:finished?10:0,score:preview.score,claimed:true,second:finished?8:0});
            if (!finished) track('quiz_start',{round:2,mode:'flag'});
          }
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
  const q = run.questions[run.index];
  const second = run.second !== undefined;
  const meta = second ? { round: 2, mode: 'flag' } : { round: 1, mode: 'intro' };
  const code = starterCountry(run.score);
  const target = countries.find((c) => c.cca2 === code);
  const kind = q?.kind ?? 'flag';
  const live = (run.second ?? 0) + Number(run.picked !== undefined && run.picked === q?.correctIndex);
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
            {second && <EarningsStrip inline goldTotal={10 * live} goldDelta={10} animTrigger={goldFx} combo={combo.current} />}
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
                  if (busy.current || run.picked !== undefined) return;
                  if(run.index===0) track('first_answer',meta);
                  feel(i===q.correctIndex);
                  save({...run,picked:i});
                }}
              />)}
            </View>
            <View style={s.next}>
            {run.picked !== undefined &&
              action(!second && run.index === run.questions.length - 1 ? '🎁  '+copy.reveal : t('onboarding.next'), () => {
                if (busy.current) return;
                const score = (run.second ?? run.score) + Number(run.picked === q.correctIndex);
                const index = run.index + 1;
                save({ ...run, index, picked: undefined, ...(second ? { second: score } : { score }) });
                if (index === run.questions.length) {
                  if (second && !reducedMotion) setBurst(n=>n+1);
                  track('quiz_finish', { ...meta, score, total: index });
                  if (second) track('auth_prompt');
                }
              })}
            </View>
          </>
        ) : (
          <>
            {!second && target ? <>
              <Text style={s.title}>{copy.empire}</Text>
              <View style={s.countryRow}>
                <Flag key={code} c={target} size={26}/>
                <Text style={s.countryName} numberOfLines={2} adjustsFontSizeToFit>{target.name}</Text>
              </View>
              <ConquestMap country={target} claimed={!!run.claimed}
                reduce={reducedMotion} height={compact ? 205 : 265}/>
              <Animated.View style={{opacity:claimFade,transform:[{translateY:claimFade.interpolate({inputRange:[0,1],outputRange:[reducedMotion?0:10,0]})}]}}>
                <View style={s.message}>
                  {run.claimed && !landing && <Text accessibilityLiveRegion="polite" style={s.claimedText}>✓  {copy.claimed.replace('{country}',target.name)}</Text>}
                  <Text style={s.explanation}>{run.claimed ? copy.grow : copy.earned}</Text>
                </View>
                {!run.claimed ? action(copy.claimCountry, () => {
                  if (busy.current) return;
                  claimFade.setValue(0);
                  setLanding(true);
                  save({ ...run, claimed: true });
                  track('country_conquered', { country: code, round: 1 });
                }) : landing ? <View style={{height:64}}/> : action(copy.again, () => {
                  if (busy.current) return;
                combo.current = 0;
                save({ ...run, questions: buildQuizQuestions(countries, 10), index: 0, second: 0 });
                track('quiz_start', { round: 2, mode: 'flag' });
                })}
              </Animated.View>
            </> : (
              <>
                <Text style={s.label}>{run.second} / {run.questions.length}</Text>
                <Text style={s.title}>{copy.save}</Text>
                <WorldMapView offline ownedCountries={[code]} height={215} focusCountry={code} interactive={false} focusDurationMs={reducedMotion ? 0 : 1100}/>
                <View style={s.countryRow}>
                  {target && <Flag c={target} size={26}/>}
                  <Text style={s.countryName}>{target?.name}</Text>
                </View>
                <Text style={s.label}>+{xp} XP · 🪙 +{gold}</Text>
                <Text style={s.option}>{copy.account}</Text>
                <Text style={s.label}>🎁 {copy.day2}</Text>
                {action(t('signup.signUp'), () => navigation.navigate('SignUp'))}
              </>
            )}
          </>
        )}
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
  explanation: {color:'#c4c9e0',fontSize:17,lineHeight:25,textAlign:'center',paddingHorizontal:8},
  message:{minHeight:112,justifyContent:'center',gap:8,paddingVertical:8},
  claimedText:{color:'#8bf4ca',fontSize:19,fontWeight:'800',textAlign:'center'},
  countryRow:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:12},
  countryName:{flexShrink:1,color:'#ffda73',fontSize:24,fontWeight:'900'},
  option: { textAlign: 'center', color: 'white', fontWeight: '700', fontSize: 18 },
  action: { marginTop: 8, backgroundColor: '#ffd75d', padding: 17, borderRadius: 16 },
  actionLabel: { fontSize: 18, fontWeight: '900', color: '#181528', textAlign: 'center' },
});
