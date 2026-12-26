/**
 * HeatStreakBadge: the flame label. Takes the colour of the current streak step (see lib/streak), pulses faster as it
 * climbs, and pops when a burst (StreakFx) shoots out of it.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { isStreakMilestone, STREAK_COLORS, STREAK_STEP, streakBadge, streakLevel } from '../lib/streak';

const FLAME_IMG = require('../../assets/avatars/flame.png');

interface Props {
  combo: number;
  /** show the streak length instead of the gold multiplier (Trail pays a flat amount) */
  count?: boolean;
}

function Flame({ size, tint, strength }: { size: number; tint: string; strength: number }) {
  const box = { width: size, height: size };
  return (
    <View style={box}>
      <Image source={FLAME_IMG} style={box} resizeMode="contain" />
      {/* partial tint over the picture: recolours the flame but keeps its shading */}
      <Image source={FLAME_IMG} style={[box, styles.tint, { tintColor: tint, opacity: strength }]} resizeMode="contain" />
    </View>
  );
}

export default function HeatStreakBadge({ combo, count }: Props) {
  const pulse = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const shown = combo >= STREAK_STEP;
  const level = shown ? streakLevel(combo) : 0;

  useEffect(() => {
    if (!shown) return;
    const duration = Math.max(180, 420 - level * 60);
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [shown, level]);

  useEffect(() => {
    if (!isStreakMilestone(combo)) return;
    pop.setValue(1.5);
    const spring = Animated.spring(pop, { toValue: 1, friction: 4, tension: 90, useNativeDriver: true });
    spring.start();
    return () => spring.stop();
  }, [combo]);

  if (!shown) return null;
  const c = STREAK_COLORS[level], size = level >= 3 ? 16 : 14;
  const scale = Animated.multiply(pop, pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06 + level * 0.03] }));

  return (
    <View ref={(v) => { streakBadge.view = v; }} collapsable={false} style={styles.wrap}>
      <Animated.View style={[styles.badge, { borderColor: c.edge, backgroundColor: c.bg, transform: [{ scale }] }]}>
        <Flame size={size} tint={c.edge} strength={c.tint} />
        {level >= 3 && <Flame size={size} tint={c.edge} strength={c.tint} />}
        <Text style={[styles.text, { color: c.hot }]}>{count ? combo : `${(1 + (combo - 1) * 0.1).toFixed(1)}x`}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1.5 },
  tint: { position: 'absolute' },
  text: { fontWeight: 'bold', fontSize: 14 },
});
