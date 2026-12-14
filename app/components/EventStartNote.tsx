import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { doubleFor, EVENT_COLOR, formatCountdown, useCountdown, useEvents } from '../lib/events';
import { XpIcon } from './XpIcon';

/** Quiz start page line while a double-rewards event runs for this quiz: "2x [xp] 2x [gold] 5h 12m". Renders nothing otherwise. */
export default function EventStartNote({ quiz }: { quiz: string }) {
  const ev = doubleFor(useEvents(), quiz);
  const left = useCountdown(ev?.ends_at);
  if (!ev || left <= 0) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.txt}>{ev.multiplier}x</Text>
      <XpIcon size={16} />
      <Text style={styles.txt}>{ev.multiplier}x</Text>
      <Image source={require('../../assets/avatars/gold_coin.png')} style={styles.coin} resizeMode="contain" />
      <Text style={[styles.txt, styles.time]}>{formatCountdown(left)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', marginTop: 10, marginBottom: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1.5, borderColor: EVENT_COLOR, backgroundColor: 'rgba(0,229,255,0.10)' },
  txt: { color: EVENT_COLOR, fontSize: 15, fontWeight: '900' },
  time: { marginLeft: 6, fontSize: 13 },
  coin: { width: 16, height: 16 },
});
