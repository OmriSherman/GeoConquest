import { track } from '../lib/retention';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import GoldCoinIcon from '../components/GoldCoinIcon';
import { XpIcon } from '../components/XpIcon';
import { ActivityIndicator, Animated, Image, Keyboard, LayoutChangeEvent, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import * as Haptics from 'expo-haptics';
import { Country, RootStackParamList } from '../types';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { fetchCountries, getEnglishCountries } from '../lib/countryData';
import {
  DcAnswerResult, DcHint, DcKind, DcQuestion, DcStatus, KIND_IMAGE, NameIndex, answerDcQuestion, buildNameIndex, fetchDcStatus, getDcHint, resolveGuess, shareText, startDcQuestion, suggest,
} from '../lib/dailyChallenge';
import { formatCountdown } from '../lib/dailyQuests';
import { NeighbourTiles, PaletteChart, TimerBar, ZoomMap, useExpiry } from '../components/DailyChallengeViews';
import { t, useLocale } from '../lib/i18n';
import { playCompassBullseye, playVictory, playWrong } from '../lib/audio';

type Props = { navigation: StackNavigationProp<RootStackParamList, 'DailyChallenge'> };
type Phase = 'loading' | 'error' | 'locked' | 'intro' | 'playing' | 'feedback' | 'summary';

const ASK: Record<DcKind, string> = { palette: 'askPalette', zoom: 'askZoom', neighbours: 'askNeighbours' };
const SUGGESTION_ROWS = 3; // suggestions float above the input, so they never move the layout
const DC_GOLD = 200, DC_XP = 100, HINT_PCT = 20; // mirror game_config dc.gold.max / dc.xp.max / dc.hint_penalty // mirror game_config dc.gold.correct / dc.xp.correct (display only; the server decides)

function ResultIcon({ q, size = 24 }: { q: { status: string; correct?: boolean }; size?: number }) {
  if (q.status !== 'answered') return <Ionicons name="ellipse-outline" size={size} color="#5b6088" />;
  return q.correct ? <Ionicons name="checkmark-circle" size={size} color="#6EE7A8" /> : <Ionicons name="close-circle" size={size} color="#ff8a8a" />;
}

function Ticket({ n, size = 20 }: { n: number; size?: number }) {
  return <Image source={require('../../assets/avatars/raffle_ticket.png')} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel={`${n}`} />;
}

function RewardRow({ gold, xp }: { gold: number; xp: number }) {
  return (
    <View style={styles.ticketRow}>
      <GoldCoinIcon size={18} /><Text style={styles.reward}>+{gold}</Text>
      <XpIcon size={16} /><Text style={styles.reward}>+{xp}</Text>
    </View>
  );
}

/** Start button that gently pulses so it draws the eye. */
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
      <TouchableOpacity style={styles.primary} disabled={disabled} onPress={onPress}>
        <Text style={styles.primaryText}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function Streak({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <View style={styles.streakRow}>
      <Image source={require('../../assets/avatars/flame.png')} style={{ width: 22, height: 22 }} resizeMode="contain" />
      <Text style={styles.streak}>{t('dailyChallenge.streak', { n })}</Text>
    </View>
  );
}

export default function DailyChallengeScreen({ navigation }: Props) {
  useLocale();
  const { profile, refreshProfile } = useAuth();
  const [phase, setPhase] = useState<Phase>('loading');
  const [status, setStatus] = useState<DcStatus | null>(null);
  const [question, setQuestion] = useState<DcQuestion | null>(null);
  const [startAt, setStartAt] = useState(0);
  const [result, setResult] = useState<DcAnswerResult | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [index, setIndex] = useState<NameIndex[]>([]);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<NameIndex | null>(null);
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const shareCard = useRef<View>(null);
  const sharing = useRef(false);
  async function shareResult() {
    if (!status || sharing.current) return;
    sharing.current = true;
    try {
      let uri: string | undefined;
      try {
        const Sharing = require('expo-sharing');
        if (shareCard.current && await Sharing.isAvailableAsync()) {
          uri = await require('react-native-view-shot').captureRef(shareCard, {format:'png',width:1080,height:1350});
        }
      } catch { /* Text fallback for clients without the native modules. */ }
      if (uri) await require('expo-sharing').shareAsync(uri, {mimeType:'image/png',dialogTitle:t('dailyChallenge.share')});
      else await Share.share({message:shareText(status)});
    } finally { sharing.current = false; }
  }
  const sent = useRef(false);
  const [hintInfo, setHintInfo] = useState<DcHint | null>(null);
  const [box, setBox] = useState({ w: 300, h: 300 });
  const [kbHeight, setKbHeight] = useState(0);
  const rootH = useRef({ full: 0, now: 0 });
  const [kbPad, setKbPad] = useState(0);

  // Keep the input above the keyboard ourselves: only pad by what the system has not already shrunk the screen by.
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => setKbHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKbHeight(0));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const onRootLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    rootH.current.now = h; rootH.current.full = Math.max(rootH.current.full, h);
  };
  useEffect(() => {
    const shrunk = rootH.current.full - rootH.current.now;
    setKbPad(kbHeight > 0 ? Math.max(0, kbHeight - Math.max(0, shrunk)) : 0);
  }, [kbHeight, box.h]);

  const load = useCallback(async () => {
    setPhase('loading');
    try {
      const [s, list] = await Promise.all([fetchDcStatus(), fetchCountries()]);
      setCountries(list); setIndex(buildNameIndex(list, getEnglishCountries()));
      setStatus(s); setPhase(s.done ? 'summary' : s.locked ? 'locked' : 'intro');
    } catch { setPhase('error'); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const limitMs = (status?.time_limit ?? 20) * 1000;
  const nextQ = status?.questions.find((q) => q.status === 'pending')?.q ?? 1;
  const nameOf = useCallback((cca2: string) => countries.find((c) => c.cca2 === cca2)?.name ?? cca2, [countries]);

  const begin = async (q: number) => {
    setBusy(true);
    try {
      const data = await startDcQuestion(q);
      if (q === 1) track('quiz_start',{mode:'DailyChallenge'});
      sent.current = false; setText(''); setPicked(null); setHint(''); setResult(null); setTimedOut(false); setHintInfo(null);
      if ((data.hints ?? 0) > 0) void getDcHint(q, data.hints!).then(setHintInfo).catch(() => {});
      setStartAt(Date.now() - (limitMs - data.remaining_ms));
      setQuestion(data); setPhase('playing');
    } catch (e: any) {
      if (String(e?.message).includes('DC_WEEKLY_LOCK')) void load(); else setPhase('error');
    } finally { setBusy(false); }
  };

  const submit = useCallback(async (guess: string | null) => {
    if (sent.current || !question) return;
    sent.current = true; setBusy(true);
    try {
      const r = await answerDcQuestion(question.q, guess);
      if (r.done) track('quiz_finish',{mode:'DailyChallenge'});
      setResult(r); setPhase('feedback');
      void Haptics.notificationAsync(r.correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
      if (r.correct) playCompassBullseye(); else playWrong();
      void refreshProfile().catch(() => {});
    } catch { sent.current = false; setPhase('error'); } finally { setBusy(false); }
  }, [question, refreshProfile]);

  // when the clock runs out, whatever country the text names is the guess
  const textRef = useRef({ text, picked }); textRef.current = { text, picked };
  useExpiry(phase === 'playing', startAt, limitMs, () => {
    const g = textRef.current.picked ?? resolveGuess(index, textRef.current.text);
    setTimedOut(true);
    void submit(g ? g.cca2 : null);
  });

  const askHint = async () => {
    if (!question || busy || phase !== 'playing') return;
    const level = Math.min(2, (hintInfo?.level ?? 0) + 1);
    if (level === hintInfo?.level) return;
    try { setHintInfo(await getDcHint(question.q, level)); } catch { setHint(t('dailyChallenge.loadError')); }
  };

  const lockIn = () => {
    const g = picked ?? resolveGuess(index, text);
    if (!g) { setHint(t('dailyChallenge.pickFromList')); return; }
    void submit(g.cca2);
  };

  const afterFeedback = async () => {
    if (result?.done) { playVictory(); const s = await fetchDcStatus().catch(() => null); if (s) setStatus(s); setPhase('summary'); return; }
    await begin((question?.q ?? 0) + 1);
  };

  // Testing only (needs game_config dc.dev_reset = 1): wipe today's runs and re-roll the questions.
  const devReset = async () => {
    const { error } = await supabase.rpc('dev_reset_daily_challenge');
    if (error) { setHint(error.message); return; }
    await load();
  };

  const suggestions = useMemo(() => (picked ? [] : suggest(index, text).slice(0, SUGGESTION_ROWS)), [index, text, picked]);

  const canHint = phase === 'playing' && (hintInfo?.level ?? 0) < 2;
  const header = (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel={t('quizCommon.goBack')}><Ionicons name="close" size={26} color="#fff" /></TouchableOpacity>
      <Text style={[styles.title, { flex: 1 }]}>{t('dailyChallenge.title')}</Text>
      {phase === 'playing' && (
        <TouchableOpacity style={[styles.hintBtn, !canHint && { opacity: 0.4 }]} disabled={!canHint} onPress={() => void askHint()}
          accessibilityLabel={t('dailyChallenge.hint')}>
          <Ionicons name="bulb" size={18} color="#FFD700" />
          <Text style={styles.hintBtnText}>{t('dailyChallenge.hint')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
  const hintLines = hintInfo ? [
    hintInfo.region ? t('dailyChallenge.hintRegion', { region: t(`dailyChallenge.region.${hintInfo.region}`) }) : null,
    hintInfo.cca2 ? t('dailyChallenge.hintLetter', { letter: Array.from(nameOf(hintInfo.cca2))[0]?.toLocaleUpperCase() ?? '?' }) : null,
  ].filter(Boolean) as string[] : [];
  const devButton = __DEV__ ? (
    <TouchableOpacity onPress={() => void devReset()} style={styles.devBtn}><Text style={styles.devText}>DEV: reset today and replay</Text></TouchableOpacity>
  ) : null;

  if (phase === 'loading') return <SafeAreaView style={styles.safe}>{header}<ActivityIndicator style={{ marginTop: 60 }} color="#FFD700" /></SafeAreaView>;
  if (phase === 'error') return (
    <SafeAreaView style={styles.safe}>{header}
      <Text style={styles.err}>{t('dailyChallenge.loadError')}</Text>
      <TouchableOpacity style={[styles.primary, { marginHorizontal: 24 }]} onPress={() => void load()}><Text style={styles.primaryText}>{t('dailyChallenge.retry')}</Text></TouchableOpacity>
    </SafeAreaView>
  );

  const goPremium = () => navigation.navigate('Premium');
  const levelMult = status?.level_mult ?? 1;

  if (phase === 'locked' && status) return (
    <SafeAreaView style={styles.safe}>{header}
      <ScrollView contentContainerStyle={styles.body}>
        <Image source={require('../../assets/avatars/conqueror.png')} style={{ width: 96, height: 96 }} resizeMode="contain" />
        <Text style={styles.bigTitle}>{t('dailyChallenge.lockedTitle')}</Text>
        <Text style={styles.sub}>{t('dailyChallenge.lockedBody', { time: formatCountdown(status.next_free_in ?? 0) })}</Text>
        <PulseButton onPress={goPremium} label={t('dailyChallenge.goConqueror')} />
      </ScrollView>
    </SafeAreaView>
  );

  if (phase === 'intro' && status) {
    const answered = status.questions.filter((q) => q.status === 'answered').length;
    const mult = (profile?.is_conquerer ? 2 : 1) * levelMult;
    return (
      <SafeAreaView style={styles.safe}>{header}
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.sub}>{t('dailyChallenge.subtitle')}</Text>
          {status.questions.map((q) => (
            <View key={q.q} style={styles.introRow}>
              <View style={styles.kindBox}><Image source={KIND_IMAGE[q.kind]} style={styles.kindImg} resizeMode="contain" /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.introTitle}>{t(`dailyChallenge.${q.kind}`)}</Text>
                <Text style={styles.introDesc}>{t(`dailyChallenge.${ASK[q.kind]}`)}</Text>
                <View style={styles.introReward}>
                  <GoldCoinIcon size={13} /><Text style={styles.introRewardText}>{Math.round(DC_GOLD * mult)}</Text>
                  <XpIcon size={11} /><Text style={styles.introRewardText}>{Math.round(DC_XP * mult)}</Text>
                  <Text style={styles.introRewardCap}>{t('dailyChallenge.perCorrect')}</Text>
                </View>
              </View>
            </View>
          ))}
          <View style={styles.ticketRow}>
            <Text style={styles.small}>{t('dailyChallenge.ticketPromo')}</Text>
            <Text style={styles.reward}>+{status.ticket_bonus}</Text><Ticket n={status.ticket_bonus} />
          </View>
          <Text style={styles.small}>{t('dailyChallenge.hintCost', { pct: HINT_PCT })}</Text>
          {levelMult > 1 && <Text style={styles.small}>{t('dailyChallenge.levelBonus', { n: levelMult })}</Text>}
          {status.weekly_limit && <Text style={styles.small}>{t('dailyChallenge.weeklyNote')}</Text>}
          <Streak n={status.streak} />
          <PulseButton disabled={busy} onPress={() => void begin(nextQ)} label={answered > 0 ? t('dailyChallenge.resume') : t('dailyChallenge.start')} />
          {answered > 0 && devButton}
          {!!hint && <Text style={styles.hint}>{hint}</Text>}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (phase === 'summary' && status) {
    return (
      <SafeAreaView style={styles.safe}>{header}
        <View ref={shareCard} collapsable={false} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{position:'absolute',left:-2000,width:360,height:450,backgroundColor:'#0A0A20',padding:16}}>
          <View style={{flex:1,alignItems:'center',justifyContent:'space-evenly',borderRadius:24,borderWidth:2,borderColor:'#FFD700',backgroundColor:'#191934',padding:16}}>
            <Text style={{color:'#FFD700',fontSize:17,fontWeight:'900',letterSpacing:2}}>GEOCONQUEST</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={{color:'white',fontSize:24,fontWeight:'800'}}>{t('dailyChallenge.title')}</Text>
            <Text style={{color:'#B7B6DF',fontSize:15}}>{status.day}</Text>
            <Text style={{color:'#FFD700',fontSize:78,fontWeight:'900'}}>{status.correct}/3</Text>
            {status.questions.map(q => (
              <View key={q.q} style={{flexDirection:'row',alignItems:'center',gap:12,width:'100%',padding:9,backgroundColor:'#0D1027',borderRadius:12}}>
                <Image source={KIND_IMAGE[q.kind]} style={{width:30,height:30}} resizeMode="contain" />
                <Text numberOfLines={1} adjustsFontSizeToFit style={{flex:1,color:'white',fontSize:16,fontWeight:'700'}}>{t(`dailyChallenge.${q.kind}`)}</Text>
                <ResultIcon q={q} />
              </View>
            ))}
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.bigTitle}>{t('dailyChallenge.summaryTitle')}</Text>
          <Text style={styles.bigScore}>{status.correct}/3</Text>
          {status.questions.map((q) => (
            <View key={q.q} style={styles.introRow}>
              <Image source={KIND_IMAGE[q.kind]} style={styles.kindImg} resizeMode="contain" />
              <View style={{ flex: 1 }}>
                <Text style={styles.introTitle}>{t(`dailyChallenge.${q.kind}`)}</Text>
                <Text style={styles.small}>{q.answer ? nameOf(q.answer) : ''}</Text>
              </View>
              <ResultIcon q={q} />
            </View>
          ))}
          <RewardRow gold={status.gold} xp={status.xp} />
          {profile?.is_conquerer && <Text style={styles.small}>{t('dailyChallenge.conquerorNote')}</Text>}
          {status.correct === 3 && <View style={styles.ticketRow}><Text style={styles.reward}>{t('dailyChallenge.perfect')} +{status.ticket_bonus}</Text><Ticket n={status.ticket_bonus} size={22} /></View>}
          <Streak n={status.streak} />
          {levelMult > 1 && <Text style={styles.small}>{t('dailyChallenge.levelBonus', { n: levelMult })}</Text>}
          {status.weekly_limit
            ? <Text style={styles.small}>{t('dailyChallenge.nextFree', { time: formatCountdown(status.next_free_in ?? 0) })}</Text>
            : <Text style={styles.small}>{t('dailyChallenge.resetsIn', { time: formatCountdown(status.resets_in) })}</Text>}
          <TouchableOpacity style={styles.primary} onPress={() => void shareResult().catch(() => {})}>
            <Text style={styles.primaryText}>{t('dailyChallenge.share')}</Text>
          </TouchableOpacity>
          {status.weekly_limit && <TouchableOpacity onPress={goPremium}><Text style={[styles.small, { color: '#a78bfa', fontWeight: '700' }]}>{t('dailyChallenge.goConqueror')}</Text></TouchableOpacity>}
          {devButton}
          {!!hint && <Text style={styles.hint}>{hint}</Text>}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if ((phase === 'playing' || phase === 'feedback') && question) {
    const playing = phase === 'playing';
    const answerCountry = result ? countries.find((c) => c.cca2 === result.answer) : undefined;
    const compact = kbHeight > 0 && playing;
    const side = Math.max(120, Math.min(300, box.w - 8, box.h - (question.kind === 'palette' ? 44 : 0)));
    return (
      <SafeAreaView style={styles.safe}>
        {header}
        <View style={{ flex: 1, paddingBottom: kbPad }} onLayout={onRootLayout}>
          <View style={styles.playTop}>
            {!compact && (
              <View style={styles.metaRow}>
                <Image source={KIND_IMAGE[question.kind]} style={{ width: 22, height: 22 }} resizeMode="contain" />
                <Text style={styles.small}>{t('dailyChallenge.questionOf', { n: question.q })} · {t(`dailyChallenge.${question.kind}`)}</Text>
              </View>
            )}
            <TimerBar active={playing} startAt={startAt} limitMs={limitMs} />
            {hintLines.map((l) => <Text key={l} style={styles.hintChip}>{l}</Text>)}
            {!compact && <Text style={styles.ask}>{t(`dailyChallenge.${ASK[question.kind]}`)}</Text>}
          </View>

          <View style={styles.visual} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
            {question.kind === 'palette' && question.cca2 && <PaletteChart cca2={question.cca2} size={side} legend={!compact} />}
            {question.kind === 'zoom' && question.cca2 && <ZoomMap cca2={question.cca2} seed={question.seed} active={playing} startAt={startAt} limitMs={limitMs} size={side} />}
            {question.kind === 'neighbours' && question.shown && (
              <NeighbourTiles shown={question.shown} variant={question.variant ?? 'shape'} countries={countries}
                tile={Math.max(56, Math.min(104, Math.floor((box.h - 10) / 2), Math.floor((box.w - 20) / 3)))} />
            )}
          </View>

          {playing ? (
            <View style={styles.footer}>
              <View style={styles.suggestBox} pointerEvents="box-none">
                {suggestions.map((s) => (
                  <TouchableOpacity key={s.cca2} style={styles.suggestion} onPress={() => { setPicked(s); setText(s.label); setHint(''); }}>
                    <Text style={styles.suggestionText} numberOfLines={1}>{s.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {!!hint && <Text style={styles.hint}>{hint}</Text>}
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input} value={text} placeholder={t('dailyChallenge.typeCountry')} placeholderTextColor="#777"
                  autoCorrect={false} autoCapitalize="none" editable={!busy}
                  onChangeText={(v) => { setText(v); setPicked(null); setHint(''); }} onSubmitEditing={lockIn} returnKeyType="done"
                />
                <TouchableOpacity style={[styles.lockBtn, busy && { opacity: 0.6 }]} disabled={busy} onPress={lockIn} accessibilityLabel={t('dailyChallenge.lockIn')}>
                  <Ionicons name="checkmark" size={26} color="#1a1a2e" />
                </TouchableOpacity>
              </View>
            </View>
          ) : result && (
            <View style={styles.footer}>
              <Text style={[styles.bigTitle, { color: result.correct ? '#6EE7A8' : '#ff8a8a', textAlign: 'center' }]}>
                {result.correct ? t('dailyChallenge.correct') : timedOut ? t('dailyChallenge.timeUp') : t('dailyChallenge.wrong')}
              </Text>
              <View style={styles.answerRow}>
                {!!answerCountry?.flagUrl && <Image source={{ uri: answerCountry.flagUrl }} style={styles.answerFlag} resizeMode="contain" />}
                <Text style={styles.small}>{t('dailyChallenge.answerWas', { name: nameOf(result.answer) })}</Text>
              </View>
              {result.correct && <RewardRow gold={result.gold} xp={result.xp} />}
              {result.ticket > 0 && <View style={styles.ticketRow}><Text style={styles.reward}>+{result.ticket}</Text><Ticket n={result.ticket} size={22} /></View>}
              <TouchableOpacity style={styles.primary} onPress={() => void afterFeedback()}>
                <Text style={styles.primaryText}>{result.done ? t('dailyChallenge.finish') : t('dailyChallenge.next')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }
  return <SafeAreaView style={styles.safe}>{header}</SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f0f1e' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  title: { color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'left', marginLeft: 8 },
  hintBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#FFD700', backgroundColor: '#2a2410' },
  hintBtnText: { color: '#FFD700', fontSize: 12, fontWeight: '800' },
  hintChip: { alignSelf: 'center', color: '#FFD700', fontSize: 13, fontWeight: '800', backgroundColor: '#2a2410', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  hintCost: { color: '#7e84a8', fontSize: 11, textAlign: 'center' },
  introReward: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  introRewardText: { color: '#FFD700', fontSize: 12, fontWeight: '800', marginRight: 6 },
  introRewardCap: { color: '#7e84a8', fontSize: 11 },
  body: { padding: 16, alignItems: 'center', gap: 12 },
  sub: { color: '#cbd0e8', fontSize: 14, textAlign: 'center' },
  small: { color: '#9ca3c7', fontSize: 12, textAlign: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  introRow: { flexDirection: 'row', alignItems: 'center', gap: 14, width: '100%', height: 88, backgroundColor: '#1a1a2e', borderRadius: 16, borderWidth: 1, borderColor: '#2a2a4e', padding: 12 },
  kindBox: { width: 54, height: 54, borderRadius: 14, backgroundColor: '#0a0a2a', alignItems: 'center', justifyContent: 'center' },
  kindImg: { width: 38, height: 38 },
  introTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'left' },
  introDesc: { color: '#9ca3c7', fontSize: 12, marginTop: 3, textAlign: 'left' },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streak: { color: '#FFB45E', fontSize: 14, fontWeight: '800' },
  primary: { backgroundColor: '#FFD700', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, alignSelf: 'stretch', alignItems: 'center', marginTop: 6 },
  primaryText: { color: '#1a1a2e', fontSize: 16, fontWeight: '800' },
  err: { color: '#ff8a8a', textAlign: 'center', margin: 24 },
  bigTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  bigScore: { color: '#FFD700', fontSize: 44, fontWeight: '900' },
  ticketRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  reward: { color: '#FFD700', fontSize: 15, fontWeight: '800' },
  ask: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  playTop: { paddingHorizontal: 16, gap: 8, paddingBottom: 6 },
  visual: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  footer: { zIndex: 10, elevation: 10, paddingHorizontal: 16, paddingBottom: 10, paddingTop: 6, gap: 6, borderTopWidth: 1, borderTopColor: '#2a2a4e', backgroundColor: '#0f0f1e' },
  suggestBox: { position: 'absolute', left: 16, right: 16, bottom: '100%', paddingBottom: 4, justifyContent: 'flex-end' },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#1a1a2e', borderRadius: 12, borderWidth: 1, borderColor: '#3a3a6e', color: '#fff', fontSize: 17, paddingHorizontal: 14, paddingVertical: 12 },
  lockBtn: { width: 50, height: 50, borderRadius: 12, backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center' },
  suggestion: { backgroundColor: '#22223a', height: 38, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, marginTop: 4 },
  suggestionText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  hint: { color: '#ffb45e', fontSize: 12, textAlign: 'center' },
  answerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  answerFlag: { width: 36, height: 24 },
  devBtn: { alignSelf: 'stretch', alignItems: 'center', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#c084fc', backgroundColor: '#1a0a2e' },
  devText: { color: '#d8b4fe', fontWeight: '700', fontSize: 12 },
});
