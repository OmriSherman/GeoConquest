import { shuffledCopy } from '../lib/shuffle';
import { track } from '../lib/retention';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QuizLockPanel, { useQuizLock } from '../components/QuizLockPanel';
import Svg, { Circle, Defs, Polygon, RadialGradient, Stop } from 'react-native-svg';
import TopFallConfetti from '../components/TopFallConfetti';
import { ActivityIndicator, Animated, Easing, Dimensions, Image, Keyboard, KeyboardEvent, LayoutChangeEvent, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import { Country } from '../types';
import { useAuth } from '../context/AuthContext';
import { addQuizTabGuard } from '../lib/quizTabGuard';
import { fetchCountries, getEnglishCountries } from '../lib/countryData';
import { NameIndex, buildNameIndex, resolveGuess, suggest } from '../lib/dailyChallenge';
import { getSmartDistractors } from '../lib/questionDifficulty';
import { cfg } from '../lib/gameConfig';
import { HuntQuestion, HuntResult, answerHuntQuestion, startHuntQuestion, startPigmentHunt } from '../lib/wonders';
import { NeighbourTiles, PaletteChart, TimerBar, ZoomMap, useExpiry } from '../components/DailyChallengeViews';
import CountryShapeView, { hasCountryShape } from '../components/CountryShapeView';
import QuitConfirmModal from '../components/QuitConfirmModal';
import { XpIcon } from '../components/XpIcon';
import HuntBackdrop, { HUNT_STAGES } from '../components/HuntBackdrop';
import { t, useLocale } from '../lib/i18n';
import { playCompassBullseye, playHuntLose, playHuntWin, playPurchasedItem, playWrong } from '../lib/audio';

type Phase = 'intro' | 'interlude' | 'playing' | 'feedback' | 'over';
type Shown = 'flag' | 'capital' | 'shape' | 'palette' | 'zoom' | 'neighbours';
const OPTIONS = 6; // hard: 6 answers
// The bottom block (answer buttons / input / result) keeps ONE height for a whole question, so the picture above
// never changes size or re-centres when the answer comes in.
const BOTTOM_H_PICK = 252, BOTTOM_H_TYPED = 150;
const SUGGESTION_ROWS = 3; // suggestions float above the input, so they never move the layout
const OMNI = require('../../assets/avatars/omni_stone.png');
const OMNI_BROKEN = require('../../assets/avatars/omni_stone_broken.png');
const FRAGMENTS = [
  require('../../assets/avatars/gem_fragment1.png'), require('../../assets/avatars/gem_fragment2.png'), require('../../assets/avatars/gem_fragment3.png'),
  require('../../assets/avatars/gem_fragment4.png'), require('../../assets/avatars/gem_fragment5.png'),
];
const RAINBOW = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#4ade80', '#38bdf8', '#a78bfa'];
const ASK: Record<Shown, string> = {
  flag: 'wonders.askFlag', capital: 'wonders.askCapital', shape: 'wonders.askShape',
  palette: 'dailyChallenge.askPalette', zoom: 'dailyChallenge.askZoom', neighbours: 'dailyChallenge.askNeighbours',
};

function Shell({ stage, scrim, children, rootRef }: { stage: number; scrim?: number; children: React.ReactNode; rootRef?: React.RefObject<View | null> }) {
  return (
    <View style={s.safe} ref={rootRef} collapsable={false}>
      <HuntBackdrop stage={stage} scrim={scrim} />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>{children}</SafeAreaView>
    </View>
  );
}

/** The hunt travels: 5 stops, each covering an equal share of the questions. */
const stageOf = (q: number, total: number) => Math.min(HUNT_STAGES - 1, Math.floor(((q - 1) * HUNT_STAGES) / Math.max(1, total)));

function PulseButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });
  return (
    <Animated.View style={{ alignSelf: 'stretch', transform: [{ scale }] }}>
      <TouchableOpacity style={s.primary} disabled={disabled} onPress={onPress}>
        <Text style={s.primaryText}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

/** A 4-point glint that flashes in and out on its own rhythm. */
function Glint({ x, y, size, delay, period }: { x: number; y: number; size: number; delay: number; period: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 420, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.delay(Math.max(0, period - delay - 680)),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, delay, period]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: v,
      transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }}>
      <Svg width={size} height={size} viewBox="-10 -10 20 20">
        <Polygon points="0,-10 1.6,-1.6 10,0 1.6,1.6 0,10 -1.6,1.6 -10,0 -1.6,-1.6" fill="#fff" />
        <Circle cx={0} cy={0} r={2.2} fill="#fff" />
      </Svg>
    </Animated.View>
  );
}

/** The Omni Stone: floats with a slowly turning rainbow halo that travels with it, and glints now and then. `broken` = the shattered stone, still and unlit. */
function HeroGem({ size, broken = false }: { size: number; broken?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (broken) return;
    const bob = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    const turn = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true }));
    bob.start(); turn.start();
    return () => { bob.stop(); turn.stop(); };
  }, [v, spin, broken]);
  const halo = size * 2.6, img = size * 1.25, box = broken ? img : size * 1.9;
  const c = box / 2;
  return (
    <View style={{ width: box, height: box, alignItems: 'center', justifyContent: 'center' }}>
      {/* halo, stone and glints share one transform, so they float together */}
      <Animated.View style={{ width: box, height: box, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [4, -6] }) }] }}>
        {!broken && (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: c - halo / 2, top: c - halo / 2, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0.95] }), transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
            <Svg width={halo} height={halo} viewBox="-100 -100 200 200">
              <Defs>
                {RAINBOW.map((col, i) => (
                  <RadialGradient key={i} id={'halo' + i} cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={col} stopOpacity={0.55} />
                    <Stop offset="1" stopColor={col} stopOpacity={0} />
                  </RadialGradient>
                ))}
                <RadialGradient id="haloW" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor="#fff" stopOpacity={0.5} />
                  <Stop offset="1" stopColor="#fff" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              {RAINBOW.map((_, i) => {
                const ang = (i * 60 * Math.PI) / 180;
                return <Circle key={i} cx={Math.cos(ang) * 36} cy={Math.sin(ang) * 36} r={62} fill={`url(#halo${i})`} />;
              })}
              <Circle cx={0} cy={0} r={58} fill="url(#haloW)" />
            </Svg>
          </Animated.View>
        )}
        <Image source={broken ? OMNI_BROKEN : OMNI} style={{ width: img, height: img }} resizeMode="contain" />
        {!broken && (
          <>
            <Glint x={c - img * 0.22} y={c - img * 0.24} size={size * 0.34} delay={300} period={2600} />
            <Glint x={c + img * 0.26} y={c + img * 0.08} size={size * 0.24} delay={1400} period={2600} />
            <Glint x={c + img * 0.05} y={c + img * 0.3} size={size * 0.18} delay={2100} period={3400} />
            <Glint x={c - img * 0.32} y={c + img * 0.18} size={size * 0.2} delay={900} period={3400} />
          </>
        )}
      </Animated.View>
    </View>
  );
}

/** The big gem on the end screen: a win springs in over slowly turning golden rays; a loss is a dim, still gem. */
function Finale({ won }: { won: boolean }) {
  const pop = useRef(new Animated.Value(won ? 0 : 1)).current;
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!won) return;
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [won, pop, spin]);
  const R = won ? 130 : 70;
  return (
    <View style={{ width: R * 2, height: R * 2, alignItems: 'center', justifyContent: 'center' }}>
      {won && (
        <Animated.View style={{ position: 'absolute', opacity: pop, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
          <Svg width={R * 2} height={R * 2} viewBox="-150 -150 300 300">
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * 30 * Math.PI) / 180, b = ((i * 30 + 10) * Math.PI) / 180;
              return <Polygon key={i} points={`0,0 ${Math.cos(a) * R},${Math.sin(a) * R} ${Math.cos(b) * R},${Math.sin(b) * R}`} fill="#FFD700" opacity={0.2} />;
            })}
          </Svg>
        </Animated.View>
      )}
      <Animated.View style={{ transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }] }}>
        <HeroGem size={won ? 100 : 76} broken={!won} />
      </Animated.View>
    </View>
  );
}

/** Pigment Hunt: the endgame quiz. Server-run: 15 hard questions, one mistake ends it, a win earns one pigment. */
export default function PigmentHuntScreen({ navigation }: any) {
  const lock = useQuizLock('PigmentHunt');
  useLocale();
  const { refreshProfile } = useAuth();
  const [phase, setPhase] = useState<Phase>('intro');
  const [countries, setCountries] = useState<Country[]>([]);
  const [index, setIndex] = useState<NameIndex[]>([]);
  const [question, setQuestion] = useState<HuntQuestion | null>(null);
  const [kind, setKind] = useState<Shown>('flag'); // what is actually drawn (capital/shape fall back to flag when the data is missing)
  const [options, setOptions] = useState<Country[]>([]);
  const [startAt, setStartAt] = useState(0);
  const [result, setResult] = useState<HuntResult | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<NameIndex | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [box, setBox] = useState({ w: 300, h: 300 });
  const [kbHeight, setKbHeight] = useState(0);
  const [kbPad, setKbPad] = useState(0);
  const [askAgain, setAskAgain] = useState(false);
  useEffect(() => {
    if (phase !== 'over' || !result) return;
    if (result.won) { playHuntWin(); void refreshProfile().catch(() => {}); } else playHuntLose();
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const sent = useRef(false);

  const limitMs = cfg('wonders.hunt_time', 20) * 1000;
  const cost = cfg('wonders.hunt_tickets', 30);
  const total = question?.total ?? cfg('wonders.hunt_questions', 15);

  // Same keyboard handling as the Daily Challenge: keep the input above the keyboard ourselves,
  // padding only by what the system has not already shrunk the screen by.
  useEffect(() => {
    fetchCountries().then((list) => { setCountries(list); setIndex(buildNameIndex(list, getEnglishCountries())); }).catch(() => {});
    const show = Keyboard.addListener('keyboardDidShow', (e: KeyboardEvent) => { kbTop.current = e.endCoordinates.screenY; kbH.current = e.endCoordinates.height; setKbHeight(e.endCoordinates.height); setTimeout(fitInput, 60); });
    const hide = Keyboard.addListener('keyboardDidHide', () => { kbTop.current = 0; setKbHeight(0); });
    return () => { show.remove(); hide.remove(); };
  }, []);
  // Measure instead of calculate: after the keyboard opens, compare the input row's bottom edge with the keyboard's top edge
  // (same window coordinates) and nudge the padding until the row sits just above the keyboard. Layout changes re-run it, so it converges.
  const inputRowRef = useRef<View>(null);
  const kbTop = useRef(0);
  const kbH = useRef(0);
  const rootRef = useRef<View>(null);
  const fitInput = useCallback(() => {
    if (!kbTop.current) return;
    rootRef.current?.measureInWindow((_rx, rootY) => {
      inputRowRef.current?.measureInWindow((_x, y, _w, h) => {
        if (!kbTop.current || !h) return;
        // the root starts at the physical top of the screen, so (y - rootY) is in screen coordinates like the keyboard's.
        // Take the higher of the two keyboard-top estimates so the row errs on the visible side.
        const top = Math.min(kbTop.current, Dimensions.get('screen').height - kbH.current);
        const gap = top - (y - rootY + h);   // >0: room above the keyboard, <0: hidden behind it
        if (Math.abs(gap - 10) > 3) setKbPad((p) => Math.max(0, Math.round(p + 10 - gap)));
      });
    });
  }, []);
  useEffect(() => { if (kbHeight === 0) setKbPad(0); }, [kbHeight]);

  const nameOf = useCallback((cca2: string) => countries.find((c) => c.cca2 === cca2)?.name ?? cca2, [countries]);

  const beginQuestion = async () => {
    setBusy(true); setMsg('');
    try {
      const q = await startHuntQuestion();
      let k: Shown = q.kind;
      const target = countries.find((c) => c.cca2 === q.cca2);
      let opts: Country[] = [];
      if (k === 'flag' || k === 'capital' || k === 'shape') {
        if (!target) throw new Error(t('wonders.error'));
        if (k === 'capital' && !target.capital) k = 'flag';
        if (k === 'shape' && !hasCountryShape(target.cca2)) k = 'flag';
        const pool = k === 'shape' ? countries.filter((c) => hasCountryShape(c.cca2)) : countries;
        opts = shuffledCopy([...getSmartDistractors(target, pool, 8, OPTIONS - 1), target]);
      }
      sent.current = false; setText(''); setPicked(null); setResult(null); setTimedOut(false);
      setKind(k); setOptions(opts); setQuestion(q);
      setStartAt(Date.now() - (limitMs - q.remaining_ms));
      setPhase('playing');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : t('wonders.error')); setPhase('intro');
    } finally { setBusy(false); }
  };

  const enter = async () => {
    if (busy) return;
    setBusy(true); setMsg('');
    try { const r = await startPigmentHunt(); if (!r.resumed) { track('quiz_start',{mode:'PigmentHunt'}); playPurchasedItem(); } void refreshProfile().catch(() => {}); } catch (e) {
      setMsg(e instanceof Error ? e.message : t('wonders.error')); setBusy(false); return;
    }
    setBusy(false);
    await beginQuestion();
  };

  const submit = useCallback(async (guess: string | null) => {
    if (sent.current || !question) return;
    sent.current = true; setBusy(true);
    try {
      const r = await answerHuntQuestion(guess);
      if (r.done) track('quiz_finish',{mode:'PigmentHunt'});
      setResult(r); setPhase('feedback');
      void Haptics.notificationAsync(r.correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
      if (r.correct) playCompassBullseye(); else playWrong();
    } catch (e) {
      sent.current = false; setMsg(e instanceof Error ? e.message : t('wonders.error'));
    } finally { setBusy(false); }
  }, [question]);

  // when the clock runs out, whatever country the text names is the guess (typed questions only)
  const textRef = useRef({ text, picked }); textRef.current = { text, picked };
  const typed = kind === 'palette' || kind === 'zoom' || kind === 'neighbours';
  useExpiry(phase === 'playing', startAt, limitMs, () => {
    setTimedOut(true);
    const g = typed ? (textRef.current.picked ?? resolveGuess(index, textRef.current.text)) : null;
    void submit(g ? g.cca2 : null);
  });

  const lockIn = () => {
    const g = picked ?? resolveGuess(index, text);
    if (!g) { setMsg(t('dailyChallenge.pickFromList')); return; }
    void submit(g.cca2);
  };

  // Tab presses and the back arrow during a run: leaving counts as a miss, so ask first.
  const inRun = (phase === 'playing' || phase === 'interlude' || (phase === 'feedback' && !!result && !result.done));
  const inRunRef = useRef(inRun); inRunRef.current = inRun;
  const [showQuit, setShowQuit] = useState(false);
  const allowLeaveRef = useRef(false);
  const onConfirmQuitRef = useRef<(() => void) | null>(null);
  useFocusEffect(useCallback(() => {
    const parent = navigation.getParent();
    if (!parent) return;
    return addQuizTabGuard((e) => {
      if (!inRunRef.current) return;
      e.preventDefault();
      onConfirmQuitRef.current = () => { allowLeaveRef.current = true; navigation.popToTop(); if (e.tabName && e.tabName !== 'Quizzes') (parent as any).navigate(e.tabName); };
      setShowQuit(true);
    });
  }, [navigation]));
  // header back arrow, Android back button and swipe gestures all end up here
  useEffect(() => navigation.addListener('beforeRemove', (e: any) => {
    if (allowLeaveRef.current || !inRunRef.current) return;
    e.preventDefault();
    onConfirmQuitRef.current = () => { allowLeaveRef.current = true; navigation.dispatch(e.data.action); };
    setShowQuit(true);
  }), [navigation]);
  const modal = (
    <QuitConfirmModal
      visible={showQuit}
      title={t('wonders.huntLeave')}
      message={t('wonders.huntLeaveBody')}
      onStay={() => { setShowQuit(false); onConfirmQuitRef.current = null; }}
      onQuit={() => { setShowQuit(false); onConfirmQuitRef.current?.(); onConfirmQuitRef.current = null; }}
    />
  );
  const useGemNow = () => { allowLeaveRef.current = true; navigation.popToTop(); navigation.getParent()?.navigate('Passport', { tab: 'main' }); };

  const suggestions = useMemo(() => (picked ? [] : suggest(index, text).slice(0, SUGGESTION_ROWS)), [index, text, picked]);
  const stage = question ? stageOf(question.q, total) : 0;

  const header = (
    <View style={s.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel={t('quizCommon.goBack')}><Ionicons name="close" size={26} color="#fff" /></TouchableOpacity>
      <Text style={s.title}>{t('wonders.huntTitle')}</Text>
    </View>
  );

  // ── Start screen ──
  if (phase === 'intro') {
    return (
      <Shell stage={4} scrim={0.3} >
        {header}
        <ScrollView contentContainerStyle={[s.body, { justifyContent: 'space-evenly' }]}>
          <HeroGem size={80} />
          <Text style={s.big}>{t('wonders.huntTitle')}</Text>
          <Text style={s.tagline}>{t('wonders.huntTagline')}</Text>

          <View style={s.route}>
            {Array.from({ length: HUNT_STAGES }, (_, i) => (
              <React.Fragment key={i}>
                {i > 0 && <View style={s.routeLine} />}
                <View style={s.routeStop}>
                  <Image source={FRAGMENTS[i]} style={{ width: 34, height: 34 }} resizeMode="contain" />
                  <Text style={s.routeName} numberOfLines={1} adjustsFontSizeToFit>{t('wonders.stage' + i)}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          <View style={s.chips}>
            <View style={s.chip}><Ionicons name="help-circle" size={16} color="#FFD700" /><Text style={s.chipText}>{t('wonders.huntChipQ', { n: cfg('wonders.hunt_questions', 15) })}</Text></View>
            <View style={s.chip}><Ionicons name="timer" size={16} color="#FFD700" /><Text style={s.chipText}>{t('wonders.huntChipT', { s: cfg('wonders.hunt_time', 20) })}</Text></View>
            <View style={s.chip}><Ionicons name="skull" size={16} color="#ff8a8a" /><Text style={s.chipText}>{t('wonders.huntChipLife')}</Text></View>
          </View>

          <Text style={s.sub}>{t('wonders.huntIntro', { n: cfg('wonders.hunt_questions', 15) })}</Text>
          {!!msg && <Text style={s.err}>{msg}</Text>}
          {busy ? <ActivityIndicator color="#FFD700" /> : (lock.locked ? <QuizLockPanel lock={lock} /> : <PulseButton label={t('wonders.huntEnter')} onPress={() => void enter()} />)}
        </ScrollView>
      {modal}</Shell>
    );
  }

  // ── Before the last three (the Daily Challenge types): nothing is running on the server clock yet ──
  if (phase === 'interlude') {
    return (
      <Shell stage={HUNT_STAGES - 1} scrim={0.45} >
        {header}
        <View style={s.body}>
          <HeroGem size={80} />
          <Text style={s.big}>{t('wonders.huntFinalTitle')}</Text>
          <Text style={s.sub}>{t('wonders.huntFinalBody')}</Text>
          <PulseButton label={t('wonders.huntFinalGo')} onPress={() => void beginQuestion()} disabled={busy} />
        </View>
      {modal}</Shell>
    );
  }

  // ── End screen ──
  if (phase === 'over' && result) {
    return (
      <Shell stage={result.won ? 4 : stage}>
        {header}
        {result.won && <TopFallConfetti />}
        <View style={[s.body, { flex: 1, justifyContent: 'space-evenly' }]}>
          <Finale won={result.won} />
          <Text style={[s.finaleTitle, !result.won && { color: '#fff' }]}>{result.won ? t('wonders.huntWonTitle') : t('wonders.huntLostTitle')}</Text>
          <Text style={s.sub}>{result.won ? t('wonders.huntWonSub') : t('wonders.huntLostSub')}</Text>
          {result.won && !!result.xp && <View style={s.xpChip}><Text style={s.xpText}>+{result.xp.toLocaleString()}</Text><XpIcon size={20} /></View>}
          {result.won ? (
            <>
              <TouchableOpacity style={s.primary} onPress={useGemNow}><Text style={s.primaryText}>{t('wonders.huntUse')}</Text></TouchableOpacity>
              <TouchableOpacity style={s.secondary} onPress={() => { allowLeaveRef.current = true; navigation.popToTop(); }}><Text style={s.secondaryText}>{t('wonders.huntBackQuizzes')}</Text></TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={s.primary} onPress={() => (cfg('wonders.test_mode', 0) === 1 ? (setQuestion(null), setResult(null), setMsg(''), setPhase('intro')) : setAskAgain(true))}><Text style={s.primaryText}>{t('wonders.huntTryAgain')}</Text></TouchableOpacity>
              <TouchableOpacity style={s.secondary} onPress={() => { allowLeaveRef.current = true; navigation.popToTop(); }}><Text style={s.secondaryText}>{t('wonders.huntBackQuizzes')}</Text></TouchableOpacity>
            </>
          )}
        </View>
        <Modal visible={askAgain} transparent animationType="fade" onRequestClose={() => setAskAgain(false)}>
          <View style={s.againOverlay}>
            <View style={s.againCard}>
              <Image source={OMNI} style={{ width: 64, height: 64 }} resizeMode="contain" />
              <Text style={s.againTitle}>{t('wonders.huntAgainTitle')}</Text>
              <Text style={s.againBody}>{t('wonders.huntAgainBody', { n: cost })}</Text>
              <TouchableOpacity style={s.primary} onPress={() => { setAskAgain(false); setQuestion(null); setResult(null); setMsg(''); setPhase('intro'); }}><Text style={s.primaryText}>{t('wonders.huntAgainGo', { n: cost })}</Text></TouchableOpacity>
              <TouchableOpacity style={s.secondary} onPress={() => setAskAgain(false)}><Text style={s.secondaryText}>{t('wonders.huntAgainNo')}</Text></TouchableOpacity>
            </View>
          </View>
        </Modal>
      {modal}</Shell>
    );
  }

  if (!question) return <Shell stage={0} >{header}<ActivityIndicator style={{ marginTop: 60 }} color="#e0457b" />{modal}</Shell>;

  // ── Question ──
  const playing = phase === 'playing';
  const target = question.cca2 ? countries.find((c) => c.cca2 === question.cca2) : undefined;
  const compact = kbHeight > 0 && playing;
  const side = Math.max(120, Math.min(300, box.w - 8, box.h - (kind === 'palette' ? 44 : 0)));
  const ask = kind === 'capital' ? t(ASK.capital, { capital: target?.capital ?? '' }) : t(ASK[kind]);
  const lastQ = result ? (result.correct ? result.current : result.current - 1) : question.q - 1;

  return (
    <Shell stage={stage} rootRef={rootRef}>
      {header}
      <View style={{ flex: 1, paddingBottom: kbPad }}>
        <View style={s.top}>
          <View style={s.gems}>
            {Array.from({ length: total }, (_, i) => (
              <Image key={i} source={FRAGMENTS[stageOf(i + 1, total)]} resizeMode="contain"
                style={{ width: i + 1 === question.q ? 24 : 18, height: i + 1 === question.q ? 24 : 18, opacity: i + 1 > Math.max(lastQ, question.q) ? 0.25 : 1 }} />
            ))}
          </View>
          {!compact && <Text style={s.stage}>{t('wonders.huntQ', { n: question.q, total })} · {t('wonders.stage' + stage)}</Text>}
          <TimerBar active={playing} startAt={startAt} limitMs={limitMs} />
          {!compact && <View style={s.askBox}><Text style={s.ask}>{ask}</Text></View>}
          {typed && !!question.region && <Text style={s.regionChip}>{t('dailyChallenge.hintRegion', { region: t('dailyChallenge.region.' + question.region) })}</Text>}
        </View>

        <View style={s.visual} onLayout={(e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
          {kind === 'flag' && !!target?.flagUrl && <Image source={{ uri: target.flagUrl }} style={{ width: Math.min(box.w - 24, 300), height: Math.min(box.h - 8, 200) }} resizeMode="contain" />}
          {kind === 'capital' && <View style={s.askBox}><Text style={s.capital}>{target?.capital}</Text></View>}
          {kind === 'shape' && question.cca2 && <CountryShapeView countryCode={question.cca2} height={Math.max(120, Math.min(220, box.h - 8))} color="#FFD700" />}
          {kind === 'palette' && question.cca2 && <PaletteChart cca2={question.cca2} size={side} legend={!compact} />}
          {kind === 'zoom' && question.cca2 && <ZoomMap cca2={question.cca2} seed={question.seed} active={playing} startAt={startAt} limitMs={limitMs} size={side} doneAt={1} />}
          {kind === 'neighbours' && question.shown && (
            <NeighbourTiles shown={question.shown} variant={question.variant ?? 'shape'} countries={countries}
              tile={Math.max(56, Math.min(104, Math.floor((box.h - 10) / 2), Math.floor((box.w - 20) / 3)))} />
          )}
        </View>

        {playing && !typed && (
          <View style={[s.options, { height: BOTTOM_H_PICK }]}>
            {options.map((o) => (
              <TouchableOpacity key={o.cca2} style={s.option} disabled={busy} onPress={() => void submit(o.cca2)}>
                <Text style={s.optionText} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75}>{o.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {playing && typed && (
          <View style={[s.footer, s.footerFixed, { height: BOTTOM_H_TYPED }]}>
            {!!msg && <Text style={s.hint}>{msg}</Text>}
            <View>
            <View style={s.suggestBox} pointerEvents="box-none">
              {suggestions.map((sg) => (
                <TouchableOpacity key={sg.cca2} style={s.suggestion} onPress={() => { setPicked(sg); setText(sg.label); setMsg(''); }}>
                  <Text style={s.suggestionText} numberOfLines={1}>{sg.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View ref={inputRowRef} collapsable={false} onLayout={fitInput} style={s.inputRow}>
              <TextInput style={s.input} value={text} placeholder={t('dailyChallenge.typeCountry')} placeholderTextColor="#777"
                autoCorrect={false} autoCapitalize="none" editable={!busy}
                onChangeText={(v) => { setText(v); setPicked(null); setMsg(''); }} onSubmitEditing={lockIn} returnKeyType="done" />
              <TouchableOpacity style={[s.lockBtn, busy && { opacity: 0.6 }]} disabled={busy} onPress={lockIn} accessibilityLabel={t('dailyChallenge.lockIn')}>
                <Ionicons name="checkmark" size={26} color="#1a1a2e" />
              </TouchableOpacity>
            </View>
            </View>
          </View>
        )}

        {!playing && result && (
          <View style={[s.footer, { height: typed ? BOTTOM_H_TYPED : BOTTOM_H_PICK, justifyContent: 'center' }]}>
            <Text style={[s.big, { color: result.correct ? '#6EE7A8' : '#ff8a8a', textAlign: 'center' }]}>
              {result.correct ? t('dailyChallenge.correct') : timedOut ? t('dailyChallenge.timeUp') : t('dailyChallenge.wrong')}
            </Text>
            <Text style={s.small}>{t('dailyChallenge.answerWas', { name: nameOf(result.answer) })}</Text>
            <TouchableOpacity style={s.primary} onPress={() => (result.done ? setPhase('over') : result.current + 1 === result.total - 2 ? setPhase('interlude') : void beginQuestion())}>
              <Text style={s.primaryText}>{result.done ? t('dailyChallenge.finish') : t('dailyChallenge.next')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    {modal}</Shell>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#07041a' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  title: { color: '#fff', fontSize: 18, fontWeight: '800' },
  body: { padding: 20, alignItems: 'center', gap: 14, flexGrow: 1, justifyContent: 'center' },
  finaleTitle: { color: '#FFD700', fontSize: 34, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  score: { color: '#fff', fontSize: 22, fontWeight: '800' },
  secondary: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: 12 },
  secondaryText: { color: '#cbd0e8', fontSize: 15, fontWeight: '700' },
  kicker: { color: '#e0457b', fontSize: 12, fontWeight: '900', letterSpacing: 3, marginTop: -4 },
  big: { color: '#fff', fontSize: 28, fontWeight: '900', textAlign: 'center' },
  tagline: { color: '#ffd9a8', fontSize: 15, fontStyle: 'italic', textAlign: 'center' },
  sub: { color: '#dfe3ff', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  small: { color: '#cbd0e8', fontSize: 13, textAlign: 'center' },
  route: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', justifyContent: 'center', marginVertical: 4 },
  routeStop: { alignItems: 'center', width: 58, gap: 3 },
  routeName: { color: '#fff', fontSize: 11, fontWeight: '700', width: 58, textAlign: 'center' },
  routeLine: { height: 2, flex: 1, minWidth: 4, backgroundColor: 'rgba(255,255,255,0.35)', marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(10,8,30,0.7)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  chipText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  costRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cost: { color: '#FFD700', fontSize: 17, fontWeight: '800' },
  err: { color: '#ff8a8a', textAlign: 'center' },
  againOverlay: { flex: 1, backgroundColor: 'rgba(5,4,20,0.82)', justifyContent: 'center', padding: 28 },
  againCard: { backgroundColor: '#1a0f3a', borderRadius: 22, borderWidth: 1.5, borderColor: '#e0457b', padding: 22, alignItems: 'center', gap: 10 },
  againTitle: { color: '#fff', fontSize: 22, fontWeight: '900', textAlign: 'center' },
  againBody: { color: '#c9b8ff', fontSize: 15, textAlign: 'center', lineHeight: 21, marginBottom: 6 },
  xpChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(110,231,168,0.5)', backgroundColor: 'rgba(110,231,168,0.1)' },
  xpText: { color: '#6ee7a8', fontSize: 15, fontWeight: '800' },
  primary: { backgroundColor: '#FFD700', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, alignSelf: 'stretch', alignItems: 'center', marginTop: 6 },
  primaryText: { color: '#1a1a2e', fontSize: 16, fontWeight: '800' },
  top: { paddingHorizontal: 16, gap: 8, paddingBottom: 6 },
  gems: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
  stage: { color: '#ffd9a8', fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  askBox: { backgroundColor: 'rgba(8,6,26,0.62)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  ask: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  visual: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  capital: { color: '#FFD700', fontSize: 30, fontWeight: '900', textAlign: 'center' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12, paddingBottom: 18, justifyContent: 'center', alignContent: 'center' },
  option: { width: '48%', backgroundColor: 'rgba(16,12,44,0.84)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', paddingVertical: 8, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', minHeight: 68 },
  optionText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  footer: { zIndex: 10, elevation: 10, paddingHorizontal: 16, paddingBottom: 10, paddingTop: 6, gap: 6, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(8,6,26,0.9)' },
  footerFixed: { justifyContent: 'flex-end', backgroundColor: 'transparent', borderTopWidth: 0 },
  suggestBox: { position: 'absolute', left: 0, right: 0, bottom: '100%', paddingBottom: 4, justifyContent: 'flex-end' },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#1a1a2e', borderRadius: 12, borderWidth: 1, borderColor: '#3a3a6e', color: '#fff', fontSize: 17, paddingHorizontal: 14, paddingVertical: 12 },
  lockBtn: { width: 50, height: 50, borderRadius: 12, backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center' },
  suggestion: { backgroundColor: '#22223a', height: 38, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, marginTop: 4 },
  suggestionText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  regionChip: { alignSelf: 'center', color: '#FFD700', fontSize: 13, fontWeight: '800', backgroundColor: 'rgba(42,36,16,0.85)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  hint: { color: '#ffb45e', fontSize: 12, textAlign: 'center' },
});
