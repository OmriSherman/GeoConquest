import { useStartWithMap } from '../lib/useStartWithMap';
import { shuffledCopy } from '../lib/shuffle';
import { track } from '../lib/retention';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  AppState,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import ConfettiCannon from 'react-native-confetti-cannon';
import HellBackground from '../components/HellBackground';
import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import {
  MillionaireQuestion,
  QuizStackParamList,
  Country,
} from '../types';
import { fetchCountries } from '../lib/countryData';
import { buildNightmareQuestions } from '../lib/questionDifficulty';
import { useAuth } from '../context/AuthContext';
import AnswerButton from '../components/AnswerButton';
import QuitConfirmModal from '../components/QuitConfirmModal';
import CountryShapeView from '../components/CountryShapeView';
import { playDing, playWrong, playTick, playTextToSpeech, playDiceRoll, playMillionaireSwap, playGoldLoss } from '../lib/audio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import * as Speech from 'expo-speech';
import { filterQuizCountries } from '../lib/quizCountryFilters';
import { t } from '../lib/i18n';
import { addQuizTabGuard } from '../lib/quizTabGuard';
import { cfg, serverRewardsFor } from '../lib/gameConfig';


const AUTO_ADVANCE_DELAY_MS = 2500;
const BASE_TIMER = 11;
const MIN_TIMER = 5;
const TOTAL_QUESTIONS = 10;

type Curse = 'none' | 'blind' | 'shuffle' | 'rush' | 'phantom';
const ALL_CURSES: Curse[] = ['blind', 'shuffle', 'rush', 'phantom'];
const CURSE_COLOR: Record<Curse, string> = { none: '', blind: '#cc3300', shuffle: '#cc8800', rush: '#4466cc', phantom: '#aa00cc' };
const getCurseLabel = (curse: Curse) => curse === 'none' ? '' : t(`nightmareQuiz.${curse}` as any);
const getCurseReveal = (curse: Curse) => curse === 'none' ? '' : t(`nightmareQuiz.${curse}Reveal` as any);

type Props = {
  navigation: StackNavigationProp<QuizStackParamList, 'NightmareQuiz'>;
  route: RouteProp<QuizStackParamList, 'NightmareQuiz'>;
};

type AnswerState = 'default' | 'correct' | 'wrong' | 'disabled' | 'phantom';

export default function NightmareQuizScreen({ navigation, route }: Props) {
  const { addGold, profile, refreshProfile } = useAuth();
  const startWithMap = useStartWithMap();

  const [allCountries, setAllCountries] = useState<Country[]>([]);
  const [questions, setQuestions] = useState<MillionaireQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [buttonStates, setButtonStates] = useState<AnswerState[]>(Array(6).fill('default'));
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Timer
  const [timeLeft, setTimeLeft] = useState(BASE_TIMER);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeLeftRef = useRef(BASE_TIMER);

  const wasAlreadyCompletedRef = useRef(false);
  useEffect(() => {
    const key = profile?.id
      ? `@achievements/${profile.id}/nightmare_completed`
      : '@achievements/nightmare_completed';
    AsyncStorage.getItem(key).then(val => { wasAlreadyCompletedRef.current = val === 'true'; });
  }, [profile?.id]);

  // Game-over / win state
  const [showWin, setShowWin] = useState(false);
  const [showRepeatWin, setShowRepeatWin] = useState(false);
  const [winPrize, setWinPrize] = useState(cfg('nightmare.prize', 50000));
  const [confettiActive, setConfettiActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const readyRef = useRef(false);
  readyRef.current = ready;
  const allowLeaveRef = useRef(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const onConfirmQuitRef = useRef<(() => void) | null>(null);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const currentIndexRef = useRef(0);
  const questionsRef = useRef<MillionaireQuestion[]>([]);
  const lostRef = useRef(false); // once the loss sequence starts nothing may advance or restart the run
  const answeredRef = useRef(false);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quizStartRef = useRef<number>(0);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Curses
  const [currentCurse, setCurrentCurse] = useState<Curse>('none');
  const currentCurseRef = useRef<Curse>('none');
  const [displayOrder, setDisplayOrder] = useState([0, 1, 2, 3]);
  const [phantomIndex, setPhantomIndex] = useState<number | null>(null);
  const blindCover = useRef(new Animated.Value(0)).current;
  // Flags: three stacked copies (heavy blur / light blur / sharp) cross-fade on the native thread = smooth sharpening.
  const blindProg = useRef(new Animated.Value(1)).current;
  const [blindFlag, setBlindFlag] = useState(false);
  const penaltyFade = useRef(new Animated.Value(0)).current;
  const penaltyDiceFade = useRef(new Animated.Value(0)).current;
  const [penaltyRoll, setPenaltyRoll] = useState<{ shown: number; final: boolean } | null>(null);
  const blindTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shuffleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phantomShowRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phantomClearRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Escalating vignette + shake
  const vignetteAnim = useRef(new Animated.Value(0)).current;
  const vignetteLoopRef = useRef<Animated.CompositeAnimation | null>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const shakeLoopRef = useRef<Animated.CompositeAnimation | null>(null);
  // Curse reveal
  const [showCurseReveal, setShowCurseReveal] = useState(false);
  const diceSpinAnim = useRef(new Animated.Value(0)).current;
  const curseRevealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Timer ──────────────────────────────────────────────────────────────────

  function getTimerSeconds(idx: number) { return Math.max(MIN_TIMER, BASE_TIMER - idx); }

  function stopTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function startTimerFrom(seconds: number) {
    stopTimer();
    timeLeftRef.current = seconds;
    setTimeLeft(seconds);
    timerRef.current = setInterval(() => {
      timeLeftRef.current -= 1;
      const t = timeLeftRef.current;
      setTimeLeft(t);
      if (t > 0 && currentCurseRef.current === 'rush') playTick();
      else if (t > 0 && t <= 3) playTick();
      if (t <= 0) { stopTimer(); handleAutoTimeout(); }
    }, 1000);
  }

  function startTimer() { startTimerFrom(getTimerSeconds(currentIndexRef.current)); }

  function pauseGame() {
    if (pausedRef.current || answered || showWin) return;
    stopTimer();
    Speech.stop();
    pausedRef.current = true;
    setPaused(true);
  }

  function resumeGame() {
    pausedRef.current = false;
    setPaused(false);
    startTimerFrom(timeLeftRef.current);
  }

  function clearCurseTimers() {
    if (blindTimerRef.current) { clearTimeout(blindTimerRef.current); blindTimerRef.current = null; }
    if (shuffleTimerRef.current) { clearInterval(shuffleTimerRef.current); shuffleTimerRef.current = null; }
    if (phantomShowRef.current) { clearTimeout(phantomShowRef.current); phantomShowRef.current = null; }
    if (phantomClearRef.current) { clearTimeout(phantomClearRef.current); phantomClearRef.current = null; }
    if (curseRevealTimerRef.current) { clearTimeout(curseRevealTimerRef.current); curseRevealTimerRef.current = null; }
    blindProg.stopAnimation();
    blindProg.setValue(1);
    setBlindFlag(false);
  }

  function applyNewCurse(question: MillionaireQuestion) {
    clearCurseTimers();
    const nOpt = question.options.length;
    setDisplayOrder(Array.from({ length: nOpt }, (_, i) => i));
    setPhantomIndex(null);
    blindCover.setValue(0);

    const curse: Curse = ALL_CURSES[Math.floor(Math.random() * ALL_CURSES.length)];
    setCurrentCurse(curse);
    currentCurseRef.current = curse;

    // Show dice reveal overlay for 2s, then start timer and apply curse effects
    diceSpinAnim.setValue(0);
    Animated.timing(diceSpinAnim, { toValue: 1, duration: 1200, useNativeDriver: true }).start();
    setShowCurseReveal(true);
    playDiceRoll();

    curseRevealTimerRef.current = setTimeout(() => {
      setShowCurseReveal(false);

      if (curse === 'blind') {
        if (question.type === 'flag') {
          setBlindFlag(true);
          blindProg.setValue(0);
          Animated.timing(blindProg, { toValue: 1, duration: 9000, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
        } else {
          blindCover.setValue(1);
          Animated.timing(blindCover, { toValue: 0, duration: 9000, useNativeDriver: true }).start();
        }
      }
      if (curse === 'shuffle') {
        shuffleTimerRef.current = setInterval(() => {
          setDisplayOrder(shuffledCopy(Array.from({ length: nOpt }, (_, i) => i)));
          playMillionaireSwap();
        }, 2000);
      }
      if (curse === 'phantom') {
        const allIndices = question.options.map((_, i) => i);
        const fakeIdx = allIndices[Math.floor(Math.random() * allIndices.length)];
        phantomShowRef.current = setTimeout(() => {
          setPhantomIndex(fakeIdx);
          phantomClearRef.current = setTimeout(() => setPhantomIndex(null), 1800);
        }, 1200);
      }

      if (curse === 'rush') startTimerFrom(5);
      else startTimer();
    }, 2000);
  }

  // Loss penalty: a dice roll picks 1-10% of the player's current gold.
  async function endGameWithLoss() {
    if (lostRef.current) return;
    lostRef.current = true;
    stopTimer();
    if (autoAdvanceTimer.current) { clearTimeout(autoAdvanceTimer.current); autoAdvanceTimer.current = null; }
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    const gold = Math.max(0, profile?.gold_balance ?? 0);
    // Server rolls the penalty and takes the gold (nightmare_loss); old databases fall back to a local roll.
    let pct = 1 + Math.floor(Math.random() * 10);
    let toll = Math.floor((gold * pct) / 100);
    let serverTookToll = false;
    const loss = await supabase.rpc('nightmare_loss');
    if (!loss.error && loss.data) {
      pct = Number((loss.data as any).pct);
      toll = Number((loss.data as any).toll);
      serverTookToll = true;
    }

    // 1s fade to black, 1s fade in of just the cube, then it rolls through many numbers and lands
    const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
    await wait(1000); // beat on the wrong answer before the fade
    penaltyFade.setValue(0);
    penaltyDiceFade.setValue(0);
    setPenaltyRoll({ shown: 1, final: false });
    await new Promise<void>(resolve => Animated.timing(penaltyFade, { toValue: 1, duration: 1000, useNativeDriver: true }).start(() => resolve()));
    Animated.timing(penaltyDiceFade, { toValue: 1, duration: 1000, useNativeDriver: true }).start();
    await wait(1000);

    const ROLL_MS = 2800;
    diceSpinAnim.setValue(0);
    Animated.timing(diceSpinAnim, { toValue: 1, duration: ROLL_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    playDiceRoll();
    // Numbers flicker fast, then slow down like a slot machine before landing
    let last = 0;
    for (let t = 0; t < ROLL_MS; ) {
      let n = 1 + Math.floor(Math.random() * 10);
      if (n === last) n = (n % 10) + 1;
      last = n;
      setPenaltyRoll({ shown: n, final: false });
      playTick(); // one tick per number, slowing down with the roll
      const d = 45 + Math.pow(t / ROLL_MS, 2) * 260;
      await wait(d);
      t += d;
    }
    setPenaltyRoll({ shown: pct, final: true });
    void playGoldLoss();
    await wait(1800);

    if (serverTookToll) await refreshProfile().catch(() => {});
    else if (toll > 0) await addGold(-toll);
    allowLeaveRef.current = true;
    navigation.replace('QuizResults', {
      score: currentIndexRef.current,
      total: TOTAL_QUESTIONS,
      goldEarned: -toll,
      penaltyPercent: pct,
      quizType: 'nightmare',
      elapsedSeconds: Math.floor((Date.now() - quizStartRef.current) / 1000),
    });
  }

  function handleAutoTimeout() {
    if (lostRef.current || answeredRef.current) return;
    answeredRef.current = true;
    const question = questionsRef.current[currentIndexRef.current];
    if (!question) return;
    playWrong();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setButtonStates(question.options.map((_, i) =>
      i === question.correctIndex ? 'correct' : 'disabled',
    ));
    setAnswered(true);
    stopTimer();
    
    endGameWithLoss();
  }

  // ── Load questions ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (!profile?.id) return;
    (async () => {
      try {
        const countries = filterQuizCountries(await fetchCountries());
        setAllCountries(countries);
        const q = buildNightmareQuestions(countries);
        setQuestions(q);
        questionsRef.current = q;
      } catch (e: any) {
        setError(e.message ?? 'Failed to load questions');
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
      clearCurseTimers();
      if (vignetteLoopRef.current) vignetteLoopRef.current.stop();
      if (shakeLoopRef.current) shakeLoopRef.current.stop();
      stopTimer();
      Speech.stop();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  // Stop shake + shuffle interval while waiting to advance
  useEffect(() => {
    if (answered) {
      if (shakeLoopRef.current) shakeLoopRef.current.stop();
      shakeAnim.setValue(0);
      if (shuffleTimerRef.current) { clearInterval(shuffleTimerRef.current); shuffleTimerRef.current = null; }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answered]);

  // Handle app background/foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        if (ready && !pausedRef.current && !answered && !showWin && !loading && !error) {
          startTimerFrom(timeLeftRef.current);
        }
      } else if (nextAppState.match(/inactive|background/)) {
        Speech.stop();
        stopTimer();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [answered, showWin, loading, error, timeLeft, ready]);

  // Escalating atmosphere — vignette + shake — starts Q1, intensifies to Q10
  useEffect(() => {
    if (vignetteLoopRef.current) vignetteLoopRef.current.stop();
    if (shakeLoopRef.current) shakeLoopRef.current.stop();
    shakeAnim.setValue(0);

    if (ready && !showWin) {
      const progress = (currentIndex + 1) / TOTAL_QUESTIONS; // 0.1 at Q1, 1.0 at Q10
      const maxIntensity = 0.04 + progress * 0.32; // 0.072 → 0.36
      const pulseDuration = Math.max(350, 1400 - currentIndex * 105); // 1400ms → 455ms

      vignetteLoopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(vignetteAnim, { toValue: maxIntensity, duration: pulseDuration, useNativeDriver: true }),
          Animated.timing(vignetteAnim, { toValue: maxIntensity * 0.15, duration: pulseDuration, useNativeDriver: true }),
        ])
      );
      vignetteLoopRef.current.start();

      // Tremor starts at Q6, grows to Q10
      if (currentIndex >= 4) {
        const amplitude = (currentIndex - 3) * 1.2; // 1.2 → 7.2
        const restMs = Math.max(300, 900 - currentIndex * 60);
        shakeLoopRef.current = Animated.loop(
          Animated.sequence([
            Animated.timing(shakeAnim, { toValue: amplitude, duration: 55, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -amplitude, duration: 55, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: amplitude * 0.4, duration: 55, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: restMs, useNativeDriver: true }),
          ])
        );
        shakeLoopRef.current.start();
      }
    } else {
      vignetteAnim.setValue(0);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, ready, showWin]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (allowLeaveRef.current || !readyRef.current) return;
      e.preventDefault();
      onConfirmQuitRef.current = () => {
        stopTimer();
        Speech.stop();
        if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
        if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
        allowLeaveRef.current = true;
        navigation.dispatch(e.data.action);
      };
      setShowQuitModal(true);
    });
    return unsubscribe;
  }, [navigation]);

  // Tab navigation guard
  useFocusEffect(
    React.useCallback(() => {
      const parent = navigation.getParent();
      if (!parent) return;
      const unsubscribe = addQuizTabGuard((e) => {
        if (!readyRef.current) return;
        e.preventDefault();
        const tappedTab = e.tabName; // go there after confirming
        onConfirmQuitRef.current = () => {
          stopTimer();
          Speech.stop();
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

  // ── Answer handling ────────────────────────────────────────────────────────

  async function handleAnswer(selectedIndex: number) {
    if (answered || answeredRef.current || lostRef.current || paused) return;
    answeredRef.current = true;
    stopTimer();
    setAnswered(true);

    const question = questionsRef.current[currentIndexRef.current];
    if (!question) return;
    const isCorrect = selectedIndex === question.correctIndex;

    setButtonStates(
      question.options.map((_, i) => {
        if (i === question.correctIndex) return 'correct';
        if (i === selectedIndex && !isCorrect) return 'wrong';
        return 'disabled';
      }),
    );

    if (isCorrect) {
      playDing();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      const idx = currentIndexRef.current;

      // Final question — win!
      if (idx === TOTAL_QUESTIONS - 1) {
        const prize = wasAlreadyCompletedRef.current ? cfg('nightmare.repeat_prize', 2000) : cfg('nightmare.prize', 50000);
        setWinPrize(prize);
        if (!serverRewardsFor('nightmare')) await addGold(prize);
        if (wasAlreadyCompletedRef.current) { // the Beastmark screen is for the first win only
          setShowRepeatWin(true);
          return;
        }
        setConfettiActive(true);
        setShowWin(true);
        return;
      }

      autoAdvanceTimer.current = setTimeout(advanceQuestion, AUTO_ADVANCE_DELAY_MS);
    } else {
      playWrong();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      endGameWithLoss();
    }
  }

  function advanceQuestion() {
    if (lostRef.current) return;
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }
    const nextIdx = currentIndexRef.current + 1;

    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      currentIndexRef.current = nextIdx;
      setCurrentIndex(nextIdx);
      answeredRef.current = false;
      setAnswered(false);
      setButtonStates(Array(questionsRef.current[nextIdx].options.length).fill('default'));
      applyNewCurse(questionsRef.current[nextIdx]); // calls startTimer after reveal
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  }

  function skipToNext() {
    if (!answered || showWin || lostRef.current) return;
    advanceQuestion();
  }

  // ── End game handlers ──────────────────────────────────────────────────────

  function handleWinContinue() {
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    allowLeaveRef.current = true;
    navigation.replace('QuizResults', {
      score: TOTAL_QUESTIONS,
      total: TOTAL_QUESTIONS,
      goldEarned: wasAlreadyCompletedRef.current ? cfg('nightmare.repeat_prize', 2000) : cfg('nightmare.prize', 50000),
      quizType: 'nightmare',
      elapsedSeconds: Math.floor((Date.now() - quizStartRef.current) / 1000),
      xpOverride: wasAlreadyCompletedRef.current ? 0 : undefined,
      repeatWin: wasAlreadyCompletedRef.current,
      serverExtra: { outcome: 'win' },
    });
  }

  // ── Loading / error ────────────────────────────────────────────────────────

  if (loading) {
    return (
      <View style={styles.centered}>
        <HellBackground />
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>{t('nightmareQuiz.loadingChallenge')}</Text>
      </View>
    );
  }

  if (error || questions.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? t('quizCommon.noQuestions')}</Text>
      </View>
    );
  }

  // ── Ready screen ──────────────────────────────────────────────────────────

  if (!ready) {
    return (
      <View style={styles.readyContainer}>
        <HellBackground withBase={false} opacity={0.85} />
        <Image source={require('../../assets/avatars/demon_hand.png')} style={{ width: 170, height: 170, marginBottom: 20, transform: [{ rotate: '180deg' }] }} resizeMode="contain" />
        <Text style={styles.readyTitle}>{t('nav.nightmareQuiz').toUpperCase()}</Text>
        <Text style={styles.readySubtitle}>{t('nightmareQuiz.readySubtitle')}</Text>
        <TouchableOpacity
          style={styles.readyBtn}
          // the first run, straight from the Dark Scroll, is free
          onPress={() => (route.params?.free ? (start: () => void) => start() : startWithMap)(() => {
            quizStartRef.current = Date.now();
            elapsedIntervalRef.current = setInterval(() => {
              setElapsedSec(Math.floor((Date.now() - quizStartRef.current) / 1000));
            }, 1000);
            track('quiz_start', { mode: 'nightmare' }); setReady(true);
            applyNewCurse(questionsRef.current[0]); // calls startTimer after reveal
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

  // ── Main render ────────────────────────────────────────────────────────────

  const question = questions[currentIndex];
  const timerSeconds = getTimerSeconds(currentIndex);
  const timerPct = timeLeft / timerSeconds;
  const timerColor = '#ff4444';
  const bgProgress = (currentIndex + 1) / TOTAL_QUESTIONS;
  const bgDark = Math.max(4, Math.round(26 - bgProgress * 22));
  const bgHexStr = bgDark.toString(16).padStart(2, '0');
  const bgColor = `#${bgHexStr}0000`;
  const diceRotation = diceSpinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '720deg'] });

  return (
    <View style={styles.shakeWrapper}>
    <Animated.View style={[styles.container, { backgroundColor: bgColor, transform: [{ translateX: shakeAnim }] }]}>
      {/* Hellfire behind the questions: faint so text stays readable */}
      <HellBackground withBase={false} opacity={0.5} />
      {/* Pulsing vignette — grows from Q1 to Q10 */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: '#880000', opacity: vignetteAnim, zIndex: 0 }]}
      />

      {/* Curse reveal overlay */}
      {showCurseReveal && (
        <View style={[StyleSheet.absoluteFill, styles.curseRevealOverlay]}>
          <HellBackground />
          <View style={styles.diceStack}>
            <Image source={require('../../assets/avatars/demons_gamble.png')} style={styles.diceBackground} resizeMode="contain" />
            <Animated.Image
              source={require('../../assets/avatars/cursed_dice.png')}
              style={[styles.diceForeground, { transform: [{ rotate: diceRotation }] }]}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.curseRevealLabel}>{t('nightmareQuiz.curseDrawn')}</Text>
          <Text style={[styles.curseRevealName, { color: CURSE_COLOR[currentCurse] }]}>
            {getCurseLabel(currentCurse)}
          </Text>
          <Text style={styles.curseRevealDesc}>{getCurseReveal(currentCurse)}</Text>
        </View>
      )}

      {/* Loss penalty dice roll: black screen, just the cube, then the penalty */}
      {penaltyRoll && (
        <Animated.View style={[StyleSheet.absoluteFill, styles.penaltyOverlay, { opacity: penaltyFade }]}>
          <HellBackground />
          <Animated.View style={{ opacity: penaltyDiceFade, alignItems: 'center' }}>
            <Animated.Image
              source={require('../../assets/avatars/cursed_dice.png')}
              style={[styles.diceForeground, { width: 130, height: 130, marginTop: 0 }, { transform: [{ rotate: diceRotation }] }]}
              resizeMode="contain"
            />
            <Text style={styles.penaltyRollNumber}>{penaltyRoll.shown}%</Text>
            <Text style={styles.curseRevealDesc}>{penaltyRoll.final ? t('nightmareQuiz.penaltyTaken', { pct: penaltyRoll.shown }) : ' '}</Text>
          </Animated.View>
        </Animated.View>
      )}

      {/* Pause overlay */}
      {paused && (
        <View style={[StyleSheet.absoluteFill, styles.pauseOverlay]}>
          <Image source={require('../../assets/avatars/stop_it.png')} style={styles.pauseStopIt} resizeMode="contain" />
          <Text style={styles.pauseTitle}>{t('quizCommon.paused')}</Text>
          <TouchableOpacity style={styles.resumeBtn} onPress={resumeGame}>
            <Text style={styles.resumeBtnText}>{t('quizCommon.resume')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { stopTimer(); allowLeaveRef.current = true; navigation.goBack(); }}>
            <Text style={styles.quitText}>{t('quizCommon.quit')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.progressText}>
          {currentIndex + 1} / {TOTAL_QUESTIONS}
        </Text>
        {currentCurse !== 'none' && !answered && (
          <View style={[styles.curseBadge, { borderColor: CURSE_COLOR[currentCurse] }]}>
            <Text style={[styles.curseBadgeText, { color: CURSE_COLOR[currentCurse] }]}>{getCurseLabel(currentCurse)}</Text>
          </View>
        )}
        <Text style={styles.elapsedTimerText}>⏱ {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:{String(elapsedSec % 60).padStart(2, '0')}</Text>
        <TouchableOpacity onPress={pauseGame} style={styles.pauseBtn} disabled={answered || showWin}>
          <View style={styles.pauseIconBar} />
          <View style={styles.pauseIconBar} />
        </TouchableOpacity>
      </View>

      <View style={[styles.timerContainer, answered && { opacity: 0.35 }]}>
        <View style={styles.timerBarTrack}>
          <View
            style={[
              styles.timerBarFill,
              { width: `${timerPct * 100}%` as any, backgroundColor: timerColor },
            ]}
          />
        </View>
        <Text style={[styles.timerText, { color: timerColor }]}>{timeLeft}s</Text>
      </View>

      {/* Scrollable question area */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!answered}
      >
        <Animated.View style={[{ opacity: fadeAnim }, styles.touchArea]}>
          {/* Question visual — blind curse covers this area */}
          <View style={{ position: 'relative' }}>
            {/* Flag image — rotated for nightmare difficulty */}
            {question.type === 'flag' && question.flagUrl && (
              <View style={styles.flagContainer}>
                {(() => {
                  const flagStyle = [styles.flag, question.rotation ? { transform: [{ rotate: `${question.rotation}deg` }] } : undefined];
                  return (
                    <>
                      {blindFlag && <Image source={{ uri: question.flagUrl }} blurRadius={30} style={[flagStyle, StyleSheet.absoluteFill, { margin: 8, width: undefined, height: undefined }]} resizeMode="contain" />}
                      {blindFlag && (
                        <Animated.Image
                          source={{ uri: question.flagUrl }}
                          blurRadius={10}
                          style={[flagStyle, StyleSheet.absoluteFill, { margin: 8, width: undefined, height: undefined, opacity: blindProg.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: 'clamp' }) }]}
                          resizeMode="contain"
                        />
                      )}
                      <Animated.Image
                        source={{ uri: question.flagUrl }}
                        style={[flagStyle, blindFlag && { opacity: blindProg.interpolate({ inputRange: [0.4, 1], outputRange: [0, 1], extrapolate: 'clamp' }) }]}
                        resizeMode="contain"
                      />
                    </>
                  );
                })()}
              </View>
            )}

            {/* Area question — card rotated for nightmare difficulty */}
            {question.type === 'area_largest' && (
              <View
                style={[
                  styles.questionCard,
                  question.rotation ? { transform: [{ rotate: `${question.rotation}deg` }] } : undefined,
                ]}
              >
                <Text style={styles.areaIcon}>📐</Text>
                <Text style={styles.questionCardText}>{question.questionText}</Text>
              </View>
            )}

            {/* Text card — capital / border questions */}
            {question.type !== 'flag' && question.type !== 'shape' && question.type !== 'area_largest' && (
              <View style={styles.questionCard}>
                {(question.type === 'border_yes' || question.type === 'border_no') && (
                  <Image
                    source={{ uri: question.subjectCountry.flagUrl }}
                    style={styles.subjectFlag}
                    resizeMode="contain"
                  />
                )}

                {question.type === 'capital' ? (
                  <View style={styles.capitalQuestionTextRow}>
                    <Text style={[styles.questionCardText, { flex: 1 }]}>
                      Which country has{' '}
                      <Text style={styles.capitalHighlight}>{question.subjectCountry.capital}</Text>
                      {' '}as its capital?
                    </Text>
                    <TouchableOpacity
                      style={styles.speakerBtn}
                      onPress={() => {
                        Speech.stop();
                        playTextToSpeech(question.subjectCountry.capital || '');
                      }}
                    >
                      <Text style={styles.speakerEmoji}>🔊</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text style={styles.questionCardText}>{question.questionText}</Text>
                )}
              </View>
            )}

            {/* Shape display */}
            {question.type === 'shape' && (
              <View>
                <Text style={styles.prompt}>{question.questionText}</Text>
                <View style={styles.shapeContainer}>
                  <View style={question.rotation ? { transform: [{ rotate: `${question.rotation}deg` }] } : undefined}>
                    <CountryShapeView
                      countryCode={question.subjectCountry.cca2}
                      height={150}
                      color="#FF4444"
                    />
                  </View>
                </View>
              </View>
            )}

            {/* Prompt line */}
            {question.type === 'flag' && (
              <Text style={styles.prompt}>{question.questionText}</Text>
            )}

            {/* Blind curse — dark cover that lifts over 4s */}
            <Animated.View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { backgroundColor: bgColor, opacity: blindCover, borderRadius: 16 }]}
            />
          </View>

          {/* Answer buttons — rendered in displayOrder for shuffle curse */}
          <View style={styles.answers}>
            {displayOrder.map((logicalIdx, displayPos) => {
              const option = question.options[logicalIdx];
              let detail;
              if (answered && (question.type.startsWith('population') || question.type.startsWith('area'))) {
                const country = allCountries.find(c => c.name === option);
                if (country) {
                  detail = question.type.startsWith('population')
                    ? t('questionText.pop', { n: country.population.toLocaleString() })
                    : t('questionText.area', { n: country.area.toLocaleString() });
                }
              }
              const isPhantom = phantomIndex === logicalIdx && buttonStates[logicalIdx] === 'default';
              return (
                <AnswerButton
                  key={displayPos}
                  label={option}
                  style={styles.answerGridButton}
                  state={isPhantom ? 'phantom' : buttonStates[logicalIdx]}
                  onPress={() => handleAnswer(logicalIdx)}
                  detail={detail}
                  variant="nightmare"
                />
              );
            })}
          </View>

        </Animated.View>
      </ScrollView>

      {/* Tap-anywhere overlay when answered — outside ScrollView to avoid scroll jump */}
      {answered && !showWin && (
        <TouchableOpacity
          style={[StyleSheet.absoluteFill, { zIndex: 10 }]}
          onPress={skipToNext}
          activeOpacity={1}
        />
      )}

      {/* Fixed bottom tap hint — outside ScrollView so it never shifts layout */}
      {answered && !showWin && (
        <View style={styles.tapHintFixed} pointerEvents="none">
          <Text style={styles.tapHint}>{t('quizCommon.tapToContinue')}</Text>
        </View>
      )}

      {/* Confetti */}
      {confettiActive && (
        <ConfettiCannon
          count={150}
          origin={{ x: -10, y: 0 }}
          explosionSpeed={400}
          fallSpeed={2500}
          fadeOut
        />
      )}

      {/* Win Modal */}
      <Modal visible={showWin} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Image source={require('../../assets/avatars/evil_vanquished.png')} style={styles.modalImage} resizeMode="contain" />
            <Text style={styles.modalTitle}>{t('nightmareQuiz.winTitle')}</Text>
            <Text style={styles.modalBody}>{t('nightmareQuiz.winKing')}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 }}>
              <Image source={require('../../assets/avatars/gold_bag.png')} style={{ width: 28, height: 28 }} resizeMode="contain" />
              <Text style={styles.modalGoldLarge}>{winPrize.toLocaleString()}</Text>
            </View>
            <TouchableOpacity style={styles.primaryBtnWin} onPress={handleWinContinue}>
              <Text style={styles.primaryBtnWinText}>{t('nightmareQuiz.takeOwed')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Repeat-win Modal: the devil is not impressed the second time */}
      <Modal visible={showRepeatWin} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Image source={require('../../assets/avatars/devil_unimpressed.png')} style={styles.modalImage} resizeMode="contain" />
            <Text style={styles.modalTitle}>{t('nightmareQuiz.winRepeatTitle')}</Text>
            <Text style={styles.modalBody}>{t('nightmareQuiz.winRepeatBody')}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 }}>
              <Image source={require('../../assets/avatars/gold_bag.png')} style={{ width: 28, height: 28 }} resizeMode="contain" />
              <Text style={styles.modalGoldLarge}>{winPrize.toLocaleString()}</Text>
            </View>
            <TouchableOpacity style={styles.primaryBtnWin} onPress={handleWinContinue}>
              <Text style={styles.primaryBtnWinText}>{t('nightmareQuiz.takeOwed')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <QuitConfirmModal
        visible={showQuitModal}
        title={t('nightmareQuiz.leaveTitle')}
        message={t('quizCommon.progressLost')}
        onStay={() => { setShowQuitModal(false); onConfirmQuitRef.current = null; }}
        onQuit={() => { setShowQuitModal(false); onConfirmQuitRef.current?.(); onConfirmQuitRef.current = null; }}
      />
    </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  shakeWrapper: { flex: 1, backgroundColor: '#030000' },
  container: { flex: 1, backgroundColor: '#1a0000' },
  centered: {
    flex: 1,
    backgroundColor: '#1a0000',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: { color: '#ff4444', fontSize: 16 },
  errorText: { color: '#f44336', fontSize: 16, textAlign: 'center', padding: 24 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  progressText: { color: '#ff8888', fontWeight: 'bold', fontSize: 16 },
  elapsedTimerText: { color: '#aaa', fontSize: 13, fontWeight: '600' },
  curseBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  curseBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  curseRevealOverlay: {
    backgroundColor: '#140000',
    zIndex: 200,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: '12%',
    gap: 10,
  },
  diceStack: {
    width: 225,
    height: 225,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  diceBackground: {
    position: 'absolute',
    width: 225,
    height: 225,
    opacity: 0.9,
  },
  diceForeground: {
    width: 56,
    height: 56,
    marginTop: 100,
  },
  penaltyOverlay: { backgroundColor: '#000', justifyContent: 'flex-start', alignItems: 'center', paddingTop: '16%', zIndex: 200 }, // dice sits high so the flames don't hide the number
  penaltyRollNumber: { color: '#ff3b2f', textShadowColor: '#ff4500', textShadowRadius: 14, fontSize: 64, fontWeight: 'bold', marginVertical: 6 },
  curseRevealLabel: {
    color: '#555',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  curseRevealName: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 4,
  },
  curseRevealDesc: {
    color: '#666',
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 40,
    marginTop: 4,
  },

  // Timer
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 8,
  },
  timerBarTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#3a0000',
    borderRadius: 2,
    overflow: 'hidden',
  },
  timerBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  timerText: {
    fontSize: 12,
    fontWeight: 'bold',
    width: 26,
    textAlign: 'right',
  },

  // Scrollable content
  scrollContent: { flexGrow: 1, paddingBottom: 16, paddingTop: 10 },
  touchArea: { flex: 1, paddingHorizontal: 16 },

  shapeContainer: {
    backgroundColor: '#2a0000',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ff4444',
    marginTop: 6,
    marginBottom: 4,
  },

  flagContainer: {
    backgroundColor: '#2a0000',
    borderRadius: 16,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ff4444',
    height: 130,
    marginTop: 6,
    marginBottom: 10,
  },
  flag: { width: '100%', height: '100%' },

  questionCard: {
    backgroundColor: '#2a0000',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff4444',
    marginTop: 6,
    marginBottom: 10,
    gap: 10,
  },
  subjectFlag: { width: 70, height: 45, borderRadius: 6 },
  questionCardText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 24,
  },
  capitalQuestionTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
  },
  capitalHighlight: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 20,
  },
  speakerBtn: {
    backgroundColor: '#4a0000',
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ff4444',
  },
  speakerEmoji: {
    fontSize: 20,
  },

  prompt: {
    color: '#ff8888',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    marginTop: 10,
  },

  answers: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  answerGridButton: { width: '48%', minHeight: 84, marginVertical: 0, paddingHorizontal: 10 },

  tapHintFixed: {
    position: 'absolute',
    bottom: 28,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 11,
  },
  tapHint: {
    color: '#ff4444',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#2a0000',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderColor: '#ff4444',
  },
  modalEmoji: { fontSize: 64, marginBottom: 12 },
  modalImage: { width: 120, height: 120, marginBottom: 12 },
  modalTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  modalBody: { color: '#ff8888', fontSize: 15, textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  modalGoldLarge: { color: '#FFD700', fontSize: 32, fontWeight: 'bold' },
  
  primaryBtnLoss: {
    backgroundColor: '#ff4444',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    width: '100%',
  },
  primaryBtnWin: {
    backgroundColor: '#3a0000',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: '#8b0000',
  },
  primaryBtnText: {
    color: '#1a0000',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },
  primaryBtnWinText: {
    color: '#ff8888',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },
  rotationHint: {
    color: '#ff4444',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.7,
  },
  areaIcon: {
    fontSize: 32,
    marginBottom: 6,
  },

  backBtn: { color: '#ff4444', fontSize: 16, fontWeight: 'bold', padding: 4 },
  pauseBtn: { flexDirection: 'row', gap: 3, alignItems: 'center', padding: 6 },
  pauseIconBar: { width: 4, height: 14, backgroundColor: '#FFD700', borderRadius: 2 },
  pauseOverlay: { backgroundColor: '#0a0000', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  pauseStopIt: { width: 140, height: 140, marginBottom: 12 },
  pauseTitle: { color: '#ff4444', fontSize: 32, fontWeight: 'bold', letterSpacing: 4, marginBottom: 20, marginTop: 20 },
  resumeBtn: { borderWidth: 2, borderColor: '#ff4444', paddingHorizontal: 36, paddingVertical: 13, borderRadius: 14 },
  resumeBtnText: { color: '#ff4444', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  quitText: { color: '#8b0000', fontSize: 14, fontWeight: '600', marginTop: 28 },

  readyContainer: { flex: 1, backgroundColor: '#1a0000', justifyContent: 'flex-start', paddingTop: '14%', alignItems: 'center', paddingHorizontal: 32 }, // content high: flames rise from the bottom
  readyTitle: { color: '#ff4444', fontSize: 28, fontWeight: 'bold', letterSpacing: 3, marginBottom: 12 },
  readySubtitle: { color: '#888', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 40 },
  readyBtn: { backgroundColor: '#ff4444', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 14 },
  readyBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 1.5 },
  readyBackLink: { marginTop: 20 },
  readyBackLinkText: { color: '#8b0000', fontSize: 14 },
});
