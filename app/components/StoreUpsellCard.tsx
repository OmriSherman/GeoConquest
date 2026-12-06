import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { openStore } from '../lib/storeHost';
import { t } from '../lib/i18n';

const CFG = {
  maps: { img: require('../../assets/avatars/unlimited_maps.png'), title: 'store.unlimitedMapsTitle', desc: 'store.mapsAmount', color: '#4a9eff', bg: '#0d1b2a', badgeBg: '#12304f', descColor: '#8fb8e8' },
  tickets: { img: require('../../assets/avatars/tickets_t2_horde.png'), title: 'store.sectionTickets', desc: 'store.ticketsSub', color: '#e05353', bg: '#1e0808', badgeBg: '#3a1212', descColor: '#e8a0a0' },
} as const;

/** Real-money upsell row placed inside existing popups. Opens the Store at the matching section; the popup closes first. */
export default function StoreUpsellCard({ kind, onBeforeOpen }: { kind: 'maps' | 'tickets'; onBeforeOpen?: () => void }) {
  const { profile, unlockedItems } = useAuth();
  if (kind === 'maps' && (profile?.is_conquerer || unlockedItems.has('upgrade_infinite_maps'))) return null;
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
        <Text style={styles.title} numberOfLines={1}>{t(c.title)}</Text>
        <Text style={[styles.desc, { color: c.descColor }]} numberOfLines={2}>{t(c.desc)}</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: c.badgeBg, borderColor: c.color }]}>
        <Text style={[styles.badgeText, { color: c.color }]}>{t('store.view')}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', borderWidth: 1, borderRadius: 12, padding: 6, marginBottom: 10 },
  img: { width: 56, height: 56 },
  title: { color: '#fff', fontSize: 13, fontWeight: '800' },
  desc: { fontSize: 11, marginTop: 2 },
  badge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { fontSize: 12, fontWeight: '800' },
});
