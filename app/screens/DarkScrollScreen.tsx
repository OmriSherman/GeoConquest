import { track } from '../lib/retention';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { getLevelInfo } from '../lib/xpSystem';
import { cfg } from '../lib/gameConfig';
import { t } from '../lib/i18n';
import FragmentFoundModal, { Frag, FRAG_ICONS } from '../components/FragmentFoundModal';
import AssemblyRitual from '../components/AssemblyRitual';
import { DEV_MODE } from '../lib/devMode';
import { playPurchasedItem, playReject } from '../lib/audio';

const FRAGS: Frag[] = ['level', 'gold', 'tickets', 'hidden', 'quest'];
const SCROLL = require('../../assets/avatars/dark_scroll.png');
const ICONS = FRAG_ICONS;
// price buttons show the currency itself, not the fragment art
const GOLD_ICON = require('../../assets/avatars/gold_coin.png');
const TICKET_ICON = require('../../assets/avatars/raffle_ticket.png');

/** Start page of the Nightmare quiz while it is locked: five fragments, one per way of finding them, then the assembly ritual. */
export default function DarkScrollScreen() {
  const navigation = useNavigation<any>();
  const { profile, refreshProfile, refreshUnlockedItems } = useAuth();
  const { showAlert } = useAlert();
  const level = getLevelInfo(profile?.xp ?? 0).level;
  const [have, setHave] = useState<Set<string>>(new Set());
  const [questDone, setQuestDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ritual, setRitual] = useState<null | 'real' | 'replay'>(null);
  const [justFound, setJustFound] = useState<Frag | null>(null);
  useEffect(() => {
    navigation.setOptions({ headerStyle: { backgroundColor: '#12000a', shadowColor: 'transparent', elevation: 0, borderBottomWidth: 0 }, headerTintColor: '#ff3b3b', headerTitleStyle: { color: '#ff3b3b', fontWeight: '900', letterSpacing: 1 } });
  }, [navigation]);
  const pulse = useRef(new Animated.Value(0)).current;

  const cost = { level: cfg('scroll.level', 66), gold: cfg('scroll.gold', 66666), tickets: cfg('scroll.tickets', 16) };
  const n = have.size;
  const complete = n >= FRAGS.length;

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('get_scroll_state');
    if (error || !data) { setFailed(true); return; }
    setFailed(false);
    setHave(new Set((data as any).frags as string[]));
    setQuestDone(!!(data as any).quest_done);
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  useEffect(() => {
    if (!complete) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [complete, pulse]);

  const claim = async (frag: Frag) => {
    if (busy) return;
    setBusy(true);
    const { error } = await supabase.rpc('claim_scroll_fragment', { p_frag: frag });
    setBusy(false);
    if (error) { playReject(); showAlert({ title: t('shop.purchaseFailed'), message: error.message }); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    playPurchasedItem();
    void refreshProfile();
    void load();
    setJustFound(frag);
  };

  const confirmPay = (frag: 'gold' | 'tickets') => {
    const have$ = frag === 'gold' ? profile?.gold_balance ?? 0 : profile?.tickets ?? 0;
    if (have$ < cost[frag]) { playReject(); showAlert({ title: t(`scroll.${frag}.title`), message: t(`scroll.${frag}.hint`, { n: cost[frag].toLocaleString() }) }); return; }
    showAlert({
      title: t(`scroll.${frag}.title`), message: t(`scroll.${frag}.hint`, { n: cost[frag].toLocaleString() }),
      icon: <Image source={SCROLL} style={{ width: 64, height: 64 }} resizeMode="contain" />,
      buttons: [{ text: t('scroll.claim'), style: 'cta', onPress: () => void claim(frag) }, { text: t('common.cancel'), style: 'cancel' }],
    });
  };

  const assemble = () => { if (!busy) { setBusy(true); setRitual('real'); } };
  const ritualTask = async (): Promise<string | null> => {
    if (ritual === 'replay') return null; // DEV: pure replay, nothing is granted
    const { error } = await supabase.rpc('assemble_dark_scroll');
    if (!error) { playPurchasedItem(); await refreshUnlockedItems().catch(() => {}); }
    return error ? error.message : null;
  };

  /** the action button on a fragment card (null = nothing to press) */
  const action = (f: Frag): { label: string; onPress: () => void; dim?: boolean; coin?: Frag } | null => {
    if (have.has(f)) return null;
    switch (f) {
      case 'level': return level >= cost.level ? { label: t('scroll.claim'), onPress: () => void claim('level') }
        : { label: t('scroll.levelLow', { n: cost.level }), onPress: () => {}, dim: true };
      case 'gold': return { label: cost.gold.toLocaleString(), coin: 'gold', onPress: () => confirmPay('gold') };
      case 'tickets': return { label: String(cost.tickets), coin: 'tickets', onPress: () => confirmPay('tickets') };
      case 'quest': return questDone ? { label: t('scroll.claim'), onPress: () => void claim('quest') }
        : { label: t('scroll.goQuest'), onPress: () => navigation.navigate('Passport', { tab: 'quests', highlightId: 'compass_bull_20' }) };
      default: return null; // hidden is found, never pressed
    }
  };

  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={s.body}>
        <Image source={require('../../assets/avatars/dark_scroll_restored.png')} style={[s.hero, { opacity: 0.3 + 0.7 * (n / FRAGS.length) }]} resizeMode="contain" />
        <Text style={s.title}>{t('nav.darkScroll')}</Text>
        <Text style={s.sub}>{t('scroll.subtitle')}</Text>
        <Text style={s.progress}>{t('scroll.progress', { n })}</Text>
        <View style={s.bar}><View style={[s.barFill, { width: `${(n / FRAGS.length) * 100}%` }]} /></View>
        {failed && <Text style={s.warn}>{t('scroll.unavailable')}</Text>}

        <View style={s.grid}>
          {FRAGS.map((f) => {
            const got = have.has(f);
            const a = action(f);
            return (
              <View key={f} style={[s.card, got && s.cardGot]}>
                <Image source={ICONS[f]} style={[s.fIcon, !got && { opacity: 0.45 }]} resizeMode="contain" />
                <Text style={s.fTitle}>{got ? t(`scroll.${f}.title`) : '???'}</Text>
                <Text style={s.fHint}>{got ? t('scroll.found') : t(`scroll.${f}.hint`, { n: f === 'gold' ? cost.gold.toLocaleString() : f === 'tickets' ? cost.tickets : cost.level })}</Text>
                {a && (
                  <TouchableOpacity style={[s.btn, a.dim && s.btnDim]} onPress={a.onPress} disabled={busy || a.dim} activeOpacity={0.8}>
                    {a.coin && <Image source={a.coin === 'gold' ? GOLD_ICON : TICKET_ICON} style={s.btnIcon} resizeMode="contain" />}
                    <Text style={s.btnText}>{a.label}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>

        {DEV_MODE && (
          <TouchableOpacity style={s.replay} onPress={() => { setBusy(true); setRitual('replay'); }} disabled={busy} activeOpacity={0.8}>
            <Text style={s.replayText}>{t('scroll.replay')}</Text>
          </TouchableOpacity>
        )}

        {complete && (
          <Animated.View style={{ transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }], alignSelf: 'stretch' }}>
            <TouchableOpacity style={s.assemble} onPress={assemble} disabled={busy} activeOpacity={0.85}>
              <Text style={s.assembleText}>{t('scroll.assemble')}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>

      <FragmentFoundModal frag={justFound} count={justFound && have.has(justFound) ? have.size : have.size + 1} onClose={() => setJustFound(null)} />
      <AssemblyRitual active={!!ritual} task={ritualTask}
        onError={(msg) => { setRitual(null); setBusy(false); playReject(); showAlert({ title: t('shop.purchaseFailed'), message: msg }); }}
        onDone={() => { const real = ritual === 'real'; setRitual(null); setBusy(false); if (real) { track('scroll_assembled'); navigation.replace('NightmareQuiz', { free: true }); } }} /> {/* Descend: straight into the first run, free (maps are only charged from the menu card) */}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#12000a' },
  body: { padding: 16, alignItems: 'center', paddingBottom: 40 },
  hero: { width: 130, height: 130, marginTop: 4 },
  title: { color: '#ff3b3b', fontSize: 26, fontWeight: '900', marginTop: 6, letterSpacing: 1 },
  sub: { color: '#c9a0a0', fontSize: 13, textAlign: 'center', marginTop: 6, marginBottom: 12 },
  progress: { color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 6 },
  bar: { height: 8, alignSelf: 'stretch', borderRadius: 4, backgroundColor: '#2a0000', overflow: 'hidden', marginBottom: 14 },
  barFill: { height: 8, backgroundColor: '#b30000' },
  warn: { color: '#ffb347', fontSize: 12, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, columnGap: 8, justifyContent: 'center', alignSelf: 'stretch' },
  card: { width: '31.5%', backgroundColor: '#1d0008', borderColor: '#4a0a0a', borderWidth: 1, borderRadius: 14, padding: 6, paddingBottom: 8, alignItems: 'center' },
  cardGot: { borderColor: '#ff3b3b', backgroundColor: '#2a0000' },
  fIcon: { width: 38, height: 38 },
  fTitle: { color: '#fff', fontSize: 11, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  fHint: { color: '#b89090', fontSize: 10, textAlign: 'center', marginTop: 3 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: '#b30000', borderRadius: 10, paddingVertical: 5, paddingHorizontal: 6, marginTop: 6 },
  btnDim: { backgroundColor: '#3a1a1a' },
  btnIcon: { width: 14, height: 14 },
  btnText: { color: '#fff', fontSize: 10, fontWeight: '800', textAlign: 'center' },
  assemble: { marginTop: 22, backgroundColor: '#b30000', borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderColor: '#ff3b3b', borderWidth: 2 },
  assembleText: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 0.5 },
  replay: { marginTop: 16, alignSelf: 'center', borderColor: '#4a0a0a', borderWidth: 1, borderRadius: 10, paddingVertical: 7, paddingHorizontal: 14 },
  replayText: { color: '#b89090', fontSize: 12, fontWeight: '700' },
});
