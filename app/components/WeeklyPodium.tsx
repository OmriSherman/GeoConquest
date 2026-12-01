import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import AvatarDisplay from './AvatarDisplay';
import GoldCoinIcon from './GoldCoinIcon';
import { WeeklyFormat, WeeklyRow, formatWeeklyValue } from '../lib/weeklyChallenge';

const BLOCK_H: Record<number, number> = { 1: 92, 2: 68, 3: 50 };
const COLOR: Record<number, string> = { 1: '#FFD700', 2: '#C9D1DB', 3: '#D9894A' };

/** One podium place: the block rises, then the avatar drops on it. */
function Spot({ row, rank, format, shown, big }: { row?: WeeklyRow; rank: 1 | 2 | 3; format: WeeklyFormat; shown: boolean; big?: boolean }) {
  const rise = useRef(new Animated.Value(0)).current;
  const drop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!shown) { rise.setValue(0); drop.setValue(0); return; }
    Animated.sequence([
      Animated.timing(rise, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.spring(drop, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
    ]).start();
  }, [shown]);

  const size = big ? 68 : 56;
  return (
    <View style={styles.spot}>
      {row ? (
        <Animated.View style={{ alignItems: 'center', opacity: drop, transform: [{ translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-46, 0] }) }] }}>
          <AvatarDisplay avatarId={row.avatar_emoji} avatarFlag={row.avatar_flag} size={size} isConqueror={row.is_conquerer} />
          <Text style={styles.name} numberOfLines={1}>{row.username}</Text>
          <Text style={[styles.value, { color: COLOR[rank] }]} numberOfLines={1}>{formatWeeklyValue(format, row.value)}</Text>
          {(row.prize_gold ?? 0) > 0 && (
            <View style={styles.prize}>
              <GoldCoinIcon size={12} />
              <Text style={styles.prizeText}>{(row.prize_gold ?? 0).toLocaleString()}</Text>
            </View>
          )}
        </Animated.View>
      ) : <View style={{ height: size }} />}
      <Animated.View style={[styles.block, { backgroundColor: COLOR[rank] + '33', borderColor: COLOR[rank], height: rise.interpolate({ inputRange: [0, 1], outputRange: [0, BLOCK_H[rank]] }) }]}>
        <Text style={[styles.blockRank, { color: COLOR[rank] }]}>{rank}</Text>
      </Animated.View>
    </View>
  );
}

/** 2nd on the left, 1st raised in the middle, 3rd on the right. `reveal` = how many places are shown (3rd, then 2nd, then 1st). */
export default function WeeklyPodium({ top, format, reveal = 3 }: { top: WeeklyRow[]; format: WeeklyFormat; reveal?: number }) {
  const by = (r: number) => top.find((x) => x.rank === r);
  return (
    <View style={styles.row}>
      <Spot row={by(2)} rank={2} format={format} shown={reveal >= 2} />
      <Spot row={by(1)} rank={1} format={format} shown={reveal >= 3} big />
      <Spot row={by(3)} rank={3} format={format} shown={reveal >= 1} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6, paddingHorizontal: 8 },
  spot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  name: { color: '#fff', fontSize: 13, fontWeight: '700', marginTop: 4, maxWidth: 104 },
  value: { fontSize: 13, fontWeight: '800', marginTop: 1 },
  level: { color: '#8a8aa8', fontSize: 10, marginTop: 1 },
  prize: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2, marginBottom: 3 },
  prizeText: { color: '#FFD700', fontSize: 11, fontWeight: '800' },
  block: { width: '100%', borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 1, borderBottomWidth: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  blockRank: { fontSize: 24, fontWeight: '900' },
});

/** Places 4 and below: avatar, username, flag, score and gold prize. */
export function WeeklyRunnersUp({ rows, format }: { rows: WeeklyRow[]; format: WeeklyFormat }) {
  return (
    <View style={{ marginTop: 8 }}>
      {rows.map((r) => (
        <View key={r.user_id} style={ru.row}>
          <Text style={ru.rank}>{r.rank}</Text>
          <AvatarDisplay avatarId={r.avatar_emoji} avatarFlag={r.avatar_flag} size={26} isConqueror={r.is_conquerer} />
          <Text style={ru.name} numberOfLines={1}>{r.username}</Text>
          <Text style={ru.value}>{formatWeeklyValue(format, r.value)}</Text>
          {(r.prize_gold ?? 0) > 0 && <View style={ru.prize}><GoldCoinIcon size={12} /><Text style={ru.prizeText}>{(r.prize_gold ?? 0).toLocaleString()}</Text></View>}
        </View>
      ))}
    </View>
  );
}

const ru = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3, paddingHorizontal: 10, borderRadius: 8, marginBottom: 3, backgroundColor: '#12122a' },
  rank: { width: 22, color: '#FFD700', fontSize: 13, fontWeight: '900' },
  name: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '700' },
  value: { color: '#cfd3e6', fontSize: 12, fontWeight: '800' },
  prize: { flexDirection: 'row', alignItems: 'center', gap: 3, minWidth: 54, justifyContent: 'flex-end' },
  prizeText: { color: '#FFD700', fontSize: 11, fontWeight: '800' },
});
