import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Linking,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { View as _View } from 'react-native';
let ViewShot: any = _View;
let captureRef: ((ref: any, opts?: any) => Promise<string>) | null = null;
try { const _vs = require('react-native-view-shot'); ViewShot = _vs.default; captureRef = _vs.captureRef; } catch {}
let Sharing: { isAvailableAsync: () => Promise<boolean>; shareAsync: (uri: string, opts?: any) => Promise<void> } | null = null;
try { Sharing = require('expo-sharing'); } catch {}
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { useGame } from '../context/GameContext';
import { fetchCountries } from '../lib/countryData';
import { supabase } from '../lib/supabase';
import { Country } from '../types';
import { ACHIEVEMENTS_DATA } from '../lib/achievementsData';
import { CUSTOM_AVATARS, FLAG_OPTIONS } from '../lib/avatarData';
import { fetchMyStamps } from '../lib/stamps';
import { ORDERED_WONDERS, fetchMyWonders } from '../lib/wonders';
import GoldDisplay from '../components/GoldDisplay';
import GoldCoinIcon from '../components/GoldCoinIcon';
import WorldMapView from '../components/WorldMapView';
import GoldShopScreen from './GoldShopScreen';
import AvatarDisplay from '../components/AvatarDisplay';
import AchievementsScreen from './AchievementsScreen';
import CollectionView from '../components/CollectionView';
import WondersView, { WonderCarousel } from '../components/WondersView';
import XpRingDisplay from '../components/XpRingDisplay';
import { compactNumber } from '../lib/weeklyChallenge';
import { XpAmount, XpIcon } from '../components/XpIcon';
import { challengeVisible, useExperiencePreview } from '../lib/experiencePreview';
import {startTour} from '../lib/tourControl';
import WelcomeChest from '../components/WelcomeChest';
import { starterCopy } from '../lib/starterCopy';
import { cfg } from '../lib/gameConfig';
import { getLevelInfo } from '../lib/xpSystem';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { STORE_URL } from '../lib/storeLinks';
import { t, setLocale, getLocale, LOCALE_LABELS, SUPPORTED } from '../lib/i18n';
import DailyChallengeCard from '../components/DailyChallengeCard';

const APP_VERSION = '1.2.4';

const WORLD_LAND_AREA = 150_000_000; // km²
const TOTAL_QUESTS = ACHIEVEMENTS_DATA.length;
const TOTAL_AVATARS = CUSTOM_AVATARS.length;

type PassportTab = 'main' | 'quests' | 'collection' | 'wonders';
const PASSPORT_TABS: PassportTab[] = ['main', 'quests', 'collection', 'wonders'];

// One menu row: fixed-size icon slot so every label lines up.
function MenuRow({ icon, label, value, color = '#fff', onPress }: { icon: React.ReactNode; label: string; value?: React.ReactNode; color?: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuIconSlot}>{icon}</View>
      <Text style={[styles.menuItemText, { color }]} numberOfLines={1}>{label}</Text>
      {typeof value === 'string' ? <Text style={styles.menuLanguageValue}>{value}</Text> : value}
    </TouchableOpacity>
  );
}

export default function PassportScreen({ navigation, route }: any) {
  const preview = useExperiencePreview();
  const { profile, signOut, user, shareReferralLink, unlockedItems } = useAuth();
  const { ownedCountries, goldBalance } = useGame();
  const { showAlert } = useAlert();
  const mapCaptureRef = useRef<any>(null);

  async function handleShareMap() {
    if (!captureRef || !mapCaptureRef.current) return;
    try {
      const uri = await captureRef(mapCaptureRef, { format: 'png', quality: 0.92 });
      const isAvailable = Sharing ? await Sharing.isAvailableAsync() : false;
      if (!isAvailable) {
        await Share.share({ message: t('share.empire', { n: ownedCountries.length }) });
        return;
      }
      await Sharing?.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('share.empireDialog') });
    } catch (e) {
      console.warn('Map share failed:', e);
    }
  }

  const [allCountries, setAllCountries] = useState<Country[]>([]);
  const [tab, setTab] = useState<PassportTab>('main');
  const [showAccomplishments, setShowAccomplishments] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showGoldShop, setShowGoldShop] = useState(false);
  const [showMapNames, setShowMapNames] = useState(false);
  const [mapResetKey, setMapResetKey] = useState(0);
  const [showOwnedList, setShowOwnedList] = useState(false);
  const [claimedCount, setClaimedCount] = useState(0);
  const [ownedAvatarCount, setOwnedAvatarCount] = useState(0);
  const [stampCount, setStampCount] = useState(0);
  const [wonderCount, setWonderCount] = useState(0);
  // Refresh the slow counters whenever the Accomplishments popup opens.
  useEffect(() => {
    if (!showAccomplishments) return;
    fetchMyStamps().then((x) => setStampCount(x.size)).catch(() => {});
    fetchMyWonders().then((x) => setWonderCount(Object.values(x).filter((w) => w.completed).length)).catch(() => {});
  }, [showAccomplishments]);

  const fetchCounts = React.useCallback(async () => {
    if (!user?.id) return;
    try {
      const [{ data: questsData }, { data: avatarsData }] = await Promise.all([
        supabase.from('user_achievements').select('achievement_id').eq('user_id', user.id),
        supabase.from('user_unlocked_items').select('item_id').eq('user_id', user.id).eq('item_type', 'avatar'),
      ]);
      setClaimedCount((questsData ?? []).length);
      setOwnedAvatarCount((avatarsData ?? []).length);
    } catch (error) {
      console.warn('Failed to load Home counters:', error);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchCountries()
      .then(setAllCountries)
      .catch(console.warn);
  }, []);

  useEffect(() => {
    async function maybeShowWelcome() {
      const seen = await AsyncStorage.getItem('@welcome_popup_seen');
      if (seen) return;
      await AsyncStorage.setItem('@welcome_popup_seen', '1');
      showAlert({
        icon: (
          <Image
            source={require('../../assets/avatars/globe.png')}
            style={{ width: 72, height: 72 }}
            resizeMode="contain"
          />
        ),
        title: t('home.welcomeTitle'),
        contentNode: (
          <View style={{ gap: 12, alignSelf: 'stretch' }}>
            <Text style={{ color: '#FFD700', fontSize: 14, fontWeight: '700', textAlign: 'center', marginBottom: 2 }}>
              {t('home.welcomeSubtitle')}
            </Text>
            {[
              { img: require('../../assets/avatars/gold_bag.png'),  text: t('home.welcomeStep1') },
              { img: require('../../assets/avatars/cart.png'),       text: t('home.welcomeStep2') },
              { img: require('../../assets/avatars/war_medal.png'), text: t('home.welcomeStep3') },
              { img: require('../../assets/avatars/trophy.png'),    text: t('home.welcomeStep4') },
            ].map(({ img, text }, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                <Image source={img} style={{ width: 20, height: 20, marginTop: 1 }} resizeMode="contain" />
                <Text style={{ color: '#bbb', fontSize: 13, lineHeight: 19, flex: 1 }}>{text}</Text>
              </View>
            ))}
          </View>
        ),
        buttons: [{ text: t('home.letsConquer'), style: 'cta' }],
      });
    }
    maybeShowWelcome();
  }, []);

  useEffect(() => {
    async function checkForUpdate() {
      try {
        const { data } = await supabase
          .from('app_config')
          .select('value')
          .eq('key', 'latest_android_version')
          .single();
        if (!data?.value) return;
        const latest = data.value as string;
        const storageKey = `@update_popup_${latest}`;
        const alreadyShown = await AsyncStorage.getItem(storageKey);
        if (alreadyShown) return;
        const [lMaj, lMin, lPatch] = latest.split('.').map(Number);
        const [cMaj, cMin, cPatch] = APP_VERSION.split('.').map(Number);
        const isOutdated =
          lMaj > cMaj || (lMaj === cMaj && lMin > cMin) || (lMaj === cMaj && lMin === cMin && lPatch > cPatch);
        if (!isOutdated) return;
        await AsyncStorage.setItem(storageKey, '1');
        showAlert({
          icon: (
            <Image
              source={require('../../assets/avatars/globe.png')}
              style={{ width: 72, height: 72 }}
              resizeMode="contain"
            />
          ),
          title: t('home.updateTitle', { version: latest }),
          message: t('home.updateBody', { current: APP_VERSION }),
          buttons: [
            { text: t('home.updateNow'), style: 'cta', onPress: () => Linking.openURL(STORE_URL) },
            { text: t('home.later'), style: 'cancel' },
          ],
        });
      } catch {
        // silently ignore — version check is non-critical
      }
    }
    checkForUpdate();
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  useEffect(() => {
    const target = ((route?.params?.tab as string) === 'stamps' ? 'collection' : route?.params?.tab) as PassportTab | undefined; // stamps now live in Collection
    if (!target) return;
    setTab(target);
    navigation.setParams({ tab: undefined });
  }, [route?.params?.tab]);

  useFocusEffect(
    React.useCallback(() => {
      fetchCounts();
    }, [fetchCounts])
  );

  const totalArea = allCountries.reduce((sum, c) => sum + (c.area || 0), 0);
  const ownedArea = allCountries
    .filter((c) => ownedCountries.includes(c.cca2))
    .reduce((sum, c) => sum + (c.area || 0), 0);

  const progressPct = Math.min((ownedArea / WORLD_LAND_AREA) * 100, 100).toFixed(1);

  return (
    <View style={styles.container}>
      {/* ── Passport ID header ─────────────────────────────────────────── */}
      {/* Banner on every tab so the layout doesn't jump; avatar and XP ring share one size. */}
      <TouchableOpacity onPress={() => setShowUserMenu(true)} activeOpacity={0.9} style={styles.banner}>
        {(() => {
          const { level, xpIntoLevel, xpForNextLevel } = getLevelInfo(profile?.xp ?? 0);
          return (
            <>
              <AvatarDisplay
                avatarId={profile?.avatar_emoji ?? 'png_explorer_male'}
                avatarFlag={profile?.avatar_flag ?? undefined}
                size={56}
                isConqueror={profile?.is_conquerer}
              />
              {/* Name gets the whole middle column; level lives in the ring, gold/XP sit under the name. */}
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.bannerName} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{profile?.username ?? 'Explorer'}</Text>
                <View style={styles.bannerPills}>
                <TouchableOpacity onPress={() => setShowGoldShop(true)}>
                  <GoldDisplay compact />
                </TouchableOpacity>
                <View style={styles.xpPill}>
                  <View style={styles.xpIconBox}><XpIcon size={13} /></View>
                  <Text style={styles.xpPillText}>{compactNumber(profile?.xp ?? 0)}</Text>
                </View>
                </View>
              </View>
              <XpRingDisplay level={level} xpCurrent={xpIntoLevel} xpMax={xpForNextLevel} size={56} isPremium={!!profile?.is_conquerer} />
            </>
          );
        })()}
      </TouchableOpacity>

      {/* ── Sub-tabs ───────────────────────────────────────────────────── */}
      <View style={styles.subTabBar}>
        {PASSPORT_TABS.map((k) => (
          <TouchableOpacity key={k} style={[styles.subTab, tab === k && styles.subTabActive]} onPress={() => setTab(k)}>
            <Text style={[styles.subTabText, tab === k && styles.subTabTextActive]} numberOfLines={1} adjustsFontSizeToFit>
              {t('passport.' + k)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'quests' && <AchievementsScreen />}
      {tab === 'wonders' && <WondersView />}
      {tab === 'collection' && <CollectionView />}
      {tab === 'main' && (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {(preview?.level ?? getLevelInfo(profile?.xp ?? 0).level) < 5 && user && <TouchableOpacity accessibilityRole="button" onPress={()=>void startTour(user.id)} style={{alignSelf:'flex-start',paddingHorizontal:12,minHeight:44,justifyContent:'center'}}>
          <Text style={{color:'#ffd75d',fontWeight:'700'}}>{starterCopy().tour}</Text>
        </TouchableOpacity>}
        {(preview?.level ?? getLevelInfo(profile?.xp ?? 0).level) < 3 && (
          <TouchableOpacity style={{backgroundColor:'#ffd75d',borderRadius:16,padding:16,marginBottom:12}}
            onPress={() => navigation.navigate('Quizzes',{screen:'QuizMenu'})}>
            <Text style={{textAlign:'center',color:'#181528',fontSize:18,fontWeight:'900'}}>{starterCopy().play} · {t('quiz.flag')}</Text>
          </TouchableOpacity>
        )}
        {user && <WelcomeChest key={user.id}/>}
        {/* World Map */}
        <WonderCarousel map={(
        <ViewShot ref={mapCaptureRef} style={styles.mapSection}>
          <View style={styles.mapHeader}>
            <Text style={styles.sectionTitle}>{t('home.empire')}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity onPress={handleShareMap}>
                <Ionicons name="share-outline" size={22} color="#aaa" style={styles.mapToggleIcon} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMapResetKey(k => k + 1)}>
                <Ionicons name="contract-outline" size={22} color="#aaa" style={styles.mapToggleIcon} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowMapNames(!showMapNames)}>
                {showMapNames ? (
                  <Ionicons name="eye-outline" size={24} color="#aaa" style={styles.mapToggleIcon} />
                ) : (
                  <Ionicons name="eye-off-outline" size={24} color="#666" style={styles.mapToggleIcon} />
                )}
              </TouchableOpacity>
            </View>
          </View>
          <WorldMapView ownedCountries={ownedCountries} height={260} showNames={showMapNames} resetKey={mapResetKey} />
        </ViewShot>
        )} />

        {challengeVisible(preview?.level ?? getLevelInfo(profile?.xp ?? 0).level, preview?.conqueror ?? !!profile?.is_conquerer, cfg('dc.unlock_level')) && <DailyChallengeCard preview={!!preview}/>}

        <TouchableOpacity style={styles.accBtn} onPress={() => setShowAccomplishments(true)}>
          <Ionicons name="trophy-outline" size={20} color="#FFD700" />
          <Text style={styles.accText}>{t('home.accomplishments')}</Text>
        </TouchableOpacity>
      </ScrollView>
      )}

      <Modal visible={showAccomplishments} transparent animationType="fade" onRequestClose={() => setShowAccomplishments(false)}>
        <TouchableOpacity style={styles.menuOverlay} activeOpacity={1} onPress={() => setShowAccomplishments(false)}>
          <View style={[styles.menuContent, { gap: 12, padding: 16, maxHeight: '85%' }]}>
            <Text style={styles.accTitle}>{t('home.accomplishments')}</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <Text style={styles.accHead}>{t('home.worldProgress')}</Text>
              <View style={styles.progressSection}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progressPct}%` as any }]} />
                </View>
                <Text style={styles.progressText}>{t('home.earthArea', { pct: progressPct })}</Text>
              </View>
              <View style={styles.statsRow}>
                <TouchableOpacity style={styles.statCard} onPress={() => setShowOwnedList(true)}>
                  <Text style={styles.statValueSmall} numberOfLines={1} adjustsFontSizeToFit>{ownedCountries.length} / {allCountries.length}</Text>
                  <Text style={styles.statLabel}>{t('home.countries')}</Text>
                </TouchableOpacity>
                <View style={styles.statCard}>
                  <Text style={styles.statValueSmall} numberOfLines={1} adjustsFontSizeToFit>
                    {ownedArea > 0 ? `${(ownedArea / 1e6).toFixed(1)}M` : '0'} / {totalArea > 0 ? `${(totalArea / 1e6).toFixed(1)}M` : '0'}
                  </Text>
                  <Text style={styles.statLabel}>km²</Text>
                </View>
              </View>

              <Text style={styles.accHead}>{t('home.collections')}</Text>
              {(() => {
                const ownsAvatar = (x: (typeof CUSTOM_AVATARS)[number]) => (!x.isPremium && !x.questOnly) || unlockedItems.has(x.key);
                const shopFlags = FLAG_OPTIONS.filter((f) => !f.questOnly);
                const ownsFlag = (f: (typeof FLAG_OPTIONS)[number]) => (f.category !== 'country' && !f.isPremium) || unlockedItems.has(f.emoji) || profile?.avatar_flag === f.emoji;
                const rows: [string, number, number][] = [
                  [t('home.questsDone'), claimedCount, TOTAL_QUESTS],
                  [t('home.avatarsOwned'), CUSTOM_AVATARS.filter(ownsAvatar).length, CUSTOM_AVATARS.length],
                  [t('collection.flags'), shopFlags.filter(ownsFlag).length, shopFlags.length],
                  [t('passport.stamps'), stampCount, allCountries.length],
                  [t('passport.wonders'), wonderCount, ORDERED_WONDERS.length],
                ];
                return rows.map(([label, a, b]) => {
                  const pct = b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0;
                  return (
                    <View key={label} style={styles.accRow}>
                      <View style={styles.accRowTop}>
                        <Text style={styles.accLabel}>{label}</Text>
                        <Text style={styles.accVal}>{a} / {b} · {pct}%</Text>
                      </View>
                      <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${pct}%` as any }]} /></View>
                    </View>
                  );
                });
              })()}
              <View style={styles.accRowTop}>
                <Text style={styles.accLabel}>{t('home.quizzesDone')}</Text>
                <Text style={styles.accVal}>{profile?.quiz_count ?? 0}</Text>
              </View>
            </ScrollView>
              </View>
        </TouchableOpacity>
      </Modal>

      {/* User Menu Modal */}
      <Modal visible={showUserMenu} transparent animationType="fade" onRequestClose={() => setShowUserMenu(false)}>
        <TouchableOpacity style={styles.menuOverlay} activeOpacity={1} onPress={() => setShowUserMenu(false)}>
          <View style={styles.menuContent}>
            <View style={styles.menuHeader}>
              <AvatarDisplay
                avatarId={profile?.avatar_emoji ?? 'png_explorer_male'}
                avatarFlag={profile?.avatar_flag ?? undefined}
                size={48}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.menuUsername} numberOfLines={1}>{profile?.username ?? 'Explorer'}</Text>
                {!!user?.email && <Text style={styles.menuEmail} numberOfLines={1}>{user.email}</Text>}
                {(() => {
                  const { level, xpIntoLevel, xpForNextLevel } = getLevelInfo(profile?.xp ?? 0);
                  const pct = Math.min((xpIntoLevel / xpForNextLevel) * 100, 100);
                  return (
                    <>
                    <View style={styles.menuXpSection}>
                      <Text style={styles.menuLevel}>{t('home.level', { n: level })}</Text>
                      <View style={styles.menuXpBar}>
                        <View style={[styles.menuXpFill, { width: `${pct}%` as any, backgroundColor: profile?.is_conquerer ? '#a78bfa' : '#FFD700' }]} />
                      </View>
                      <XpAmount amount={`${xpIntoLevel} / ${xpForNextLevel}`} iconSize={12} textStyle={styles.menuXpText} />
                    </View>
                    <View style={styles.menuStats}>
                      <View style={styles.menuStat}><GoldCoinIcon size={14} /><Text style={styles.menuStatGold}>{compactNumber(goldBalance)}</Text></View>
                      <View style={styles.menuStat}><XpIcon size={14} /><Text style={styles.menuStatXp}>{compactNumber(profile?.xp ?? 0)}</Text></View>
                    </View>
                    </>
                  );
                })()}
              </View>
            </View>
            <View style={styles.menuDivider} />
            {!profile?.is_conquerer && (
              <MenuRow
                icon={<Image source={require('../../assets/avatars/conqueror.png')} style={{ width: 40, height: 40 }} resizeMode="contain" />}
                label={t('home.becomeConqueror')}
                color="#b57edc"
                onPress={() => { setShowUserMenu(false); navigation.getParent()?.navigate('Premium'); }}
              />
            )}
            <MenuRow
              icon={<Ionicons name="person-add-outline" size={22} color="#FFD700" />}
              label={t('menu.invite')}
              value={<View style={styles.inviteBonus}><GoldCoinIcon size={13} /><Text style={styles.inviteBonusText}>+1,500</Text></View>}
              onPress={() => { setShowUserMenu(false); shareReferralLink(); }}
            />
            <MenuRow
              icon={<Ionicons name="compass-outline" size={22} color="#FFD700"/>}
              label={starterCopy().tour}
              onPress={()=>{setShowUserMenu(false); if(user) void startTour(user.id);}}
            />
            <MenuRow
              icon={<Image source={require('../../assets/avatars/language_translation.png')} style={{ width: 24, height: 24 }} resizeMode="contain" />}
              label={t('menu.language')}
              value={LOCALE_LABELS[getLocale()]}
              onPress={() => { setShowUserMenu(false); setShowLanguageMenu(true); }}
            />
            <MenuRow
              icon={<Ionicons name="settings-outline" size={22} color="#FFD700" />}
              label={t('settings.title')}
              onPress={() => { setShowUserMenu(false); navigation.getParent()?.navigate('Settings'); }}
            />
            <View style={styles.menuDivider} />
            <MenuRow
              icon={<Image source={require('../../assets/avatars/eyes.png')} style={{ width: 34, height: 34 }} resizeMode="contain" />}
              label={t('menu.signOut')}
              color="#bbb"
              onPress={() => { setShowUserMenu(false); signOut(); }}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Language Picker Modal */}
      <Modal visible={showLanguageMenu} transparent animationType="fade" onRequestClose={() => setShowLanguageMenu(false)}>
        <TouchableOpacity style={styles.menuOverlay} activeOpacity={1} onPress={() => setShowLanguageMenu(false)}>
          <View style={styles.menuContent}>
            <Text style={styles.languageTitle}>{t('menu.language')}</Text>
            <View style={styles.menuDivider} />
            {SUPPORTED.map((loc) => {
              const active = getLocale() === loc;
              return (
                <TouchableOpacity
                  key={loc}
                  style={styles.languageRow}
                  onPress={() => { setShowLanguageMenu(false); if (!active) setLocale(loc); }}
                >
                  <Text style={[styles.languageRowText, active && { color: '#4da6ff', fontWeight: '700' }]}>
                    {LOCALE_LABELS[loc]}
                  </Text>
                  {active && <Ionicons name="checkmark" size={20} color="#4da6ff" />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Gold Shop Modal */}
      <Modal visible={showGoldShop} animationType="slide" onRequestClose={() => setShowGoldShop(false)}>
        <View style={styles.goldShopModal}>
          <TouchableOpacity style={styles.closeGoldShop} onPress={() => setShowGoldShop(false)}>
            <Text style={styles.closeGoldShopText}>{t('home.closeGoldShop')}</Text>
          </TouchableOpacity>
          <GoldShopScreen onClose={() => setShowGoldShop(false)} />
        </View>
      </Modal>

      {/* Owned Countries List Modal */}
      <Modal visible={showOwnedList} transparent animationType="slide" onRequestClose={() => setShowOwnedList(false)}>
        <View style={styles.ownedListOverlay}>
          <View style={styles.ownedListContent}>
            <View style={styles.ownedListHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Image source={require('../../assets/avatars/globe.png')} style={{ width: 20, height: 20 }} resizeMode="contain" />
                <Text style={styles.ownedListTitle}>{t('home.ownedCountries', { n: ownedCountries.length })}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowOwnedList(false)}>
                <Text style={styles.ownedListClose}>✕</Text>
              </TouchableOpacity>
            </View>
            {ownedCountries.length === 0 ? (
              <Text style={styles.emptyText}>{t('home.noCountries')}</Text>
            ) : (
              <FlatList
                data={allCountries.filter(c => ownedCountries.includes(c.cca2)).sort((a, b) => a.name.localeCompare(b.name))}
                keyExtractor={item => item.cca2}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={styles.ownedRow}>
                    <Image source={{ uri: item.flagUrl }} style={styles.ownedFlag} resizeMode="cover" />
                    <Text style={styles.ownedName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.ownedRegion}>{item.region}</Text>
                  </View>
                )}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a1a' },
  content: { padding: 12, gap: 14, paddingBottom: 30 },
  bannerPills: { flexDirection: 'row', gap: 6 },
  xpPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e', borderRadius: 10, borderWidth: 1, borderColor: '#2a2a4e', overflow: 'hidden' },
  xpIconBox: { width: 32, height: 32, backgroundColor: '#0a0a2a', alignItems: 'center', justifyContent: 'center' },
  xpPillText: { color: '#fff', fontSize: 13, fontWeight: '700', paddingHorizontal: 10 },
  banner: { marginTop: 48, marginHorizontal: 12, borderRadius: 18, backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#2a2a4e', flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  bannerName: { color: '#fff', fontSize: 20, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 4 },
  subTabBar: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 4 },
  subTab: { flex: 1, paddingVertical: 8, paddingHorizontal: 4, borderRadius: 10, backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#2a2a4e', alignItems: 'center' },
  subTabActive: { backgroundColor: '#2a2410', borderColor: '#FFD700' },
  subTabText: { color: '#888', fontSize: 12, fontWeight: '600' },
  subTabTextActive: { color: '#FFD700' },
  stub: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  stubTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  stubText: { color: '#888', fontSize: 14 },

  // Compact header: avatar + name + country on left, gold on right
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 48,
    paddingHorizontal: 12,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 12,
  },
  username: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  countryBadge: {
    color: '#FFD700',
    fontSize: 12,
    flexShrink: 0,
  },

  mapSection: {
    backgroundColor: '#0d0d20',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1a1a3e',
    gap: 8,
  },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '600', paddingHorizontal: 4 },
  mapHeader: {
    minHeight: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mapToggleIcon: {
    paddingHorizontal: 4,
  },
  accBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 14, backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#2a2a4e' },
  accText: { color: '#FFD700', fontSize: 15, fontWeight: '700' },
  accHead: { textAlign: 'center', color: '#FFD700', fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  accRow: { gap: 4 },
  accRowTop: { flexDirection: 'row', justifyContent: 'space-between' },
  accLabel: { color: '#ddd', fontSize: 14, fontWeight: '600' },
  accVal: { color: '#fff', fontSize: 14, fontWeight: '700' },
  accTitle: { color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a4e',
  },
  statValueSmall: { color: '#FFD700', fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#aaa', fontSize: 11, marginTop: 2, textAlign: 'center' },
  progressSection: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 16, gap: 8, borderWidth: 1, borderColor: '#2a2a4e' },
  progressLabel: { color: '#fff', fontWeight: '600', fontSize: 14 },
  progressBar: { height: 8, backgroundColor: '#2a2a4e', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#FFD700', borderRadius: 4 },
  progressText: { color: '#aaa', fontSize: 11, textAlign: 'right' },
  leaderboardSection: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2a2a4e',
  },
  emptyText: { color: '#666', fontSize: 13, textAlign: 'center', paddingVertical: 12 },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a3e',
  },
  leaderRowMe: { backgroundColor: '#1a1a30', borderRadius: 8, paddingHorizontal: 8 },
  leaderRank: { width: 28, fontSize: 16, textAlign: 'center' },
  leaderName: { flex: 1, color: '#ccc', fontSize: 14 },
  leaderNameMe: { color: '#FFD700', fontWeight: '600' },
  leaderPct: { color: '#888', fontSize: 14, fontWeight: 'bold' },
  leaderPctTop: { color: '#FFD700' },

  // User menu
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-start',
    paddingTop: 100,
    paddingHorizontal: 24,
  },
  menuContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    gap: 2,
  },
  menuHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 10 },
  menuUsername: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  menuEmail: { color: '#888', fontSize: 12 },
  menuCountry: { color: '#FFD700', fontSize: 12 },
  menuXpSection: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  menuLevel: { color: '#FFD700', fontSize: 13, fontWeight: '600' },
  menuXpBar: { flex: 1, height: 4, backgroundColor: '#2a2a4e', borderRadius: 2, overflow: 'hidden' },
  menuXpFill: { height: '100%', borderRadius: 2 },
  menuXpText: { color: '#888', fontSize: 11 },
  menuStats: { flexDirection: 'row', gap: 14, marginTop: 4 },
  menuStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  menuStatGold: { color: '#FFD700', fontSize: 13, fontWeight: '700' },
  menuStatXp: { color: '#fff', fontSize: 13, fontWeight: '700' },
  menuDivider: { height: 1, backgroundColor: '#2a2a4e', marginVertical: 6 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 },
  menuIconSlot: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  menuItemIcon: { fontSize: 18 },
  menuItemText: { flex: 1, fontSize: 15, fontWeight: '600' },
  menuLanguageValue: { color: '#888', fontSize: 13 },
  inviteBonus: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#2a2a10', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  inviteBonusText: { color: '#FFD700', fontSize: 12, fontWeight: '700' },
  languageTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
  languageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 4 },
  languageRowText: { color: '#ddd', fontSize: 16 },

  // Gold shop modal
  goldShopModal: { flex: 1, backgroundColor: '#0a0a1a' },
  closeGoldShop: {
    position: 'absolute', top: 50, right: 20, zIndex: 10,
    backgroundColor: '#1a1a2e', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  closeGoldShopText: { color: '#aaa', fontSize: 14 },

  // Owned countries list modal
  ownedListOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: 20 },
  ownedListContent: {
    backgroundColor: '#1a1a2e', borderRadius: 20, padding: 20,
    maxHeight: '80%', borderWidth: 1, borderColor: '#2a2a4e',
  },
  ownedListHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  ownedListTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  ownedListClose: { color: '#aaa', fontSize: 20, padding: 4 },
  ownedRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10, borderBottomWidth: 1, borderBottomColor: '#1a1a3e' },
  ownedFlag: { width: 36, height: 24, borderRadius: 4 },
  ownedName: { flex: 1, color: '#fff', fontSize: 14 },
  ownedRegion: { color: '#888', fontSize: 11 },
  inviteButton: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center' as const,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  inviteText: { color: '#FFD700', fontSize: 14, fontWeight: '600' as const },
  poweredByRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  poweredByText: {
    color: '#6a6a8a',
    fontSize: 12,
    fontWeight: '600',
  },
  poweredByLogo: {
    width: 22,
    height: 22,
    borderRadius: 5,
  },
});
