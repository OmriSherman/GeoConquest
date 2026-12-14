import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Image, ImageSourcePropType, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { cfg } from '../lib/gameConfig';
import { t, useLocale } from '../lib/i18n';
import { playGemBuy, playReject } from '../lib/audio';
import { activeWonder, buyGemMaterial, buyPigment, fetchGemItems, fetchMyWonders, GEM_ITEMS, GemItem, popcount, WonderState } from '../lib/wonders';
import { useWondersUnlock } from './WondersView';

// Shop > Gems: replaces the Countries tab once every country is owned. Prices and the recipe live in game_config
// (gemshop.*, see 20261224000000_gem_shop.sql); the server checks and charges everything.

const ICON: Record<GemItem | 'gem' | 'gold' | 'tickets', ImageSourcePropType> = {
  gold: require('../../assets/avatars/gold_coin.png'),
  tickets: require('../../assets/avatars/raffle_ticket.png'),
  gem: require('../../assets/avatars/omni_stone.png'),
  diamond: require('../../assets/avatars/diamond.png'),
  crucible: require('../../assets/avatars/crucible.png'),
  scroll: require('../../assets/avatars/dark_scroll.png'),
};
// [config key, default, paid in tickets?]
const PRICE_KEY: Record<GemItem, [string, number, boolean]> = {
  diamond: ['gemshop.diamond_gold', 100000, false], crucible: ['gemshop.crucible_gold', 20000, false], scroll: ['gemshop.scroll_tickets', 66, true],
};
const NEED_KEY: Record<GemItem, [string, number]> = {
  diamond: ['gemshop.gem_diamonds', 3], crucible: ['gemshop.gem_crucibles', 1], scroll: ['gemshop.gem_scrolls', 1],
};

export function GemShop() {
  useLocale();
  const { profile, refreshProfile } = useAuth();
  const { showAlert, showNotEnoughGoldAlert } = useAlert();
  const { level, levelReq, unlocked } = useWondersUnlock();
  const [items, setItems] = useState<Record<GemItem, number> | null>(null);
  const [wonders, setWonders] = useState<Record<string, WonderState>>({});
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const load = useCallback(async () => {
    const [it, w] = await Promise.all([fetchGemItems(), fetchMyWonders()]);
    setItems(it); setWonders(w);
  }, []);
  // Each visit (e.g. from Passport's "Buy gem") starts at the top
  useFocusEffect(useCallback(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); if (unlocked) void load(); }, [unlocked, load]));

  if (!unlocked) {
    return (
      <View style={s.blocker}>
        <Ionicons name="lock-closed" size={56} color="#FFD700" />
        <Text style={s.blockTitle}>{t('gemShop.lockedTitle')}</Text>
        <Text style={s.blockBody}>{t('gemShop.lockedBody', { level: levelReq })}</Text>
        <View style={s.track}><View style={[s.fill, { width: `${Math.min(100, (level / levelReq) * 100)}%` }]} /></View>
        <Text style={s.blockSub}>{t('wonders.levelProgress', { a: Math.min(level, levelReq), b: levelReq })}</Text>
        <View style={s.previewRow}>
          {(['gem', ...GEM_ITEMS] as const).map((k) => <Image key={k} source={ICON[k]} style={s.previewIcon} resizeMode="contain" />)}
        </View>
      </View>
    );
  }
  if (!items) return <ActivityIndicator style={{ marginVertical: 40 }} color="#888" />;

  const gold = profile?.gold_balance ?? 0;
  const tickets = profile?.tickets ?? 0;
  const wonder = activeWonder(wonders);
  const st = wonder ? wonders[wonder.id] : undefined;
  const wonderFull = !!st && popcount(st.colors) + st.pigments >= 10;
  const reqs: { key: string; icon: ImageSourcePropType; label: string; have: number; need: number }[] = [
    { key: 'gold', icon: ICON.gold, label: t('gemShop.gold'), have: gold, need: cfg('gemshop.gem_gold', 500000) },
    { key: 'tickets', icon: ICON.tickets, label: t('gemShop.tickets'), have: tickets, need: cfg('gemshop.gem_tickets', 50) },
    ...GEM_ITEMS.map((k) => ({ key: k, icon: ICON[k], label: t(`gemShop.${k}`), have: items[k], need: cfg(...NEED_KEY[k]) })),
  ];
  const ready = !!wonder && !wonderFull && reqs.every((r) => r.have >= r.need);

  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try { await fn(); } catch (e) {
      const msg = e instanceof Error ? e.message : t('wonders.error');
      if (/not enough gold/i.test(msg)) showNotEnoughGoldAlert({}); // Buy Gold opens the gold store (plays the reject sound)
      else { playReject(); showAlert({ title: t('gemShop.title'), message: msg }); }
    }
    await load();
    await refreshProfile().catch(() => {});
    setBusy(false);
  }

  return (
    <ScrollView ref={scrollRef} contentContainerStyle={s.content}>
      {/* The gem: recipe as a checklist */}
      <View style={s.gemCard}>
        <View style={s.gemHead}>
          <Image source={ICON.gem} style={{ width: 56, height: 56 }} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={s.gemTitle}>{t('gemShop.gem')}</Text>
            {/* only explains why the button is off when there is nothing to paint */}
            {(!wonder || wonderFull) && <Text style={s.sub}>{!wonder ? t('gemShop.allDone') : t('gemShop.full')}</Text>}
          </View>
        </View>
        {reqs.map((r) => {
          const ok = r.have >= r.need;
          return (
            <View key={r.key} style={s.reqRow}>
              <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={18} color={ok ? '#4ade80' : '#f87171'} />
              <Image source={r.icon} style={s.reqIcon} resizeMode="contain" />
              <Text style={s.reqLabel}>{r.label}</Text>
              <Text style={[s.reqCount, { color: ok ? '#4ade80' : '#f87171' }]}>{Math.min(r.have, r.need).toLocaleString()}/{r.need.toLocaleString()}</Text>
            </View>
          );
        })}
        <TouchableOpacity style={[s.buyGem, !ready && s.off]} disabled={!ready || busy}
          onPress={() => run(async () => { await buyPigment(wonder!.id); playGemBuy(); showAlert({ title: t('gemShop.gem'), message: t('gemShop.bought') }); })}>
          <Text style={s.buyGemText}>{t('gemShop.buyGem')}</Text>
        </TouchableOpacity>
      </View>

      {/* Materials (stackable): one tap buys one, the button shows the price */}
      <Text style={s.section}>{t('gemShop.materials')}</Text>
      {GEM_ITEMS.map((k) => {
        const [key, def, inTickets] = PRICE_KEY[k];
        const price = cfg(key, def);
        const wallet = inTickets ? tickets : gold;
        return (
          <View key={k} style={s.matRow}>
            <Image source={ICON[k]} style={{ width: 44, height: 44 }} resizeMode="contain" />
            <View style={{ flex: 1 }}>
              <Text style={s.matName}>{t(`gemShop.${k}`)}</Text>
              <Text style={s.sub}>{t('gemShop.owned', { n: items[k] })}</Text>
            </View>
            <TouchableOpacity style={[s.qty, inTickets && s.qtyTicket, wallet < price && s.off]} disabled={busy || wallet < price}
              onPress={() => run(async () => { await buyGemMaterial(k, 1); playGemBuy(); })}>
              <Image source={inTickets ? ICON.tickets : ICON.gold} style={{ width: 16, height: 16 }} resizeMode="contain" />
              <Text style={[s.qtyText, inTickets && { color: TICKET }]}>{price.toLocaleString()}</Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
  );
}

const TICKET = '#f4836d'; // coral of raffle_ticket.png

const s = StyleSheet.create({
  content: { padding: 16, paddingBottom: 60, gap: 10 },
  blocker: { alignItems: 'center', padding: 24, gap: 12, marginTop: 24 },
  blockTitle: { color: '#FFD700', fontSize: 20, fontWeight: '900', textAlign: 'center' },
  blockBody: { color: '#cbd0e8', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  blockSub: { color: '#9ca3c7', fontSize: 12, fontWeight: '700' },
  track: { width: '80%', height: 10, borderRadius: 5, backgroundColor: '#14142a', borderWidth: 1, borderColor: '#2a2a44', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: '#FFD700' },
  previewRow: { flexDirection: 'row', gap: 14, marginTop: 8, opacity: 0.35 },
  previewIcon: { width: 40, height: 40 },
  gemCard: { backgroundColor: '#14142a', borderRadius: 14, borderWidth: 1, borderColor: '#e0457b', padding: 14, gap: 8 },
  gemHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  gemTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  sub: { color: '#9ca3c7', fontSize: 12, marginTop: 2 },
  section: { color: '#fff', fontSize: 15, fontWeight: '800', marginTop: 4 },
  reqRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1d1d38', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  reqIcon: { width: 22, height: 22 },
  reqLabel: { flex: 1, color: '#fff', fontSize: 14, fontWeight: '700' },
  reqCount: { fontSize: 13, fontWeight: '800' },
  buyGem: { marginTop: 4, backgroundColor: '#e0457b', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  buyGemText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  off: { opacity: 0.4 },
  matRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#14142a', borderRadius: 12, padding: 10 },
  matName: { color: '#fff', fontSize: 15, fontWeight: '800' },
  qty: { backgroundColor: '#1d1d38', borderRadius: 10, borderWidth: 1, borderColor: '#FFD700', paddingHorizontal: 10, height: 32, flexDirection: 'row', alignItems: 'center', gap: 4 },
  qtyTicket: { borderColor: TICKET, backgroundColor: '#1a0a2a' }, // ticket palette (Shop header ticket pill)
  qtyText: { color: '#FFD700', fontSize: 13, fontWeight: '800' },
});
