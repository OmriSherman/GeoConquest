import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Modal, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Polygon } from 'react-native-svg';
import { Country } from '../types';
import { t, useLocale } from '../lib/i18n';
import StampArt from './StampArt';
import { playStamp } from '../lib/audio';

const RAYS = Array.from({ length: 16 }, (_, i) => i * 22.5);
const TAP_READY_MS = 1500; // taps before this are ignored so the moment can't be skipped by accident

/** Mid-quiz "new stamp" moment: dark backdrop, the stamp rises from the bottom, lands with a glow, floats gently. Tap anywhere to continue. */
export default function StampDropOverlay({ country, onClose }: { country: Country | null; onClose: () => void }) {
  useLocale();
  const H = Dimensions.get('window').height;
  const bg = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const label = useRef(new Animated.Value(0)).current;
  const name = useRef(new Animated.Value(0)).current;
  const hint = useRef(new Animated.Value(0)).current;
  const [tapReady, setTapReady] = useState(false);

  useEffect(() => {
    if (!country) return;
    [bg, rise, burst, pulse, float, spin, label, name, hint].forEach((v) => v.setValue(0));
    setTapReady(false);
    void playStamp();
    const loops: Animated.CompositeAnimation[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    const to = (v: Animated.Value, toValue: number, duration: number, delay = 0) =>
      Animated.timing(v, { toValue, duration, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true });

    Animated.parallel([
      to(bg, 1, 350),
      Animated.spring(rise, { toValue: 1, delay: 150, tension: 38, friction: 7, useNativeDriver: true }),
      to(label, 1, 400, 1000),
      to(name, 1, 400, 1400),
      to(hint, 1, 400, 2300),
    ]).start();

    timers.push(setTimeout(() => { // landing: haptic, glow burst, then idle pulse + float
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      Animated.timing(burst, { toValue: 1, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
      const p = Animated.loop(Animated.sequence([to(pulse, 1, 1100), to(pulse, 0, 1100)]));
      const f = Animated.loop(Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]));
      const s = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 16000, easing: Easing.linear, useNativeDriver: true }));
      loops.push(p, f, s); p.start(); f.start(); s.start();
    }, 750));
    timers.push(setTimeout(() => setTapReady(true), TAP_READY_MS));
    return () => { loops.forEach((l) => l.stop()); timers.forEach(clearTimeout); };
  }, [country]);

  if (!country) return null;
  const translateY = rise.interpolate({ inputRange: [0, 1], outputRange: [H * 0.6, 0] });
  const scale = rise.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const bob = float.interpolate({ inputRange: [0, 1], outputRange: [-7, 7] });
  const sway = float.interpolate({ inputRange: [0, 1], outputRange: ['-2.5deg', '2.5deg'] });
  const burstScale = burst.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.5] });
  const raysOpacity = burst.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] });
  const spinDeg = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const burstOpacity = burst.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.8, 0] });
  const glowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.6] });
  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.08] });

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={() => tapReady && onClose()}>
      <TouchableWithoutFeedback onPress={() => tapReady && onClose()}>
        <View style={styles.fill}>
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: bg.interpolate({ inputRange: [0, 1], outputRange: [0, 0.88] }) }]} />
          <Animated.View style={{ transform: [{ translateY }, { scale }], alignItems: 'center' }}>
            <View style={styles.stampBox}>
              <Animated.View style={[styles.ring, { opacity: raysOpacity, transform: [{ rotate: spinDeg }] }]}>
                <Svg width={330} height={330} viewBox="-165 -165 330 330">
                  {RAYS.map((deg) => (
                    <Polygon key={deg} points="0,0 -7,-160 7,-160" fill="#FFD700" fillOpacity={0.22} rotation={deg} />
                  ))}
                </Svg>
              </Animated.View>
              <Animated.View style={[styles.ring, { width: 250, height: 250, borderRadius: 125, backgroundColor: '#FFD700', opacity: burstOpacity, transform: [{ scale: burstScale }] }]} />
              <Animated.View style={[styles.ring, { width: 240, height: 240, borderRadius: 120, backgroundColor: '#FFD700', opacity: Animated.multiply(glowOpacity, 0.3), transform: [{ scale: glowScale }] }]} />
              <Animated.View style={[styles.ring, { width: 200, height: 200, borderRadius: 100, backgroundColor: '#fff3b0', opacity: Animated.multiply(glowOpacity, 0.7), transform: [{ scale: glowScale }] }]} />
              <Animated.View style={[{ transform: [{ translateY: bob }, { rotate: sway }] }]}>
                <View style={styles.backing} />
                <StampArt flagUrl={country.flagUrl} cca2={country.cca2} code={country.cca3} size={210} bright />
              </Animated.View>
            </View>
          </Animated.View>
          <Animated.Text style={[styles.label, { opacity: label }]}>{t('passport.newStamp')}</Animated.Text>
          <Animated.Text style={[styles.name, { opacity: name }]}>{country.name}</Animated.Text>
          <Animated.Text style={[styles.hint, { opacity: hint }]}>{t('passport.tapToContinue')}</Animated.Text>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stampBox: { width: 330, height: 330, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
  backing: { position: 'absolute', top: -6, left: -6, right: -6, bottom: -6, borderRadius: 120, backgroundColor: 'rgba(0,0,0,0.6)', borderWidth: 3, borderColor: '#000' }, // dark disc so any ink colour reads against the glow
  label: { color: '#FFD700', fontSize: 15, fontWeight: '800', letterSpacing: 4, marginTop: 14, textAlign: 'center' },
  name: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 6, textAlign: 'center', paddingHorizontal: 20 },
  hint: { color: '#aaa', fontSize: 13, marginTop: 28 },
});
