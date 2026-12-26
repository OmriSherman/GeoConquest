import { useStartWithMap } from '../lib/useStartWithMap';
import { track } from '../lib/retention';
import { useStampDrop } from '../lib/useStampDrop';
import ExpeditionPicker from '../components/ExpeditionPicker';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { QuizStackParamList, QuizQuestion, Country } from '../types';
import { buildQuizQuestions, fetchCountries, getOfflineFullCountries } from '../lib/countryData';
import { filterShapeQuizCountries } from '../lib/quizCountryFilters';
import { useGame } from '../context/GameContext';
import AnswerButton from '../components/AnswerButton';
import EarningsStrip from '../components/EarningsStrip';
import CountryShapeView from '../components/CountryShapeView';
import CountryLearnModal from '../components/CountryLearnModal';
import { playDingStreak, playWrong } from '../lib/audio';
import HeatStreakBadge from '../components/HeatStreakBadge';
import { useAuth } from '../context/AuthContext';
import AvatarDisplay from '../components/AvatarDisplay';
import QuitConfirmModal from '../components/QuitConfirmModal';
import StreakFx from '../components/StreakFx';
import EventStartNote from '../components/EventStartNote';
import { t } from '../lib/i18n';
import DifficultyPicker from '../components/DifficultyPicker';
import { DIFFICULTY_MULTIPLIER, QuizDifficulty, difficultyHooks, loadDifficulty, saveDifficulty } from '../lib/quizDifficulty';
import { addQuizTabGuard } from '../lib/quizTabGuard';
import { cfg, serverQuizRewards } from '../lib/gameConfig';

const AUTO_ADVANCE_DELAY_MS = 2500;
const SHAPE_GAP = 8;
const SHAPE_MARGIN = 14;
const ANSWER_COLORS = ['#4FC3F7', '#F44336', '#FFD700', '#4CAF50', '#FF9800', '#B388FF'];

type Props = {
  navigation: StackNavigationProp<QuizStackParamList, 'ShapeQuiz'>;
};

type AnswerState = 'default' | 'correct' | 'wrong' | 'disabled';

export default function ShapeQuizScreen({ navigation }: Props) {
  const [body, setBody] = useState<{ width: number; height: number } | null>(null);
  const { width: winW, height: winH } = useWindowDimensions();
  const sixH = Math.round(winH * 0.1); // six-answer rectangles scale with the screen (0.12 crowded the question area)
  const { addGold } = useGame();
  const { profile, effectiveMaxTurns } = useAuth();
  const startWithMap = useStartWithMap();

  const TOTAL_QUESTIONS = effectiveMaxTurns;

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [goldEarned, setGoldEarned] = useState(0);
  const [goldDelta, setGoldDelta] = useState(0);
  const [animTrigger, setAnimTrigger] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [buttonStates, setButtonStates] = useState<AnswerState[]>([
    'default', 'default', 'default', 'default', 'default', 'default',
  ]);
  const [currentCombo, setCurrentCombo] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [infoCountry, setInfoCountry] = useState<Country | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [difficulty, setDifficultyState] = useState<QuizDifficulty>('medium');
  const difficultyRef = useRef<QuizDifficulty>('medium');
  const countriesRef = useRef<Country[]>([]);
  const [building, setBuilding] = useState(false);
  const [paused, setPaused] = useState(false);
  const readyRef = useRef(false);
  readyRef.current = ready;
  const allowLeaveRef = useRef(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const onConfirmQuitRef = useRef<(() => void) | null>(null);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const currentIndexRef = useRef(0);
  const scoreRef = useRef(0);
  const goldRef = useRef(0);
  const comboRef = useRef(0);
  const answersRef = useRef<{ c: string; ok: boolean; t?: number }[]>([]); // per-question log for Daily Quests / Weekly (t = answer time in ms)
  const qStartRef = useRef(Date.now());
  useEffect(() => { qStartRef.current = Date.now(); }, [currentIndex, ready]);
  const comboExtraRef = useRef(0);
  const questionsRef = useRef<QuizQuestion[]>([]);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quizStartRef = useRef<number>(0);
  const stamps = useStampDrop((ms) => { quizStartRef.current += ms; }); // stamp moment pauses the elapsed clock
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      const parent = navigation.getParent();
      if (!parent) return;
      const unsubscribe = addQuizTabGuard((e) => {
        if (!readyRef.current) return;
        e.preventDefault();
        const tappedTab = e.tabName; // go there after confirming
        onConfirmQuitRef.current = () => {
          if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
          if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
          allowLeaveRef.current = true;
          navigation.popToTop();
          if (tappedTab && tappedTab !== 'Quizzes') (parent as any).navigate(tappedTab);
        };
        setShowQuitModal(true);
      });
      return unsubscribe;
    }, [navigation])
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (allowLeaveRef.current || !readyRef.current) return;
      e.preventDefault();
      onConfirmQuitRef.current = () => {
        if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
        if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
        allowLeaveRef.current = true;
        navigation.dispatch(e.data.action);
      };
      setShowQuitModal(true);
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    (async () => {
      try {
        let countries;
        try {
          countries = await fetchCountries();
        } catch {
          if (profile?.is_conquerer) {
            countries = getOfflineFullCountries();
          } else {
            throw new Error('OFFLINE_NO_PREMIUM');
          }
        }
        const bigCountries = filterShapeQuizCountries(countries);
        if (bigCountries.length < 4) {
          throw new Error('Not enough silhouette-ready countries available.');
        }
        countriesRef.current = bigCountries;
        const d: QuizDifficulty = await loadDifficulty('shape');
        difficultyRef.current = d;
        setDifficultyState(d);
        await buildFor(d);
      } catch (e: any) {
        setError(e.message === 'OFFLINE_NO_PREMIUM'
          ? 'offline_upgrade'
          : (e.message ?? 'Failed to load countries'));
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    };
  }, []);

  async function buildFor(d: QuizDifficulty) {
    const q = buildQuizQuestions(countriesRef.current, TOTAL_QUESTIONS, { reverseFirst: true, ...difficultyHooks(d) });
    setQuestions(q);
    questionsRef.current = q;
  }

  async function selectDifficulty(d: QuizDifficulty) {
    difficultyRef.current = d;
    setDifficultyState(d);
    saveDifficulty('shape', d);
    setBuilding(true);
    try { await buildFor(d); } finally { setBuilding(false); }
  }
  // The Expedition picker on the start screen changed the question count: rebuild at the new length.
  useEffect(() => {
    if (!ready && questionsRef.current.length && questionsRef.current.length !== TOTAL_QUESTIONS) void selectDifficulty(difficultyRef.current);
  }, [TOTAL_QUESTIONS]); // eslint-disable-line react-hooks/exhaustive-deps


  function handleAnswer(selectedIndex: number) {
    if (answered || paused) return;
    setAnswered(true);

    const question = questionsRef.current[currentIndexRef.current];
    if (!question) return;
    const isCorrect = selectedIndex === question.correctIndex;
    answersRef.current.push({ c: question.country.cca2, ok: isCorrect, t: Date.now() - qStartRef.current });
    if (isCorrect) stamps.onCorrect(question.country.cca2);

    const newStates: AnswerState[] = question.options.map((_, i) => {
      if (i === question.correctIndex) return 'correct';
      if (i === selectedIndex && !isCorrect) return 'wrong';
      return 'disabled';
    });
    setButtonStates(newStates);

    if (isCorrect) {
      comboRef.current += 1;
      comboExtraRef.current += comboRef.current - 1;
      setCurrentCombo(comboRef.current);
      playDingStreak(comboRef.current);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      scoreRef.current += 1;
      const totalEarned = Math.round(cfg('quiz.gold.shape') * DIFFICULTY_MULTIPLIER[difficultyRef.current] * (1 + (comboRef.current - 1) * 0.1));

      goldRef.current += totalEarned;
      setScore(scoreRef.current);
      setGoldEarned(goldRef.current);
      setGoldDelta(totalEarned);
      setAnimTrigger(prev => prev + 1);
      if (!serverQuizRewards()) addGold(totalEarned); // with server rewards, gold is settled once on the results screen
    } else {
      comboRef.current = 0;
      setCurrentCombo(0);
      playWrong();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setAnsweredCount(c => c + 1);

    autoAdvanceTimer.current = setTimeout(() => stamps.afterStamp(advanceQuestion), AUTO_ADVANCE_DELAY_MS);
  }

  function skipToNext() {
    if (!answered || paused || showInfoModal) return;
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }
    stamps.afterStamp(advanceQuestion, true);
  }

  function openCountryInfo() {
    // Pause auto-advance while viewing info
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }
    const question = questionsRef.current[currentIndexRef.current];
    if (question) {
      setInfoCountry(question.country);
      setShowInfoModal(true);
    }
  }

  function closeInfoAndContinue() {
    setShowInfoModal(false);
    autoAdvanceTimer.current = setTimeout(advanceQuestion, 1500);
  }

  function advanceQuestion() {
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }

    const nextIndex = currentIndexRef.current + 1;
    if (nextIndex >= TOTAL_QUESTIONS) {
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
      allowLeaveRef.current = true;
      navigation.replace('QuizResults', {
        score: scoreRef.current,
        total: TOTAL_QUESTIONS,
        goldEarned: goldRef.current,
        quizType: 'shape',
        answers: answersRef.current,
        rewardMultiplier: DIFFICULTY_MULTIPLIER[difficultyRef.current],
        comboExtra: comboExtraRef.current,
        difficulty: difficultyRef.current,
        elapsedSeconds: Math.floor((Date.now() - quizStartRef.current) / 1000),
      });
      return;
    }

    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex);
      setAnswered(false);
      setButtonStates(['default', 'default', 'default', 'default', 'default', 'default']);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>{t('shapeQuiz.loading')}</Text>
      </View>
    );
  }

  if (error || questions.length === 0) {
    if (error === 'offline_upgrade') {
      return (
        <View style={styles.centered}>
          <Text style={[styles.errorText, { color: '#FFD700', fontWeight: 'bold' }]}>{t('quizCommon.offline.title')}</Text>
          <Text style={[styles.errorText, { color: '#aaa', fontSize: 14, marginTop: 8 }]}>
            {t('quizCommon.offline.body')}
          </Text>
          <TouchableOpacity
            onPress={() => navigation.getParent()?.navigate('Premium')}
            style={{ marginTop: 20, backgroundColor: '#7B2FBE', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 12 }}
          >
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>{t('quizCommon.offline.upgrade')}</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? t('quizCommon.noQuestions')}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.readyContainer}>
        <Image source={require('../../assets/avatars/shape.png')} style={{ width: 80, height: 80, marginBottom: 20 }} resizeMode="contain" />
        <Text style={styles.readyTitle}>{t('nav.shapeQuiz').toUpperCase()}</Text>
        <Text style={styles.readySubtitle}>{t('shapeQuiz.subtitle')}</Text>
        <EventStartNote quiz="shape" />
        <DifficultyPicker quiz="shape" baseGold={cfg('quiz.gold.shape')} value={difficulty} onChange={selectDifficulty} disabled={building} />
        <ExpeditionPicker disabled={building} />
        <TouchableOpacity
          style={[styles.readyBtn, building && { opacity: 0.5 }]}
          disabled={building}
          onPress={() => startWithMap(() => {
            quizStartRef.current = Date.now();
            elapsedIntervalRef.current = setInterval(() => {
              setElapsedSec(Math.floor((Date.now() - quizStartRef.current) / 1000));
            }, 1000);
            track('quiz_start', { mode: 'shape' }); setReady(true);
          })}
        >
          <Text style={styles.readyBtnText}>{t('quizCommon.letsGo')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.readyBackLink}>
          <Text style={styles.readyBackLinkText}>{t('quizCommon.goBack')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const question = questions[currentIndex];
  const isReverseQuestion = question.mode === 'reverse';
  const sixShapes = isReverseQuestion && question.options.length === 6;
  // Three columns, two rows. Reserve room for the prompt, country name and tap hint.
  const bodyHeight = body?.height ?? winH * 0.62;
  const columnWidth = ((body?.width ?? winW) - 2 * SHAPE_MARGIN - 2 * SHAPE_GAP) / 3;
  const side = Math.floor(Math.min(columnWidth, Math.max(48, (bodyHeight - 160 - SHAPE_GAP) / 2)));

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
            <TouchableOpacity onPress={() => { if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current); allowLeaveRef.current = true; navigation.goBack(); }}>
              <Text style={styles.quitText}>{t('quizCommon.quit')}</Text>
            </TouchableOpacity>
          </View>
        )}

          <View style={styles.header}>
            <Text style={styles.progress}>
              {currentIndex + 1} / {TOTAL_QUESTIONS}
            </Text>
            <View style={styles.progressBarWrapper}>
              <View style={styles.progressBarTrack}>
                <View style={[styles.scoreFill, { width: `${((currentIndex) / TOTAL_QUESTIONS) * 100}%` as any }]} />
              </View>
              {profile?.avatar_emoji ? (
                <View style={[styles.progressAvatarWrap, { left: `${((currentIndex) / TOTAL_QUESTIONS) * 100}%` as any }]}>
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

          <EarningsStrip
            goldTotal={goldEarned}
            goldDelta={goldDelta}
            animTrigger={animTrigger}
            accuracy={answeredCount > 0 ? Math.round((score / answeredCount) * 100) : null}
            combo={currentCombo}
          />

          <Animated.View onLayout={({ nativeEvent: { layout } }) => setBody(layout)} style={[styles.quizBody, { opacity: fadeAnim }]}>
            <View style={styles.questionCenter}>
              <Text style={styles.prompt}>
                {isReverseQuestion
                  ? t('shapeQuiz.whichShapeOfShort')
                  : t('shapeQuiz.whichCountry')}
              </Text>

              <View style={[styles.shapeContainer, sixShapes && { minHeight: Math.min(140, Math.max(72, bodyHeight - 2 * side - 100)) }]}>
                {isReverseQuestion ? (
                  <Text style={styles.reverseSubjectText} numberOfLines={2} adjustsFontSizeToFit>
                    {question.country.name}
                  </Text>
                ) : (
                  <CountryShapeView
                    countryCode={question.country.cca2}
                    height={130}
                    color="#FFD700"
                  />
                )}

                {answered && (
                  <TouchableOpacity style={styles.infoBadge} onPress={openCountryInfo}>
                    <Text style={styles.infoBadgeIcon}>ℹ️</Text>
                    <Text style={styles.infoBadgeText}>{t('quizCommon.learn')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={[styles.answersSection, { paddingBottom: 2 }, sixShapes && { paddingHorizontal: SHAPE_MARGIN }]}>
              <View style={[
                styles.answers,
                sixShapes
                  ? { width: side * 3 + 2 * SHAPE_GAP, gap: SHAPE_GAP, alignSelf: 'center' }
                  : { height: sixH * 3 + 20, justifyContent: 'center' },
                question.options.length <= 4 && { alignContent: 'space-around' },
              ]}>
                {question.options.map((option, i) => (
                  <AnswerButton
                    key={`${currentIndex}-${option.cca2}`}
                    label={option.name}
                    showLabel={!isReverseQuestion}
                    visual={isReverseQuestion ? (
                      <CountryShapeView
                        countryCode={option.cca2}
                        height={sixShapes ? side - 8 : 72}
                        inset={sixShapes ? 3 : undefined}
                        color={buttonStates[i] === 'correct' ? '#4CAF50' : buttonStates[i] === 'wrong' ? '#f44336' : '#FFD700'}
                      />
                    ) : undefined}
                    style={[
                      styles.answerGridButton,
                      sixShapes
                        ? { width: side, height: side, minHeight: side, paddingVertical: 2, paddingHorizontal: 2 }
                        : { minHeight: question.options.length > 4 ? sixH : Math.round(sixH * 1.15), paddingVertical: 6 },
                      buttonStates[i] === 'default' && { borderColor: ANSWER_COLORS[i % ANSWER_COLORS.length] },
                    ]}
                    state={buttonStates[i]}
                    onPress={() => handleAnswer(i)}
                  />
                ))}
              </View>

              <Text style={[styles.tapHint, { marginTop: 2 }, { opacity: answered ? 1 : 0 }]}>
                {t('quizCommon.tapToContinue')}
              </Text>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a1a' },
  scrollContent: { flexGrow: 1, paddingBottom: 20 },
  earningsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#151530',
  },
  earningsItem: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  earningsGoldText: { color: '#FFD700', fontSize: 16, fontWeight: 'bold' },
  earningsScoreText: { color: '#4CAF50', fontSize: 16, fontWeight: 'bold' },
  earningsLabel: { color: '#666', fontSize: 13 },
  earningsDivider: { width: 1, height: 16, backgroundColor: '#2a2a4e' },
  quizBody: { flex: 1 },
  questionCenter: { flex: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 4 },
  answersSection: { paddingHorizontal: 20, paddingBottom: 20 },
  centered: {
    flex: 1,
    backgroundColor: '#0a0a1a',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: { color: '#aaa', fontSize: 16 },
  errorText: { color: '#f44336', fontSize: 16, textAlign: 'center', padding: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 8,
  },
  backBtn: { color: '#555', fontSize: 16, fontWeight: 'bold', padding: 4 },
  progress: { color: '#aaa', fontSize: 14, fontWeight: '600' },
  timerText: { color: '#aaa', fontSize: 13, fontWeight: '600' },
  progressBarWrapper: { flex: 1, height: 22, justifyContent: 'center' },
  progressBarTrack: { height: 4, backgroundColor: '#1a1a2e', borderRadius: 2, overflow: 'hidden' },
  progressAvatarWrap: { position: 'absolute', transform: [{ translateX: -11 }] },
  comboBadge: {
    backgroundColor: '#3a0000',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff4444',
  },
  comboText: { color: '#ff8888', fontWeight: 'bold', fontSize: 13 },
  scoreFill: { height: '100%', backgroundColor: '#FFD700', borderRadius: 2 },
  questionArea: { flex: 1, padding: 20 },
  prompt: {
    color: '#ccc',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    marginTop: 4,
  },
  shapeContainer: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2a2a4e',
    marginBottom: 8,
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
    gap: 6,
  },
  infoBadgeIcon: { fontSize: 13 },
  infoBadgeText: { color: '#FFD700', fontSize: 11, fontWeight: 'bold' },
  reverseSubjectText: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 34,
    paddingHorizontal: 20,
  },
  answers: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  answerGridButton: { width: '48%', minHeight: 94, marginVertical: 0, paddingHorizontal: 10 },
  tapHint: {
    color: '#555',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
  },

  pauseBtn: { flexDirection: 'row', gap: 3, alignItems: 'center', padding: 6 },
  pauseIconBar: { width: 4, height: 14, backgroundColor: '#FFD700', borderRadius: 2 },
  pauseOverlay: { backgroundColor: '#0a0a1a', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  pauseTitle: { color: '#FFD700', fontSize: 32, fontWeight: 'bold', letterSpacing: 4, marginBottom: 20, marginTop: 20 },
  resumeBtn: { borderWidth: 2, borderColor: '#FFD700', paddingHorizontal: 36, paddingVertical: 13, borderRadius: 14 },
  resumeBtnText: { color: '#FFD700', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  quitText: { color: '#555', fontSize: 14, fontWeight: '600', marginTop: 28 },
  pauseStopIt: { width: 140, height: 140, marginBottom: 12 },

  readyContainer: { flex: 1, backgroundColor: '#0a0a1a', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  readyTitle: { color: '#FFD700', fontSize: 28, fontWeight: 'bold', letterSpacing: 3, marginBottom: 12 },
  readySubtitle: { color: '#888', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  readyBtn: { backgroundColor: '#FFD700', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 14 },
  readyBtnText: { color: '#0a0a1a', fontSize: 16, fontWeight: 'bold', letterSpacing: 1.5 },
  readyBackLink: { marginTop: 20 },
  readyBackLinkText: { color: '#555', fontSize: 14 },
});
