import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Image, ImageSourcePropType, Modal, PanResponder, I18nManager, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import { useAlert } from '../context/AlertContext';
import { cfg } from '../lib/gameConfig';
import { getLevelInfo } from '../lib/xpSystem';
import { t, useLocale } from '../lib/i18n';
import { playGemApply, playReject, playVictory } from '../lib/audio';
import { Wonder } from '../lib/wondersData';
import {
  ORDERED_WONDERS, WONDER_COUNTRIES_REQ, WONDER_LEVEL_REQ, WonderState,
  activeWonder, applyPigment, fetchMyWonders, popcount, unlockedLayers,
} from '../lib/wonders';

// Literal requires only (Metro). Used for the locked teaser and the finished gallery.
const FINAL: Record<string, ImageSourcePropType> = {
  'great-pyramid': require('../../assets/wonders/great-pyramid/final.png'),
  'taj-mahal': require('../../assets/wonders/taj-mahal/final.png'),
  'great-wall': require('../../assets/wonders/great-wall/final.png'),
  'machu-picchu': require('../../assets/wonders/machu-picchu/final.png'),
  'petra': require('../../assets/wonders/petra/final.png'),
  'colosseum': require('../../assets/wonders/colosseum/final.png'),
  'christ-redeemer': require('../../assets/wonders/christ-redeemer/final.png'),
  'angkor-wat': require('../../assets/wonders/angkor-wat/final.png'),
  'ha-long-bay': require('../../assets/wonders/ha-long-bay/final.png'),
  'victoria-falls': require('../../assets/wonders/victoria-falls/final.png'),
};

const CARD_W = Dimensions.get('window').width - 66; // same box as the world map card
const CARD_H = 260;

/** Level / country progress toward unlocking Wonders (values come from game_config, dashboard-editable). */
export function useWondersUnlock() {
  const { profile } = useAuth();
  const { ownedCountries } = useGame();
  const levelReq = cfg('wonders.level_required', WONDER_LEVEL_REQ);
  const countriesReq = cfg('wonders.countries_required', WONDER_COUNTRIES_REQ);
  const level = getLevelInfo(profile?.xp ?? 0).level;
  const owned = ownedCountries.length;
  const test = cfg('wonders.test_mode', 0) === 1; // game_config testing switch: skips the gate (the server honours it too)
  return { level, owned, levelReq, countriesReq, unlocked: test || (level >= levelReq && owned >= countriesReq) };
}

/** True when Passport Main should show the active wonder instead of the world map. */
export function useWonderOnMain(): boolean {
  const { unlocked } = useWondersUnlock();
  const [has, setHas] = useState(false);
  useFocusEffect(useCallback(() => {
    if (!unlocked) { setHas(false); return; }
    fetchMyWonders().then((s) => setHas(!!activeWonder(s)));
  }, [unlocked]));
  return has;
}

/** Passport Main: arrows page through [world map, wonder in progress, finished wonders]. The map stays mounted so its zoom survives. */
export function WonderCarousel({ map }: { map: React.ReactNode }) {
  useLocale();
  const { unlocked } = useWondersUnlock();
  const [state, setState] = useState<Record<string, WonderState> | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const { user } = useAuth();
  const reload = useCallback(async () => {
    setState(await fetchMyWonders());
  }, []);
  useFocusEffect(useCallback(() => {
    let current = true;
    fetchMyWonders().then((next) => { if (current) setState(next); });
    return () => { current = false; };
  }, [user?.id, unlocked]));
  useEffect(() => { setState(null); setSelected(null); }, [user?.id]);
  const hasProgress = state && Object.values(state).some((w) => w.completed || w.colors || w.pigments);
  const active = state && (unlocked || hasProgress) ? activeWonder(state) : null;
  const done = state ? ORDERED_WONDERS.filter((w) => state[w.id]?.completed) : [];
  const stops = ['map', ...done.map((w) => w.id), ...(active ? [active.id] : [])];
  const n = stops.length;
  const cur = selected && stops.includes(selected) ? selected : active?.id ?? 'map';
  const fin = done.find((w) => w.id === cur);
  const at = stops.indexOf(cur);
  const go = (delta: number) => setSelected(stops[Math.max(0, Math.min(n - 1, at + delta))]);
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => g.numberActiveTouches === 1 && Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 45) go((g.dx < 0 ? 1 : -1) * (I18nManager.isRTL ? -1 : 1));
    },
    onPanResponderTerminationRequest: () => true,
  });
  if (n === 1) return <>{map}</>;

  return (
    <View style={{ gap: 8 }}>
      <View style={s.navRow} {...swipe.panHandlers}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('onboarding.back')}
          accessibilityState={{disabled: at === 0}} disabled={at === 0} onPress={() => go(-1)}
          style={{width:48,height:48,alignItems:'center',justifyContent:'center'}}>
          <Ionicons name={I18nManager.isRTL ? 'chevron-forward' : 'chevron-back'} size={26} color={at === 0 ? '#444' : '#FFD700'}/>
        </TouchableOpacity>
        <View style={{flex:1,flexDirection:'row',justifyContent:'center'}}>
          {stops.map((key,j)=><TouchableOpacity key={key} accessibilityRole="button"
            accessibilityLabel={key === 'map' ? t('home.empire') : ORDERED_WONDERS.find(w=>w.id===key)!.name}
            accessibilityState={{selected:j===at}} onPress={()=>setSelected(key)}
            style={{flex:1,maxWidth:24,height:48,alignItems:'center',justifyContent:'center'}}>
            <View style={[s.navDot,j===at && s.navDotOn]}/>
          </TouchableOpacity>)}
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={t('onboarding.next')}
          accessibilityState={{disabled:at===n-1}} disabled={at===n-1} onPress={()=>go(1)}
          style={{width:48,height:48,alignItems:'center',justifyContent:'center'}}>
          <Ionicons name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'} size={26} color={at===n-1 ? '#444' : '#FFD700'}/>
        </TouchableOpacity>
      </View>
      <View style={{ display: cur === 'map' ? 'flex' : 'none' }}>{map}</View>
      <View {...(cur !== 'map' ? swipe.panHandlers : {})}>
      {cur === active?.id && <WonderPanel onChanged={reload} />}
      {!!fin && (
        <View style={[s.panel, { backgroundColor: '#0d0d20', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#1a1a3e', gap: 8 }]}>
          <Text style={s.name}>{fin.name}</Text>
          <View style={s.card}><Image source={FINAL[fin.id]} resizeMode="stretch" resizeMethod="scale" style={coverStyle(CARD_W, CARD_H)} /></View>
        </View>
      )}
      </View>
    </View>
  );
}

/** Explicit "cover" geometry for a 4:3 picture in a w x h box. Sized by hand because the artwork must never be left to
 * resizeMode: on the phone the pictures came out several times too big (only a cropped middle was visible). */
function coverStyle(w: number, h: number) {
  const cw = Math.max(w, (h * 4) / 3), ch = (cw * 3) / 4;
  return { position: 'absolute' as const, width: cw, height: ch, left: (w - cw) / 2, top: (h - ch) / 2 };
}

function Layer({ source, animate, w, h }: { source: ImageSourcePropType; animate: boolean; w: number; h: number }) {
  const op = useRef(new Animated.Value(animate ? 0 : 1)).current;
  useEffect(() => {
    if (animate) Animated.timing(op, { toValue: 1, duration: 900, useNativeDriver: true }).start();
  }, []);
  return <Animated.Image source={source} resizeMode="stretch" resizeMethod="scale" style={[coverStyle(w, h), { opacity: op }]} />;
}

/** The painting: one image per UNLOCKED colour only (locked layers are never mounted). Layers added after first paint fade in. */
export function WonderCard({ wonder, mask, w = CARD_W, h = CARD_H }: { wonder: Wonder; mask: number; w?: number; h?: number }) {
  const first = useRef(true);
  useEffect(() => { first.current = false; }, []);
  const layers = unlockedLayers(mask);
  return (
    <View style={[s.card, { width: w, height: h }]}>
      {layers.map((i) => <Layer key={wonder.id + i} source={wonder.layers[i]} animate={!first.current} w={w} h={h} />)}
      <View style={s.badge}><Text style={s.badgeText}>{t('wonders.colors', { n: popcount(mask) })}</Text></View>
    </View>
  );
}

/** Active wonder + buy / apply pigment. Used on Passport Main and at the top of the Wonders tab. */
export function WonderPanel({ onChanged }: { onChanged?: () => void }) {
  useLocale();
  const { refreshProfile } = useAuth();
  const { showAlert } = useAlert();
  const [state, setState] = useState<Record<string, WonderState> | null>(null);
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState<Wonder | null>(null); // the wonder just finished, shown before moving on

  const load = useCallback(async () => {
    const st = await fetchMyWonders();
    setState(st);
  }, []);
  const navigation = useNavigation<any>();
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  if (!state) return <ActivityIndicator style={{ marginVertical: 40 }} color="#888" />;
  const wonder = activeWonder(state);
  if (!wonder) return null;
  const st = state[wonder.id] ?? { colors: 0, pigments: 0, completed: false };
  const bought = popcount(st.colors) + st.pigments;

  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try { await fn(); } catch (e) {
      playReject();
      showAlert({ title: t('wonders.title'), message: e instanceof Error ? e.message : t('wonders.error') });
    }
    await load();
    void refreshProfile().catch(() => {});
    onChanged?.();
    setBusy(false);
  }

  // Gems are bought in Shop > Gems (recipe of gold, tickets and materials; 20261224000000_gem_shop.sql)
  const onBuy = () => navigation.navigate('Shop', { initialTab: 'countries' });
  // Uses every banked gem, one after another (each fades in with its own sparkle). Stops early if the wonder completes.
  const onApply = () => run(async () => {
    const n = st.pigments;
    let completed = false;
    for (let i = 0; i < n && !completed; i++) {
      const r = await applyPigment(wonder.id);
      completed = r.completed;
      playGemApply(Math.min(9, i));
      setState(await fetchMyWonders());
      if (!completed && i < n - 1) await new Promise((res) => setTimeout(res, 420));
    }
    if (completed) { setTimeout(playVictory, 350); setTimeout(() => setCelebrate(wonder), 700); }
  });

  return (
    <View style={s.panel}>
      <Text style={s.name}>{wonder.name}</Text>
      <WonderCard wonder={wonder} mask={st.colors} />
      {/* progress: gold = painted, pink = bought and waiting to be used. The button at the end uses every waiting gem. */}
      <View style={s.progressRow}>
        <View style={s.track}>
          <View style={[s.fillPainted, { width: `${popcount(st.colors) * 10}%` }]} />
          <View style={[s.fillBanked, { left: `${popcount(st.colors) * 10}%`, width: `${Math.min(st.pigments, 10 - popcount(st.colors)) * 10}%` }]} />
          {Array.from({ length: 9 }, (_, i) => <View key={i} style={[s.tick, { left: `${(i + 1) * 10}%` }]} />)}
          <Text style={s.trackText}>{popcount(st.colors)}/10</Text>
        </View>
        {bought < 10 && (
          <TouchableOpacity style={s.buyBtn} onPress={onBuy} disabled={busy}>
            <Text style={s.buyText}>{t('wonders.buy')}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[s.useBtn, st.pigments === 0 && s.useBtnOff]} onPress={onApply} disabled={busy || st.pigments === 0}>
          <Image source={require('../../assets/avatars/omni_stone.png')} style={{ width: 28, height: 28, opacity: st.pigments === 0 ? 0.35 : 1 }} resizeMode="contain" />
          <Text style={[s.useText, st.pigments === 0 && { color: '#777' }]}>{st.pigments}</Text>
        </TouchableOpacity>
      </View>
      <Modal visible={!!celebrate} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setCelebrate(null)}>
        <View style={s.modal}>
          {!!celebrate && (
            <>
              <Text style={s.celebTitle}>{t('wonders.complete')}</Text>
              <Image source={FINAL[celebrate.id]} resizeMode="stretch" resizeMethod="scale"
                style={{ width: Dimensions.get('window').width - 32, height: Math.round((Dimensions.get('window').width - 32) * 0.75), borderRadius: 12 }} />
              <Text style={s.modalName}>{celebrate.name}</Text>
              <Text style={s.celebBody}>{t('wonders.completeBody', { name: celebrate.name })}</Text>
              <TouchableOpacity style={s.btn} onPress={() => setCelebrate(null)}><Text style={s.btnText}>{t('dailyChallenge.next')}</Text></TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

function Row({ icon, text, done }: { icon: any; text: string; done: boolean }) {
  return (
    <View style={s.row}>
      <Ionicons name={done ? 'checkmark-circle' : icon} size={20} color={done ? '#4ade80' : '#aaa'} />
      <Text style={[s.rowText, done && { color: '#4ade80' }]}>{text}</Text>
    </View>
  );
}

/** Passport > Wonders: the collection. Buying / applying gems happens on Passport Main (WonderPanel); this is the album. */
export default function WondersView() {
  useLocale();
  const u = useWondersUnlock();
  const [state, setState] = useState<Record<string, WonderState>>({});
  const [open, setOpen] = useState<Wonder | null>(null);
  const reload = useCallback(() => { fetchMyWonders().then(setState); }, []);
  useFocusEffect(reload);

  const active = u.unlocked ? activeWonder(state) : null;
  const tileW = Math.floor((Dimensions.get('window').width - 32 - 12) / 2);
  const tileH = Math.round(tileW * 0.75);

  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      {!u.unlocked && (
        <>
          <Text style={s.explain}>{t('wonders.explainer')}</Text>
          <View style={s.reqBox}>
            <Row icon="lock-closed" done={u.level >= u.levelReq} text={t('wonders.levelProgress', { a: Math.min(u.level, u.levelReq), b: u.levelReq })} />
            <Row icon="lock-closed" done={u.owned >= u.countriesReq} text={t('wonders.countriesProgress', { a: Math.min(u.owned, u.countriesReq), b: u.countriesReq })} />
          </View>
        </>
      )}
      <View style={s.grid}>
        {ORDERED_WONDERS.map((w) => {
          const st = state[w.id];
          const done = !!st?.completed;
          const isActive = active?.id === w.id;
          return (
            <TouchableOpacity key={w.id} style={[s.tile, { width: tileW }]} disabled={!done} activeOpacity={0.8} onPress={() => setOpen(w)}>
              <View style={[s.tileArt, { height: tileH }, done && s.tileDone]}>
                {done ? (
                  <Image source={FINAL[w.id]} resizeMode="stretch" resizeMethod="scale" style={coverStyle(tileW, tileH)} />
                ) : isActive ? (
                  <WonderCard wonder={w} mask={st?.colors ?? 0} w={tileW} h={tileH} />
                ) : (
                  <View style={s.tileLocked}><Ionicons name="lock-closed" size={26} color="#5a5a7a" /></View>
                )}
              </View>
              <View style={s.tileFoot}>
                <Text style={[s.tileName, !done && { color: '#777' }]} numberOfLines={1}>{done ? w.name : '???'}</Text>
                {done && <Ionicons name="checkmark-circle" size={16} color="#4ade80" />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <Modal visible={!!open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(null)}>
        <TouchableOpacity style={s.modal} activeOpacity={1} onPress={() => setOpen(null)}>
          {!!open && (
            <>
              <Image source={FINAL[open.id]} resizeMode="stretch" resizeMethod="scale" style={{ width: Dimensions.get('window').width - 32, height: Math.round((Dimensions.get('window').width - 32) * 0.75) }} />
              <Text style={s.modalName}>{open.name}</Text>
            </>
          )}
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, paddingBottom: 60, gap: 10 },
  panel: { gap: 10 },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#333' },
  navDotOn: { backgroundColor: "#FFD700" },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { gap: 6 },
  tileArt: { borderRadius: 12, overflow: 'hidden', backgroundColor: '#0e0e1c', borderWidth: 1, borderColor: '#2a2a44' },
  tileDone: { borderColor: '#4ade80' },
  tileLocked: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#12121f' },
  tileFoot: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tileName: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '700' },
  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 12 },
  celebTitle: { color: '#FFD700', fontSize: 26, fontWeight: '900' },
  celebBody: { color: '#cbd0e8', fontSize: 14, textAlign: 'center' },
  modalName: { color: '#fff', fontSize: 18, fontWeight: '800' },
  name: { color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center', minHeight: 28, lineHeight: 28 },
  card: { width: CARD_W, height: CARD_H, alignSelf: 'center', borderRadius: 14, overflow: 'hidden', backgroundColor: '#0e0e1c', borderWidth: 1, borderColor: '#2a2a44' },
  badge: { position: 'absolute', right: 8, bottom: 8, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  lockCenter: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, width: CARD_W, alignSelf: 'center' },
  track: { flex: 1, height: 38, borderRadius: 19, backgroundColor: '#14142a', borderWidth: 1, borderColor: '#2a2a44', overflow: 'hidden', justifyContent: 'center' },
  fillPainted: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#FFD700' },
  fillBanked: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#e0457b' },
  tick: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  trackText: { textAlign: 'center', color: '#fff', fontSize: 14, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 3 },
  useBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#e0457b', borderRadius: 14, paddingHorizontal: 12, height: 38 },
  buyBtn: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#1d1d38', borderRadius: 14, borderWidth: 1, borderColor: '#FFD700', paddingHorizontal: 14, height: 38 },
  buyText: { color: '#FFD700', fontSize: 14, fontWeight: '800' },
  useBtnOff: { backgroundColor: '#1d1d38' },
  useText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: '#555' },
  dotPainted: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  dotBanked: { backgroundColor: '#e0457b', borderColor: '#e0457b' },
  getBox: { backgroundColor: '#14142a', borderRadius: 12, padding: 12, gap: 8 },
  getTitle: { color: '#fff', fontSize: 15, fontWeight: '800' },
  getRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#1d1d38', borderRadius: 10, padding: 12 },
  getName: { color: '#fff', fontSize: 15, fontWeight: '700' },
  getSub: { color: '#9ca3c7', fontSize: 12, marginTop: 2 },
  btn: { alignSelf: 'center', alignItems: 'center', backgroundColor: '#6c4df5', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 22, flexDirection: 'column' },
  btnApply: { flexDirection: 'row', gap: 8, backgroundColor: '#e0457b' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  btnSub: { color: '#e5dcff', fontSize: 12, marginTop: 2 },
  explain: { color: '#ccc', fontSize: 14, lineHeight: 20, textAlign: 'center' },
  reqBox: { backgroundColor: '#14142a', borderRadius: 12, padding: 12, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowText: { color: '#ddd', fontSize: 14, fontWeight: '600' },
  section: { color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 12 },
  thumbRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 64, height: 48, borderRadius: 8, overflow: 'hidden' },
  thumbLocked: { backgroundColor: '#14142a', alignItems: 'center', justifyContent: 'center' },
});
