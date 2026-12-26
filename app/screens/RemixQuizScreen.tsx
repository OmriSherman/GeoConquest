import { track } from '../lib/retention';
// Remix (Conqueror only). Layout, colours and flow mirror the basic quizzes (FlagQuizScreen and friends).
import ExpeditionPicker from '../components/ExpeditionPicker';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Image, ScrollView, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View, useWindowDimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Country, QuizStackParamList, cca2ToFlagEmoji } from '../types';
import { fetchCountries, getCca3ToCca2Map, getOfflineFullCountries } from '../lib/countryData';
import { REMIX_DIRS, REMIX_REGIONS, REMIX_TYPES, RemixDir, RemixQuestion, RemixType, buildRemixQuestions } from '../lib/remix';
import { useStampDrop } from '../lib/useStampDrop';
import AnswerButton from '../components/AnswerButton';
import EarningsStrip from '../components/EarningsStrip';
import CountryLearnModal from '../components/CountryLearnModal';
import CountryShapeView from '../components/CountryShapeView';
import BordersMapView from '../components/BordersMapView';
import AvatarDisplay from '../components/AvatarDisplay';
import QuitConfirmModal from '../components/QuitConfirmModal';
import StreakFx from '../components/StreakFx';
import EventStartNote from '../components/EventStartNote';
import RemixBackground from '../components/RemixBackground';
import QuizLockPanel from '../components/QuizLockPanel';
import { playDingStreak, playTextToSpeech, playWrong } from '../lib/audio';
import { useAuth } from '../context/AuthContext';
import { t, useLocale } from '../lib/i18n';
import { addQuizTabGuard } from '../lib/quizTabGuard';
import { cfg } from '../lib/gameConfig';
import { isQuizEligibleCca2 } from '../lib/countryExclusions';

const AUTO_ADVANCE_DELAY_MS = 2500;
const ANSWER_COLORS = ['#4FC3F7', '#F44336', '#FFD700', '#4CAF50', '#FF9800', '#B388FF'];
const TYPE_LABEL: Record<RemixType, string> = { flag: 'quiz.flag', shape: 'quiz.shape', capitals: 'quiz.capitals', borders: 'quiz.borders' };
const TYPE_ICON: Record<RemixType, any> = {
  flag: require('../../assets/avatars/flags.png'),
  shape: require('../../assets/avatars/shape.png'),
  capitals: require('../../assets/avatars/building.png'),
  borders: require('../../assets/avatars/border.png'),
};

type Props = { navigation: StackNavigationProp<QuizStackParamList, 'RemixQuiz'> };
type AnswerState = 'default' | 'correct' | 'wrong' | 'disabled';
const fresh = (): AnswerState[] => ['default', 'default', 'default', 'default', 'default', 'default'];

function Chip({ label, on, icon, onPress }: { label: string; on: boolean; icon?: any; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, on && styles.chipOn]} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
      {icon && <Image source={icon} style={{ width: 22, height: 22 }} resizeMode="contain" />}
      <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function RemixQuizScreen({ navigation }: Props) {
  useLocale();
  const { height: winH } = useWindowDimensions();
  const sixH = Math.round(winH * 0.1);
  const { profile, effectiveMaxTurns } = useAuth();
  const isConqueror = !!profile?.is_conquerer;

  const [types, setTypes] = useState<RemixType[]>([]);
  const [dirs, setDirs] = useState<RemixDir[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [countries, setCountries] = useState<Country[] | null>(null);
  const [msg, setMsg] = useState('');
  const [questions, setQuestions] = useState<RemixQuestion[]>([]);
  const [ready, setReady] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [goldEarned, setGoldEarned] = useState(0);
  const [goldDelta, setGoldDelta] = useState(0);
  const [animTrigger, setAnimTrigger] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [buttonStates, setButtonStates] = useState<AnswerState[]>(fresh());
  const [currentCombo, setCurrentCombo] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [infoCountry, setInfoCountry] = useState<Country | null>(null);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [flagLoadError, setFlagLoadError] = useState(false);

  const readyRef = useRef(false); readyRef.current = ready;
  const allowLeaveRef = useRef(false);
  const onConfirmQuitRef = useRef<(() => void) | null>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const questionsRef = useRef<RemixQuestion[]>([]);
  const currentIndexRef = useRef(0);
  const scoreRef = useRef(0);
  const goldRef = useRef(0);
  const comboRef = useRef(0);
  const comboExtraRef = useRef(0);
  const answersRef = useRef<{ c: string; ok: boolean; t?: number }[]>([]);
  const qStartRef = useRef(Date.now());
  useEffect(() => { qStartRef.current = Date.now(); }, [currentIndex, ready]);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quizStartRef = useRef(0);
  const stamps = useStampDrop((ms) => { quizStartRef.current += ms; });
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchCountries().catch(() => getOfflineFullCountries()).then(setCountries).catch(() => setCountries([]));
    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    };
  }, []);

  const stopAll = () => {
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    allowLeaveRef.current = true;
  };

  // Same quit guard as the basic quizzes: tab taps and back both ask first once the quiz has started.
  useFocusEffect(React.useCallback(() => {
    const parent = navigation.getParent();
    if (!parent) return;
    return addQuizTabGuard((e) => {
      if (!readyRef.current) return;
      e.preventDefault();
      const tappedTab = e.tabName;
      onConfirmQuitRef.current = () => {
        stopAll();
        navigation.popToTop();
        if (tappedTab && tappedTab !== 'Quizzes') (parent as any).navigate(tappedTab);
      };
      setShowQuitModal(true);
    });
  }, [navigation]));
  useEffect(() => navigation.addListener('beforeRemove', (e) => {
    if (allowLeaveRef.current || !readyRef.current) return;
    e.preventDefault();
    onConfirmQuitRef.current = () => { stopAll(); navigation.dispatch(e.data.action); };
    setShowQuitModal(true);
  }), [navigation]);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const canStart = !!countries && types.length > 0 && dirs.length > 0 && regions.length > 0;

  function start() {
    if (!canStart) return;
    const qs = buildRemixQuestions(countries!, types, regions, dirs, effectiveMaxTurns);
    if (qs.length === 0) { setMsg(t('remix.noQuestions')); return; }
    questionsRef.current = qs; setQuestions(qs);
    quizStartRef.current = Date.now();
    elapsedIntervalRef.current = setInterval(() => setElapsedSec(Math.floor((Date.now() - quizStartRef.current) / 1000)), 1000);
    track('quiz_start', { mode: 'remix' }); setReady(true);
  }

  function handleAnswer(selectedIndex: number) {
    if (answered || paused) return;
    setAnswered(true);
    const question = questionsRef.current[currentIndexRef.current];
    if (!question) return;
    const isCorrect = selectedIndex === question.correctIndex;
    answersRef.current.push({ c: question.country.cca2, ok: isCorrect, t: Date.now() - qStartRef.current });
    if (isCorrect) stamps.onCorrect(question.country.cca2);
    setButtonStates(question.options.map((_, i) => (i === question.correctIndex ? 'correct' : i === selectedIndex && !isCorrect ? 'wrong' : 'disabled')));
    if (isCorrect) {
      comboRef.current += 1;
      comboExtraRef.current += comboRef.current - 1;
      setCurrentCombo(comboRef.current);
      playDingStreak(comboRef.current);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      scoreRef.current += 1;
      const earned = Math.round(cfg('quiz.gold.remix', 16) * (1 + (comboRef.current - 1) * 0.1)); // display only; settled on the server
      goldRef.current += earned;
      setScore(scoreRef.current); setGoldEarned(goldRef.current); setGoldDelta(earned); setAnimTrigger((p) => p + 1);
    } else {
      comboRef.current = 0;
      setCurrentCombo(0);
      playWrong();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setAnsweredCount((c) => c + 1);
    autoAdvanceTimer.current = setTimeout(() => stamps.afterStamp(advanceQuestion), AUTO_ADVANCE_DELAY_MS);
  }

  function skipToNext() {
    if (!answered || paused || showInfoModal) return;
    if (autoAdvanceTimer.current) { clearTimeout(autoAdvanceTimer.current); autoAdvanceTimer.current = null; }
    stamps.afterStamp(advanceQuestion, true);
  }

  function advanceQuestion() {
    if (autoAdvanceTimer.current) { clearTimeout(autoAdvanceTimer.current); autoAdvanceTimer.current = null; }
    const total = questionsRef.current.length;
    const nextIndex = currentIndexRef.current + 1;
    if (nextIndex >= total) {
      stopAll();
      navigation.replace('QuizResults', {
        score: scoreRef.current, total, goldEarned: goldRef.current, quizType: 'remix', answers: answersRef.current,
        comboExtra: comboExtraRef.current, difficulty: 'medium', elapsedSeconds: Math.floor((Date.now() - quizStartRef.current) / 1000),
      });
      return;
    }
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex); setAnswered(false); setFlagLoadError(false); setButtonStates(fresh());
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  }

  function openCountryInfo() {
    if (autoAdvanceTimer.current) { clearTimeout(autoAdvanceTimer.current); autoAdvanceTimer.current = null; }
    const q = questionsRef.current[currentIndexRef.current];
    if (q) { setInfoCountry(q.country); setShowInfoModal(true); }
  }
  function closeInfoAndContinue() {
    setShowInfoModal(false);
    autoAdvanceTimer.current = setTimeout(advanceQuestion, 1500);
  }

  // ── Build your Remix ──
  // One horizontally scrolling row per category, so the page itself never scrolls.
  // Non-Conquerors see the same page (so they know what Remix is), with the Conqueror blocker in place of the picker and start.
  if (!ready) return (
    <View style={{ flex: 1, backgroundColor: '#0a0a1a' }}>
      <RemixBackground />
      <View style={styles.setupContent}>
        <Image source={require('../../assets/avatars/crucible.png')} style={{ width: 56, height: 56, marginBottom: 6 }} resizeMode="contain" />
        <Text style={[styles.readyTitle, { fontSize: 26, marginBottom: 4 }]}>{t('quiz.remix').toUpperCase()}</Text>
        {/* one description for everyone (the old subtitle and the locked text said the same thing) */}
        <Text style={styles.setupSubtitle}>{t('remix.lockedBody')}</Text>
        <EventStartNote quiz="remix" />
        <View style={styles.rows}>
          <Text style={styles.section}>{t('remix.pickTypes')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chipRowContent}>
            {REMIX_TYPES.map((ty) => <Chip key={ty} label={t(TYPE_LABEL[ty])} icon={TYPE_ICON[ty]} on={types.includes(ty)} onPress={() => setTypes((l) => toggle(l, ty))} />)}
          </ScrollView>
          <Text style={styles.section}>{t('remix.pickRegions')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chipRowContent}>
            {REMIX_REGIONS.map((r) => <Chip key={r} label={t(`dailyChallenge.region.${r}`)} on={regions.includes(r)} onPress={() => setRegions((l) => toggle(l, r))} />)}
          </ScrollView>
          <Text style={styles.section}>{t('remix.pickDirs')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chipRowContent}>
            {REMIX_DIRS.map((d) => <Chip key={d} label={t(`remix.dir_${d}`)} on={dirs.includes(d)} onPress={() => setDirs((l) => toggle(l, d))} />)}
          </ScrollView>
        </View>
        {!isConqueror ? (
          <QuizLockPanel lock={{ locked: true, badge: '', title: t('remix.lockedTitle'), body: '', shop: false, premium: true }} />
        ) : (
          <>
            <ExpeditionPicker />
            <TouchableOpacity style={[styles.readyBtn, !canStart && { opacity: 0.35 }]} disabled={!canStart} onPress={start}>
              {countries ? <Text style={styles.readyBtnText}>{t('quizCommon.letsGo')}</Text> : <ActivityIndicator color="#0a0a1a" />}
            </TouchableOpacity>
            {!!countries && !canStart && <Text style={styles.hintText}>{t('remix.pickHint')}</Text>}
            {!!msg && <Text style={styles.hintText}>{msg}</Text>}
          </>
        )}
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.readyBackLink, { marginTop: 12 }]}>
          <Text style={styles.readyBackLinkText}>{t('quizCommon.goBack')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ── Playing ──
  const TOTAL = questions.length;
  const question = questions[currentIndex];
  const rev = question.reverse;
  const cca3Map = getCca3ToCca2Map();
  const neighbours = question.kind === 'borders' && !rev
    ? question.country.borders.map((b) => cca3Map[b]).filter((c): c is string => !!c && isQuizEligibleCca2(c)) : [];
  const prompt =
    question.kind === 'flag' ? (rev ? t('flagQuiz.whichFlagOfShort') : t('flagQuiz.whichCountry'))
    : question.kind === 'shape' ? (rev ? t('shapeQuiz.whichShapeOfShort') : t('shapeQuiz.whichCountry'))
    : question.kind === 'borders' ? (rev ? t('bordersQuiz.sharesBorder', { country: question.country.name }) : t('bordersQuiz.doesNotBorder', { country: question.country.name }))
    : null;
  const infoBadge = answered && (
    <TouchableOpacity style={styles.infoBadge} onPress={openCountryInfo}>
      <Text style={styles.infoBadgeIcon}>ℹ️</Text>
      <Text style={styles.infoBadgeText}>{t('quizCommon.learn')}</Text>
    </TouchableOpacity>
  );

  return (
    <TouchableWithoutFeedback onPress={skipToNext}>
      <View style={styles.container}>
        {stamps.overlay}
        {paused && (
          <View style={[StyleSheet.absoluteFill, styles.pauseOverlay]}>
            <Image source={require('../../assets/avatars/stop_it.png')} style={styles.pauseStopIt} resizeMode="contain" />
            <Text style={styles.pauseTitle}>{t('quizCommon.paused')}</Text>
            <TouchableOpacity style={styles.resumeBtn} onPress={() => setPaused(false)}>
              <Text style={styles.resumeBtnText}>{t('quizCommon.resume')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { stopAll(); navigation.goBack(); }}>
              <Text style={styles.quitText}>{t('quizCommon.quit')}</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.header}>
          <Text style={styles.progress}>{currentIndex + 1} / {TOTAL}</Text>
          <View style={styles.progressBarWrapper}>
            <View style={styles.progressBarTrack}>
              <View style={[styles.scoreFill, { width: `${(currentIndex / TOTAL) * 100}%` as any }]} />
            </View>
            {profile?.avatar_emoji ? (
              <View style={[styles.progressAvatarWrap, { left: `${(currentIndex / TOTAL) * 100}%` as any }]}>
                <AvatarDisplay avatarId={profile.avatar_emoji} avatarFlag={profile.avatar_flag ?? undefined} size={22} isConqueror={profile.is_conquerer ?? false} />
              </View>
            ) : null}
          </View>
          <Text style={styles.timerText}>⏱ {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:{String(elapsedSec % 60).padStart(2, '0')}</Text>
          <TouchableOpacity onPress={() => { if (!answered) { if (autoAdvanceTimer.current) { clearTimeout(autoAdvanceTimer.current); autoAdvanceTimer.current = null; } setPaused(true); } }} style={styles.pauseBtn}>
            <View style={styles.pauseIconBar} />
            <View style={styles.pauseIconBar} />
          </TouchableOpacity>
        </View>

        <EarningsStrip goldTotal={goldEarned} goldDelta={goldDelta} animTrigger={animTrigger}
          accuracy={answeredCount > 0 ? Math.round((score / answeredCount) * 100) : null} combo={currentCombo} />

        <Animated.View style={[styles.quizBody, { opacity: fadeAnim }]}>
          <View style={styles.questionCenter}>
            {prompt && <Text style={styles.prompt} numberOfLines={2} adjustsFontSizeToFit>{prompt}</Text>}

            {question.kind === 'capitals' ? (
              <View style={styles.questionCard}>
                <View style={styles.capitalQuestionTextRow}>
                  <Text style={[styles.questionCardText, { flex: 1 }]}>
                    {rev ? t('capitalsQuiz.capitalOf', { country: question.country.name }) : t('capitalsQuiz.countryOf', { capital: question.country.capital ?? '' })}
                  </Text>
                  {!rev && (
                    <TouchableOpacity style={styles.speakerBtn} onPress={() => playTextToSpeech(question.country.capital || '')}>
                      <Text style={styles.speakerEmoji}>🔊</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {infoBadge}
              </View>
            ) : (
              <View style={question.kind === 'flag' ? styles.flagContainer : styles.shapeContainer}>
                {rev && question.kind !== 'borders' ? (
                  <Text style={styles.reverseSubjectText} numberOfLines={2} adjustsFontSizeToFit>{question.country.name}</Text>
                ) : question.kind === 'flag' ? (
                  question.country.flagUrl && !flagLoadError
                    ? <Image source={{ uri: question.country.flagUrl }} style={styles.flag} resizeMode="contain" onError={() => setFlagLoadError(true)} />
                    : <Text style={styles.flagEmoji}>{cca2ToFlagEmoji(question.country.cca2)}</Text>
                ) : question.kind === 'shape' ? (
                  <CountryShapeView countryCode={question.country.cca2} height={130} color="#FFD700" />
                ) : (
                  <View style={{ alignSelf: 'stretch' }}>{/* the map's WebView has no width of its own; the centred container would shrink it to 0 */}<BordersMapView targetCode={question.country.cca2} neighborCodes={neighbours} height={140} /></View>
                )}
                {infoBadge}
              </View>
            )}
          </View>

          <View style={[styles.answersSection, { paddingBottom: 2 }]}>
            <View style={[styles.answers, { height: sixH * 3 + 20 }, question.options.length <= 4 && { alignContent: 'space-around' }]}>
              {question.options.map((option, i) => {
                const visual = rev && question.kind === 'flag' ? (
                  option.flagUrl
                    ? <Image source={{ uri: option.flagUrl }} style={styles.answerFlag} resizeMode="contain" />
                    : <Text style={styles.answerFlagEmoji}>{cca2ToFlagEmoji(option.cca2)}</Text>
                ) : rev && question.kind === 'shape' ? (
                  <CountryShapeView countryCode={option.cca2} height={72}
                    color={buttonStates[i] === 'correct' ? '#4CAF50' : buttonStates[i] === 'wrong' ? '#f44336' : '#FFD700'} />
                ) : undefined;
                return (
                  <AnswerButton
                    key={`${currentIndex}-${option.cca2}`}
                    label={rev && question.kind === 'capitals' ? (option.capital ?? option.name) : option.name}
                    showLabel={!visual}
                    visual={visual}
                    style={[styles.answerGridButton, { minHeight: Math.round(sixH * 1.15), paddingVertical: 6 }, buttonStates[i] === 'default' && { borderColor: ANSWER_COLORS[i % ANSWER_COLORS.length] }]}
                    state={buttonStates[i]}
                    onPress={() => handleAnswer(i)}
                  />
                );
              })}
            </View>
            <Text style={[styles.tapHint, { marginTop: 2 }, { opacity: answered ? 1 : 0 }]}>{t('quizCommon.tapToContinue')}</Text>
          </View>
        </Animated.View>

        <CountryLearnModal country={infoCountry} visible={showInfoModal} onClose={closeInfoAndContinue} />
        <StreakFx combo={currentCombo} active={answered} />
        <QuitConfirmModal
          visible={showQuitModal}
          onStay={() => { setShowQuitModal(false); onConfirmQuitRef.current = null; }}
          onQuit={() => { setShowQuitModal(false); onConfirmQuitRef.current?.(); onConfirmQuitRef.current = null; }}
        />
      </View>
    </TouchableWithoutFeedback>
  );
}

// Copied from the basic quiz screens so Remix looks the same.
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a1a' },
  quizBody: { flex: 1 },
  questionCenter: { flex: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 4 },
  answersSection: { paddingHorizontal: 20, paddingBottom: 20 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, gap: 8 },
  progress: { color: '#aaa', fontSize: 14, fontWeight: '600' },
  timerText: { color: '#aaa', fontSize: 13, fontWeight: '600' },
  progressBarWrapper: { flex: 1, height: 22, justifyContent: 'center' },
  progressBarTrack: { height: 4, backgroundColor: '#1a1a2e', borderRadius: 2, overflow: 'hidden' },
  progressAvatarWrap: { position: 'absolute', transform: [{ translateX: -11 }] },
  scoreFill: { height: '100%', backgroundColor: '#FFD700', borderRadius: 2 },
  prompt: { color: '#ccc', fontSize: 18, fontWeight: '600', textAlign: 'center', marginBottom: 8, marginTop: 4 },
  flagContainer: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#2a2a4e', marginBottom: 12, height: 140 },
  shapeContainer: { backgroundColor: '#1a1a2e', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#2a2a4e', marginBottom: 8, minHeight: 140, alignItems: 'center', justifyContent: 'center' },
  questionCard: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#2a2a4e', marginBottom: 20, minHeight: 140, justifyContent: 'center', position: 'relative' },
  capitalQuestionTextRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  questionCardText: { color: '#fff', fontSize: 22, fontWeight: '600', textAlign: 'center', lineHeight: 30 },
  speakerBtn: { backgroundColor: 'rgba(255, 255, 255, 0.1)', width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  speakerEmoji: { fontSize: 20 },
  flag: { width: '100%', height: '100%' },
  flagEmoji: { fontSize: 96, textAlign: 'center' },
  reverseSubjectText: { color: '#FFD700', fontSize: 28, fontWeight: 'bold', textAlign: 'center', lineHeight: 34, paddingHorizontal: 12 },
  infoBadge: { position: 'absolute', bottom: -6, right: -6, flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: '#FFD700', gap: 6 },
  infoBadgeIcon: { fontSize: 13 },
  infoBadgeText: { color: '#FFD700', fontSize: 11, fontWeight: 'bold' },
  answers: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  answerGridButton: { width: '48%', minHeight: 84, marginVertical: 0, paddingHorizontal: 10 },
  answerFlag: { width: '100%', height: 54 },
  answerFlagEmoji: { fontSize: 42, textAlign: 'center' },
  tapHint: { color: '#555', fontSize: 12, textAlign: 'center', marginTop: 16 },
  pauseBtn: { flexDirection: 'row', gap: 3, alignItems: 'center', padding: 6 },
  pauseIconBar: { width: 4, height: 14, backgroundColor: '#FFD700', borderRadius: 2 },
  pauseOverlay: { backgroundColor: '#0a0a1a', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  pauseTitle: { color: '#FFD700', fontSize: 32, fontWeight: 'bold', letterSpacing: 4, marginBottom: 20, marginTop: 20 },
  resumeBtn: { borderWidth: 2, borderColor: '#FFD700', paddingHorizontal: 36, paddingVertical: 13, borderRadius: 14 },
  resumeBtnText: { color: '#FFD700', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  quitText: { color: '#555', fontSize: 14, fontWeight: '600', marginTop: 28 },
  pauseStopIt: { width: 140, height: 140, marginBottom: 12 },
  readyContainer: { flex: 1, backgroundColor: '#0a0a1a', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  setupContent: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16 },
  rows: { alignSelf: 'stretch', marginBottom: 16 },
  chipRow: { flexGrow: 0, marginHorizontal: -16 },
  chipRowContent: { gap: 8, paddingHorizontal: 16 },
  setupSubtitle: { color: '#999', fontSize: 14, textAlign: 'center', lineHeight: 19, marginBottom: 6, paddingHorizontal: 8 },
  readyTitle: { color: '#FFD700', fontSize: 28, fontWeight: 'bold', letterSpacing: 3, marginBottom: 12 },
  readySubtitle: { color: '#888', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 40 },
  readyBtn: { backgroundColor: '#FFD700', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 14 },
  readyBtnText: { color: '#0a0a1a', fontSize: 16, fontWeight: 'bold', letterSpacing: 1.5 },
  readyBackLink: { marginTop: 20 },
  readyBackLinkText: { color: '#555', fontSize: 14 },
  section: { color: '#bbb', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', textAlign: 'center', marginTop: 12, marginBottom: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 40, paddingVertical: 7, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: '#2a2a4e', backgroundColor: '#1a1a2e' },
  chipOn: { borderColor: '#FFD700', backgroundColor: '#2a2410' },
  chipText: { color: '#888', fontSize: 14, fontWeight: '700' },
  chipTextOn: { color: '#FFD700' },
  hintText: { color: '#666', fontSize: 12, textAlign: 'center', marginTop: 10 },
});
