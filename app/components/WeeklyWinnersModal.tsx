import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, AppState, Easing, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';
import { playMillionairePrize, playQuestComplete } from '../lib/audio';
import {
  WeeklyChallenge, WeeklyResults, collectWeeklyReward, fetchWeekly, fetchWeeklyResults, markWeeklySeen, setAnnouncement, weeklySeen, weeklyTitle,
} from '../lib/weeklyChallenge';
import WeeklyPodium, { WeeklyRunnersUp } from './WeeklyPodium';
import TopFallConfetti from './TopFallConfetti';
import GoldCoinIcon from './GoldCoinIcon';

// Optional native modules (same guarded requires as the results screen), so a dev client without them still runs.
let ViewShot: any = View;
let captureRef: ((ref: any, opts?: any) => Promise<string>) | null = null;
try { const vs = require('react-native-view-shot'); ViewShot = vs.default; captureRef = vs.captureRef; } catch {}
let Sharing: { isAvailableAsync: () => Promise<boolean>; shareAsync: (uri: string, opts?: any) => Promise<void> } | null = null;
try { Sharing = require('expo-sharing'); } catch {}

export function resultShareText(r: WeeklyResults): string {
  const title = weeklyTitle(r);
  return r.me && r.me.rank === 1
    ? t('weekly.shareWon', { title, total: r.players })
    : t('weekly.shareText', { title, rank: r.me?.rank ?? '-', total: r.players, pct: r.me?.top_pct ?? 100 });
}

interface Props { visible: boolean; results: WeeklyResults; onClose: () => void; onPlay: () => void; preview?: boolean }

/** Behind the "you won" page: a breathing gold glow and quick light flashes. */
function WinBackdrop() {
  const glow = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 1400, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.delay(900),
      Animated.timing(flash, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(flash, { toValue: 0, duration: 420, useNativeDriver: true }),
      Animated.delay(500),
    ])).start();
  }, []);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#1c1503' }]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFC400', opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.16] }) }]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff6c8', opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] }) }]} />
    </View>
  );
}

/** A turning sunburst centred on its parent (the trophy), shifted up so the rays come from the trophy's top. */
function GoldRays() {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.loop(Animated.timing(spin, { toValue: 1, duration: 18000, easing: Easing.linear, useNativeDriver: true })).start(); }, []);
  const rot = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', width: 1000, height: 1000, left: '50%', top: '50%', marginLeft: -500, marginTop: -540, transform: [{ rotate: rot }] }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={{ position: 'absolute', left: 470, top: 0, width: 60, height: 1000, backgroundColor: 'rgba(255,214,0,0.12)', transform: [{ rotate: i * 30 + 'deg' }] }} />
      ))}
    </Animated.View>
  );
}

export default function WeeklyWinnersModal({ visible, results, onClose, onPlay, preview }: Props) {
  const insets = useSafeAreaInsets();
  const { refreshProfile, profile } = useAuth();
  const me = results.me;
  const won = !!me && me.rank <= 3;
  const [phase, setPhase] = useState<'win' | 'podium'>(me && !me.claimed ? 'win' : 'podium');   // page 1: your result + automatic payout; page 2: the podium
  const [reveal, setReveal] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const [claimed, setClaimed] = useState(!!me?.claimed);
  const [claiming, setClaiming] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const shotRef = useRef<any>(null);

  useEffect(() => { if (won && phase === 'win') { setConfetti(1); playMillionairePrize(); } }, []);   // the jackpot fanfare plays when the win page opens
  const [claimError, setClaimError] = useState('');
  const [current, setCurrent] = useState<WeeklyChallenge | null>(null);
  useEffect(() => { fetchWeekly().then(setCurrent).catch(() => {}); }, []);

  // Drumroll (haptic ticks) -> 3rd, 2nd, 1st rise; confetti for 1st. Starts when the podium is on screen.
  useEffect(() => {
    if (!visible || phase !== 'podium') return;
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    for (let i = 0; i < 8; i++) at(150 + i * 130, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}));
    at(1200, () => { setReveal(1); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); });
    at(2200, () => { setReveal(2); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); });
    at(3400, () => { setReveal(3); setConfetti((n) => n + 1); playQuestComplete(); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); });
    at(1000, () => setCanSkip(true));
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
  }, [visible, phase]);

  function skip() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setReveal(3);
    setCanSkip(false);
  }

  const attemptedWeek = useRef<string | null>(null);
  useEffect(() => {
    if (!visible || phase !== 'win' || !me || attemptedWeek.current === results.week_start) return;
    attemptedWeek.current = results.week_start;
    void claim();
  }, [visible, phase, me, results.week_start]);

  async function claim() {
    if (!me || claiming || claimed) return;
    setClaiming(true);
    setClaimError('');
    try {
      if (!preview) await collectWeeklyReward(results.week_start);   // preview = developer mock data: nothing to claim
      setClaimed(true);
      setConfetti((n) => n + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (!preview) void refreshProfile();
      setTimeout(() => setPhase('podium'), 1100);
    } catch (e: any) { setClaimError(e?.message ?? 'Could not claim'); } finally { setClaiming(false); }
  }

  async function share() {
    try {
      if (!captureRef || !shotRef.current || !Sharing || !(await Sharing.isAvailableAsync())) return;
      const uri = await captureRef(shotRef, { format: 'png', quality: 0.95 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('weekly.share') });
    } catch {}
  }

  const gold = me ? Math.round(me.prize_gold * (profile?.is_conquerer ? results.conq_mult : 1)) : 0;
  const rewardLine = me && (me.prize_gold > 0 || me.prize_tickets > 0) ? (
    <View style={styles.rewardRow}>
      {me.prize_gold > 0 && <><GoldCoinIcon size={18} /><Text style={styles.rewardText}>+{gold.toLocaleString()}</Text></>}
      {me.prize_tickets > 0 && <><Image source={require('../../assets/avatars/raffle_ticket.png')} style={{ width: 18, height: 18 }} resizeMode="contain" /><Text style={[styles.rewardText, { color: '#e05353' }]}>+{me.prize_tickets}</Text></>}
    </View>
  ) : null;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
        {phase === 'win' && won && <WinBackdrop />}
        {phase === 'win' && me ? (
          <View style={styles.center}>
            <View style={{ width: 150, height: 150, alignItems: 'center', justifyContent: 'center' }}>
              {won && <GoldRays />}
              {won ? <Image source={require('../../assets/avatars/trophy.png')} style={{ width: 150, height: 150 }} resizeMode="contain" /> : <GoldCoinIcon size={90} />}
            </View>
            <Text style={styles.bigTitle}>{me.rank === 1 ? t('weekly.youWon') : won ? t('weekly.youPodium', { rank: me.rank }) : t('weekly.youPlaced', { rank: me.rank, total: results.players })}</Text>
            <Text style={styles.sub}>{weeklyTitle(results)}</Text>
            <Text style={styles.topPct}>{won ? t('weekly.youPlaced', { rank: me.rank, total: results.players }) + ' · ' : ''}{t('weekly.topPct', { pct: me.top_pct })}</Text>
            {rewardLine}
            {profile?.is_conquerer && results.conq_mult > 1 && me.prize_gold > 0 && <Text style={styles.note}>{t('weekly.conqueror', { n: results.conq_mult })}</Text>}
            {!!claimError && !claimed && <Text style={[styles.note, { color: '#ff8a8a' }]}>{claimError}</Text>}
            {claimed ? <Text style={[styles.sub, { color: '#6BCB77', marginTop: 14 }]}>{t('weekly.claimed')}</Text> : !claimError ? <ActivityIndicator color="#FFD700" /> : (
              <TouchableOpacity style={styles.cta} onPress={claim} disabled={claiming} activeOpacity={0.85}>
                {claiming ? <ActivityIndicator color="#0a0a1a" /> : <Text style={styles.ctaText}>{t('dailyQuests.retry')}</Text>}
              </TouchableOpacity>
            )}
            {confetti > 0 && <TopFallConfetti key={confetti} />}
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 28, paddingBottom: 12 }}>
            <ViewShot ref={shotRef} style={styles.shot} options={{ format: 'png', quality: 0.95 }}>
              <Text style={styles.kicker}>{t('weekly.resultsIn')}</Text>
              <Text style={styles.bigTitle}>{weeklyTitle(results)}</Text>
              <View style={{ marginTop: 12, minHeight: 230, justifyContent: 'flex-end' }}>
                <WeeklyPodium top={results.top} format={results.format} reveal={reveal} />
              </View>
              {reveal >= 3 && results.top.length > 3 && <WeeklyRunnersUp rows={results.top.filter((r) => r.rank > 3)} format={results.format} />}
              {reveal >= 3 && !me && <Text style={styles.topPct}>{t('weekly.didntPlay')}</Text>}
            </ViewShot>
            {reveal >= 3 && (
              <View style={styles.actions}>
                {current && (
                  <TouchableOpacity style={[styles.cta, { backgroundColor: '#1d2a4a' }]} onPress={onPlay} activeOpacity={0.85}>
                    <Text style={[styles.ctaText, { color: '#fff' }]}>{t('weekly.nextChallenge')}: {weeklyTitle(current)}</Text>
                  </TouchableOpacity>
                )}
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {me && <TouchableOpacity style={[styles.ghost, { flex: 1 }]} onPress={share}><Text style={styles.ghostText}>{t('weekly.share')}</Text></TouchableOpacity>}
                  <TouchableOpacity style={[styles.ghost, { flex: 1 }]} onPress={onPlay}><Text style={styles.ghostText}>{t('weekly.cont')}</Text></TouchableOpacity>
                </View>
              </View>
            )}
            </ScrollView>
            {reveal < 3 && canSkip && (
              <TouchableOpacity style={styles.skip} onPress={skip}><Text style={styles.ghostText}>{t('weekly.skip')}</Text></TouchableOpacity>
            )}
            {confetti > 0 && <TopFallConfetti key={confetti} />}
          </View>
        )}
      </View>
    </Modal>
  );
}

/**
 * Mounted once at the app root: after a week closes it looks (once per week, per player) for results the player has not seen yet and
 * publishes them; the Leaderboard tab then shows a red dot and the Leaderboard screen opens the announcement. Renders nothing itself.
 */
export function WeeklyWinnersGate() {
  const { user } = useAuth();
  const checking = useRef(false);

  const check = useCallback(async () => {
    if (!user?.id || checking.current) return;
    checking.current = true;
    try {
      const r = await fetchWeeklyResults();
      if (r && r.players > 0 && !(await weeklySeen(user.id, r.week_start))) {
        if (r.me) setAnnouncement(r);
        else await markWeeklySeen(user.id, r.week_start); // did not play that week: no podium pages, no red dot
      }
    } finally { checking.current = false; }
  }, [user?.id]);

  useEffect(() => {
    setAnnouncement(null);                                    // a different player signed in
    const id = setTimeout(check, 2500);                       // let the app settle first
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') void check(); });
    return () => { clearTimeout(id); sub.remove(); };
  }, [check]);

  return null;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0a0a1a', paddingHorizontal: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  shot: { backgroundColor: '#0a0a1a', paddingVertical: 12, paddingHorizontal: 4 },
  kicker: { color: '#FFD700', fontSize: 13, fontWeight: '800', textAlign: 'center', letterSpacing: 1, textTransform: 'uppercase' },
  bigTitle: { color: '#fff', fontSize: 24, fontWeight: '900', textAlign: 'center', marginTop: 6 },
  sub: { color: '#cfd3e6', fontSize: 15, textAlign: 'center', marginTop: 4 },
  desc: { color: '#8a8aa8', fontSize: 12, textAlign: 'center', marginTop: 6, paddingHorizontal: 12 },
  players: { color: '#6f7396', fontSize: 11, textAlign: 'center', marginTop: 4 },
  topPct: { color: '#FFD700', fontSize: 14, fontWeight: '700', textAlign: 'center', marginTop: 6 },
  note: { color: '#a78bfa', fontSize: 12, marginTop: 4 },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  rewardText: { color: '#FFD700', fontSize: 24, fontWeight: '900' },
  mine: { alignItems: 'center', marginTop: 10, paddingVertical: 8, borderRadius: 14, backgroundColor: '#14142a', borderWidth: 1, borderColor: '#2a2a4e' },
  mineTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  mineSub: { color: '#FFD700', fontSize: 14, fontWeight: '700', marginTop: 2 },
  actions: { gap: 6, marginTop: 8 },
  cta: { backgroundColor: '#FFD700', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24, alignItems: 'center', marginTop: 6 },
  ctaText: { color: '#0a0a1a', fontSize: 16, fontWeight: '900', textAlign: 'center' },
  ghost: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1, borderColor: '#2a2a4e', alignItems: 'center', marginTop: 4 },
  ghostText: { color: '#cfd3e6', fontSize: 14, fontWeight: '700' },
  skip: { position: 'absolute', right: 4, top: 0, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14, backgroundColor: '#14142a' },
});
