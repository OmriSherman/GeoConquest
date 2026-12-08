import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { CHEST_TIERS, ChestState, rewardImage, rewardName } from '../lib/dailyChest';
import { DailyQuest, DailyQuestsState, claimConquerorChest, claimDailyQuest, fetchDailyQuests, formatCountdown, questTitle } from '../lib/dailyQuests';
import { maybePromptForNotifications } from '../lib/notifications';
import { playPurchasedItem, playVictory } from '../lib/audio';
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

// Chest at the end of the Hard quest. When it can be opened it glows, pulses and wobbles to say "ready".
function QuestChest({ source, color, ready, dim, onPress }: { source: any; color: string; ready: boolean; dim: boolean; onPress: () => void }) {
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
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.chestBtn}>
      {ready && <Animated.View pointerEvents="none" style={[styles.glow, { backgroundColor: color, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.7] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.3] }) }] }]} />}
      <Animated.Image source={source} style={[styles.chest, dim && { opacity: 0.45 }, ready && { transform: [{ scale }, { rotate }] }]} resizeMode="contain" />
    </TouchableOpacity>
  );
}

export default function DailyQuestsCard({ refreshKey = 0, onOpenChest, open = true, onToggle, onUpgrade }: { refreshKey?: number; onOpenChest: () => void; open?: boolean; onToggle?: () => void; onUpgrade?: () => void }) {
  useLocale();
  const { profile, refreshProfile, syncMaps } = useAuth();
  const { showAlert } = useAlert();
  const { showToast } = useToast();
  const [state, setState] = useState<DailyQuestsState | null>(null);
  const [chest, setChest] = useState<ChestState | null>(null);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (!profile?.id) return;
    try {
      const [q, c] = await Promise.all([fetchDailyQuests(), supabase.rpc('get_daily_chest')]);
      setState(q); setFailed(false);
      if (c.data) setChest(c.data as ChestState);
    } catch { setFailed(true); }
  }, [profile?.id]);

  useFocusEffect(useCallback(() => { void load(); }, [load, refreshKey]));

  if (!profile) return null;
  // A quest disappears once it is finished and collected: Easy/Medium when claimed, Hard once its chest is opened.
  const isGone = (q: DailyQuest) => (q.slot === 3 ? q.progress >= q.target && !!chest && !chest.available : q.claimed);
  // the Conqueror quest (slot 4) shows for everyone; non-Conquerors see it locked (same look as Conqueror-only shop items)
  const visible = state ? state.quests.filter((q) => !isGone(q)) : [];
  const conqLocked = (q: DailyQuest) => q.slot === 4 && !profile.is_conquerer;
  const allDone = !!state && state.quests.length > 0 && visible.length === 0;
  const mult = profile.is_conquerer ? 2 : 1; // display only; the server applies the real multiplier
  const chestTier = CHEST_TIERS[Math.max(0, Math.min(5, (chest?.tier ?? 1) - 1))];
  const conqTier = CHEST_TIERS[Math.max(0, Math.min(5, chest?.tier ?? 1))]; // one tier above the countdown chest

  const openConqueror = async (q: DailyQuest) => {
    if (q.progress < q.target) { showAlert({ title: t('dailyQuests.conquerorChest', { tier: t(`dailyChest.tiers.${conqTier.name}`) }), message: t('dailyQuests.conquerorLocked') }); return; }
    if (busy.current) return;
    busy.current = true;
    try {
      const r = await claimConquerorChest();
      playVictory();
      const amount = r.kind === 'gold' || r.kind === 'tickets' ? `+${r.quantity.toLocaleString()} ` : '';
      showAlert({
        variant: 'unique',
        title: t('dailyQuests.conquerorChest', { tier: t(`dailyChest.tiers.${CHEST_TIERS[Math.max(0, Math.min(5, r.tier - 1))].name}`) }),
        message: amount + (r.avatar_id ? rewardName(r) : t(`dailyChest.rewardNames.${r.kind}`)),
        icon: <Image source={rewardImage(r)} style={{ width: 64, height: 64 }} resizeMode="contain" />,
      });
      await refreshProfile().catch(() => {});
      await load();
    } catch (e) {
      showAlert({ title: t('dailyQuests.title'), message: e instanceof Error ? e.message : t('dailyQuests.loadError') });
    } finally { busy.current = false; }
  };

  const claim = async (q: DailyQuest) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const r = await claimDailyQuest(q.slot);
      setTimeout(() => { void maybePromptForNotifications(); }, 2500); // good moment: first claimed quest
      playPurchasedItem();
      showToast({
        title: t('dailyQuests.rewardToast'), message: '',
        body: (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
            {r.gold > 0 && <><GoldCoinIcon size={16} /><Text style={styles.toastAmt}>{r.gold.toLocaleString()}</Text></>}
            {r.xp > 0 && <><XpIcon size={14} /><Text style={styles.toastAmt}>{r.xp}</Text></>}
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

  // What sits at the end of the progress bar: the reward, a Claim button once done, or the chest for the Hard quest.
  const end = (q: DailyQuest, color: string) => {
    const done = q.progress >= q.target;
    if (q.claimed) return <Text style={styles.claimedText}>{t('dailyQuests.claimed')}</Text>;
    if (conqLocked(q)) return (
      <View style={styles.conqStamp}>
        <Image source={CONQ_ICON} style={{ width: 14, height: 14 }} resizeMode="contain" />
        <Text style={styles.conqStampText}>{t('dailyQuests.conquerorOnly')}</Text>
      </View>
    );
    if (q.slot === 4) return <QuestChest source={conqTier.closed} color={CONQ_COLOR} ready={done} dim={false} onPress={() => void openConqueror(q)} />;
    if (q.slot === 3) {
      // The chest can always be tapped: the popup says it is locked until the Hard quest is finished.
      return (
        <QuestChest source={chestTier.closed} color={chestTier.color} ready={done && !!chest?.available} dim={done && !!chest && !chest.available} onPress={onOpenChest} />
      );
    }
    if (done) return <TouchableOpacity style={[styles.btn, { backgroundColor: color }]} onPress={() => void claim(q)}><Text style={styles.btnText}>{t('dailyQuests.claim')}</Text></TouchableOpacity>;
    return (
      <View style={[styles.reward, { borderColor: color }]}>
        <GoldCoinIcon size={14} /><Text style={styles.rewardText}>{(q.reward_gold + (q.bonus_gold ?? 0)) * mult}</Text>
        {q.reward_xp + (q.bonus_xp ?? 0) > 0 && <><XpIcon size={12} /><Text style={styles.rewardText}>{(q.reward_xp + (q.bonus_xp ?? 0)) * mult}</Text></>}
        {(q.bonus_tickets ?? 0) > 0 && <><Image source={TICKET_ICON} style={styles.mapIcon} resizeMode="contain" /><Text style={styles.rewardText}>{q.bonus_tickets}</Text></>}
        {q.reward_maps > 0 && <><Image source={MAP_ICON} style={styles.mapIcon} resizeMode="contain" /><Text style={styles.rewardText}>{q.reward_maps}</Text></>}
      </View>
    );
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
        <TouchableOpacity onPress={() => void load()}><Text style={styles.error}>{t('dailyQuests.loadError')} {t('dailyQuests.retry')}</Text></TouchableOpacity>
      ) : !state ? null : visible.map((q, i) => {
        const pct = Math.min(1, q.progress / q.target);
        const color = q.slot === 4 ? CONQ_COLOR : TIER_COLOR[q.tier];
        const title = questTitle(q);
        return (
          <TouchableOpacity key={q.slot} activeOpacity={0.85} disabled={!conqLocked(q)} onPress={onUpgrade}
            style={[styles.block, i > 0 && styles.divider, q.slot === 4 && styles.conqBlock, conqLocked(q) && styles.conqLockedBlock]}>
            <View style={[styles.head, conqLocked(q) && styles.dimmed]}>
              <Image source={q.slot === 4 ? CONQ_ICON : questIcon(q)} style={styles.questIcon} resizeMode="contain" />
              <Text style={[styles.questTitle, title.length > 42 && { fontSize: 12.5 }, title.length > 70 && { fontSize: 11.5 }]}>{title}</Text>
              <View style={styles.tierCol}>
                <Text style={[styles.tier, { color }]}>{q.slot === 4 ? t('dailyQuests.conquerorTier') : t('dailyQuests.' + q.tier)}</Text>
                {q.tier === 'hard' && ((q.bonus_gold ?? 0) > 0 || (q.bonus_tickets ?? 0) > 0) && <QuestBonusRow gold={(q.bonus_gold ?? 0) * mult} xp={(q.bonus_xp ?? 0) * mult} tickets={q.bonus_tickets ?? 0} size={11} />}
              </View>
            </View>
            <View style={styles.barRow}>
              <View style={[styles.track, conqLocked(q) && styles.dimmed]}>
                <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]}>
                  {pct > 0 && <View style={styles.shine} />}
                </View>
                <Text style={styles.progressText}>{q.progress} / {q.target}</Text>
              </View>
              <View style={styles.end}>{end(q, color)}</View>
            </View>
          </TouchableOpacity>
        );
      })}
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
  block: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14 },
  divider: { borderTopWidth: 2, borderTopColor: '#2a2a4e' },
  head: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
  questTitle: { flex: 1, color: '#fff', fontSize: 15, fontWeight: '800' },
  tier: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2 },
  tierCol: { alignItems: 'flex-end', gap: 3 },
  questIcon: { width: 26, height: 26 },
  barRow: { flexDirection: 'row', alignItems: 'center' },
  track: { flex: 1, height: 26, borderRadius: 13, backgroundColor: '#2c3a4a', overflow: 'hidden', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 13 },
  shine: { position: 'absolute', left: 8, right: 8, top: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  progressText: { color: '#fff', fontSize: 13, fontWeight: '900', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 },
  end: { marginLeft: 8, minWidth: 92, alignItems: 'center', justifyContent: 'center' },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#0a0a2a', borderWidth: 2, borderRadius: 14, paddingHorizontal: 8, height: 30 },
  rewardText: { color: '#fff', fontSize: 12, fontWeight: '800', marginRight: 3 },
  toastAmt: { color: '#fff', fontSize: 14, fontWeight: '800', marginRight: 6 },
  mapIcon: { width: 16, height: 16 },
  chestBtn: { alignItems: 'center', justifyContent: 'center', width: 64, height: 30 },
  glow: { position: 'absolute', width: 34, height: 34, borderRadius: 17 },
  chest: { width: 38, height: 32 },
  btn: { paddingHorizontal: 16, height: 30, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#1a1a2e', fontSize: 13, fontWeight: '900' },
  claimedText: { color: '#6EE7A8', fontSize: 12, fontWeight: '800', paddingLeft: 10 },
  error: { color: '#ff8a8a', fontSize: 13, padding: 14 },
  // Conqueror quest: purple like the Conqueror-only shop cards (cardStates premium palette)
  conqBlock: { backgroundColor: '#1a0d2e', borderTopColor: '#5a3a8a' },
  conqLockedBlock: { backgroundColor: '#140a24' },
  dimmed: { opacity: 0.45 },
  conqStamp: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#2a1a4a', borderWidth: 1, borderColor: '#9B59B6', borderRadius: 8, paddingHorizontal: 6, height: 26 },
  conqStampText: { color: '#C9A2FF', fontSize: 10, fontWeight: '900', letterSpacing: 0.3 },
});
