import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { openStore } from '../lib/storeHost';
import { t } from '../lib/i18n';

const CFG = {
  maps: { img: require('../../assets/avatars/unlimited_maps.png'), title: 'store.unlimitedMapsTitle', desc: 'store.mapsAmount', color: '#4a9eff', bg: '#0d1b2a', btn: '#4a9eff', btnText: '#06121f', descColor: '#8fb8e8' },
  // tickets: warm orange, a filled button so it reads as an offer, not an error
  tickets: { img: require('../../assets/avatars/tickets_t2_horde.png'), title: 'store.sectionTickets', desc: 'store.ticketsSub', color: '#ff9f1c', bg: '#1f1408', btn: '#ff9f1c', btnText: '#1a0f02', descColor: '#f5c48a' },
} as const;

/** Real-money upsell row placed inside existing popups. Opens the Store at the matching section; the popup closes first. */
export default function StoreUpsellCard({ kind, onBeforeOpen }: { kind: 'maps' | 'tickets'; onBeforeOpen?: () => void }) {
  const { profile } = useAuth();
  if (kind === 'maps' && profile?.is_conquerer) return null;
  const c = CFG[kind];
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: c.bg, borderColor: c.color }]}
      activeOpacity={0.8}
      // ponytail: 250ms lets the parent Modal finish closing (iOS can't present two Modals at once)
      onPress={() => { onBeforeOpen?.(); setTimeout(() => openStore(kind), 250); }}
    >
      <Image source={c.img} style={styles.img} resizeMode="contain" />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{t(c.title)}</Text>
        <Text style={[styles.desc, { color: c.descColor }]} numberOfLines={2}>{t(c.desc)}</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: c.btn }]}>
        <Text style={[styles.badgeText, { color: c.btnText }]}>{t('store.view')}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', borderWidth: 1.5, borderRadius: 14, padding: 4, minHeight: 60 },
  img: { width: 48, height: 48 },
  title: { color: '#fff', fontSize: 14, fontWeight: '700' },
  desc: { fontSize: 11, marginTop: 2 },
  badge: { width: 76, marginHorizontal: 8, alignItems: 'center', borderRadius: 8, paddingVertical: 7 }, // same width as the pop-ups' other buttons
  badgeText: { fontSize: 12, fontWeight: '800' },
});
