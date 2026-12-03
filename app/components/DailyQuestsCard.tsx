import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { CHEST_TIERS, ChestState } from '../lib/dailyChest';
import { DailyQuest, DailyQuestsState, claimDailyQuest, fetchDailyQuests, formatCountdown, questTitle } from '../lib/dailyQuests';
import { maybePromptForNotifications } from '../lib/notifications';
import { playPurchasedItem } from '../lib/audio';
import { t, useLocale } from '../lib/i18n';
import GoldCoinIcon from './GoldCoinIcon';
import { XpIcon } from './XpIcon';

const TIER_COLOR = { easy: '#6EE7A8', medium: '#6CB6FF', hard: '#FFB45E' } as const;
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

export default function DailyQuestsCard({ refreshKey = 0, onOpenChest }: { refreshKey?: number; onOpenChest: () => void }) {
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
  const isGone = (q: DailyQuest) => (q.tier === 'hard' ? q.progress >= q.target && !!chest && !chest.available : q.claimed);
  const visible = state ? state.quests.filter((q) => !isGone(q)) : [];
  const allDone = !!state && state.quests.length > 0 && visible.length === 0;
  const mult = profile.is_conquerer ? 2 : 1; // display only; the server applies the real multiplier
  const chestTier = CHEST_TIERS[Math.max(0, Math.min(5, (chest?.tier ?? 1) - 1))];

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
    if (q.tier === 'hard') {
      // The chest can always be tapped: the popup says it is locked until the Hard quest is finished.
      return (
        <QuestChest source={chestTier.closed} color={chestTier.color} ready={done && !!chest?.available} dim={done && !!chest && !chest.available} onPress={onOpenChest} />
      );
    }
    if (done) return <TouchableOpacity style={[styles.btn, { backgroundColor: color }]} onPress={() => void claim(q)}><Text style={styles.btnText}>{t('dailyQuests.claim')}</Text></TouchableOpacity>;
    return (
      <View style={[styles.reward, { borderColor: color }]}>
        <GoldCoinIcon size={14} /><Text style={styles.rewardText}>{q.reward_gold * mult}</Text>
        {q.reward_xp > 0 && <><XpIcon size={12} /><Text style={styles.rewardText}>{q.reward_xp * mult}</Text></>}
        {q.reward_maps > 0 && <><Image source={MAP_ICON} style={styles.mapIcon} resizeMode="contain" /><Text style={styles.rewardText}>{q.reward_maps}</Text></>}
      </View>
    );
  };

  return (
    <View style={styles.card}>
      <View style={[styles.header, allDone && styles.headerSolo]}>
        <Image source={CALENDAR_ICON} style={styles.calendar} resizeMode="contain" />
        <Text style={styles.headerTitle}>{t('dailyQuests.title')}</Text>
        {allDone && <Text style={styles.headerSub}>{t('dailyQuests.resetsIn', { time: formatCountdown(state!.resets_in) })}</Text>}
      </View>
      {failed && !state ? (
        <TouchableOpacity onPress={() => void load()}><Text style={styles.error}>{t('dailyQuests.loadError')} {t('dailyQuests.retry')}</Text></TouchableOpacity>
      ) : !state ? null : visible.map((q, i) => {
        const pct = Math.min(1, q.progress / q.target);
        const color = TIER_COLOR[q.tier];
        const title = questTitle(q);
        return (
          <View key={q.slot} style={[styles.block, i > 0 && styles.divider]}>
            <View style={styles.head}>
              <Text style={[styles.questTitle, title.length > 42 && { fontSize: 12.5 }, title.length > 70 && { fontSize: 11.5 }]}>{title}</Text>
              <Text style={[styles.tier, { color }]}>{t('dailyQuests.' + q.tier)}</Text>
            </View>
            <View style={styles.barRow}>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]}>
                  {pct > 0 && <View style={styles.shine} />}
                </View>
                <Text style={styles.progressText}>{q.progress} / {q.target}</Text>
              </View>
              <View style={styles.end}>{end(q, color)}</View>
            </View>
          </View>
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
  barRow: { flexDirection: 'row', alignItems: 'center' },
  track: { flex: 1, height: 26, borderRadius: 13, backgroundColor: '#2c3a4a', overflow: 'hidden', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 13 },
  shine: { position: 'absolute', left: 8, right: 8, top: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  progressText: { color: '#fff', fontSize: 13, fontWeight: '900', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 },
  end: { marginLeft: 8, width: 92, alignItems: 'center', justifyContent: 'center' },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#0a0a2a', borderWidth: 2, borderRadius: 14, paddingHorizontal: 8, height: 30 },
  rewardText: { color: '#fff', fontSize: 12, fontWeight: '800', marginRight: 3 },
  toastAmt: { color: '#fff', fontSize: 14, fontWeight: '800', marginRight: 6 },
  mapIcon: { width: 16, height: 16 },
  chestBtn: { alignItems: 'center', justifyContent: 'center', width: 64, height: 56 },
  glow: { position: 'absolute', width: 56, height: 56, borderRadius: 28 },
  chest: { width: 52, height: 46 },
  btn: { paddingHorizontal: 16, height: 30, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#1a1a2e', fontSize: 13, fontWeight: '900' },
  claimedText: { color: '#6EE7A8', fontSize: 12, fontWeight: '800', paddingLeft: 10 },
  error: { color: '#ff8a8a', fontSize: 13, padding: 14 },
});
