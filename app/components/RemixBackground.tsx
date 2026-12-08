import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';

// Remix start screen: the four quiz-type icons drifting upward at low opacity over a warm gold/purple wash,
// so it reads as "mixing quizzes" and not like the Gauntlet's starfield.
const ICONS = [
  require('../../assets/avatars/flags.png'),
  require('../../assets/avatars/shape.png'),
  require('../../assets/avatars/building.png'),
  require('../../assets/avatars/border.png'),
];
const COUNT = 14;

function Drifter({ i }: { i: number }) {
  const { width: W, height: H } = Dimensions.get('window');
  const cfg = useMemo(() => ({
    icon: ICONS[i % ICONS.length],
    x: ((i * 37) % 100) / 100 * (W - 40),
    size: 26 + ((i * 13) % 22),
    dur: 14000 + ((i * 2700) % 10000),
    delay: (i * 1300) % 9000,
    spin: i % 2 ? 1 : -1,
  }), [i, W]);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: cfg.dur, easing: Easing.linear, useNativeDriver: true }));
    const start = setTimeout(() => loop.start(), cfg.delay);
    return () => { clearTimeout(start); loop.stop(); };
  }, [v, cfg]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [H + 40, -60] });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${cfg.spin * 200}deg`] });
  const opacity = v.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 0.16, 0.16, 0] });
  return (
    <Animated.Image
      source={cfg.icon}
      resizeMode="contain"
      style={{ position: 'absolute', left: cfg.x, top: 0, width: cfg.size, height: cfg.size, opacity, transform: [{ translateY }, { rotate }] }}
    />
  );
}

function RemixBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.wash, { top: -120, left: -100, backgroundColor: '#FFD700', opacity: 0.06 }]} />
      <View style={[styles.wash, { bottom: -140, right: -120, backgroundColor: '#7c3aed', opacity: 0.1 }]} />
      {Array.from({ length: COUNT }, (_, i) => <Drifter key={i} i={i} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  wash: { position: 'absolute', width: 360, height: 360, borderRadius: 180 },
});

export default React.memo(RemixBackground);
