import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatCountdown, useCountdown } from '../lib/events';
import { t } from '../lib/i18n';

/** Banner for a running event with a live countdown: double rewards (gold) or a shop sale (red). */
export default function EventBanner({ kind, text, endsAt }: { kind: 'double_rewards' | 'sale'; text: string; endsAt: string }) {
  const left = useCountdown(endsAt);
  if (left <= 0) return null;
  const sale = kind === 'sale';
  return (
    <View style={[styles.box, sale ? styles.sale : styles.double]}>
      <Text style={[styles.tag, sale ? styles.saleTag : styles.doubleTag]}>{sale ? t('events.saleTag') : t('events.doubleTag')}</Text>
      <Text style={styles.text} numberOfLines={2}>{text}</Text>
      <Text style={[styles.time, sale ? styles.saleTag : styles.doubleTag]}>{t('events.endsIn', { time: formatCountdown(left) })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 12, marginTop: 8, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1.5 },
  double: { backgroundColor: 'rgba(0,229,255,0.10)', borderColor: '#00E5FF' },
  sale: { backgroundColor: 'rgba(0,229,255,0.10)', borderColor: '#00E5FF' },
  tag: { fontSize: 11, fontWeight: '900', letterSpacing: 1, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.35)' },
  doubleTag: { color: '#00E5FF' },
  saleTag: { color: '#00E5FF' },
  text: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '600' },
  time: { fontSize: 12, fontWeight: '800' },
});
