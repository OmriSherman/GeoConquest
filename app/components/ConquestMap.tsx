import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { getCountryColor } from '../lib/countryColor';
import atlas from '../assets/map/conquest.json';
import type { Country } from '../types';

const Layer = Animated.createAnimatedComponent(G);
const Ring = Animated.createAnimatedComponent(Circle);
export const CAPTURE_MS = 1050;
const Land = memo(() => (
  <Path d={atlas.land} fill="#243855" stroke="#536989" strokeWidth={0.16} strokeLinejoin="round" />
));

function phase(time: number, start: number, length: number) {
  'worklet';
  return Math.min(1, Math.max(0, (time - start) / length));
}

// A single UI-thread clock keeps the flag fixed to its capital throughout the flight.
export default function ConquestMap({
  country,
  scene,
  reduce,
  height,
}: {
  country: Country;
  scene: number;
  reduce: boolean;
  height: number;
}) {
  const feature = atlas.countries[country.ccn3 as keyof typeof atlas.countries];
  const territoryColor = getCountryColor(country.cca2);
  const [[left, top], [right, bottom]] = feature.bounds;
  const [[x1, y1], [x2, y2]] = feature.nextBounds;
  const cx = (left + right) / 2,
    cy = (top + bottom) / 2;
  const [px, py] = feature.pin;
  const zoom = Math.min(22, 420 / Math.max(1, right - left), 315 / Math.max(1, bottom - top));
  const nx = (Math.min(left, x1) + Math.max(right, x2)) / 2;
  const ny = (Math.min(top, y1) + Math.max(bottom, y2)) / 2;
  const wide = Math.min(
    zoom,
    570 / (Math.max(right, x2) - Math.min(left, x1)),
    310 / (Math.max(bottom, y2) - Math.min(top, y1)),
  );
  const clock = useSharedValue(scene === 0 && !reduce ? 0 : 1800);
  const glow = useSharedValue(0.65);
  useEffect(() => {
    if (scene === 4 && !reduce) glow.value = withRepeat(withTiming(1, { duration: 1300 }), -1, true);
    return () => cancelAnimation(glow);
  }, [scene, reduce, glow]);
  const halo = useAnimatedProps(() => ({ opacity: glow.value }));
  const extra = useSharedValue(0);
  useEffect(() => {
    if (scene === 0 && !reduce) clock.value = withTiming(1800, { duration: 1800, easing: Easing.linear });
    else clock.value = 1800;
    extra.value = scene === 1 ? (reduce ? 1 : withTiming(1, { duration: 2400, easing: Easing.linear })) : 0;
    return () => {
      cancelAnimation(clock);
      cancelAnimation(extra);
    };
  }, [scene, reduce, clock, extra]);
  const camera = useAnimatedProps(() => {
    const p = phase(clock.value, 0, 1150);
    const travel = p * p * (3 - 2 * p);
    const k = phase(extra.value, 0, 0.42);
    const pan = k * k * (3 - 2 * k);
    const z = Math.pow(zoom, travel) + (wide - zoom) * pan;
    return {
      opacity: 1,
      matrix: [
        z,
        0,
        0,
        z,
        400 + (cx - 400) * (1 - travel) - (cx + (nx - cx) * pan) * z,
        300 + (cy - 300) * (1 - travel) - (cy + (ny - cy) * pan) * z,
      ],
    };
  });
  const neighbor = useAnimatedProps(() => ({ opacity: phase(extra.value, 0.32, 0.2) }));
  const fill = useAnimatedProps(() => ({ opacity: phase(clock.value, 680, 420) }));
  const locator = useAnimatedProps(() => ({ opacity: 1 - phase(clock.value, 0, 230) }));
  const marker = useAnimatedProps(() => {
    const p = phase(clock.value, 865, 410);
    const scale = (1 - Math.pow(1 - p, 3) + 0.15 * Math.sin(Math.PI * p)) / zoom;
    return {
      opacity: Math.min(1, p * 6),
      matrix: [scale, 0, 0, scale, px, py - (60 * (1 - p) * (1 - p)) / zoom],
    };
  });
  const wave = useAnimatedProps(() => {
    const p = phase(clock.value, CAPTURE_MS, 720);
    return { r: (10 + 210 * p) / zoom, opacity: (1 - p) * phase(clock.value, CAPTURE_MS, 70) };
  });
  return (
    <View style={[styles.frame, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 800 600">
        <Defs>
          <LinearGradient id="territory" x1="0%" x2="80%" y1="0%" y2="100%">
            <Stop offset="0" stopColor="#fff" stopOpacity={0.28} />
            <Stop offset="1" stopColor="#fff" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Layer animatedProps={camera}>
          <Land />
          {feature?.d && (
            <>
              <Layer animatedProps={neighbor}>
                <Path d={feature.next} fill="#433749" stroke="#ffcd65" strokeDasharray={[6 / wide, 4 / wide]} strokeWidth={2 / wide} />
              </Layer>
              {scene === 4 && (
                <Layer animatedProps={halo}>
                  {[36, 20, 9].map((size, i) => (
                    <Path
                      key={size}
                      d={feature.d}
                      fill="none"
                      stroke="#ffdc70"
                      strokeOpacity={[0.13, 0.22, 0.48][i]}
                      strokeWidth={size / zoom}
                      strokeLinejoin="round"
                    />
                  ))}
                </Layer>
              )}
              <Path d={feature.d} fill="#8f713d" stroke="#ffda72" strokeWidth={0.4} />
              <Layer animatedProps={fill}>
                <Path d={feature.d} fill={territoryColor} />
                <Path d={feature.d} fill="url(#territory)" stroke="#fff3bd" strokeWidth={2 / zoom} />
              </Layer>
              <Layer animatedProps={locator}>
                <Circle
                  cx={px}
                  cy={py}
                  r={32}
                  fill="#ffcf55"
                  fillOpacity={0.18}
                  stroke="#ffdb73"
                  strokeWidth={3}
                />
                <Circle cx={px} cy={py} r={9} fill="#ffdf75" stroke="#121933" strokeWidth={3} />
              </Layer>
              <Ring
                cx={px}
                cy={py}
                stroke="#fff2af"
                strokeWidth={5 / zoom}
                fill="none"
                animatedProps={wave}
              />
              <Layer animatedProps={marker}>
                <Circle r={14} fill="#13203d" stroke="#fff" strokeWidth={5} />
                <Rect x={-4} y={-109} width={8} height={108} rx={4} fill="#122240" />
                <Path
                  d="M0 -103 L77 -103 L56 -78 L77 -53 L0 -53 Z"
                  fill="#24dbb6"
                  stroke="#13203d"
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
                <Path
                  d="M14 -79 l10 10 17 -19"
                  fill="none"
                  stroke="#112940"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              </Layer>
            </>
          )}
        </Layer>
      </Svg>
    </View>
  );
}
const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#334867',
    backgroundColor: '#101e34',
  },
});
