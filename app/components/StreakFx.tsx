/**
 * StreakFx: full-screen feedback for a run of correct answers. Purely visual, never blocks touches.
 *   every correct from 3 up : the screen edges flare, then keep glowing hotter
 *   6+                      : embers rise along both sides
 *   every 3 (3, 6, 9, 12...): sparks and a shockwave ring shoot out of the flame label with their own chord; colours per step in lib/streak, more sparks every time
 * Render it last inside the quiz container. `active` = the answer is being shown; the burst clears as soon as it is false.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { playStreakMilestone } from '../lib/audio';
import { isStreakMilestone, STREAK_COLORS, STREAK_STEP, streakBadge, streakLevel } from '../lib/streak';

const BURST_MS = 1250;
const EDGE = 54;

// Sparks fan out downwards and sideways: the label sits near the top of the screen.
const SPARKS = Array.from({ length: 50 }, (_, i) => ({ angle: (((i + 1) * 0.618034) % 1) * 1.2 * Math.PI - 0.1 * Math.PI, reach: 0.35 + ((i * 7) % 10) * 0.07, size: 5 + (i % 4) * 2, alt: i % 3 === 0 }));
const EMBERS = Array.from({ length: 14 }, (_, i) => ({ left: i % 2 === 0, inset: 4 + ((i * 11) % 34), phase: ((i * 0.381966) % 0.9) + 0.05, rise: 0.4 + ((i * 3) % 6) * 0.1, size: 3 + (i % 3) * 1.5 }));

const Edges = React.memo(function Edges({ color, w, h }: { color: string; w: number; h: number }) {
  return (
    <Svg width={w} height={h}>
      <Defs>
        <LinearGradient id="sfL" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={color} stopOpacity="0.85" /><Stop offset="1" stopColor={color} stopOpacity="0" /></LinearGradient>
        <LinearGradient id="sfR" x1="1" y1="0" x2="0" y2="0"><Stop offset="0" stopColor={color} stopOpacity="0.85" /><Stop offset="1" stopColor={color} stopOpacity="0" /></LinearGradient>
        <LinearGradient id="sfB" x1="0" y1="1" x2="0" y2="0"><Stop offset="0" stopColor={color} stopOpacity="0.7" /><Stop offset="1" stopColor={color} stopOpacity="0" /></LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={EDGE} height={h} fill="url(#sfL)" />
      <Rect x={w - EDGE} y={0} width={EDGE} height={h} fill="url(#sfR)" />
      <Rect x={0} y={h - EDGE} width={w} height={EDGE} fill="url(#sfB)" />
    </Svg>
  );
});

function Embers({ color, h }: { color: string; h: number }) {
  const time = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(time, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [time]);
  return (
    <>
      {EMBERS.map((e, i) => {
        // one shared clock: each ember restarts from the bottom when the clock passes its phase
        const p = e.phase, inputRange = [0, p, p + 0.001, 1], top = -h * e.rise;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute', bottom: -8, [e.left ? 'left' : 'right']: e.inset, width: e.size, height: e.size, borderRadius: e.size, backgroundColor: color,
              opacity: time.interpolate({ inputRange, outputRange: [p, 0, 1, p] }),
              transform: [{ translateY: time.interpolate({ inputRange, outputRange: [top * (1 - p), top, 0, top * (1 - p)] }) }],
            }}
          />
        );
      })}
    </>
  );
}

interface Props {
  combo: number;
  active: boolean;
}

export default function StreakFx({ combo, active }: Props) {
  const { width, height } = useWindowDimensions();
  const [reduced, setReduced] = useState(false);
  const [heat, setHeat] = useState(0);     // kept while the glow fades out after a miss
  const [burst, setBurst] = useState(0);     // the milestone being celebrated, 0 = none
  const [origin, setOrigin] = useState({ x: width / 2, y: 80 }); // centre of the flame label
  const root = useRef<View>(null);
  const glow = useRef(new Animated.Value(0)).current;
  const hit = useRef(new Animated.Value(0)).current;
  const shown = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (combo < STREAK_STEP) {
      setBurst(0);
      const out = Animated.timing(glow, { toValue: 0, duration: 350, useNativeDriver: true });
      out.start();
      return () => out.stop();
    }
    const level = streakLevel(combo), rest = STREAK_COLORS[level].glow * 0.6;
    setHeat(level);
    const flare = Animated.sequence([
      Animated.timing(glow, { toValue: reduced ? rest : STREAK_COLORS[level].glow, duration: 110, useNativeDriver: true }),
      Animated.timing(glow, { toValue: rest, duration: 600, useNativeDriver: true }),
    ]);
    flare.start();
    if (!isStreakMilestone(combo)) { setBurst(0); return () => flare.stop(); }

    // both are measured in the window, so status bars and headers cancel out
    root.current?.measureInWindow((rx, ry) => streakBadge.view?.measureInWindow((x, y, w, h) => { if (w > 0) setOrigin({ x: x - rx + w / 2, y: y - ry + h / 2 }); }));
    setBurst(combo);
    shown.setValue(1);
    hit.setValue(0);
    const punch = Animated.timing(hit, { toValue: 1, duration: BURST_MS, easing: Easing.linear, useNativeDriver: true });
    punch.start(({ finished }) => { if (finished) setBurst(0); });
    const land = setTimeout(() => {
      void playStreakMilestone(combo);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, 110); // lands with the burst, just after the answer's own ding
    return () => { flare.stop(); punch.stop(); clearTimeout(land); };
  }, [combo]);

  // the next question is up: get out of its way
  useEffect(() => {
    if (!active) Animated.timing(shown, { toValue: 0, duration: 120, useNativeDriver: true }).start();
  }, [active]);

  const c = STREAK_COLORS[heat], at = (inputRange: number[], outputRange: number[]) => hit.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  const reach = Math.min(width * 0.95, 420);

  return (
    <View ref={root} collapsable={false} style={styles.root} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: glow }]}>
        <Edges color={c.edge} w={width} h={height} />
        {combo >= STREAK_STEP * 2 && !reduced && <Embers color={c.hot} h={height} />}
      </Animated.View>

      {burst > 0 && !reduced && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: shown }]}>
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.edge, opacity: at([0, 0.08, 0.35], [0, 0.22, 0]) }]} />
          <View style={[styles.burst, { left: origin.x, top: origin.y }]}>
            <Animated.View style={[styles.ring, { borderColor: c.hot, opacity: at([0.06, 0.1, 0.5], [0, 0.9, 0]), transform: [{ scale: at([0.06, 0.5], [0.2, 2.8]) }] }]} />
            {SPARKS.slice(0, 6 + (burst / STREAK_STEP) * 4).map((s, i) => {
              const x = Math.cos(s.angle) * reach * s.reach, y = Math.sin(s.angle) * reach * s.reach;
              return (
                <Animated.View
                  key={i}
                  style={{
                    position: 'absolute', width: s.size, height: s.size, borderRadius: s.size, backgroundColor: s.alt ? '#FFFFFF' : c.hot,
                    opacity: at([0.07, 0.09, 0.4, 0.75], [0, 1, 1, 0]),
                    transform: [
                      { translateX: at([0.08, 0.25, 0.75], [0, x * 0.8, x]) },
                      { translateY: at([0.08, 0.25, 0.75], [0, y * 0.8, y + 40]) },
                      { scale: at([0.4, 0.75], [1, 0.3]) },
                    ],
                  }}
                />
              );
            })}
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, zIndex: 20, overflow: 'hidden' },
  burst: { position: 'absolute', width: 0, height: 0, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 5 },
});
