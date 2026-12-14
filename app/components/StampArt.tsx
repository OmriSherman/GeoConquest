import React from 'react';
import { Image, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

// One component for every country. Frame shape, ink colour and tilt are picked from the country code (stable, looks random).
// The flag is the real flag image (already bundled/cached), ink-tinted with a multiply overlay - nothing extra to store or draw by hand.
const INKS = ['#b3261e', '#1d4f9c', '#1f7a3d', '#6b3fa0', '#0e7c86', '#2b2b33', '#8a4b1f', '#c2410c'];
const FRAMES = 6;

function hash(s: string) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// bright (used on the dark drop overlay): same random ink lightened toward white, flag shown untinted, full opacity
function lighten(hex: string, amt: number) {
  const c = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - amt) + 255 * amt));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export default function StampArt({ flagUrl, cca2, code, size = 80, bright = false }: { flagUrl: string; cca2: string; code?: string; size?: number; bright?: boolean }) {
  const h = hash(cca2);
  const ink = bright ? lighten(INKS[h % INKS.length], 0.6) : INKS[h % INKS.length];
  const frame = Math.floor(h / 8) % FRAMES;
  const tilt = ((Math.floor(h / 64) % 17) - 8); // -8..8 deg
  const dash = '46 2'; // tiny gaps = worn ink
  const s = { stroke: ink, fill: 'none' } as const;
  const rect = frame === 1 || frame === 5;
  const flagW = rect ? 84 : 74;
  const flagH = flagW * 0.62;
  const flagY = rect ? -8 : -6; // center of flag in viewBox units
  const textY = rect ? 38 : frame === 4 ? 40 : 58;
  const k = size / 200;

  return (
    <View style={{ width: size, height: size, opacity: bright ? 1 : 0.88, transform: [{ rotate: `${tilt}deg` }] }}>
      <Svg width={size} height={size} viewBox="-100 -100 200 200">
        {frame === 0 && (<><Circle r={92} strokeWidth={5} strokeDasharray={dash} {...s} /><Circle r={83} strokeWidth={2} {...s} /></>)}
        {frame === 1 && (<><Rect x={-92} y={-62} width={184} height={124} rx={10} strokeWidth={5} strokeDasharray={dash} {...s} /><Rect x={-83} y={-53} width={166} height={106} rx={6} strokeWidth={2} {...s} /></>)}
        {frame === 2 && (<><Polygon points="-38,-90 38,-90 90,-38 90,38 38,90 -38,90 -90,38 -90,-38" strokeWidth={5} strokeDasharray={dash} {...s} /><Polygon points="-33,-80 33,-80 80,-33 80,33 33,80 -33,80 -80,33 -80,-33" strokeWidth={2} {...s} /></>)}
        {frame === 3 && (<><Circle r={92} strokeWidth={3} strokeDasharray="3 5" {...s} /><Circle r={84} strokeWidth={5} strokeDasharray={dash} {...s} /><Circle r={50} strokeWidth={2} {...s} /></>)}
        {frame === 4 && (<><Ellipse rx={100} ry={70} strokeWidth={5} strokeDasharray={dash} {...s} /><Ellipse rx={91} ry={61} strokeWidth={2} {...s} /></>)}
        {frame === 5 && (<><Path d="M -88,-50 H 88 V -14 A 14 14 0 0 0 88,14 V 50 H -88 V 14 A 14 14 0 0 0 -88,-14 Z" strokeWidth={5} strokeDasharray={dash} {...s} /><Path d="M -78,-41 H 78 V 41 H -78 Z" strokeWidth={2} {...s} /></>)}
        {code ? <SvgText x={0} y={textY} fontSize={15} fontWeight="bold" letterSpacing={3} fill={ink} textAnchor="middle">{code}</SvgText> : null}
      </Svg>
      <View
        style={{
          position: 'absolute',
          left: size / 2 - (flagW / 2) * k,
          top: size / 2 + (flagY - flagH / 2) * k,
          width: flagW * k,
          height: flagH * k,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: ink,
        }}
      >
        <Image source={{ uri: flagUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        {!bright && <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: ink, mixBlendMode: 'multiply' }} />}
      </View>
    </View>
  );
}
