import {useTourFocus} from '../lib/tourControl';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { t } from '../lib/i18n';
import { cfg } from '../lib/gameConfig';
import { saveDifficulty } from '../lib/quizDifficulty';
import { getLevelInfo } from '../lib/xpSystem';
import {
  FORMAT_ICON, WeeklyChallenge, WeeklyResults, collectWeeklyReward, fetchWeekly, fetchWeeklyResults, formatWeeklyValue, weeklyCountdown,
  useWeeklyAnnouncement, weeklyDescription, weeklyTitle,
} from '../lib/weeklyChallenge';
import AvatarDisplay from './AvatarDisplay';
import GoldCoinIcon from './GoldCoinIcon';
import WeeklyPodium, { WeeklyRunnersUp } from './WeeklyPodium';
import WeeklyWinnersModal, { resultShareText } from './WeeklyWinnersModal';

const MODE_SCREEN: Record<string, string> = {
  flag: 'FlagQuiz', shape: 'ShapeQuiz', capitals: 'CapitalsQuiz', borders: 'BordersQuiz', trail: 'TrailQuiz', compass: 'CompassQuiz',
};
const PAGE = 20;

// Developer preview only (__DEV__): fake last-week results so the announcement can be seen without waiting for a week to end.
const U = [['Dan','🦁','🇮🇱',52.4,9000,15],['Nina','🦊','🇧🇷',47.1,6000,12],['Omar','🐯','🇪🇬',45.8,4500,9],['Sofia','🐼','🇪🇸',44.0,1500,0],['Kenji','🐸','🇯🇵',43.2,1500,0],
  ['Lea','🐙','🇫🇷',41.9,300,0],['Raj','🦄','🇮🇳',40.5,300,0],['Mia','🐧','🇨🇦',39.8,300,0],['Tom','🦉','🇬🇧',39.1,300,0],['Ana','🐢','🇵🇹',38.6,300,0]] as const;
const MOCK_RESULTS: WeeklyResults = {
  week_start: '2000-01-03', format: 'M', mode: 'flag', arg: null, players: 1284, wins: 1, conq_mult: 2,
  top: U.map((u, i) => ({ rank: i + 1, user_id: 'mock' + i, value: u[3], username: u[0], avatar_emoji: u[1], avatar_flag: u[2], is_conquerer: i === 0, level: 60 - i * 3, prize_gold: u[4], prize_tickets: u[5] })),
  me: { rank: 2, value: 47.1, prize_gold: 6000, prize_tickets: 12, claimed: false, top_pct: 1 },
};

/** Leaderboard > Weekly: this week's challenge + ranking, and last week's champions on top. */
export default function WeeklyChallengeTab() {
  const navigation = useNavigation<any>();
  const highlight = useTourFocus() === 'qualification';
  const scroll = useRef<ScrollView>(null);
  const [cardY,setCardY] = useState(0);
  const [rowY,setRowY] = useState(0);
  useEffect(()=>{
    if(!highlight) return;
    const frame=requestAnimationFrame(()=>scroll.current?.scrollTo({y:Math.max(0,cardY+rowY-60),animated:true}));
    return ()=>cancelAnimationFrame(frame);
  },[highlight,cardY,rowY]);
  const { user, profile, unlockedItems, refreshProfile } = useAuth();
  const { showAlert } = useAlert();
  const [data, setData] = useState<WeeklyChallenge | null>(null);
  const [last, setLast] = useState<WeeklyResults | null>(null);
  const [error, setError] = useState(false);
  const [secs, setSecs] = useState(0);
  const [visible, setVisible] = useState(PAGE);
  const [claimFailed, setClaimFailed] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [preview, setPreview] = useState(false);
  const [showPrizes, setShowPrizes] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(false);
      const [c, r] = await Promise.all([fetchWeekly(), fetchWeeklyResults()]);
      setData(c);
      setLast(r);
      setClaimed(!!r?.me?.claimed);
      setSecs(c?.resets_in ?? 0);
    } catch { setError(true); }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
    const id = setInterval(load, 300_000);
    return () => clearInterval(id);
  }, [load]));

  useEffect(() => {
    const id = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  function play(c: WeeklyChallenge) {
    const mode = c.mode;
    if (mode) {
      const level = getLevelInfo(profile?.xp ?? 0).level;
      const locked =
        (mode === 'capitals' && !unlockedItems.has('upgrade_capitals')) || (mode === 'borders' && !unlockedItems.has('upgrade_borders'));
      if (locked) {
        showAlert({ title: t('weekly.title'), message: t('weekly.lockedUpgrade', { mode: t(`quiz.${mode}`) }), buttons: [{ text: t('weekly.cont'), style: 'cta' }] });
        return;
      }
      const need = mode === 'trail' ? cfg('level.trail', 40) : mode === 'compass' ? cfg('level.compass', 60) : 0;
      if (level < need) {
        showAlert({ title: t('weekly.title'), message: t('weekly.lockedLevel', { level: need, mode: mode === 'compass' ? t('compass.title') : t(`quiz.${mode}`) }), buttons: [{ text: t('weekly.cont'), style: 'cta' }] });
        return;
      }
      if (c.format === 'G' && ['flag', 'shape', 'capitals', 'borders'].includes(mode)) saveDifficulty(mode, 'hard');   // Hard Mode week: open the quiz on Hard
      navigation.navigate('Quizzes', { screen: MODE_SCREEN[mode], initial: false });
    } else {
      navigation.navigate('Quizzes', { screen: 'QuizMenu' });
    }
  }

  // Last week's champions only stay up for a few hours after the week ends (game_config weekly.champions_hours),
  // or for as long as the player still has a prize to claim there.
  const hoursSinceEnd = data ? (7 * 86400 - secs) / 3600 : Infinity; // the current week started when the last one ended
  const showChampions = hoursSinceEnd < cfg('weekly.champions_hours', 6);
  const hasPrize = !!last?.me && (last.me.prize_gold > 0 || last.me.prize_tickets > 0) && !claimed;

  const announcement = useWeeklyAnnouncement();
  const attemptedWeek = useRef<string | null>(null);
  useEffect(() => {
    if (!hasPrize || !last) return;
    if (announcement?.week_start === last.week_start) {
      // The results modal handles this award. Recheck after it closes.
      attemptedWeek.current = 'modal';
      return;
    }
    if (attemptedWeek.current === 'modal') {
      attemptedWeek.current = null;
      void load();
      return;
    }
    if (attemptedWeek.current === last.week_start) return;
    attemptedWeek.current = last.week_start;
    void claim();
  }, [hasPrize, last, announcement?.week_start, load]);

  async function claim() {
    if (!last || claiming) return;
    setClaiming(true);
    setClaimFailed(false);
    try { await collectWeeklyReward(last.week_start); setClaimed(true); void refreshProfile(); } catch { setClaimFailed(true); } finally { setClaiming(false); }
  }

  if (error && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t('weekly.loadError')}</Text>
        <TouchableOpacity style={styles.retry} onPress={load}><Text style={styles.retryText}>{t('weekly.retry')}</Text></TouchableOpacity>
      </View>
    );
  }
  if (!data) return <View style={styles.center}><ActivityIndicator size="large" color="#FFD700" /></View>;

  const iAm = (id: string) => id === user?.id;
  const qualified = !!data.me;

  return (
    <ScrollView ref={scroll} contentContainerStyle={{ padding: 12, paddingBottom: highlight ? 320 : 40 }} showsVerticalScrollIndicator={false}>
      {__DEV__ && (
        <TouchableOpacity style={styles.share} onPress={() => setPreview(true)}><Text style={styles.shareText}>Developer: preview winners announcement</Text></TouchableOpacity>
      )}
      {__DEV__ && preview && <WeeklyWinnersModal visible preview results={MOCK_RESULTS} onClose={() => setPreview(false)} onPlay={() => setPreview(false)} />}
      {last && last.top.length > 0 && (showChampions || hasPrize) && (
        <View style={styles.card}>
          <Text style={styles.cardKicker}>{t('weekly.champions')}</Text>
          <Text style={styles.cardTitle}>{weeklyTitle(last)}</Text>
          <View style={{ marginTop: 14 }}><WeeklyPodium top={last.top} format={last.format} reveal={3} /></View>
          {last.top.length > 3 && <WeeklyRunnersUp rows={last.top.filter((r) => r.rank > 3)} format={last.format} />}
          <View style={styles.mine}>
            {last.me ? (
              <Text style={styles.mineText}>{t('weekly.youPlaced', { rank: last.me.rank, total: last.players })} · {t('weekly.topPct', { pct: last.me.top_pct })}</Text>
            ) : <Text style={styles.mineText}>{t('weekly.didntPlay')}</Text>}
            {last.wins > 0 && <Text style={styles.muted}>{t('weekly.wins', { n: last.wins })}</Text>}
          </View>
          {hasPrize && (claimFailed ? (
            <TouchableOpacity style={styles.cta} onPress={claim} disabled={claiming} activeOpacity={0.85}>
              <Text style={styles.ctaText}>{t('dailyQuests.retry')}</Text>
            </TouchableOpacity>
          ) : <ActivityIndicator color="#FFD700" />)}
          {last.me && (
            <TouchableOpacity style={styles.share} onPress={() => Share.share({ message: resultShareText(last) }).catch(() => {})}>
              <Text style={styles.shareText}>{t('weekly.share')}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <TouchableOpacity onLayout={e=>setCardY(e.nativeEvent.layout.y)} style={[styles.card, { padding: 10 }]} onPress={() => play(data)} activeOpacity={0.9}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Image source={FORMAT_ICON[data.format]} style={{ width: 36, height: 36 }} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardKicker}>{t('weekly.thisWeek')} · {t('weekly.resetsIn', { time: weeklyCountdown(secs) })}</Text>
            <Text style={[styles.cardTitle, { fontSize: 16 }]}>{weeklyTitle(data)}</Text>
          </View>
          <TouchableOpacity style={styles.prizesBtn} onPress={() => setShowPrizes(true)} activeOpacity={0.8}>
            <GoldCoinIcon size={14} /><Text style={styles.prizesBtnText}>{t('weekly.prizes')}</Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.muted, { marginTop: 4 }]}>{weeklyDescription(data)}</Text>
        <View onLayout={e=>setRowY(e.nativeEvent.layout.y)} style={[styles.mineRow,highlight && {borderWidth:2,borderColor:'#FFD700',backgroundColor:'#393016',borderRadius:12,padding:10}]}>
          {qualified && !highlight ? (
            <>
              <Text style={[styles.mineText, { flex: 1 }]}>{t('weekly.yourRank', { rank: data.me!.rank, total: data.total })}</Text>
              <Text style={styles.score}>{formatWeeklyValue(data.format, data.me!.value)}</Text>
            </>
          ) : (
            <>
              <Text style={[styles.mineText, { flex: 1 }]}>{qualified ? t('weekly.yourRank', {rank:data.me!.rank,total:data.total}) : t('weekly.notRanked')}</Text>
              <Text style={styles.muted}>{data.format === 'B'
                ? t('weekly.progressGold', { played: data.played.toLocaleString(), min: data.min_gold.toLocaleString() })
                : t('weekly.progress', { played: data.played, min: data.min_n })}</Text>
            </>
          )}
          <View style={styles.playPill}><Text style={styles.playPillText}>{t('weekly.play')}</Text></View>
        </View>
      </TouchableOpacity>

      <Modal visible={showPrizes} transparent animationType="fade" onRequestClose={() => setShowPrizes(false)}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setShowPrizes(false)}>
          <View style={styles.sheet}>
            <Text style={styles.cardTitle}>{t('weekly.prizes')}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 }}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={{ alignItems: 'center', gap: 3 }}>
                  <Text style={[styles.place, { color: ['#FFD700', '#C9D1DB', '#D9894A'][i] }]}>#{i + 1}</Text>
                  <View style={styles.prizeRow}><GoldCoinIcon size={14} /><Text style={styles.prizeText}>{data.prizes.gold[i].toLocaleString()}</Text></View>
                  <View style={styles.prizeRow}>
                    <Image source={require('../../assets/avatars/raffle_ticket.png')} style={{ width: 14, height: 14 }} resizeMode="contain" />
                    <Text style={[styles.prizeText, { color: '#e05353' }]}>{data.prizes.tickets[i]}</Text>
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.tiers}>
              {[['#4-5', data.prizes.gold_4_5], ['#6-10', data.prizes.gold_6_10], ['#11+', data.prizes.gold_rest]].map(([label, g]) => (
                <View key={label as string} style={{ alignItems: 'center', gap: 3 }}>
                  <Text style={styles.tierLabel}>{label}</Text>
                  <View style={styles.prizeRow}><GoldCoinIcon size={13} /><Text style={styles.prizeText}>{(g as number).toLocaleString()}</Text></View>
                </View>
              ))}
            </View>
            {data.conq_mult > 1 && <Text style={[styles.note, { textAlign: 'center' }]}>{t('weekly.conqueror', { n: data.conq_mult })}</Text>}
          </View>
        </TouchableOpacity>
      </Modal>

      {data.top.length === 0 ? (
        <Text style={[styles.muted, { textAlign: 'center', marginTop: 20 }]}>{t('weekly.noPlayers')}</Text>
      ) : (
        <View style={{ marginTop: 4 }}>
          {data.top.slice(0, visible).map((r) => (
            <View key={r.user_id} style={[styles.row, iAm(r.user_id) && styles.rowMe]}>
              <Text style={styles.rank}>{r.rank}</Text>
              <AvatarDisplay avatarId={r.avatar_emoji} avatarFlag={r.avatar_flag} size={36} isConqueror={r.is_conquerer} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.name} numberOfLines={1}>{r.username}</Text>
                <Text style={styles.level}>{t('leaderboard.levelShort', { n: r.level })}</Text>
              </View>
              <Text style={styles.value}>{formatWeeklyValue(data.format, r.value)}</Text>
            </View>
          ))}
          {visible < data.top.length && (
            <TouchableOpacity style={styles.more} onPress={() => setVisible((v) => v + PAGE)}><Text style={styles.retryText}>+</Text></TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#12122a', borderRadius: 16, borderWidth: 1, borderColor: '#2a2a4e', padding: 14, marginBottom: 12 },
  cardKicker: { color: '#FFD700', fontSize: 11, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 2 },
  muted: { color: '#8a8aa8', fontSize: 12, marginTop: 2 },
  note: { color: '#a78bfa', fontSize: 11, marginTop: 6 },
  mine: { alignItems: 'center', marginTop: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: '#0d0d22', gap: 2 },
  mineText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  score: { color: '#FFD700', fontSize: 20, fontWeight: '900' },
  cta: { backgroundColor: '#FFD700', borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginTop: 12 },
  ctaText: { color: '#0a0a1a', fontSize: 15, fontWeight: '900' },
  share: { alignItems: 'center', paddingVertical: 10, marginTop: 6 },
  shareText: { color: '#93c5fd', fontSize: 13, fontWeight: '700' },
  retry: { marginTop: 12, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12, borderWidth: 1, borderColor: '#2a2a4e' },
  retryText: { color: '#FFD700', fontWeight: '800', fontSize: 14 },
  tiers: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#2a2a4e' },
  tierLabel: { color: '#8a8aa8', fontSize: 12, fontWeight: '800' },
  playPill: { backgroundColor: '#FFD700', borderRadius: 12, paddingVertical: 5, paddingHorizontal: 10, marginLeft: 8 },
  playPillText: { color: '#0a0a1a', fontSize: 12, fontWeight: '900' },
  mineRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#0d0d22' },
  prizesBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: '#FFD70066', backgroundColor: '#FFD70014' },
  prizesBtnText: { color: '#FFD700', fontSize: 12, fontWeight: '800' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  sheet: { width: '100%', maxWidth: 360, backgroundColor: '#12122a', borderRadius: 18, borderWidth: 1, borderColor: '#2a2a4e', padding: 18 },
  place: { fontSize: 16, fontWeight: '900' },
  prizeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  prizeText: { color: '#FFD700', fontSize: 12, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 12, marginBottom: 4, backgroundColor: '#12122a' },
  rowMe: { borderWidth: 1, borderColor: '#FFD700', backgroundColor: '#1d1a0a' },
  rank: { width: 30, color: '#FFD700', fontSize: 14, fontWeight: '900' },
  name: { color: '#fff', fontSize: 14, fontWeight: '700' },
  level: { color: '#6f7396', fontSize: 10 },
  value: { color: '#fff', fontSize: 14, fontWeight: '800' },
  more: { alignItems: 'center', paddingVertical: 10 },
});
