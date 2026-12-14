import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, TouchableOpacity } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { t } from '../lib/i18n';
import { playDevilLaugh, playRitualForge, playRitualRise } from '../lib/audio';
import { FRAG_ICONS, Frag } from './FragmentFoundModal';

const ORDER: Frag[] = ['level', 'gold', 'tickets', 'hidden', 'quest'];
const N = ORDER.length;
// angle of point i; starts straight down, so the star is an inverted pentagram (use -Math.PI / 2 for point-up)
const ang = (i: number) => Math.PI / 2 + (i / N) * Math.PI * 2;
const SCROLL = require('../../assets/avatars/dark_scroll_restored.png');
const R = 120;            // radius the fragments start on (= the sigil's star points)
const S = 340, C = S / 2; // stage size / centre
const RISE = 3900;        // matches ritual_rise.wav
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const xy = (i: number, r: number) => [C + Math.cos(ang(i)) * r, C + Math.sin(ang(i)) * r];

/** The ritual circle drawn under the fragments: two rings of runes and a pentagram, one point per fragment. */
function Sigil() {
  const red = '#ff2a2a';
  return (
    <Svg width={S} height={S}>
      <Circle cx={C} cy={C} r={R + 34} stroke={red} strokeWidth={2} fill="none" />
      <Circle cx={C} cy={C} r={R + 22} stroke={red} strokeWidth={1} fill="none" />
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2, r1 = R + 24, r2 = R + (i % 3 === 0 ? 32 : 28);
        return <Line key={i} x1={C + Math.cos(a) * r1} y1={C + Math.sin(a) * r1} x2={C + Math.cos(a) * r2} y2={C + Math.sin(a) * r2} stroke={red} strokeWidth={i % 3 === 0 ? 2 : 1} />;
      })}
      <Polygon points={[0, 2, 4, 1, 3].map((i) => xy(i, R).join(',')).join(' ')} stroke={red} strokeWidth={2} fill="none" strokeLinejoin="miter" />
      <Circle cx={C} cy={C} r={R * 0.5} stroke={red} strokeWidth={1} fill="none" />
      {ORDER.map((_, i) => {
        const [x, y] = xy(i, R);
        return <Circle key={i} cx={x} cy={y} r={7} stroke={red} strokeWidth={1.5} fill="#1a0000" />;
      })}
    </Svg>
  );
}

/**
 * The Dark Scroll assembly ritual. A ritual circle burns in, the five fragments spin faster and faster into its centre to a
 * quickening heartbeat, the screen trembles, then the seal breaks: a flash, the circle burns out, only the scroll remains.
 * `task` does the real work (server call) while it plays; it resolves to an error message or null.
 */
export default function AssemblyRitual({ active, task, onError, onDone }: { active: boolean; task: () => Promise<string | null>; onError: (msg: string) => void; onDone: () => void }) {
  const [finale, setFinale] = useState(false);
  const [line, setLine] = useState(0);
  const dark = useRef(new Animated.Value(0)).current;      // backdrop
  const sigil = useRef(new Animated.Value(0)).current;     // circle burning in (0..1), burning out (1..2)
  const converge = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const beat = useRef(new Animated.Value(0)).current;      // heartbeat pulse of the glow
  const shake = useRef(new Animated.Value(0)).current;
  const tremor = useRef(new Animated.Value(0)).current;    // shake strength
  const flash = useRef(new Animated.Value(0)).current;
  const grow = useRef(new Animated.Value(0)).current;
  const lineFade = useRef(new Animated.Value(0)).current;

  const showLine = (n: number) => {
    setLine(n);
    lineFade.setValue(0);
    Animated.timing(lineFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  };

  useEffect(() => {
    if (!active) return;
    let dead = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    [dark, sigil, converge, spin, beat, shake, tremor, flash, grow].forEach((v) => v.setValue(0));
    setFinale(false);
    showLine(0);
    (async () => {
      const job = task();
      playRitualRise();
      Animated.timing(dark, { toValue: 1, duration: 600, useNativeDriver: true }).start();
      Animated.timing(sigil, { toValue: 1, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
      Animated.parallel([
        Animated.timing(converge, { toValue: 1, duration: RISE, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.timing(spin, { toValue: 1, duration: RISE, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]).start();
      // heartbeat: same rhythm as the sound (double thump, each beat closer than the last)
      for (let at = 250, gap = 750; at < RISE - 100; at += gap, gap = Math.max(200, gap * 0.82)) {
        later(at, () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          Animated.sequence([
            Animated.timing(beat, { toValue: 1, duration: 90, useNativeDriver: true }),
            Animated.timing(beat, { toValue: 0.3, duration: 120, useNativeDriver: true }),
            Animated.timing(beat, { toValue: 0.8, duration: 80, useNativeDriver: true }),
            Animated.timing(beat, { toValue: 0, duration: 260, useNativeDriver: true }),
          ]).start();
        });
        later(at + 130, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
      }
      later(1400, () => showLine(1));
      later(2600, () => {
        showLine(2);
        Animated.loop(Animated.sequence([
          Animated.timing(shake, { toValue: 1, duration: 40, useNativeDriver: true }),
          Animated.timing(shake, { toValue: -1, duration: 40, useNativeDriver: true }),
        ])).start();
        Animated.timing(tremor, { toValue: 1, duration: RISE - 2600, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
      });
      await wait(RISE);
      const err = await job; // never break the seal before the server answered
      if (dead) return;
      shake.stopAnimation(); tremor.setValue(0);
      if (err) { onError(err); return; }
      // the seal breaks: the forge sound swells for 0.5 s, its impact lands on the flash
      playRitualForge();
      await wait(480);
      if (dead) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      later(120, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
      later(260, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
      later(1700, () => playDevilLaugh());
      Animated.sequence([
        Animated.timing(flash, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.timing(flash, { toValue: 0, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
      Animated.timing(sigil, { toValue: 2, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      setFinale(true);
      Animated.timing(grow, { toValue: 1, duration: 900, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
      Animated.loop(Animated.sequence([
        Animated.timing(beat, { toValue: 0.7, duration: 1400, useNativeDriver: true }),
        Animated.timing(beat, { toValue: 0.1, duration: 1400, useNativeDriver: true }),
      ])).start();
    })();
    return () => { dead = true; timers.forEach(clearTimeout); shake.stopAnimation(); beat.stopAnimation(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!active) return null;
  const quake = Animated.multiply(shake, tremor);
  return (
    <Modal transparent animationType="none" visible statusBarTranslucent onRequestClose={() => {}}>
      <Animated.View style={[s.root, { opacity: dark }]}>
        <Animated.View style={[s.stage, { transform: [
          { translateX: quake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] }) },
          { translateY: quake.interpolate({ inputRange: [-1, 1], outputRange: [4, -4] }) },
        ] }]}>
          <Animated.View style={[s.halo, {
            opacity: beat.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.85] }),
            transform: [{ scale: Animated.add(beat.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }), converge.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] })) }],
          }]} />
          <Animated.View style={[s.layer, {
            opacity: sigil.interpolate({ inputRange: [0, 1, 1.3, 2], outputRange: [0, 0.9, 0.9, 0] }),
            transform: [
              { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-120deg'] }) },
              { scale: sigil.interpolate({ inputRange: [0, 1, 2], outputRange: [0.7, 1, 2.2] }) },
            ],
          }]}>
            <Sigil />
          </Animated.View>
          {!finale && (
            <Animated.View style={[s.layer, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '1800deg'] }) }] }]}>
              {ORDER.map((f, i) => {
                const a = ang(i);
                return (
                  <Animated.Image key={f} source={FRAG_ICONS[f]} resizeMode="contain" style={[s.frag, {
                    transform: [
                      { translateX: converge.interpolate({ inputRange: [0, 1], outputRange: [Math.cos(a) * R, 0] }) },
                      { translateY: converge.interpolate({ inputRange: [0, 1], outputRange: [Math.sin(a) * R, 0] }) },
                      { scale: converge.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) },
                    ],
                  }]} />
                );
              })}
            </Animated.View>
          )}
          <Animated.Image source={SCROLL} resizeMode="contain" style={[s.scroll, { opacity: grow, transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.15] }) }] }]} />
        </Animated.View>

        {!finale ? (
          <Animated.Text style={[s.line, { opacity: lineFade }]}>{t(['scroll.ritual1', 'scroll.ritual2', 'scroll.ritual3'][line])}</Animated.Text>
        ) : (
          <Animated.View style={[s.card, { opacity: grow }]}>
            <Text style={s.title}>{t('scroll.doneTitle')}</Text>
            <Text style={s.body}>{t('scroll.doneBody')}</Text>
            <TouchableOpacity style={s.btn} onPress={onDone} activeOpacity={0.85}>
              <Text style={s.btnText}>{t('scroll.descend')}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#ff1a1a', opacity: flash }]} />
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#050002', alignItems: 'center', justifyContent: 'center' },
  stage: { width: S, height: S, alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', width: S, height: S, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: '#6a0000' },
  frag: { position: 'absolute', width: 52, height: 52 },
  scroll: { position: 'absolute', width: 150, height: 150 },
  line: { color: '#ff5a5a', fontSize: 16, fontWeight: '700', fontStyle: 'italic', marginTop: 18, textAlign: 'center', paddingHorizontal: 30, letterSpacing: 0.5 },
  card: { marginTop: 10, width: '86%', maxWidth: 340, backgroundColor: '#1d0008', borderColor: '#b30000', borderWidth: 2, borderRadius: 18, padding: 20, alignItems: 'center', shadowColor: '#ff0000', shadowOpacity: 0.8, shadowRadius: 24, elevation: 14 },
  title: { color: '#ff3b3b', fontSize: 22, fontWeight: '900', letterSpacing: 1.5, textAlign: 'center' },
  body: { color: '#d8b0b0', fontSize: 14, fontStyle: 'italic', textAlign: 'center', marginTop: 10, lineHeight: 20 },
  btn: { marginTop: 16, backgroundColor: '#b30000', borderColor: '#ff3b3b', borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 34 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 1 },
});
