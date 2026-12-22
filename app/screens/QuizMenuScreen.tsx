import { useExperiencePreview } from '../lib/experiencePreview';
import { freeMaps, track } from '../lib/retention';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Modal, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp, useFocusEffect } from '@react-navigation/native';
import { QuizStackParamList } from '../types';
import QuizCard from '../components/QuizCard';
import DailyRewardModal from '../components/DailyRewardModal';
import DailyQuestsCard from '../components/DailyQuestsCard';
import GoldShopScreen from './GoldShopScreen';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import { useAlert, storeButtons } from '../context/AlertContext';
import { supabase } from '../lib/supabase';
import FragmentFoundModal, { Frag } from '../components/FragmentFoundModal';
import StoreUpsellCard from '../components/StoreUpsellCard';
import { useToast } from '../context/ToastContext';
import { playPurchasedItem, playReject } from '../lib/audio';
import * as Haptics from 'expo-haptics';
import { showRewardedAd, adFailureMessage, logAdEvent } from '../lib/rewardedAds';
import { getLevelInfo } from '../lib/xpSystem';
import AnalogCountdownClock from '../components/AnalogCountdownClock';
import { t } from '../lib/i18n';
import { doubleFor, SCREEN_TO_QUIZ_TYPE, useEvents } from '../lib/events';
import { setDevPreviewLocks, useQuizLock } from '../components/QuizLockPanel';
import { DEV_MODE } from '../lib/devMode';
import { CARD_PALETTES } from '../lib/cardStates';
import { cfg, useGameConfig } from '../lib/gameConfig';

const MAX_MAPS = 5;
const MAPS_REFILL_SECONDS = 3600;
const MAX_ADS_PER_DAY = 3;

type Props = {
  route?: RouteProp<QuizStackParamList, 'QuizMenu'>;
  navigation: StackNavigationProp<QuizStackParamList, 'QuizMenu'>;
};

const QUIZ_ICON_IMAGES: Record<string, any> = {
  '🏴': require('../../assets/avatars/flags.png'),
  '🗺️': require('../../assets/avatars/shape.png'),
  '🏛️': require('../../assets/avatars/building.png'),
  '🧩': require('../../assets/avatars/border.png'),
  '🧭': require('../../assets/avatars/ancient_map.png'), // Trail
  '💰': require('../../assets/avatars/gold_bag.png'),
  '✏️': require('../../assets/avatars/map_maker.png'),
  '🐦': require('../../assets/avatars/compass.png'), // Compass Quiz
  '🎛️': require('../../assets/avatars/crucible.png'), // Remix (Conqueror only)
};


const QUIZZES = [
  {
    screen: 'MillionaireQuiz' as const,
    category: 'featured',
    titleKey: 'quiz.millionaire',
    goldAmount: '10,000',
    goldSuffix: 'maxPrize',
    emoji: '💰',
  },
  {
    screen: 'FlagQuiz' as const,
    category: 'regular',
    titleKey: 'quiz.flag',
    goldAmount: '10',
    goldSuffix: '5',
    emoji: '🏴',
  },
  {
    screen: 'ShapeQuiz' as const,
    category: 'regular',
    titleKey: 'quiz.shape',
    goldAmount: '15',
    goldSuffix: '7',
    emoji: '🗺️',
  },
  {
    screen: 'CapitalsQuiz' as const,
    category: 'regular',
    titleKey: 'quiz.capitals',
    goldAmount: '18',
    goldSuffix: '12',
    emoji: '🏛️',
  },
  {
    screen: 'BordersQuiz' as const,
    category: 'regular',
    titleKey: 'quiz.borders',
    goldAmount: '20',
    goldSuffix: '15',
    emoji: '🧩',
  },
  {
    screen: 'TrailQuiz' as const,
    category: 'unique',
    titleKey: 'quiz.trail',
    goldAmount: '22',
    goldSuffix: '16',
    emoji: '🧭',
  },
  {
    screen: 'BorderDrawQuiz' as const,
    category: 'unique',
    titleKey: 'quiz.draw',
    goldAmount: '0-100',
    goldSuffix: 'drawAccuracy',
    emoji: '✏️',
  },
  {
    screen: 'CompassQuiz' as const,
    category: 'unique',
    titleKey: 'compass.tile',
    goldAmount: '16',
    goldSuffix: '10',
    emoji: '🐦',
  },
  {
    screen: 'RemixQuiz' as const,
    category: 'unique',
    titleKey: 'quiz.remix',
    goldAmount: '16',
    goldSuffix: '10',
    emoji: '🎛️',
  },
];

export default function QuizMenuScreen({ navigation, route }: Props) {
  const { ticketAdsRemaining, ticketAdReward } = useAuth();
  useGameConfig();
  const events = useEvents();
  const { disabledUpgrades, unlockedItems, profile, purchaseTicket, purchaseTickets, maps, mapsNextRefillAt, mapsAdsUsedToday, deductMap, grantAdMap, syncMaps, devConquerorEnabled, setDevConquerorEnabled, devOwnAllItems, setDevOwnAllItems } = useAuth();
  const { showAlert } = useAlert();
  const { showToast } = useToast();
  const { questHighlightId } = useGame();
  const [showGoldShop, setShowGoldShop] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [showMapsModal, setShowMapsModal] = useState(false);
  useEffect(() => { if (showTicketModal && ticketAdsRemaining > 0) logAdEvent('ticket_menu', 'offered'); }, [showTicketModal]);
  useEffect(() => { if (showMapsModal && maps <= 0) track('maps_empty_shown'); if (showMapsModal) logAdEvent('map_menu', 'offered'); }, [showMapsModal]);
  const [foundFrag, setFoundFrag] = useState<{ frag: Frag; count?: number; already?: boolean } | null>(null);
  const buzzTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buzzLoop = useRef<ReturnType<typeof setInterval> | null>(null);
  // Hold the nameless card: after 1s the phone starts to buzz, harder the longer you hold; at 2.5s the hidden Dark Scroll fragment answers
  const stopBuzz = () => { if (buzzTimer.current) clearTimeout(buzzTimer.current); if (buzzLoop.current) clearInterval(buzzLoop.current); buzzTimer.current = buzzLoop.current = null; };
  const startBuzz = () => {
    stopBuzz();
    buzzTimer.current = setTimeout(() => {
      let k = 0;
      buzzLoop.current = setInterval(() => { Haptics.impactAsync(++k > 8 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium); }, 110);
    }, 1000);
  };
  useEffect(() => stopBuzz, []);
  const findHiddenFragment = async () => {
    stopBuzz();
    // DEV: show the whole sequence every time without touching the database, so it can be tested again and again
    if (DEV_MODE) { setFoundFrag({ frag: 'hidden', count: 1 }); return; }
    const before = await supabase.rpc('get_scroll_state');
    const had = ((before.data as any)?.frags ?? []).includes('hidden');
    if (!had) { const { error } = await supabase.rpc('claim_scroll_fragment', { p_frag: 'hidden' }); if (error) return; }
    const after = await supabase.rpc('get_scroll_state');
    setFoundFrag({ frag: 'hidden', count: ((after.data as any)?.frags ?? []).length, already: had });
  };
  const [mapsRemainingSeconds, setMapsRemainingSeconds] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);
  const [previewQuizLocks, setPreviewQuizLocks] = useState(false);
  const [inventoryRequest, setInventoryRequest] = useState(0);
  const [chestRequest, setChestRequest] = useState(0);
  const [conquerorChestRequest, setConquerorChestRequest] = useState(0);
  const [conquerorReady, setConquerorReady] = useState(false);
  const [questsRefresh, setQuestsRefresh] = useState(0);
  const [questsOpen, setQuestsOpen] = useState(true);
  const tourScroll = useRef<ScrollView>(null);
  const [missionsY, setMissionsY] = useState(0);
  const tourSection = route?.params?.tourSection;
  useEffect(() => {
    if (!tourSection) return;
    setQuestsOpen(tourSection === 'missions');
    const frame = requestAnimationFrame(() => tourScroll.current?.scrollTo({y: missionsY, animated: true}));
    return () => cancelAnimationFrame(frame);
  }, [tourSection, missionsY]);
  const navigatingRef = useRef(false);
  const tickets = profile?.tickets ?? 0;
  // Locked quizzes still open their start screen (which shows the lock); the menu only badges them.
  const locks: Partial<Record<string, ReturnType<typeof useQuizLock>>> = {
    CapitalsQuiz: useQuizLock('CapitalsQuiz'), BordersQuiz: useQuizLock('BordersQuiz'), BorderDrawQuiz: useQuizLock('BorderDrawQuiz'),
    TrailQuiz: useQuizLock('TrailQuiz'), CompassQuiz: useQuizLock('CompassQuiz'), Gauntlet: useQuizLock('Gauntlet'), PigmentHunt: useQuizLock('PigmentHunt'),
  };
  // tinted pill, same colour code as the start-screen lock box (blue level, gold shop, teal quest)
  // Gem Hunt uses the Wonder gem pink (as in Shop > Gems); quest locks teal, gold-priced gold, level locks blue
  const lockPalette = (name: string, l: { quest?: string; shop: boolean }) =>
    name === 'PigmentHunt' ? { badgeBorder: '#e0457b', badgeColor: '#ff7aa8' } : CARD_PALETTES[l.quest ? 'unique' : l.shop ? 'normal' : 'leveled'];
  const lockBadge = (name: string) => {
    const l = locks[name];
    if (!l?.locked) return undefined;
    const pal = lockPalette(name, l);
    // gold-priced locks show a coin instead of the padlock
    const icon = l.shop ? require('../../assets/avatars/gold_coin.png') : require('../../assets/avatars/lock.png');
    return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Image source={icon} style={{ width: 12, height: 12 }} resizeMode="contain" /><Text style={{ color: pal.badgeColor, fontSize: 12, fontWeight: '700' }}>{l.badge}</Text></View>;
  };
  const lockBadgeStyle = (name: string) => {
    const l = locks[name];
    if (!l?.locked) return undefined;
    const pal = lockPalette(name, l);
    return { borderColor: pal.badgeBorder, backgroundColor: pal.badgeBorder + '40' };
  };
  const gold = profile?.gold_balance ?? 0;
  const preview = useExperiencePreview();
  const playerLevel = preview?.level ?? getLevelInfo(profile?.xp ?? 0).level;
  const isConqueror = profile?.is_conquerer ?? false;
  const [showAll,setShowAll] = useState(false);
  const beginner = !showAll && playerLevel < 3 && (preview ? !preview.conqueror : !isConqueror && !DEV_MODE);
  useEffect(() => { setShowAll(false); },[preview]);
  const skipMapCheck = preview ? preview.mapsFree || preview.conqueror : freeMaps(profile) || isConqueror || unlockedItems.has('upgrade_infinite_maps'); // Conqueror or the Unlimited Maps purchase: no maps at all

  const TICKET_COST = 2000;
  const PACK_COST = 8500;
  const PACK40_COST = 56000;

  async function handleBuyTicketPack40() {
    if (!profile) return;
    if (gold < PACK40_COST) {
      playReject();
      setShowTicketModal(false);
      setShowGoldShop(true);
      return;
    }
    setActionLoading(true);
    try {
      await purchaseTickets(40, PACK40_COST);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playPurchasedItem();
      showToast({ title: t('quizMenu.ticketPackAdded'), message: t('quizMenu.ticketPackAddedBody') });
    } catch (err: any) {
      showAlert({ title: t('shop.purchaseFailed'), message: err.message });
    } finally {
      setActionLoading(false);
      setShowTicketModal(false);
    }
  }

  async function handleBuyTicket() {
    if (!profile) return;
    if (gold < TICKET_COST) {
      playReject();
      setShowTicketModal(false);
      setShowGoldShop(true);
      return;
    }
    setActionLoading(true);
    try {
      await purchaseTicket(TICKET_COST);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playPurchasedItem();
      showToast({ title: t('quizMenu.ticketAdded'), message: t('quizMenu.ticketAddedBody') });
    } catch (err: any) {
      showAlert({ title: t('shop.purchaseFailed'), message: err.message });
    } finally {
      setActionLoading(false);
      setShowTicketModal(false);
    }
  }

  async function handleBuyTicketPack() {
    if (!profile) return;
    if (gold < PACK_COST) {
      playReject();
      setShowTicketModal(false);
      setShowGoldShop(true);
      return;
    }
    setActionLoading(true);
    try {
      await purchaseTickets(5, PACK_COST);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playPurchasedItem();
      showToast({ title: t('quizMenu.ticketPackAdded'), message: t('quizMenu.ticketPackAddedBody') });
    } catch (err: any) {
      showAlert({ title: t('shop.purchaseFailed'), message: err.message });
    } finally {
      setActionLoading(false);
      setShowTicketModal(false);
    }
  }

  async function handleWatchAdForTicket() {
    if (!profile || actionLoading) return;
    setActionLoading(true);
    try {
      if (await ticketAdReward() <= 0) {
        showAlert({ title: t('quizMenu.dailyLimitReached'), message: t('quizMenu.adTicketLimitBody') });
        return;
      }
      const adResult = await showRewardedAd('ticket_menu');
      if (!adResult.rewarded) {
        if (adResult.reason === 'closed_without_reward') return; // player skipped: no error popup
        showAlert({ title: t('quizMenu.adUnavailable'), message: adFailureMessage(adResult, t('quizMenu.adUnavailableBody')) });
        return;
      }
      await ticketAdReward(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playPurchasedItem();
      showToast({ title: t('quizMenu.thanksForWatching'), message: t('quizMenu.ticketAddedBody') });
    } catch (err: any) {
      showAlert({ title: t('common.error'), message: err.message });
    } finally {
      setActionLoading(false);
      setShowTicketModal(false);
    }
  }

  async function handleWatchAdForMap() {
    if (!profile || actionLoading || maps >= 5) return; // full maps: the server would refuse, don't spend an ad
    setActionLoading(true);
    try {
      const adResult = await showRewardedAd('map_menu');
      if (!adResult.rewarded) {
        if (adResult.reason === 'closed_without_reward') return; // player skipped: no error popup
        showAlert({ title: t('quizMenu.adUnavailable'), message: adFailureMessage(adResult, t('quizMenu.adUnavailableBody')) });
        return;
      }
      await grantAdMap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast({ title: t('quizMenu.mapsAdded'), message: t('quizMenu.mapsAddedBody') });
      setShowMapsModal(false);
    } catch (err: any) {
      showAlert({ title: t('common.error'), message: err.message });
    } finally {
      setActionLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      navigatingRef.current = false;
      syncMaps();
    }, [profile?.id])
  );

  useEffect(() => {
    if (!mapsNextRefillAt) {
      setMapsRemainingSeconds(0);
      return;
    }
    function update() {
      setMapsRemainingSeconds(Math.max(0, Math.floor((mapsNextRefillAt!.getTime() - Date.now()) / 1000)));
    }
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [mapsNextRefillAt]);

  function showRewardsInfo() {
    showAlert({
      title: t('quizMenu.howItWorks'),
      messageAlign: 'left',
      contentNode: (
        <View style={{ gap: 10, alignSelf: 'stretch' }}>
          {[
            { img: require('../../assets/avatars/ancient_map.png'), text: t('quizMenu.infoMapCost') },
            { img: require('../../assets/avatars/raffle_ticket.png'), text: t('quizMenu.infoMillionaireTicket') },
            { img: require('../../assets/avatars/gold_bag.png'), text: t('quizMenu.infoGold') },
          ].map(({ img, text }, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <Image source={img} style={{ width: 20, height: 20, marginTop: 1 }} resizeMode="contain" />
              <Text style={{ color: '#bbb', fontSize: 13, lineHeight: 19, flex: 1 }}>{text}</Text>
            </View>
          ))}
        </View>
      ),
      message:
        '— Gold multipliers —\n\n' +
        '×1.0 — combo 1\n' +
        '×1.1 — combo 2\n' +
        '×1.2 — combo 3\n' +
        '... (+10% per extra streak)\n\n' +
        '— XP multipliers —\n\n' +
        '×1.0 — any score\n' +
        '×1.5 — above 85% accuracy\n' +
        '×2.0 — perfect score',
    });
  }

  return (
    <View style={styles.screen}>
      {/* Inline header matching Shop */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.infoBtn} onPress={showRewardsInfo}>
            <Text style={styles.infoBtnText}>?</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.headerRight}>
          {/* order toward the screen edge: maps, tickets, potions; no maps pill when maps are unlimited */}
          {!skipMapCheck && (
            <TouchableOpacity onPress={() => setShowMapsModal(true)}>
              <View style={[styles.currencyPill, maps === 0 && { borderColor: '#ff4444' }]}>
                <View style={[styles.currencyIcon, { backgroundColor: '#0a1a0a' }]}>
                  <Image source={require('../../assets/avatars/ancient_map.png')} style={{ width: 18, height: 18 }} resizeMode="contain" />
                </View>
                <Text style={[styles.currencyAmount, maps === 0 && { color: '#ff8888' }]}>{maps}</Text>
              </View>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => setShowTicketModal(true)}>
            <View style={styles.currencyPill}>
              <View style={[styles.currencyIcon, styles.currencyIconTicket]}>
                <Image source={require('../../assets/avatars/raffle_ticket.png')} style={{ width: 26, height: 26 }} resizeMode="contain" />
              </View>
              <Text style={styles.currencyAmount}>{tickets}</Text>
              <Text style={styles.currencyPillPlus}>+</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('quizMenu.openPotions')} onPress={() => setInventoryRequest(n => n + 1)} style={[styles.currencyPill, { borderColor: '#b995ef', paddingHorizontal: 7, minWidth: 40, minHeight: 36, justifyContent: 'center' }]}>
            <Image source={require('../../assets/avatars/xp_potion.png')} style={{ width: 24, height: 28 }} resizeMode="contain" />
          </TouchableOpacity>
        </View>
      </View>

      {!beginner && !profile?.is_conquerer && (
        <TouchableOpacity
          style={styles.commanderBanner}
          onPress={() => navigation.getParent()?.navigate('Premium')}
          activeOpacity={0.85}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Image source={require('../../assets/avatars/crown.png')} style={{ width: 16, height: 16 }} resizeMode='contain' />
            <Text style={styles.commanderBannerText}>{t('quizMenu.conquerorBanner')}</Text>
          </View>
        </TouchableOpacity>
      )}

      <ScrollView ref={tourScroll} contentContainerStyle={styles.container}>
        {DEV_MODE && !preview && <TouchableOpacity
          accessibilityRole="switch"
          accessibilityState={{ checked: previewQuizLocks }}
          accessibilityLabel={t('quizMenu.previewLocks')}
          onPress={() => { setDevPreviewLocks(!previewQuizLocks); setPreviewQuizLocks(!previewQuizLocks); }}
          style={{ padding: 12, marginBottom: 8, borderRadius: 12, borderWidth: 1, borderColor: '#2ae8c8', backgroundColor: '#0a1c1a' }}
        >
          <Text style={{ color: '#2ae8c8', textAlign: 'center', fontWeight: '700' }}>DEV · {previewQuizLocks ? 'Quizzes locked — tap to unlock all' : 'Quizzes unlocked — tap to preview locks'}</Text>
        </TouchableOpacity>}
        {DEV_MODE && !preview && <TouchableOpacity
          accessibilityRole="switch"
          accessibilityState={{ checked: devConquerorEnabled }}
          accessibilityLabel="Toggle Conqueror membership"
          onPress={() => void setDevConquerorEnabled(!devConquerorEnabled)}
          style={{ padding: 12, marginBottom: 8, borderRadius: 12, borderWidth: 1, borderColor: '#c084fc', backgroundColor: '#1a0a2e' }}
        >
          <Text style={{ color: '#d8b4fe', textAlign: 'center', fontWeight: '700' }}>DEV · Conqueror {devConquerorEnabled ? 'enabled' : 'disabled'} — tap to toggle</Text>
        </TouchableOpacity>}
        {DEV_MODE && !preview && <TouchableOpacity
          accessibilityRole="switch"
          accessibilityState={{ checked: devOwnAllItems }}
          accessibilityLabel="Toggle owning all avatars and items"
          onPress={() => void setDevOwnAllItems(!devOwnAllItems)}
          style={{ padding: 12, marginBottom: 8, borderRadius: 12, borderWidth: 1, borderColor: '#f6d365', backgroundColor: '#1f1a08' }}
        >
          <Text style={{ color: '#f6d365', textAlign: 'center', fontWeight: '700' }}>DEV · {devOwnAllItems ? 'Own ALL avatars — tap for defaults only' : 'Defaults only — tap to own ALL avatars'}</Text>
        </TouchableOpacity>}
        <FragmentFoundModal frag={foundFrag?.frag ?? null} count={foundFrag?.count} already={foundFrag?.already} onClose={() => setFoundFrag(null)} />
        <DailyRewardModal inventoryRequest={inventoryRequest} openRequest={chestRequest} conquerorRequest={conquerorChestRequest} conquerorReady={conquerorReady} onClaimed={() => setQuestsRefresh(n => n + 1)} />
        <View onLayout={e => setMissionsY(e.nativeEvent.layout.y)}>
        <DailyQuestsCard refreshKey={questsRefresh} onOpenChest={() => setChestRequest(n => n + 1)} onOpenConquerorChest={(ready) => { setConquerorReady(ready); setConquerorChestRequest(n => n + 1); }} open={questsOpen} onToggle={() => setQuestsOpen(o => !o)} onUpgrade={() => navigation.getParent()?.navigate('Premium')} />
        </View>
        {(() => {
        const renderQuiz = (quiz: (typeof QUIZZES)[number], index: number) => {
          const isRemix = quiz.screen === 'RemixQuiz';
          const isLocked = !!locks[quiz.screen]?.locked || (isRemix && !isConqueror); // Remix: its screen shows the Conqueror upsell

          const isMillionaire = quiz.screen === 'MillionaireQuiz';

          // Map quiz screens to achievement IDs for highlighting
          const achievementIdForQuiz: Record<string, string> = {
            'FlagQuiz': 'flag_mastery_30s',
            'CapitalsQuiz': 'ground_invasion',
          };

          const shouldBlink = questHighlightId ? achievementIdForQuiz[quiz.screen] === questHighlightId : undefined;

          return (
            <React.Fragment key={quiz.screen}>
            {isMillionaire && <Text style={styles.quizCategoryTitle}>{t('quizMenu.goBig')}</Text>}
            <QuizCard
              compact={quiz.category !== 'featured'}
              title={t(quiz.titleKey)}
              iconNode={QUIZ_ICON_IMAGES[quiz.emoji] ? <Image source={QUIZ_ICON_IMAGES[quiz.emoji]} style={{ width: 42, height: 42 }} resizeMode="contain" /> : undefined}
              emoji={QUIZ_ICON_IMAGES[quiz.emoji] ? undefined : quiz.emoji}
              cardState={isRemix ? 'premium' : undefined /* Conqueror-only look, same as Conqueror avatars in the Shop */}
              costBadgeStyle={isRemix ? undefined : lockBadgeStyle(quiz.screen)}
              costBadge={isRemix ? undefined : isLocked ? lockBadge(quiz.screen) : isMillionaire ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Image source={require('../../assets/avatars/raffle_ticket.png')} style={{ width: 13, height: 13 }} resizeMode="contain" />
                  <Text style={{ color: '#aaa', fontSize: 12 }}>{t('quizMenu.oneTicket')}</Text>
                </View>
              ) : undefined}
              style={isMillionaire ? { borderColor: '#FFD700', borderWidth: 1 } : undefined}
              shouldBlink={shouldBlink}
              eventMult={doubleFor(events, SCREEN_TO_QUIZ_TYPE[quiz.screen] ?? '')?.multiplier}
              onPress={async () => {
                if (isLocked) {
                  if (navigatingRef.current) return; navigatingRef.current = true;
                  navigation.navigate(quiz.screen); // start screen shows the lock; no map spent
                } else if (isMillionaire && tickets < 1) {
                  showAlert({
                    variant: 'ticket',
                    title: t('maps.noTickets'),
                    message: t('quizMenu.noTicketsBody'),
                    buttons: storeButtons('tickets'),
                  });
                } else if (isMillionaire) {
                  if (navigatingRef.current) return;
                  navigatingRef.current = true;
                  navigation.navigate(quiz.screen);
                } else if (!skipMapCheck && maps <= 0) {
                  setShowMapsModal(true);
                } else {
                  if (navigatingRef.current) return;
                  navigatingRef.current = true;
                  if (!skipMapCheck) {
                    const ok = await deductMap();
                    if (!ok) { navigatingRef.current = false; setShowMapsModal(true); return; }
                  }
                  navigation.navigate(quiz.screen);
                }
              }}
            />
            </React.Fragment>
          );
        };
        // Regular and unique quizzes sit in 2-column grids; Millionaire keeps the full-width card
        const grid = (cat: string, titleKey: string) => (
          <React.Fragment key={cat}>
            <Text style={styles.quizCategoryTitle}>{t(titleKey)}</Text>
            <View style={styles.regularGrid}>{QUIZZES.map((q, i) => q.category === cat ? renderQuiz(q, i) : null)}</View>
          </React.Fragment>
        );
        if (beginner) return <>
          <View style={styles.regularGrid}>
            {QUIZZES.map((quiz,i) => quiz.category === 'regular' ? renderQuiz(quiz,i) : null)}
          </View>
          <TouchableOpacity onPress={() => setShowAll(true)} style={{padding:16}}>
            <Text style={{textAlign:'center',color:'#ffd75d',fontWeight:'700'}}>{t('quizMenu.uniqueQuizzes')}  +</Text>
          </TouchableOpacity>
        </>;
        return [renderQuiz(QUIZZES[0], 0), grid('regular', 'quizMenu.regularQuizzes'), grid('unique', 'quizMenu.uniqueQuizzes')];
        })()}

        {!beginner && <>
        <Text style={styles.quizCategoryTitle}>{t('quizMenu.legendaryQuizzes')}</Text>
        {(() => {
          const gauntletLocked = !!locks.Gauntlet?.locked;
          return (
            <QuizCard
              title={t('quiz.gauntlet')}
              iconNode={<Image source={require('../../assets/avatars/galaxy.png')} style={{ width: 42, height: 42 }} resizeMode="contain" />}
              costBadgeStyle={lockBadgeStyle('Gauntlet')}
              costBadge={lockBadge('Gauntlet')}
              style={{ borderColor: '#ff6b35', borderWidth: 1.5 }}
              onPress={async () => {
                if (gauntletLocked) { if (navigatingRef.current) return; navigatingRef.current = true; navigation.navigate('Gauntlet' as any); return; }
                if (!skipMapCheck && maps <= 0) {
                  setShowMapsModal(true);
                  return;
                }
                if (navigatingRef.current) return;
                navigatingRef.current = true;
                if (!skipMapCheck) {
                  const ok = await deductMap();
                  if (!ok) { navigatingRef.current = false; setShowMapsModal(true); return; }
                }
                navigation.navigate('Gauntlet' as any);
              }}
            />
          );
        })()}

        {(() => {
          // Pigment Hunt (Feature 12): wide legendary card, costs tickets like Millionaire
          const huntCost = cfg('wonders.hunt_tickets', 30);
          const locked = !!locks.PigmentHunt?.locked;
          return (
            <QuizCard
              title={t('wonders.huntTitle')}
              iconNode={<Image source={require('../../assets/avatars/omni_stone.png')} style={{ width: 52, height: 52 }} resizeMode="contain" />}
              costBadge={locked
                ? lockBadge('PigmentHunt')
                : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Image source={require('../../assets/avatars/raffle_ticket.png')} style={{ width: 13, height: 13 }} resizeMode="contain" /><Text style={{ color: '#aaa', fontSize: 12 }}>{t('wonders.ticketsN', { n: huntCost })}</Text></View>
              }
              costBadgeStyle={lockBadgeStyle('PigmentHunt')}
              style={{ borderColor: '#e0457b', borderWidth: 1.5 }}
              onPress={() => {
                if (locked) {
                  navigation.navigate('PigmentHunt' as any);
                } else if (cfg('wonders.test_mode', 0) !== 1 && tickets < huntCost) {
                  showAlert({ variant: 'ticket', title: t('maps.noTickets'), message: t('quizMenu.noTicketsBody'), buttons: storeButtons('tickets') });
                } else {
                  if (navigatingRef.current) return;
                  navigatingRef.current = true;
                  navigation.navigate('PigmentHunt' as any);
                }
              }}
            />
          );
        })()}

        {(() => {
          const isBought = unlockedItems.has('upgrade_nightmare');
          const isUnlocked = DEV_MODE ? !previewQuizLocks : isBought;

          return (
            <QuizCard
              title={isUnlocked ? t('quiz.nightmare') : "???"}
              iconNode={<Image source={isUnlocked ? require('../../assets/avatars/beast_mark.png') : require('../../assets/avatars/dark_scroll.png')} style={{ width: 42, height: 42 }} resizeMode="contain" />}
              onPress={async () => {
                if (isUnlocked) {
                  if (!skipMapCheck && maps <= 0) {
                    setShowMapsModal(true);
                    return;
                  }
                  if (navigatingRef.current) return;
                  navigatingRef.current = true;
                  if (!skipMapCheck) {
                    const ok = await deductMap();
                    if (!ok) { navigatingRef.current = false; setShowMapsModal(true); return; }
                  }
                  navigation.navigate('NightmareQuiz' as any);
                } else {
                  navigation.navigate('DarkScroll' as any);
                }
              }}
              onPressIn={isUnlocked ? undefined : startBuzz}
              onPressOut={isUnlocked ? undefined : stopBuzz}
              onLongPress={isUnlocked ? undefined : findHiddenFragment}
              style={{
                borderColor: '#b30000',
                borderWidth: 2,
                backgroundColor: '#2a0000',
                shadowColor: '#ff0000',
                shadowOpacity: 0.8,
                shadowRadius: 15,
                elevation: 10,
              }}
            />
          );
        })()}

        </>}
      </ScrollView>

      {/* Gold shop */}
      <Modal visible={showGoldShop} animationType="slide" onRequestClose={() => setShowGoldShop(false)}>
        <View style={{ flex: 1, backgroundColor: '#0a0a1a' }}>
          <View style={{ paddingTop: 56, paddingBottom: 8, paddingHorizontal: 16, backgroundColor: '#0a0a1a' }}>
            <TouchableOpacity
              style={{ backgroundColor: '#1a1a2e', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-start' as const }}
              onPress={() => setShowGoldShop(false)}
            >
              <Text style={{ color: '#aaa', fontSize: 14 }}>{t('home.closeGoldShop')}</Text>
            </TouchableOpacity>
          </View>
          <GoldShopScreen onClose={() => setShowGoldShop(false)} />
        </View>
      </Modal>

      {/* Ticket shop modal */}
      <Modal visible={showTicketModal} animationType="fade" transparent statusBarTranslucent onRequestClose={() => setShowTicketModal(false)}>
        <TouchableOpacity style={styles.ticketModalOverlay} activeOpacity={1} onPress={() => setShowTicketModal(false)}>
          <View style={styles.ticketModalContainer} onStartShouldSetResponder={() => true}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Image source={require('../../assets/avatars/raffle_ticket.png')} style={{ width: 22, height: 22 }} resizeMode="contain" />
              <Text style={styles.ticketModalTitle}>{t('quizMenu.acquireTicketsModalTitle')}</Text>
            </View>

            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#9b59b6' }]}
              onPress={handleWatchAdForTicket}
              disabled={actionLoading || ticketAdsRemaining === 0}
              activeOpacity={0.8}
            >
              <Image source={require('../../assets/avatars/raffle_ticket.png')} style={styles.upgradeCardImageLarge} resizeMode="contain" />
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>{t('maps.watchAd')}</Text>
                <Text style={styles.upgradeDesc}>{t('quizMenu.adsLeftToday', { n: ticketAdsRemaining, max: 3 })}</Text>
              </View>
              <View style={[styles.goldBadge, { backgroundColor: '#9b59b6', borderColor: '#9b59b6' }]}>
                <Text style={styles.goldText}>{t('quizMenu.watchBtn')}</Text>
              </View>
            </TouchableOpacity>

            <StoreUpsellCard kind="tickets" onBeforeOpen={() => setShowTicketModal(false)} />

            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#c0392b' }]}
              onPress={handleBuyTicket}
              disabled={actionLoading}
              activeOpacity={0.8}
            >
              <Image source={require('../../assets/avatars/raffle_ticket.png')} style={styles.upgradeCardImageLarge} resizeMode="contain" />
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>{t('quizMenu.oneTicketLabel')}</Text>
              </View>
              <View style={[styles.goldBadge, styles.goldBadgeRow]}>
                <Image source={require('../../assets/avatars/gold_coin.png')} style={{ width: 14, height: 14 }} resizeMode="contain" />
                <Text style={styles.goldText}>2,000</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#c0392b' }]}
              onPress={handleBuyTicketPack}
              disabled={actionLoading}
              activeOpacity={0.8}
            >
              <Image source={require('../../assets/avatars/raffle_ticket_pack.png')} style={styles.upgradeCardImageLarge} resizeMode="contain" />
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>{t('quizMenu.fiveTicketsLabel')}</Text>
              </View>
              <View style={[styles.goldBadge, styles.goldBadgeRow]}>
                <Image source={require('../../assets/avatars/gold_coin.png')} style={{ width: 14, height: 14 }} resizeMode="contain" />
                <Text style={styles.goldText}>8,500</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#FFD700' }]}
              onPress={() => { handleBuyTicketPack40(); }}
              disabled={actionLoading}
              activeOpacity={0.8}
            >
              <Image source={require('../../assets/avatars/tickets_t1_bag.png')} style={styles.upgradeCardImageLarge} resizeMode="contain" />
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>{t('tickets.pack40Title')}</Text>
              </View>
              <View style={[styles.goldBadge, styles.goldBadgeRow]}>
                <Image source={require('../../assets/avatars/gold_coin.png')} style={{ width: 14, height: 14 }} resizeMode="contain" />
                <Text style={styles.goldText}>56,000</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.ticketModalCancel} onPress={() => setShowTicketModal(false)}>
              <Text style={styles.ticketModalCancelText}>{t('quizMenu.cancelBtn')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Out of Maps modal */}
      <Modal visible={showMapsModal} animationType="fade" transparent statusBarTranslucent onRequestClose={() => setShowMapsModal(false)}>
        <TouchableOpacity style={styles.ticketModalOverlay} activeOpacity={1} onPress={() => setShowMapsModal(false)}>
          <View style={styles.ticketModalContainer} onStartShouldSetResponder={() => true}>
            <Text style={[styles.ticketModalTitle, { fontSize: 18, textAlign: 'center', marginBottom: 8 }]}>
              {maps === 0 ? t('maps.outOfMaps') : t('maps.readyToConquer')}
            </Text>

            {maps < MAX_MAPS && mapsRemainingSeconds > 0 && (
              <View style={{ alignItems: 'center', marginBottom: 12 }}>
                <AnalogCountdownClock
                  remainingSeconds={mapsRemainingSeconds}
                  totalSeconds={MAPS_REFILL_SECONDS}
                  format="mm:ss"
                  size={96}
                  color="#FFD700"
                />
                <Text style={{ color: '#aaa', fontSize: 12, marginTop: 4 }}>
                  {t('quizMenu.nextMap', { min: Math.ceil(mapsRemainingSeconds / 60) })}
                </Text>
              </View>
            )}

            <Text style={{ color: '#888', fontSize: 13, marginBottom: 4 }}>
              {maps === 0 ? t('maps.refillRate') : t('quizMenu.mapsRemaining', { n: maps, max: MAX_MAPS })}
            </Text>

            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#9b59b6', backgroundColor: '#1a0a2e' }]}
              onPress={() => { setShowMapsModal(false); navigation.getParent()?.getParent()?.navigate('Premium' as any); }}
              activeOpacity={0.8}
            >
              <Image source={require('../../assets/avatars/conqueror.png')} style={styles.upgradeCardImageLarge} resizeMode="contain" />
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>{t('store.conquerorTitle')}</Text>
                <Text style={styles.upgradeDesc}>{t('maps.unlimitedMaps')}</Text>
              </View>
              <View style={[styles.goldBadge, { backgroundColor: '#3a1a5a', borderColor: '#9b59b6' }]}>
                <Text style={[styles.goldText, { color: '#c084fc' }]}>{t('quizMenu.go')}</Text>
              </View>
            </TouchableOpacity>

            <StoreUpsellCard kind="maps" onBeforeOpen={() => setShowMapsModal(false)} />

            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#FFD700', opacity: mapsAdsUsedToday >= MAX_ADS_PER_DAY || actionLoading ? 0.5 : 1 }]}
              onPress={handleWatchAdForMap}
              disabled={mapsAdsUsedToday >= MAX_ADS_PER_DAY || actionLoading}
              activeOpacity={0.8}
            >
              <Image source={require('../../assets/avatars/star2.png')} style={styles.upgradeCardImageLarge} resizeMode="contain" />
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>{t('maps.watchAd')}</Text>
                <Text style={styles.upgradeDesc}>{mapsAdsUsedToday >= MAX_ADS_PER_DAY ? t('maps.comeBackTomorrow') : t('quizMenu.adsLeftToday', { n: MAX_ADS_PER_DAY - mapsAdsUsedToday, max: MAX_ADS_PER_DAY })}</Text>
              </View>
              <View style={[styles.goldBadge, { backgroundColor: '#302a10', borderColor: '#FFD700' }]}>
                <Text style={styles.goldText}>{t('quizMenu.watch')}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.ticketModalCancel} onPress={() => setShowMapsModal(false)}>
              <Text style={styles.ticketModalCancelText}>{maps > 0 ? t('quizCommon.letsGo') : t('maps.wait')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0a0a1a' },
  commanderBanner: {
    marginHorizontal: 12,
    marginBottom: 10,
    backgroundColor: '#1a0a2e',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#7B2FBE',
    paddingVertical: 7,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  commanderBannerText: { color: '#FFD700', fontWeight: 'bold', fontSize: 13 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 56,
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', flexShrink: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0, gap: 3 },
  infoBtn: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: '#3a3a5e', alignItems: 'center', justifyContent: 'center' },
  infoBtnText: { color: '#aaa', fontSize: 14, fontWeight: '600' },
  container: { flexGrow: 1, padding: 12, justifyContent: 'center' },
  regularGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  quizCategoryTitle: {
    color: '#d8b4fe',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  currencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    overflow: 'hidden',
  },
  currencyIcon: {
    width: 32,
    height: 32,
    backgroundColor: '#0a0a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyIconTicket: {
    backgroundColor: '#1a0a2a',
  },
  currencyAmount: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 7,
  },
  currencyPillPlus: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 7,
  },
  ticketModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 24,
  },
  ticketModalContainer: {
    backgroundColor: '#0d0d1f',
    borderRadius: 20,
    padding: 12,
    width: '100%',
    maxWidth: 380,
    gap: 8,
    borderWidth: 1,
    borderColor: '#2a2a4e',
  },
  ticketModalTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  ticketModalCancel: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center' as const,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    marginTop: 2,
  },
  ticketModalCancelText: { color: '#888', fontSize: 14, fontWeight: '600' },
  upgradeCard: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    alignSelf: 'stretch' as const,
    backgroundColor: '#13132a',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#2a2a5e',
    minHeight: 60,
    overflow: 'hidden' as const,
    gap: 10,
  },
  upgradeCardImageLarge: { width: 48, height: 48 },
  upgradeInfo: { flex: 1, paddingVertical: 4 },
  upgradeTitle: { color: '#fff', fontSize: 14, fontWeight: '700' },
  upgradeDesc: { color: '#888', fontSize: 12, marginTop: 2 },
  goldBadge: {
    backgroundColor: '#302a10',
    paddingHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFD700',
    width: 76,
    marginHorizontal: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  goldBadgeRow: { flexDirection: 'row' as const, justifyContent: 'center' as const, gap: 5 },
  goldText: { color: '#FFD700', fontWeight: 'bold' },
});

