import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { CHEST_TIERS, ChestState } from '../lib/dailyChest';
import { DailyQuest, DailyQuestsState, claimDailyQuest, fetchDailyQuests, formatCountdown, questTitle } from '../lib/dailyQuests';
import { cfg } from '../lib/gameConfig';
import { playPurchasedItem } from '../lib/audio';
import { t, useLocale } from '../lib/i18n';
import GoldCoinIcon from './GoldCoinIcon';
import { XpIcon } from './XpIcon';
import QuestBonusRow from './QuestBonusRow';
import { TICKET_ICON, questIcon } from '../lib/questIcons';

const TIER_COLOR = { easy: '#6EE7A8', medium: '#6CB6FF', hard: '#FFB45E' } as const;
const CONQ_COLOR = '#C9A2FF'; // Conqueror quest (slot 4)
const CONQ_ICON = require('../../assets/avatars/conqueror.png');
const CALENDAR_ICON = require('../../assets/avatars/calendar.png');
const MAP_ICON = require('../../assets/avatars/ancient_map.png');
const EASY_BAG = require('../../assets/avatars/gold_bag_easy.png');
const HARD_BAG = require('../../assets/avatars/gold_bag_hard.png');

// Soft light behind a chest, fading out to nothing
function Glow({ color }: { color: string }) {
  const id = 'chestGlow' + color.slice(1);
  return (
    <Svg width={84} height={84}>
      <Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={color} stopOpacity={0.75} /><Stop offset="0.5" stopColor={color} stopOpacity={0.28} /><Stop offset="1" stopColor={color} stopOpacity={0} /></RadialGradient></Defs>
      <Circle cx={42} cy={42} r={42} fill={`url(#${id})`} />
    </Svg>
  );
}

// The reward at the end of a mission: a gold bag (Easy / Hard) or a chest (Medium / Conqueror).
// Chests always have a faint glow; once the reward can be collected the glow gets strong and pulses, and the picture wobbles.
function QuestReward({ source, color, ready, dim = false, bag = false, onPress }: { source: any; color: string; ready: boolean; dim?: boolean; bag?: boolean; onPress: () => void }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!ready) { pulse.setValue(0); wobble.setValue(0); return; }
    const p = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    const w = Animated.loop(Animated.sequence([
      Animated.timing(wobble, { toValue: 1, duration: 110, useNativeDriver: true }),
      Animated.timing(wobble, { toValue: -1, duration: 220, useNativeDriver: true }),
      Animated.timing(wobble, { toValue: 0, duration: 110, useNativeDriver: true }),
      Animated.delay(1400),
    ]));
    p.start(); w.start();
    return () => { p.stop(); w.stop(); };
  }, [ready, pulse, wobble]);
  const rotate = wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] });
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} hitSlop={8} style={styles.reward}>
      {!dim && (ready || !bag) && <Animated.View pointerEvents="none" style={[styles.glow, ready
        ? { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.2] }) }] }
        : { opacity: 0.45 }]}><Glow color={color} /></Animated.View>}
      <Animated.Image source={source} style={[bag ? styles.bag : styles.chest, dim && { opacity: 0.45 }, ready && { transform: [{ scale }, { rotate }] }]} resizeMode="contain" />
    </TouchableOpacity>
  );
}

export default function DailyQuestsCard({ preview, refreshKey = 0, onOpenChest, onOpenConquerorChest, open = true, onToggle, onUpgrade, onPlay }: { preview?: DailyQuestsState; refreshKey?: number; onOpenChest: () => void; onOpenConquerorChest: (ready: boolean) => void; open?: boolean; onToggle?: () => void; onUpgrade?: () => void; onPlay?: (quest: DailyQuest) => void }) {
  useLocale();
  const { profile, refreshProfile, syncMaps } = useAuth();
  const { showAlert } = useAlert();
  const { showToast } = useToast();
  const [state, setState] = useState<DailyQuestsState | null>(null);
  const [chest, setChest] = useState<ChestState | null>(null);
  const [failed, setFailed] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (__DEV__ && preview) {
      setState(preview);
      const medium = preview.quests.find(q => q.slot === 2)!;
      setChest({tier:1,progress:0,available:medium.progress>=medium.target && !medium.claimed,server_date:'demo',last_claim_date:null,reward:null});
      return;
    }
    if (!profile?.id) return;
    try {
      const [q, c] = await Promise.all([fetchDailyQuests(), supabase.rpc('get_daily_chest')]);
      setState(q); setFailed(false); setErrMsg('');
      if (c.data) setChest(c.data as ChestState);
    } catch (e) { setFailed(true); setErrMsg(e instanceof Error ? e.message : String(e)); }
  }, [profile?.id, profile?.is_conquerer, preview]);

  useFocusEffect(useCallback(() => { void load(); }, [load, refreshKey]));

  // Easy / Hard: the reward button opens a small pop-up in the mission's tier color showing what it pays
  const [rewardFor, setRewardFor] = useState<DailyQuest | null>(null);

  if (!profile) return null;
  // A quest disappears once it is finished and collected: Easy/Hard when claimed, Medium once its chest is opened.
  const isGone = (q: DailyQuest) => (q.slot === 2 ? q.progress >= q.target && !!chest && !chest.available : q.claimed);
  // the Conqueror quest (slot 4) shows for everyone; non-Conquerors see it locked (same look as Conqueror-only shop items)
  const visible = state ? state.quests.filter((q) => !isGone(q)) : [];
  const conqLocked = (q: DailyQuest) => q.slot === 4 && !profile.is_conquerer;
  const allDone = !!state && state.quests.length > 0 && visible.length === 0;
  const mult = profile.is_conquerer ? cfg('conqueror.multiplier', 2) : 1; // display only; the server applies the real multiplier
  const chestTier = CHEST_TIERS[Math.max(0, Math.min(5, (chest?.tier ?? 1) - 1))];
  const conqTier = chestTier; // the Conqueror mission gives a chest of the same tier as the Daily Chest

  const claim = async (q: DailyQuest) => {
    if (busy.current) return;
    busy.current = true;
    try {
      if (__DEV__ && preview) {
        setState(prev => prev && {...prev,quests:prev.quests.map(row => row.slot===q.slot ? {...row,claimed:true}:row)});
        showToast({title:t('dailyQuests.rewardToast'),message:t('dailyQuests.gold',{n:q.reward_gold})});
        return;
      }
      const r = await claimDailyQuest(q.slot);
      playPurchasedItem();
      showToast({
        title: t('dailyQuests.rewardToast'), message: '',
        body: (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
            {r.gold > 0 && <><GoldCoinIcon size={16} /><Text style={styles.toastAmt}>{r.gold.toLocaleString()}</Text></>}
            {r.xp > 0 && <><XpIcon size={14} /><Text style={styles.toastAmt}>{r.xp}</Text></>}
            {r.potion && <Image source={r.potion === 'gold_potion' ? require('../../assets/avatars/gold_potion.png') : require('../../assets/avatars/xp_potion.png')} style={styles.mapIcon} resizeMode="contain" />}
            {r.maps > 0 && <><Image source={MAP_ICON} style={styles.mapIcon} resizeMode="contain" /><Text style={styles.toastAmt}>{r.maps}</Text></>}
            {(r.tickets ?? 0) > 0 && <><Image source={TICKET_ICON} style={styles.mapIcon} resizeMode="contain" /><Text style={styles.toastAmt}>{r.tickets}</Text></>}
          </View>
        ),
      });
      await Promise.all([refreshProfile().catch(() => {}), syncMaps().catch(() => {})]);
      await load();
    } catch (e) {
      showAlert({ title: t('dailyQuests.title'), message: e instanceof Error ? e.message : t('dailyQuests.loadError') });
    } finally { busy.current = false; }
  };

  // A finished mission is collected by tapping anywhere on its row; its full bar says Claim / Open chest.
  const isReady = (q: DailyQuest) => q.progress >= q.target && !q.claimed && !conqLocked(q) && (q.slot !== 2 || !!chest?.available);
  const collect = (q: DailyQuest) => (q.slot === 2 ? onOpenChest() : q.slot === 4 ? onOpenConquerorChest(true) : void claim(q));

  // What sits on the right of a mission: its reward as a plain tappable picture
  const end = (q: DailyQuest, color: string) => {
    const done = q.progress >= q.target;
    if (conqLocked(q)) return (
      <View style={styles.reward}>
        <Image source={conqTier.closed} style={[styles.chest, { opacity: 0.45 }]} resizeMode="contain" />
        <View style={styles.lockBadge}><Ionicons name="lock-closed" size={10} color="#1a0d2e" /></View>
      </View>
    );
    if (q.slot === 4) return <QuestReward source={conqTier.closed} color={CONQ_COLOR} ready={done} onPress={() => onOpenConquerorChest(done)} />;
    // The chest can always be tapped: the popup says it is locked until the Medium quest is finished.
    if (q.slot === 2) return <QuestReward source={chestTier.closed} color={color} ready={isReady(q)} dim={done && !!chest && !chest.available} onPress={onOpenChest} />;
    return <QuestReward bag source={q.tier === 'easy' ? EASY_BAG : HARD_BAG} color={color} ready={done} onPress={() => (done ? collect(q) : setRewardFor(q))} />;
  };

  return (
    <View style={styles.card}>
      {/* the header is the collapse toggle: one title for the section */}
      <TouchableOpacity activeOpacity={0.8} disabled={!onToggle} onPress={onToggle} style={[styles.header, (allDone || !open) && styles.headerSolo]}>
        <Image source={CALENDAR_ICON} style={styles.calendar} resizeMode="contain" />
        <Text style={styles.headerTitle}>{t('dailyQuests.title')}</Text>
        {allDone && <Text style={styles.headerSub}>{t('dailyQuests.resetsIn', { time: formatCountdown(state!.resets_in) })}</Text>}
        {onToggle && <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={22} color="#aaa" style={{ marginLeft: 8 }} />}
      </TouchableOpacity>
      {!open ? null : failed && !state ? (
        <TouchableOpacity onPress={() => void load()}><Text style={styles.error}>{t('dailyQuests.loadError')} {t('dailyQuests.retry')}{__DEV__ && errMsg ? `\n${errMsg}` : ''}</Text></TouchableOpacity>
      ) : !state ? null : visible.map((q, i) => {
        const pct = Math.min(1, q.progress / q.target);
        const color = q.slot === 4 ? CONQ_COLOR : TIER_COLOR[q.tier];
        const title = questTitle(q);
        const ready = isReady(q);
        return (
          <TouchableOpacity key={q.slot} activeOpacity={0.85} disabled={!conqLocked(q) && !ready && (!onPlay || q.progress >= q.target)} onPress={conqLocked(q) ? onUpgrade : () => (ready ? collect(q) : onPlay?.(q))}
            style={[styles.block, i > 0 && styles.divider, q.slot === 4 && styles.conqBlock, conqLocked(q) && styles.conqLockedBlock]}>
            {/* difficulty sits under the icon, so every row has the same title + bar */}
            <View style={[styles.iconCol, conqLocked(q) && styles.dimmed]}>
              <Image source={q.slot === 4 ? CONQ_ICON : questIcon(q)} style={styles.questIcon} resizeMode="contain" />
              {q.slot !== 4 && <Text style={[styles.tier, { color }]} numberOfLines={1} adjustsFontSizeToFit>{t('dailyQuests.' + q.tier)}</Text>}
            </View>
            <View style={[styles.main, conqLocked(q) && styles.dimmed]}>
              <View style={styles.titleRow}>
                <Text style={[styles.questTitle, title.length > 70 && { fontSize: 12.5 }]}>{title}</Text>
                {q.slot === 2 && ((q.bonus_gold ?? 0) > 0 || (q.bonus_tickets ?? 0) > 0) && <QuestBonusRow gold={(q.bonus_gold ?? 0) * mult} xp={(q.bonus_xp ?? 0) * mult} tickets={q.bonus_tickets ?? 0} size={11} />}
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
                {ready ? <Text style={styles.claimText}>{t(q.slot === 2 || q.slot === 4 ? 'dailyQuests.openChest' : 'dailyQuests.claim')}</Text>
                  : <Text style={styles.progressText}>{q.progress} / {q.target}</Text>}
              </View>
            </View>
            {end(q, color)}
          </TouchableOpacity>
        );
      })}
      <Modal visible={!!rewardFor} transparent animationType="fade" onRequestClose={() => setRewardFor(null)} statusBarTranslucent>
        <TouchableOpacity activeOpacity={1} style={styles.popupOverlay} onPress={() => setRewardFor(null)}>
          {rewardFor && (() => {
            const c = TIER_COLOR[rewardFor.tier];
            const q = rewardFor;
            return (
              <View style={[styles.popup, { borderColor: c }]}>
                <Text style={[styles.popupTier, { color: c }]}>{t('dailyQuests.' + q.tier)}</Text>
                <Text style={styles.popupTitle}>{t('dailyQuests.rewardToast')}</Text>
                <View style={styles.popupRewards}>
                  <QuestBonusRow gold={(q.reward_gold + (q.bonus_gold ?? 0)) * mult} xp={(q.reward_xp + (q.bonus_xp ?? 0)) * mult} tickets={q.bonus_tickets ?? 0} size={24} />
                  {q.reward_potion && <>
                    <Image source={require('../../assets/avatars/gold_potion.png')} style={styles.popupIcon} resizeMode="contain" />
                    <Text style={styles.popupAmt}>/</Text>
                    <Image source={require('../../assets/avatars/xp_potion.png')} style={styles.popupIcon} resizeMode="contain" />
                  </>}
                  {q.reward_maps > 0 && <><Image source={MAP_ICON} style={styles.popupIcon} resizeMode="contain" /><Text style={styles.popupAmt}>{q.reward_maps}</Text></>}
                </View>
                {q.reward_potion && !!q.potion_boost && <View style={{ gap: 2 }}>
                  <Text style={styles.popupPotion}>{t('dailyChest.rewardNames.gold_potion')} / {t('dailyChest.rewardNames.xp_potion')}</Text>
                  <Text style={styles.popupNote}>{t('dailyChest.rewardPotion', { boost: q.potion_boost, n: q.potion_quizzes })}</Text>
                </View>}
                <TouchableOpacity style={[styles.popupBtn, { backgroundColor: c }]} onPress={() => setRewardFor(null)}><Text style={styles.btnText}>{t('dailyQuests.close')}</Text></TouchableOpacity>
              </View>
            );
          })()}
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1a1a2e', borderRadius: 18, borderWidth: 2, borderColor: '#2a2a4e', marginBottom: 12, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingTop: 12, paddingBottom: 2 },
  headerSolo: { paddingBottom: 12 },
  calendar: { width: 24, height: 24, marginRight: 8 },
  headerTitle: { flex: 1, color: '#fff', fontSize: 16, fontWeight: '900' },
  headerSub: { color: '#9aa', fontSize: 12, fontWeight: '700' },
  block: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 10 },
  divider: { borderTopWidth: 2, borderTopColor: '#2a2a4e' },
  main: { flex: 1, gap: 6 },
  questTitle: { flex: 1, color: '#fff', fontSize: 14, fontWeight: '800' },
  tier: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.3, textAlign: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconCol: { width: 46, alignItems: 'center', gap: 3 },
  questIcon: { width: 32, height: 32, borderRadius: 7 },
  track: { height: 18, borderRadius: 9, backgroundColor: '#2c3a4a', overflow: 'hidden', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 9 },
  progressText: { color: '#fff', fontSize: 11, lineHeight: 14, fontWeight: '900', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 3 },
  reward: { width: 56, height: 54, alignItems: 'center', justifyContent: 'center' },
  claimText: { color: '#1a1a2e', fontSize: 12, lineHeight: 15, fontWeight: '900', textAlign: 'center' },
  popupOverlay: { flex: 1, backgroundColor: 'rgba(5,4,14,0.8)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  popup: { width: '100%', maxWidth: 320, backgroundColor: '#161325', borderWidth: 3, borderRadius: 24, padding: 22, alignItems: 'center', gap: 10 },
  popupTier: { fontSize: 12, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },
  popupTitle: { color: '#fff', fontSize: 22, fontWeight: '900' },
  popupRewards: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6, marginVertical: 10 },
  popupPotion: { color: '#fff', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  popupNote: { color: '#c5cbe0', fontSize: 13, lineHeight: 18, textAlign: 'center' },
  popupIcon: { width: 30, height: 30 },
  popupAmt: { color: '#fff', fontSize: 24, fontWeight: '800' },
  popupBtn: { alignSelf: 'stretch', height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  toastAmt: { color: '#fff', fontSize: 14, fontWeight: '800', marginRight: 6 },
  mapIcon: { width: 16, height: 16 },
  glow: { position: 'absolute', left: -14, top: -15, width: 84, height: 84 },
  chest: { width: 62, height: 54 },
  bag: { width: 42, height: 42 },
  btnText: { color: '#1a1a2e', fontSize: 13, fontWeight: '900' },
  error: { color: '#ff8a8a', fontSize: 13, padding: 14 },
  // Conqueror quest: purple like the Conqueror-only shop cards (cardStates premium palette)
  conqBlock: { backgroundColor: '#1a0d2e', borderTopColor: '#5a3a8a' },
  conqLockedBlock: { backgroundColor: '#140a24' },
  dimmed: { opacity: 0.45 },
  lockBadge: { position: 'absolute', right: 0, bottom: 0, width: 18, height: 18, borderRadius: 9, backgroundColor: CONQ_COLOR, alignItems: 'center', justifyContent: 'center' },
});
