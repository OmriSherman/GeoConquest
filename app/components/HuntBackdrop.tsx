import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

// Scenery for the Pigment Hunt: five stops on a trip around the world, drawn as flat vector silhouettes.
// Stage 0 jungle, 1 desert, 2 peaks, 3 seas, 4 crystal cave. All scenes share one 400x800 canvas ("slice" fit, like the painting cards).

export const HUNT_STAGES = 5;
const W = 400, H = 800;

/** Soft ridge line: points are [x, y]; the shape is filled down to the bottom edge. */
function ridge(pts: [number, number][]): string {
  let d = `M0 ${H} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${last[0]} ${last[1]} L${W} ${H} Z`;
}

// deterministic "random" so scenes never flicker between renders
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: rnd(i) * W, y: rnd(i + 99) * 430, r: 0.6 + rnd(i + 7) * 1.4, o: 0.4 + rnd(i + 3) * 0.6 }));
const FLIES = Array.from({ length: 16 }, (_, i) => ({ x: rnd(i + 200) * W, y: 330 + rnd(i + 300) * 360, r: 1.2 + rnd(i + 5) * 1.6 }));

function Sky({ id, stops }: { id: string; stops: [string, string][] }) {
  return (
    <>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([c, o], i) => <Stop key={i} offset={o} stopColor={c} />)}
        </LinearGradient>
      </Defs>
      <Rect width={W} height={H} fill={`url(#${id})`} />
    </>
  );
}

function Glow({ id, cx, cy, r, color, o = 0.55 }: { id: string; cx: number; cy: number; r: number; color: string; o?: number }) {
  return (
    <>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={o} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </>
  );
}

function Palm({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  const frond = (a: number) => <Path key={a} d="M0 0 Q40 -34 78 -4 Q42 -18 0 6 Z" fill={color} transform={`rotate(${a})`} />;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M-5 160 Q-14 80 0 0 L8 0 Q2 80 12 160 Z" fill={color} />
      <G transform="translate(4 0)">{[-20, 25, 70, 115, 160, 205, 250].map(frond)}</G>
    </G>
  );
}

const SCENES: Record<number, () => React.ReactElement> = {
  0: () => (
    <>
      <Sky id="s0" stops={[['#06141f', '0'], ['#0f4a3a', '0.55'], ['#3f9d5e', '1']]} />
      <Glow id="g0" cx={300} cy={330} r={190} color="#ffe9a8" />
      <Circle cx={300} cy={330} r={34} fill="#fff3c4" opacity={0.85} />
      <Path d={ridge([[0, 430], [90, 380], [190, 440], [290, 390], [400, 450]])} fill="#14573f" />
      <Path d={ridge([[0, 520], [110, 470], [220, 530], [330, 480], [400, 530]])} fill="#0d3f30" />
      <Path d={ridge([[0, 620], [130, 580], [250, 640], [400, 590]])} fill="#072a21" />
      <Palm x={62} y={470} s={1.15} color="#04170f" />
      <Palm x={338} y={520} s={0.9} color="#04170f" />
      {FLIES.map((f, i) => <Circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#e6ff9a" opacity={0.75} />)}
    </>
  ),
  1: () => (
    <>
      <Sky id="s1" stops={[['#1a0e3a', '0'], ['#a63a5c', '0.5'], ['#ffb061', '0.85']]} />
      <Glow id="g1" cx={200} cy={400} r={230} color="#ffd27a" />
      <Circle cx={200} cy={400} r={74} fill="#ffd98a" />
      <Path d={ridge([[0, 470], [120, 440], [260, 480], [400, 450]])} fill="#8a3446" />
      <Polygon points="268,500 330,500 299,420" fill="#4a1c34" />
      <Polygon points="318,505 372,505 345,445" fill="#4a1c34" />
      <Path d={ridge([[0, 560], [140, 520], [280, 570], [400, 530]])} fill="#5f2540" />
      <Path d={ridge([[0, 660], [120, 620], [260, 680], [400, 630]])} fill="#341530" />
      {STARS.slice(0, 14).map((st, i) => <Circle key={i} cx={st.x} cy={st.y * 0.5} r={st.r} fill="#fff" opacity={st.o * 0.6} />)}
    </>
  ),
  2: () => (
    <>
      <Sky id="s2" stops={[['#040a22', '0'], ['#1b2a70', '0.5'], ['#7662b8', '0.9']]} />
      {STARS.map((st, i) => <Circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#fff" opacity={st.o} />)}
      <Polygon points="-20,560 70,360 150,470 240,300 330,450 420,340 420,800 -20,800" fill="#2a3b84" />
      <Polygon points="70,360 48,396 70,386 90,404" fill="#eaf1ff" opacity={0.9} />
      <Polygon points="240,300 214,344 238,334 258,352 270,336" fill="#eaf1ff" opacity={0.9} />
      <Polygon points="420,340 396,376 420,368" fill="#eaf1ff" opacity={0.9} />
      <Polygon points="-20,680 100,520 200,610 310,500 420,620 420,800 -20,800" fill="#141c52" />
      <Polygon points="100,520 80,548 102,540 120,556" fill="#cfdcff" opacity={0.85} />
      <Polygon points="310,500 288,530 310,522 330,540" fill="#cfdcff" opacity={0.85} />
    </>
  ),
  3: () => (
    <>
      <Sky id="s3" stops={[['#03162b', '0'], ['#0c5878', '0.55'], ['#4cc4c6', '1']]} />
      <Glow id="g3" cx={290} cy={190} r={150} color="#fff7d6" o={0.5} />
      <Circle cx={290} cy={190} r={34} fill="#fff7d6" />
      {STARS.slice(0, 22).map((st, i) => <Circle key={i} cx={st.x} cy={st.y * 0.6} r={st.r} fill="#fff" opacity={st.o * 0.7} />)}
      <Path d={ridge([[0, 470], [60, 456], [120, 470], [180, 456], [240, 470], [300, 456], [360, 470], [400, 460]])} fill="#0b5a78" />
      <Path d={ridge([[0, 540], [70, 522], [140, 540], [210, 522], [280, 540], [350, 522], [400, 536]])} fill="#08405a" />
      <Path d="M30 560 Q90 520 150 560 Z" fill="#052233" />
      <Palm x={86} y={470} s={0.5} color="#052233" />
      <Path d={ridge([[0, 640], [80, 618], [160, 640], [240, 618], [320, 640], [400, 620]])} fill="#06293d" />
      <Path d={ridge([[0, 730], [90, 708], [180, 730], [270, 708], [360, 730], [400, 716]])} fill="#041a2a" />
    </>
  ),
  4: () => (
    <>
      <Sky id="s4" stops={[['#07041a', '0'], ['#2a0f4a', '0.6'], ['#5a1d6b', '1']]} />
      <Glow id="g4" cx={200} cy={470} r={260} color="#b57bff" o={0.45} />
      {[[10, 0, 60, 150, '#e0457b'], [90, 0, 44, 110, '#4fb0e5'], [170, 0, 70, 190, '#b57bff'], [260, 0, 46, 120, '#ffd54a'], [330, 0, 66, 160, '#6ee7a8']].map(([x, , w, h, c], i) => (
        <Polygon key={'t' + i} points={`${x},0 ${(x as number) + (w as number)},0 ${(x as number) + (w as number) / 2},${h}`} fill={c as string} opacity={0.5} />
      ))}
      {[[0, 700, 90, 220, '#4fb0e5'], [70, 740, 70, 150, '#e0457b'], [140, 760, 110, 270, '#6ee7a8'], [230, 740, 80, 200, '#ffd54a'], [300, 720, 100, 240, '#b57bff']].map(([x, y, w, h, c], i) => (
        <Polygon key={'c' + i} points={`${x},${y} ${(x as number) + (w as number) / 2},${(y as number) - (h as number)} ${(x as number) + (w as number)},${y}`} fill={c as string} opacity={0.8} />
      ))}
      {STARS.slice(0, 26).map((st, i) => <Circle key={i} cx={st.x} cy={150 + st.y} r={st.r} fill="#fff" opacity={st.o * 0.6} />)}
    </>
  ),
};

/** Full-bleed scene behind a screen. A scrim keeps text readable on top. */
export default function HuntBackdrop({ stage, scrim = 0.38 }: { stage: number; scrim?: number }) {
  const scene = SCENES[Math.max(0, Math.min(HUNT_STAGES - 1, stage))];
  return (
    <>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">{scene()}</Svg>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none"><Rect width="100%" height="100%" fill="#050514" opacity={scrim} /></Svg>
    </>
  );
}

/** A pigment drawn as a cut gem. `dim` greys it out (not found yet). */
export function PigmentGem({ size = 48, color = '#e0457b', dim = false }: { size?: number; color?: string; dim?: boolean }) {
  const c = dim ? '#3b3b55' : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Polygon points="25,10 75,10 100,38 0,38" fill={c} />
      <Polygon points="0,38 100,38 50,100" fill={c} />
      <Polygon points="25,10 50,38 0,38" fill="#fff" opacity={dim ? 0.05 : 0.28} />
      <Polygon points="75,10 100,38 50,38" fill="#000" opacity={0.12} />
      <Polygon points="0,38 50,38 50,100" fill="#fff" opacity={dim ? 0.03 : 0.12} />
      <Polygon points="100,38 50,38 50,100" fill="#000" opacity={0.2} />
      <Polygon points="33,16 44,16 38,30" fill="#fff" opacity={dim ? 0 : 0.7} />
    </Svg>
  );
}
