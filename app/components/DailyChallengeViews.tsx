import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { geoMercator, geoPath } from 'd3-geo';
import CountryShapeView, { A2_TO_NUM, ANTIMERIDIAN_ROTATION, getFeatureForNumericId, hasCountryShape } from './CountryShapeView';
import { paletteFor } from '../lib/dailyChallenge';
import { t } from '../lib/i18n';
import { playTick } from '../lib/audio';
import { Country } from '../types';

// ─── Q1 Palette: pie chart of a flag's colours ─────────────────────────────

export function PaletteChart({ cca2, size = 220, legend = true }: { cca2: string; size?: number; legend?: boolean }) {
  // normalise so the slices always fill the whole circle (tiny colours below 1% are not stored)
  const slices = useMemo(() => {
    const raw = paletteFor(cca2);
    const total = raw.reduce((s, p) => s + p.pct, 0) || 1;
    return raw.map((p) => ({ ...p, pct: (p.pct / total) * 100 }));
  }, [cca2]);
  const r = size / 2 - 6, c = size / 2;
  let angle = -Math.PI / 2;
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={size} height={size}>
        {slices.length === 1 ? <Rect x={6} y={6} width={size - 12} height={size - 12} rx={r} fill={slices[0].color} /> : slices.map((s) => {
          const a0 = angle, a1 = angle + (s.pct / 100) * Math.PI * 2;
          angle = a1;
          const large = a1 - a0 > Math.PI ? 1 : 0;
          const d = `M ${c} ${c} L ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`;
          // same-colour hairline only closes the anti-aliasing seam between slices; there are no visible borders
          return <Path key={s.key} d={d} fill={s.color} stroke={s.color} strokeWidth={1} />;
        })}
      </Svg>
      {legend && <View style={styles.legend}>
        {slices.map((s) => (
          <View key={s.key} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={styles.legendText}>{s.key === 'other' ? `${t('dailyChallenge.other')} ${Math.round(s.pct)}%` : `${Math.round(s.pct)}%`}</Text>
          </View>
        ))}
      </View>}
    </View>
  );
}

// ─── Shared clock ──────────────────────────────────────────────────────────
// Each view that needs the time runs its own tick from the same start timestamp, so the screen
// (and its text input) is never re-rendered by the clock.

export function useElapsed(active: boolean, startAt: number, limitMs: number) {
  const [elapsed, setElapsed] = useState(() => Math.min(limitMs, Math.max(0, Date.now() - startAt)));
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setElapsed(Math.min(limitMs, Math.max(0, Date.now() - startAt))), 66);
    return () => clearInterval(id);
  }, [active, startAt, limitMs]);
  return elapsed;
}

/** Calls onExpire once, when the question's time runs out. No state, so no re-render. */
export function useExpiry(active: boolean, startAt: number, limitMs: number, onExpire: () => void) {
  const ref = React.useRef(onExpire); ref.current = onExpire;
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => ref.current(), Math.max(0, startAt + limitMs - Date.now()));
    return () => clearTimeout(id);
  }, [active, startAt, limitMs]);
}

export function TimerBar({ active, startAt, limitMs }: { active: boolean; startAt: number; limitMs: number }) {
  const elapsed = useElapsed(active, startAt, limitMs);
  const frac = active ? elapsed / limitMs : 1;
  const left = active ? Math.max(0, Math.ceil((limitMs - elapsed) / 1000)) : 0;
  const color = frac > 0.75 ? '#ff6b6b' : '#6EE7A8';
  useEffect(() => { if (active && left > 0 && left <= 5) playTick(); }, [active, left]); // countdown for the last seconds
  return (
    <View style={{ alignSelf: 'stretch', gap: 4, alignItems: 'center' }}>
      <View style={styles.timerTrack}><View style={{ height: 8, borderRadius: 4, width: `${(1 - frac) * 100}%`, backgroundColor: color }} /></View>
      <Text style={[styles.timerText, { color }]}>{t('dailyChallenge.secondsLeft', { n: left })}</Text>
    </View>
  );
}

// ─── Q2 Zoom: a stretch of the border, zooming out quickly ─────────────────

const Z_START = 4, Z_END = 0.95, ZOOM_DONE_AT = 0.35; // starts fairly wide, whole country in view after 35% of the time

function buildZoom(cca2: string, size: number, seed: number) {
  const numericId = A2_TO_NUM[cca2] || '';
  const feat = getFeatureForNumericId(numericId);
  if (!feat) return null;
  const pad = 6;
  const projection = geoMercator().rotate([ANTIMERIDIAN_ROTATION[numericId] ?? 0, 0]).fitExtent([[pad, pad], [size - pad, size - pad]], feat);
  const d = geoPath().projection(projection)(feat);
  if (!d) return null;
  // the focus: a point on the longest outer ring (the mainland), chosen from the day's seed so everyone sees the same stretch
  const polys: number[][][][] = feat.geometry.type === 'Polygon' ? [feat.geometry.coordinates] : feat.geometry.coordinates;
  const ring = polys.map((p) => p[0]).sort((a, b) => b.length - a.length)[0];
  const pt = projection(ring[seed % ring.length] as [number, number]) ?? [size / 2, size / 2];
  return { d, fx: pt[0], fy: pt[1] };
}

export function ZoomMap({ cca2, seed, active, startAt, limitMs, size = 280, doneAt = ZOOM_DONE_AT }: { cca2: string; seed: number; active: boolean; startAt: number; limitMs: number; size?: number; doneAt?: number }) {
  const geo = useMemo(() => buildZoom(cca2, size, seed), [cca2, size, seed]);
  const elapsed = useElapsed(active, startAt, limitMs);
  if (!geo) return <View style={{ width: size, height: size }} />;
  const p = active ? Math.min(1, elapsed / (limitMs * doneAt)) : 1;
  const z = Z_START * Math.pow(Z_END / Z_START, p);
  const done = !active; // after the answer, show the whole country
  const zz = done ? 1 : z;
  // drift the focus point to the centre while zooming out, so the finished view shows the whole country centred
  const fx = geo.fx + (size / 2 - geo.fx) * p, fy = geo.fy + (size / 2 - geo.fy) * p;
  return (
    <View style={[styles.zoomBox, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G transform={`translate(${size / 2} ${size / 2}) scale(${zz}) translate(${done ? -size / 2 : -fx} ${done ? -size / 2 : -fy})`}>
          <Path d={geo.d} fill="#E8B64A" stroke="#FFF3C4" strokeWidth={2 / zz} strokeLinejoin="round" />
        </G>
      </Svg>
    </View>
  );
}

// ─── Q3 Neighbours: each neighbour in its own tile ─────────────────────────

const SHAPE_MIN_AREA = 2500; // smaller neighbours show their flag instead of an unreadable speck

export function NeighbourTiles({ shown, variant, countries, tile = 104 }: { shown: string[]; variant: 'shape' | 'flag'; countries: Country[]; tile?: number }) {
  const byCca2 = useMemo(() => new Map(countries.map((c) => [c.cca2, c])), [countries]);
  return (
    <View style={styles.tiles}>
      {shown.map((code) => {
        const c = byCca2.get(code);
        const asShape = variant === 'shape' && hasCountryShape(code) && (c?.area ?? 0) >= SHAPE_MIN_AREA;
        return (
          <View key={code} style={[styles.tile, { width: tile, height: tile }]}>
            {asShape
              ? <CountryShapeView countryCode={code} height={tile - 12} color="#6CB6FF" />
              : c ? <Image source={{ uri: c.flagUrl }} style={{ width: tile - 16, height: (tile - 16) * 0.68 }} resizeMode="contain" /> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: '#555' },
  legendText: { color: '#cbd0e8', fontSize: 12, fontWeight: '700' },
  zoomBox: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#24222c', borderWidth: 1, borderColor: '#3a3744' }, // neutral charcoal: blue read as sea around the country
  tiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  tile: { width: 104, height: 104, borderRadius: 14, backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#2a2a4e', alignItems: 'center', justifyContent: 'center', padding: 6 },
  tileFlag: { width: 88, height: 60 },
  timerTrack: { height: 8, borderRadius: 4, backgroundColor: '#2a2a4e', alignSelf: 'stretch', overflow: 'hidden' },
  timerText: { fontSize: 14, fontWeight: '800' },
});
