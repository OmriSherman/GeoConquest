import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, AppState, Easing, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { CHEST_AVATARS, CHEST_TIERS, ChestReward, ChestRewardKind, ChestState, Potion, PotionKind, REWARD_IMAGES, REWARD_KINDS, REWARD_NAMES, rewardImage, rewardName } from '../lib/dailyChest';
import { playChestBurst, playChestRumble, playPurchase, playReject } from '../lib/audio';
import { useAlert } from '../context/AlertContext';
import { claimConquerorChest } from '../lib/dailyQuests';
import TopFallConfetti from './TopFallConfetti';
import { DEV_MODE } from '../lib/devMode';
import { t, useLocale } from '../lib/i18n';
import { XpIcon } from './XpIcon';
import QuestBonusRow from './QuestBonusRow';
import { MYTHIC_REWARD_IMAGES } from '../lib/mythicChest';
import { loadPotionPreview, activatePotionPreview, purchasePotionPreview } from '../lib/potionPreview';
import { getRegularPotionPrice } from '../lib/potionPricing';
import { salePrice, saleFor, useEvents } from '../lib/events';

function tierName(name: string) {
  return t(`dailyChest.tiers.${name}`, { defaultValue: name });
}

function chestLabel(name: string) {
  return t('dailyChest.chestLabel', { tier: tierName(name), defaultValue: `${name} Chest` });
}

// Mythic chest potions (+200%) get their own name so they're told apart from regular ones.
function potionName(kind: ChestRewardKind, boost = 50) {
  if (boost >= 200 && (kind === 'xp_potion' || kind === 'gold_potion')) return t(kind === 'xp_potion' ? 'mythicChest.rewards.xpPotion' : 'mythicChest.rewards.goldPotion');
  return rewardDisplayName(kind);
}

function rewardDisplayName(kind: ChestRewardKind) {
  return t(`dailyChest.rewardNames.${kind}`, { defaultValue: REWARD_NAMES[kind] });
}

const RAY_ANGLES = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165];

function quizCount(n: number) {
  return t('dailyChest.quizCount', { n, defaultValue: `${n} quizzes` });
}

// conquerorRequest opens this same modal for the Conqueror mission's chest (looks identical; claims the Conqueror chest instead); conquerorReady = the mission is done
export default function DailyRewardModal({ tourFooter, onTourClose, demoAvailable, inventoryRequest = 0, openRequest = 0, conquerorRequest = 0, conquerorReady = false, onClaimed }: { tourFooter?: React.ReactNode; onTourClose?:()=>void; demoAvailable?: boolean; inventoryRequest?: number; openRequest?: number; conquerorRequest?: number; conquerorReady?: boolean; onClaimed?: () => void }) {
  useLocale();
  const { profile, claimDailyReward, unlockedItems, refreshProfile } = useAuth();
  const { showNotEnoughGoldAlert } = useAlert();
  const events = useEvents();
  const [buyingPotion, setBuyingPotion] = useState(false);
  const [chest, setChest] = useState<ChestState | null>(null);
  const [visible, setVisible] = useState(false);
  const [inventoryVisible, setInventoryVisible] = useState(false);
  const [oddsVisible, setOddsVisible] = useState(false);
  const [reward, setReward] = useState<ChestReward | null>(null);
  const [phase, setPhase] = useState<'ready' | 'opening' | 'revealed'>('ready');
  const [error, setError] = useState('');
  const [inventoryError, setInventoryError] = useState('');
  const [potions, setPotions] = useState<Potion[]>([]);
  const [active, setActive] = useState<{ kind: PotionKind; remaining: number; boost_percent?: number }[]>([]);
  const [activating, setActivating] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [previewTier, setPreviewTier] = useState<number | null>(null);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [previewKind, setPreviewKind] = useState<ChestRewardKind>('gold');
  const [previewAvailable, setPreviewAvailable] = useState(true);
  const [conq, setConq] = useState(false);
  const [countUp, setCountUp] = useState<number | null>(null);
  const opening = useRef(false);
  const activationLock = useRef(false);
  const mounted = useRef(true);
  const wobble = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;
  const idle = useRef(new Animated.Value(0)).current;
  const charge = useRef(new Animated.Value(0)).current; // build-up while opening: chest grows, halo swells
  const flash = useRef(new Animated.Value(0)).current;  // white flash at the moment the lid bursts
  const rays = useRef(new Animated.Value(0)).current;   // light rays spinning behind the reward
  const count = useRef(new Animated.Value(0)).current;  // gold / ticket amount counting up
  const isHighTier = (previewTier ?? reward?.tier ?? chest?.tier ?? 1) >= 4;
  useEffect(() => {
    mounted.current = true;
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => { mounted.current = false; sub.remove(); wobble.stopAnimation(); reveal.stopAnimation(); };
  }, [wobble, reveal]);
  const loadPotions = useCallback(async () => {
    if (!profile?.id) return;
    if (DEV_MODE) {
      setInventoryError('');
      const preview = await loadPotionPreview(profile.id);
      setPotions(preview.bag.filter(p => p.quantity > 0));
      setActive(preview.active.filter(p => p.remaining > 0));
      return;
    }
    let [bag, boosts]: [any, any] = await Promise.all([
      supabase.from('user_potions').select('kind,duration,quantity,boost_percent').eq('user_id', profile.id).gt('quantity', 0).order('duration'),
      supabase.from('active_potions').select('kind,remaining,boost_percent').eq('user_id', profile.id).gt('remaining', 0),
    ]);
    if (bag.error || boosts.error) {
      [bag, boosts] = await Promise.all([
        supabase.from('user_potions').select('kind,duration,quantity').eq('user_id', profile.id).gt('quantity', 0).order('duration'),
        supabase.from('active_potions').select('kind,remaining').eq('user_id', profile.id).gt('remaining', 0),
      ]);
    }
    if (!mounted.current) return;
    if (bag.error || boosts.error) { setInventoryError(t('errors.loadPotions')); return; }
    setInventoryError('');
    setPotions((bag.data ?? []) as Potion[]); setActive((boosts.data ?? []) as typeof active);
  }, [profile?.id]);
  useEffect(() => {
    if (inventoryRequest > 0) { setVisible(false); setInventoryVisible(true); void loadPotions(); }
  }, [inventoryRequest, loadPotions]);
  const load = useCallback(async () => {
    if (__DEV__ && demoAvailable !== undefined) {
      setChest({tier:1,progress:0,available:demoAvailable,server_date:'demo',last_claim_date:null,reward:null});
      return;
    }
    if (!profile?.id || opening.current) return;
    const { data, error: failure } = await supabase.rpc('get_daily_chest');
    if (!mounted.current || opening.current) return;
    if (failure || !data) { setError(t('errors.loadChest')); return; }
    const state = data as ChestState;
    setChest(state); setError('');
    // Daily Quests: the chest no longer pops up on its own; it opens from the Medium quest row.
  }, [profile?.id]);
  useEffect(() => {
    if (openRequest > 0) {
      if (__DEV__ && demoAvailable !== undefined) {
        setPreviewTier(demoAvailable ? 1 : null); setPreviewAvailable(demoAvailable); setPreviewKind('gold');
      }
      setConq(false); setReward(null); setPhase('ready'); setVisible(true); void load(); }
  }, [openRequest, load]);
  useEffect(() => {
    if (conquerorRequest > 0) { setConq(true); setReward(null); setPhase('ready'); setError(''); setVisible(true); void load(); }
  }, [conquerorRequest, load]);
  useFocusEffect(useCallback(() => {
    if (__DEV__ && demoAvailable !== undefined) { void load(); return; }
    void load(); void loadPotions();
    const sub = AppState.addEventListener('change', state => { if (state === 'active') { void load(); void loadPotions(); } });
    const timer = setInterval(() => { if (AppState.currentState === 'active') void load(); }, 60000);
    return () => { sub.remove(); clearInterval(timer); };
  }, [load, loadPotions]));
  useEffect(() => {
    if (!visible || phase === 'opening' || reducedMotion) { idle.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(idle, { toValue: 1, duration: 1300, useNativeDriver: true }),
      Animated.timing(idle, { toValue: 0, duration: 1300, useNativeDriver: true }),
    ]));
    loop.start(); return () => loop.stop();
  }, [visible, phase, reducedMotion, idle]);
  useEffect(() => {
    if (phase !== 'revealed' || reducedMotion) { rays.setValue(0); return; }
    const loop = Animated.loop(Animated.timing(rays, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true }));
    loop.start(); return () => loop.stop();
  }, [phase, reducedMotion, rays]);
  useEffect(() => {
    if (phase !== 'revealed' || !reward || (reward.kind !== 'gold' && reward.kind !== 'tickets')) { setCountUp(null); return; }
    if (reducedMotion) { setCountUp(reward.quantity); return; }
    count.setValue(0); setCountUp(0);
    const id = count.addListener(({ value }) => setCountUp(Math.round(value)));
    Animated.timing(count, { toValue: reward.quantity, duration: 900, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => count.removeListener(id);
  }, [phase, reward, reducedMotion, count]);
  const openChest = async () => {
    const isPreview = __DEV__ && previewTier !== null;
    if (opening.current || (conq && !conquerorReady) || (!conq && !isPreview && !chest?.available) || (isPreview && !previewAvailable)) return;
    opening.current = true; setPhase('opening'); setError(''); reveal.setValue(0); charge.setValue(0);
    // Build-up: the chest rattles harder and faster, grows and glows; Gold tier and up take longer and end bigger
    const epic = ((isPreview ? previewTier : chest?.tier) ?? 1) >= 4;
    const buildMs = epic ? 1900 : 1500;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (!reducedMotion) {
      playChestRumble();
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      timers.push(setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}), buildMs * 0.45));
      timers.push(setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}), buildMs * 0.8));
    }
    const amps = [0.25, -0.25, 0.4, -0.4, 0.55, -0.55, 0.7, -0.7, 0.85, -0.85, 1, -1, 1, -1, 0];
    const animation = reducedMotion ? Promise.resolve() : new Promise<void>(resolve => {
      Animated.parallel([
        Animated.sequence(amps.map((toValue, i) => Animated.timing(wobble, { toValue, duration: Math.max(45, (buildMs / amps.length) * (1.5 - i / amps.length)), useNativeDriver: true }))),
        Animated.timing(charge, { toValue: 1, duration: buildMs, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]).start(() => resolve());
    });
    try {
      let state: ChestState | null = null;
      let got: ChestReward | null;
      if (isPreview) {
        await animation;
        const selectedTier = CHEST_TIERS[previewTier - 1];
        const avatar = CHEST_AVATARS.find(a => a.tier <= previewTier) ?? CHEST_AVATARS[0];
        got = {
          kind: previewKind,
          quantity: previewKind === 'gold' ? selectedTier.gold * multiplier : previewKind === 'tickets' ? selectedTier.tickets * multiplier : 1,
          tier: previewTier,
          ...(previewKind === 'avatar' ? { avatar_id: avatar.id } : {}),
          ...(previewKind.includes('potion') ? { duration: selectedTier.duration, boost_percent: 50 } : {}),
        };
        state = { tier: previewTier, progress: previewProgress, last_claim_date: null, available: false, reward: got, server_date: new Date().toISOString().slice(0, 10) };
      } else if (__DEV__ && demoAvailable !== undefined) {
        throw new Error('Replay is locked');
      } else if (conq) {
        const [r] = await Promise.all([claimConquerorChest(), animation]);
        got = r;
        void refreshProfile().catch(() => {});
      } else {
        const [claimedState] = await Promise.all([claimDailyReward(), animation]);
        state = claimedState; got = claimedState.reward;
      }
      if (!mounted.current) return;
      if (state) setChest(state);
      onClaimed?.();
      if (!got) { setPhase('ready'); setError("Today's reward was already claimed. Your next chest opens tomorrow."); return; }
      setReward(got); setPhase('revealed'); charge.setValue(0);
      playChestBurst(epic);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      AccessibilityInfo.announceForAccessibility(`${rewardName(got)} received. Quantity ${got.quantity}.`);
      if (!reducedMotion) { flash.setValue(1); Animated.timing(flash, { toValue: 0, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(); }
      Animated.spring(reveal, { toValue: 1, speed: reducedMotion ? 100 : 10, bounciness: reducedMotion ? 0 : 14, useNativeDriver: true }).start();
      if (!isPreview) void loadPotions();
    } catch (e) {
      await animation;
      if (mounted.current) { setError(e instanceof Error ? e.message : t('errors.openChest')); setPhase('ready'); }
    } finally { opening.current = false; wobble.setValue(0); charge.setValue(0); timers.forEach(clearTimeout); }
  };
  // Trying to open a locked chest: it shakes its head (fast side-to-side wiggle) with a reject sound
  const shakeLocked = () => {
    if (opening.current) return;
    playReject(); void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    if (reducedMotion) return;
    wobble.setValue(0);
    Animated.sequence([0.9, -0.9, 0.7, -0.7, 0.4, -0.4, 0].map(toValue => Animated.timing(wobble, { toValue, duration: 55, useNativeDriver: true }))).start();
  };
  const buyPotion = async (kind: PotionKind) => {
    if (!profile || buyingPotion) return;
    const price = salePrice(getRegularPotionPrice(kind, profile.xp ?? 0), saleFor(events, 'potions'));
    if ((profile.gold_balance ?? 0) < price) { showNotEnoughGoldAlert({}); return; }
    setBuyingPotion(true); setInventoryError('');
    try {
      if (DEV_MODE) await purchasePotionPreview(profile.id, kind);
      else {
        const { error } = await supabase.rpc('purchase_regular_potion', { p_kind: kind });
        if (error) throw error;
        await refreshProfile();
      }
      playPurchase();
      await loadPotions();
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('shop.purchaseFailed');
      if (/not enough gold|insufficient gold/i.test(msg)) showNotEnoughGoldAlert({}); else setInventoryError(msg);
    }
    finally { setBuyingPotion(false); }
  };

  const activate = async (potion: Potion) => {
    if (activationLock.current) return;
    activationLock.current = true; setActivating(true); setInventoryError('');
    try {
      if (DEV_MODE) {
        playPurchase(); void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        await activatePotionPreview(profile!.id, potion);
        await loadPotions();
        return;
      }
      const { error: failure } = await supabase.rpc('activate_potion', { p_kind: potion.kind, p_duration: potion.duration, ...((potion.boost_percent ?? 50) < 50 ? { p_boost: potion.boost_percent } : {}) });
      if (failure) setInventoryError(failure.message);
      else { playPurchase(); void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
      await loadPotions();
    } catch (error) { setInventoryError(error instanceof Error ? error.message : t('errors.activatePotion')); }
    finally { activationLock.current = false; if (mounted.current) setActivating(false); }
  };
  if (!profile) return null;
  const isPreview = __DEV__ && previewTier !== null;
  const shownTier = previewTier ?? reward?.tier ?? chest?.tier ?? 1;
  const tierIndex = Math.max(0, Math.min(5, shownTier - 1));
  const tier = CHEST_TIERS[tierIndex];
  const multiplier = profile.is_conquerer ? 3 : 1;
  const eligibleAvatars = CHEST_AVATARS.filter(a => a.tier <= tierIndex + 1);
  const remainingAvatars = eligibleAvatars.filter(a => !unlockedItems.has(a.id));
  const close = () => { if (tourFooter) { onTourClose?.(); return; } if (!opening.current) { setVisible(false); setOddsVisible(false); setPreviewTier(null); } };
  const progress = isPreview ? previewProgress : chest?.progress ?? 0;
  const daysPerUpgrade = 4; // same pace for everyone: Conquerors already get a second chest a day from their mission
  const remainingDays = Math.max(0, daysPerUpgrade - progress);
  const nextChestText = t('dailyChest.nextChestTomorrow', { tier: tierName(tier.name) });
  const locked = !conq && !isPreview && !!chest && !chest.available && chest.last_claim_date !== chest.server_date; // today's Medium quest not done yet
  const conqLocked = conq && !conquerorReady && phase !== 'revealed';
  const canOpen = isPreview ? previewAvailable : conq ? conquerorReady && phase !== 'revealed' : !!chest?.available;
  const selectPreview = (update: () => void) => { update(); setReward(null); setPhase('ready'); setError(''); };
  return <>
    {active.length > 0 && (
      <View style={styles.activeSummaryRow}>
        {active.map((p, index) => (
          <React.Fragment key={`${p.kind}:${p.boost_percent}`}>
            {index > 0 && <Text style={styles.activeSummary}>/</Text>}
            <View style={styles.activeSummaryItem}>
              <Text style={styles.activeSummary}>+{p.boost_percent ?? 50}%</Text>
              {p.kind === 'xp_potion' ? <XpIcon size={12} /> : <Text style={styles.activeSummary}>{t('dailyChest.rewardNames.gold')}</Text>}
              <Text style={styles.activeSummary}>· {t('dailyChest.quizCount', { n: p.remaining })}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>
    )}
    {!tourFooter && __DEV__ && demoAvailable === undefined && <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('dailyChest.accessibility.openPreview')} style={styles.previewButton} onPress={() => { setPreviewTier(chest?.tier ?? 1); setPreviewProgress(chest?.progress ?? 0); setPreviewKind('gold'); setPreviewAvailable(true); setReward(null); setPhase('ready'); setError(''); setVisible(true); }}><Text style={styles.previewButtonText}>{t('dailyChest.developerPreview')}</Text></TouchableOpacity>}
    <Modal visible={!!tourFooter || visible} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <View style={[styles.overlay,tourFooter ? {paddingTop:40,paddingBottom:28,gap:12} : null]}><View style={[styles.card, { borderColor: tier.color },tourFooter ? {flexShrink:1,maxHeight:'65%'} : null]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}><Text style={[styles.eyebrow, { color: tier.color }]}>{t('dailyChest.eyebrow')}</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel={t('dailyChest.accessibility.closeDailyChest')} disabled={phase === 'opening'} onPress={close} style={styles.close}><Text style={styles.closeText}>×</Text></TouchableOpacity></View>
          <Text style={styles.title}>{phase === 'revealed' ? t('dailyChest.yoursToKeep') : chestLabel(tier.name)}</Text>
          <Text style={styles.subtitle}>{phase === 'revealed' ? t('dailyChest.revealedSubtitle') : isPreview ? t('dailyChest.previewSubtitle') : conqLocked ? t('dailyQuests.conquerorLocked') : conq || chest?.available ? t('dailyChest.availableSubtitle') : chest && chest.last_claim_date !== chest.server_date ? t('dailyQuests.chestLocked') : t('dailyChest.claimedToday')}</Text>
          {!conq && !isPreview && chest?.available && progress === 0 && tierIndex > 0 && <Text style={[styles.upgrade, { color: tier.color }]}>{t('dailyChest.chestUpgraded')}</Text>}
          {isPreview && <View style={styles.previewPanel}>
            <Text style={styles.previewTitle}>{t('dailyChest.devPreviewNoRewards')}</Text>
            <Text style={styles.previewLabel}>{t('dailyChest.previewTier')}</Text>
            <View style={styles.previewRow}>{CHEST_TIERS.map((t, i) => <TouchableOpacity key={t.name} onPress={() => selectPreview(() => setPreviewTier(i + 1))} style={[styles.previewChip, previewTier === i + 1 && { borderColor: t.color, backgroundColor: '#292439' }]}><Text style={[styles.previewChipText, previewTier === i + 1 && { color: t.color }]}>{tierName(t.name)}</Text></TouchableOpacity>)}</View>
            <Text style={styles.previewLabel}>{t('dailyChest.previewProgress')}</Text>
            <View style={styles.previewRow}>{Array.from({ length: daysPerUpgrade }, (_, value) => <TouchableOpacity key={value} onPress={() => selectPreview(() => setPreviewProgress(value))} style={[styles.previewChip, previewProgress === value && { borderColor: tier.color, backgroundColor: '#292439' }]}><Text style={[styles.previewChipText, previewProgress === value && { color: tier.color }]}>{value}/{daysPerUpgrade}</Text></TouchableOpacity>)}</View>
            <Text style={styles.previewLabel}>{t('dailyChest.previewOutcome')}</Text>
            <View style={styles.previewRow}>{REWARD_KINDS.map(kind => <TouchableOpacity key={kind} onPress={() => selectPreview(() => setPreviewKind(kind))} style={[styles.previewChip, previewKind === kind && { borderColor: tier.color, backgroundColor: '#292439' }]}><Text style={[styles.previewChipText, previewKind === kind && { color: tier.color }]}>{rewardDisplayName(kind)}</Text></TouchableOpacity>)}</View>
            <Text style={styles.previewLabel}>{t('dailyChest.previewState')}</Text>
            <View style={styles.previewRow}>{[[true, t('dailyChest.readyToOpen')], [false, t('dailyChest.claimedToday')]].map(([value, label]) => <TouchableOpacity key={label as string} onPress={() => selectPreview(() => setPreviewAvailable(value as boolean))} style={[styles.previewChip, previewAvailable === value && { borderColor: tier.color, backgroundColor: '#292439' }]}><Text style={[styles.previewChipText, previewAvailable === value && { color: tier.color }]}>{label as string}</Text></TouchableOpacity>)}</View>
          </View>}
          <View style={styles.stage}>
            {phase === 'revealed' && !reducedMotion && <Animated.View pointerEvents="none" style={[styles.rays, { opacity: reveal.interpolate({ inputRange: [0, 1], outputRange: [0, isHighTier ? 0.5 : 0.32], extrapolate: 'clamp' }), transform: [{ rotate: rays.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
              {RAY_ANGLES.map(a => <View key={a} style={[styles.ray, { backgroundColor: tier.color, transform: [{ rotate: `${a}deg` }] }]} />)}
            </Animated.View>}
            <Animated.View style={[styles.halo, { backgroundColor: tier.color, opacity: Animated.add(idle.interpolate({ inputRange: [0, 1], outputRange: [isHighTier ? 0.14 : 0.09, isHighTier ? 0.3 : 0.2] }), charge.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] })), transform: [{ scale: Animated.add(idle.interpolate({ inputRange: [0, 1], outputRange: [1, isHighTier ? 1.16 : 1.12] }), charge.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] })) }] }]} />
            {phase !== 'revealed' ? <TouchableOpacity activeOpacity={1} disabled={canOpen || phase === 'opening'} onPress={shakeLocked}><Animated.Image source={tier.closed} resizeMode="contain" style={[styles.chestImage, (locked || conqLocked) && { opacity: 0.4 }, { transform: [{ translateY: idle.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }, { rotate: wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'] }) }, { scale: charge.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }] }]} /></TouchableOpacity> : <>
              <Animated.Image source={tier.open} resizeMode="contain" style={[styles.openChest, { transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }]} />
              {reward && <Animated.View style={[styles.rewardHero, { opacity: reveal.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ translateY: Animated.add(reveal.interpolate({ inputRange: [0, 1], outputRange: [70, 0] }), idle.interpolate({ inputRange: [0, 1], outputRange: [0, -6] })) }, { scale: reveal }] }]}><Image source={rewardImage(reward)} style={styles.rewardRevealImage} resizeMode="contain" /></Animated.View>}
              {!reducedMotion && <TopFallConfetti />}
              {!reducedMotion && isHighTier && <TopFallConfetti />}
            </>}
          </View>
          {phase === 'revealed' && reward ? <View style={styles.rewardDetails}>
            <Text style={[styles.rewardTitle, { color: tier.color }]}>{reward.kind === 'gold' || reward.kind === 'tickets' ? `+${(countUp ?? reward.quantity).toLocaleString()} ${rewardDisplayName(reward.kind)}` : reward.avatar_id ? rewardName(reward) : rewardDisplayName(reward.kind)}</Text>
            <Text style={styles.subtitle}>{reward.kind.includes('potion') ? t('dailyChest.rewardPotion', { boost: reward.boost_percent, n: reward.duration }) : reward.kind === 'avatar' ? t('dailyChest.rewardAvatar') : reward.duplicate_fallback ? t('dailyChest.rewardDuplicate') : t('dailyChest.rewardBalance')}</Text>
            {!conq && !!chest?.quest_bonus && (chest.quest_bonus.gold > 0 || chest.quest_bonus.xp > 0 || chest.quest_bonus.tickets > 0) && <View style={{ alignItems: 'center', marginTop: 8, gap: 4 }}><Text style={styles.subtitle}>{t('dailyQuests.bonus')}</Text><QuestBonusRow gold={chest.quest_bonus.gold} xp={chest.quest_bonus.xp} tickets={chest.quest_bonus.tickets} size={14} /></View>}
          </View> : <>
            <View style={styles.tierTrail}>{CHEST_TIERS.map((t, i) => <View key={t.name} style={[styles.tierStep, i === tierIndex && { backgroundColor: '#292439', borderColor: t.color }]}><Image source={t.closed} style={[styles.tierIcon, i > tierIndex && { opacity: 0.4 }]} resizeMode="contain" /><Text style={[styles.tierText, { color: i === tierIndex ? t.color : '#A7A4B9' }]}>{tierName(t.name)}</Text></View>)}</View>
            <Text style={styles.progressText}>{locked ? t('dailyQuests.chestLocked') : !chest?.available ? nextChestText : tierIndex === 5 ? t('dailyChest.maxTier') : t('dailyChest.daysToUpgrade', { n: remainingDays, day: remainingDays === 1 ? 'day' : 'days', tier: tierName(CHEST_TIERS[tierIndex + 1].name) })}</Text>
            {tierIndex < 5 && <View style={styles.progressTrack}>{Array.from({ length: daysPerUpgrade }, (_, i) => <View key={i} style={[styles.progressSegment, { backgroundColor: i < progress ? tier.color : '#302B42' }]} />)}</View>}
            <Text style={styles.rules}>{t('dailyQuests.chestDropRule')}</Text>
          </>}
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          {!tourFooter && (phase === 'revealed' ? <TouchableOpacity accessibilityRole="button" style={[styles.primary, { backgroundColor: tier.color }]} onPress={close}><Text style={styles.primaryText}>{t('dailyChest.letsPlay')}</Text></TouchableOpacity> : <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: phase === 'opening' || !canOpen, busy: phase === 'opening' }} disabled={phase === 'opening'} style={[styles.primary, { backgroundColor: tier.color, opacity: phase === 'opening' || !canOpen ? 0.7 : 1 }]} onPress={() => canOpen ? void openChest() : isPreview ? undefined : locked || conqLocked ? shakeLocked() : chest ? close() : void load()}>
            {phase === 'opening' ? <View style={styles.row}><ActivityIndicator color="#20172B" /><Text style={styles.primaryText}>{t('dailyChest.opening')}</Text></View> : <Text style={styles.primaryText}>{!chest && !isPreview ? t('dailyChest.retry') : canOpen ? (isPreview ? t('dailyChest.previewChest') : t('dailyChest.openChest')) : locked || conqLocked ? t('dailyChest.lockedBtn') : t('dailyChest.comeBackTomorrow')}</Text>}
          </TouchableOpacity>)}
          {phase !== 'opening' && <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: oddsVisible }} style={styles.oddsButton} onPress={() => setOddsVisible(v => !v)}><Text style={styles.small}>{oddsVisible ? t('dailyChest.hideOdds') : t('dailyChest.viewOdds')}</Text></TouchableOpacity>}
          {oddsVisible && <View style={styles.odds}>
            <Text style={styles.oddsTitle}>{t('dailyChest.oneRewardPerChest')}</Text>
            {REWARD_KINDS.map((kind, i) => tier.odds[i] === 0 ? null : <View key={kind} style={styles.oddsRow}>
              {kind === 'avatar' ? <View style={styles.oddsQuestion}><Text style={styles.oddsQuestionText}>?</Text></View> : <Image source={REWARD_IMAGES[kind]} style={styles.oddsIcon} resizeMode="contain" />}<Text style={styles.oddsName}>{kind === 'gold' ? t('dailyChest.goldAmount', { n: tier.gold * multiplier }) : kind === 'tickets' ? t('dailyChest.ticketsAmount', { n: tier.tickets * multiplier }) : kind === 'avatar' ? t('dailyChest.randomAvatar') : t('dailyChest.potionWithDuration', { name: rewardDisplayName(kind), n: tier.duration })}</Text><Text style={[styles.oddsPercent, { color: tier.color }]}>{tier.odds[i]}%</Text>
            </View>)}
            {multiplier > 1 && <Text style={styles.rules}>{t('dailyChest.conquerorNote')}</Text>}
            {tier.odds[4] > 0 && <><Text style={styles.oddsTitle}>{t('dailyChest.avatarCollectionTitle', { n: remainingAvatars.length })}</Text><View style={styles.avatarGrid}>{eligibleAvatars.map(a => <View key={a.id} style={styles.avatarItem}><Image source={a.image} accessibilityLabel={t('dailyChest.accessibility.hiddenAvatar')} style={styles.avatarIcon} resizeMode="contain" /></View>)}</View><Text style={styles.rules}>{t('dailyChest.avatarUnlockNote', { n: tier.gold * multiplier })}</Text></>}
          </View>}
        </ScrollView>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { backgroundColor: '#FFF6DA', opacity: flash }]} />
      </View>{tourFooter && <View style={{width:'100%',maxWidth:480}}>{tourFooter}</View>}</View>
    </Modal>
    <Modal visible={inventoryVisible} transparent animationType="fade" onRequestClose={() => setInventoryVisible(false)}>
      <View style={styles.overlay}><View style={[styles.card, { borderColor: '#9F8AE8' }]}><ScrollView contentContainerStyle={styles.content}>
        {/* Header: one title + close */}
        <View style={styles.header}>
          <Text style={styles.potTitle}>{t('dailyChest.yourPotions')}</Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('dailyChest.accessibility.closePotions')} style={styles.close} onPress={() => setInventoryVisible(false)}><Text style={styles.closeText}>×</Text></TouchableOpacity>
        </View>
        <Text style={styles.potNote}>{t('dailyChest.potionStackNote')}</Text>

        {/* Active boosts: only when something is running */}
        {active.length > 0 && <>
          <Text style={styles.potSection}>{t('dailyChest.activePotions')}</Text>
          {active.map(p => <View key={`${p.kind}:${p.boost_percent}`} style={[styles.potCard, styles.potCardActive]}>
            <Image source={(p.boost_percent ?? 50) >= 200 ? MYTHIC_REWARD_IMAGES[p.kind] : REWARD_IMAGES[p.kind]} style={styles.potIcon} resizeMode="contain" />
            <View style={{ flex: 1 }}><Text style={styles.hubTitle}>{potionName(p.kind, p.boost_percent)}</Text><Text style={[styles.small, { color: '#B4EEBD' }]}>{t('dailyChest.potionUsesLeft', { boost: p.boost_percent ?? 50, n: p.remaining })}</Text></View>
          </View>)}
        </>}

        {/* Stored potions, each with its Use button */}
        <Text style={styles.potSection}>{t('dailyChest.storedPotions')}</Text>
        {potions.length === 0 && <Text style={styles.potEmpty}>{t('dailyChest.emptyPotions')}</Text>}
        {potions.map(p => { const boost = p.boost_percent ?? 50; return <View key={`${p.kind}:${p.duration}:${boost}`} style={styles.potCard}>
          <Image source={boost >= 200 ? MYTHIC_REWARD_IMAGES[p.kind] : REWARD_IMAGES[p.kind]} style={styles.potIcon} resizeMode="contain" />
          <View style={{ flex: 1 }}><Text style={styles.hubTitle}>{potionName(p.kind, boost)} <Text style={styles.potQty}>×{p.quantity}</Text></Text><Text style={styles.small}>+{boost}% · {quizCount(p.duration)}</Text></View>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('dailyChest.accessibility.activatePotion', { name: potionName(p.kind, boost), n: p.duration })} disabled={activating} onPress={() => void activate(p)} style={[styles.activateButton, activating && { opacity: 0.45 }]}><Text style={styles.primaryText}>{t('dailyChest.use')}</Text></TouchableOpacity>
        </View>; })}

        {/* Buy: two tiles side by side, price on the button */}
        <Text style={styles.potSection}>{t('dailyChest.buyRegularPotions')}</Text>
        <View style={styles.buyRow}>
          {(['gold_potion', 'xp_potion'] as const).map(k => {
            const price = salePrice(getRegularPotionPrice(k, profile?.xp ?? 0), saleFor(events, 'potions'));
            return <View key={k} style={styles.buyTile}>
              <Image source={REWARD_IMAGES[k]} style={{ width: 48, height: 52 }} resizeMode="contain" />
              <Text style={styles.buyName} numberOfLines={1}>{k === 'gold_potion' ? t('shop.goldPotion') : t('shop.xpPotion')}</Text>
              <TouchableOpacity accessibilityRole="button" disabled={buyingPotion} onPress={() => void buyPotion(k)} style={[styles.buyPrice, buyingPotion && { opacity: 0.45 }]}>
                <Image source={require('../../assets/avatars/gold_coin.png')} style={{ width: 16, height: 16 }} resizeMode="contain" />
                <Text style={styles.buyPriceText}>{price.toLocaleString()}</Text>
              </TouchableOpacity>
            </View>;
          })}
        </View>
        {!!inventoryError && <TouchableOpacity accessibilityRole="button" onPress={() => { setInventoryError(''); void loadPotions(); }}><Text style={styles.error}>{inventoryError}</Text></TouchableOpacity>}
      </ScrollView></View></View>
    </Modal>
  </>;
}

const styles = StyleSheet.create({
  hub: { flexDirection: 'row', backgroundColor: '#18172A', borderWidth: 1, borderColor: '#39324F', borderRadius: 18, marginBottom: 12 },
  hubChest: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 10, gap: 9 }, hubImage: { width: 60, height: 60 }, hubTitle: { color: '#F8F1E6', fontSize: 15, fontWeight: '800' },
  small: { color: '#C2BDD1', fontSize: 12, marginTop: 3 }, dot: { width: 8, height: 8, borderRadius: 4 },
  potionsButton: { minWidth: 78, padding: 10, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 1, borderLeftColor: '#39324F' }, potionSmall: { width: 30, height: 30 }, activeLabel: { fontSize: 8, fontWeight: '800', color: '#B4EEBD' },
  previewButton: { alignSelf: 'center', borderWidth: 1, borderColor: '#5D4F7D', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 12 }, previewButtonText: { color: '#CDBBFF', fontSize: 12, fontWeight: '800' },
  activeSummaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 12, marginTop: 4 },
  activeSummaryItem: { flexDirection: 'row', alignItems: 'center', gap: 4, direction: 'ltr' },
  activeSummary: { color: '#BAEFC4', fontSize: 12, textAlign: 'center' },
  overlay: { flex: 1, backgroundColor: 'rgba(5,4,14,0.9)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 40 }, card: { width: '100%', maxWidth: 440, maxHeight: '100%', borderRadius: 28, backgroundColor: '#161325', borderWidth: 1, overflow: 'hidden' },
  content: { padding: 22 }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 2, color: '#C8B0FF' }, close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, closeText: { fontSize: 28, color: '#C2BDD1' },
  title: { fontSize: 30, fontWeight: '900', color: '#FFF6E8', letterSpacing: -0.8 }, subtitle: { color: '#BCB6CC', fontSize: 13, lineHeight: 20, marginTop: 7 }, upgrade: { textAlign: 'center', fontSize: 11, letterSpacing: 2, fontWeight: '800', marginTop: 14 },
  stage: { height: 216, position: 'relative', alignItems: 'center', justifyContent: 'center' }, halo: { position: 'absolute', width: 190, height: 170, borderRadius: 95 }, chestImage: { width: 210, height: 200 }, openChest: { position: 'absolute', bottom: 0, width: 210, height: 165, opacity: 0.75 }, rewardHero: { position: 'absolute', top: 5 }, rewardImage: { width: 126, height: 126 }, rewardRevealImage: { width: 112, height: 112 },
  rays: { position: 'absolute', width: 260, height: 260, alignItems: 'center', justifyContent: 'center' }, ray: { position: 'absolute', width: 14, height: 260, borderRadius: 8, opacity: 0.55 },
  rewardDetails: { alignItems: 'center', marginBottom: 20 }, rewardTitle: { fontSize: 27, fontWeight: '900', textAlign: 'center' }, tierTrail: { flexDirection: 'row', gap: 3 }, tierStep: { flex: 1, alignItems: 'center', paddingVertical: 7, borderWidth: 1, borderColor: 'transparent', borderRadius: 9 }, tierIcon: { width: 38, height: 36 }, tierText: { color: '#C2BDD1', fontSize: 9, textAlign: 'center', marginTop: 3 },
  previewPanel: { borderWidth: 1, borderColor: '#4B3C65', borderRadius: 14, backgroundColor: '#201A32', padding: 12, marginTop: 12 }, previewTitle: { color: '#CDBBFF', fontSize: 10, fontWeight: '900', letterSpacing: 1.2 }, previewLabel: { color: '#AAA0C0', fontSize: 11, fontWeight: '800', marginTop: 10, marginBottom: 6 }, previewRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, previewChip: { borderWidth: 1, borderColor: '#514761', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 7 }, previewChipText: { color: '#D8D0E4', fontSize: 11, fontWeight: '700' },
  progressText: { color: '#E7DCEF', fontSize: 12, textAlign: 'center', marginTop: 14, fontWeight: '700' }, progressTrack: { flexDirection: 'row', gap: 5, marginTop: 9 }, progressSegment: { flex: 1, height: 5, borderRadius: 3 }, rules: { color: '#ADA6BD', fontSize: 11, lineHeight: 17, marginTop: 10 },
  primary: { minHeight: 52, justifyContent: 'center', alignItems: 'center', padding: 14, borderRadius: 15, marginTop: 18 }, primaryText: { color: '#24172B', fontSize: 15, fontWeight: '900' }, row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, error: { color: '#FFABAD', fontSize: 13, lineHeight: 19, marginTop: 12 },
  oddsButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center' }, odds: { borderTopWidth: 1, borderTopColor: '#373044', paddingTop: 12 }, oddsTitle: { color: '#EEE5F5', fontSize: 12, fontWeight: '800', marginVertical: 8 }, oddsRow: { flexDirection: 'row', gap: 9, alignItems: 'center', paddingVertical: 7 }, oddsIcon: { width: 28, height: 28 }, oddsQuestion: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: '#8D7BB8', alignItems: 'center', justifyContent: 'center', backgroundColor: '#292439' }, oddsQuestionText: { color: '#D7C7FF', fontSize: 18, fontWeight: '800' }, oddsName: { flex: 1, color: '#DCD3E6', fontSize: 12 }, oddsPercent: { fontWeight: '800', fontSize: 13 },
  // Potions popup
  potTitle: { fontSize: 22, fontWeight: '900', color: '#FFF6E8' }, potNote: { color: '#BCB6CC', fontSize: 12, lineHeight: 18 },
  potSection: { color: '#C8B0FF', fontSize: 11, fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 18, marginBottom: 8 },
  potCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#201A32', borderWidth: 1, borderColor: '#3A3050', borderRadius: 14, padding: 10, marginBottom: 8 },
  potCardActive: { borderColor: '#4ade80', backgroundColor: '#13261C' }, potIcon: { width: 40, height: 46 }, potQty: { color: '#C8B0FF', fontSize: 14 },
  potEmpty: { color: '#8E87A3', fontSize: 13, textAlign: 'center', paddingVertical: 12 },
  buyRow: { flexDirection: 'row', gap: 10 }, buyTile: { flex: 1, alignItems: 'center', gap: 6, backgroundColor: '#201A32', borderWidth: 1, borderColor: '#3A3050', borderRadius: 14, padding: 12 },
  buyName: { color: '#F8F1E6', fontSize: 14, fontWeight: '800' },
  buyPrice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'stretch', minHeight: 40, borderRadius: 10, borderWidth: 1, borderColor: '#FFD700', backgroundColor: '#2A2410' },
  buyPriceText: { color: '#FFD700', fontSize: 14, fontWeight: '900' },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, avatarItem: { width: 65, height: 58, alignItems: 'center', justifyContent: 'center', marginBottom: 5 }, avatarIcon: { width: 52, height: 52, tintColor: '#554C68', opacity: 0.78 }, inventoryRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 }, inventoryIcon: { width: 50, height: 58 }, activateButton: { backgroundColor: '#C7AFF8', minHeight: 44, minWidth: 60, paddingHorizontal: 10, borderRadius: 10, justifyContent: 'center', alignItems: 'center' }, empty: { alignItems: 'center', paddingVertical: 28 },
});
