// One-time: flag PNGs -> app/assets/data/flag-palettes.json (Daily Challenge "Palette" question).
//   node scripts/build-flag-palettes.cjs <folder-with-xx.png> [out.json]
// Every pixel is snapped to the nearest "standard" colour (CIE Lab distance); colours at <=1% become "other".
// Review the output by eye once (a few flags with fine detail / emblems may need a manual touch).
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const STD = {
  white: [255, 255, 255], black: [20, 20, 20], red: [190, 32, 45], maroon: [115, 18, 45], orange: [245, 130, 32], yellow: [252, 209, 22],
  green: [0, 154, 68], darkgreen: [0, 80, 40], lightblue: [79, 176, 229], blue: [25, 60, 160], darkblue: [0, 38, 84], purple: [125, 60, 160], brown: [139, 90, 43], grey: [140, 140, 140],
};
function lab([r, g, b]) {
  const f = (v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * h(Y) - 16, 500 * (h(X) - h(Y)), 200 * (h(Y) - h(Z))];
}
const KEYS = Object.keys(STD), LABS = KEYS.map((k) => lab(STD[k]));
const cache = new Map();
function nearest(r, g, b) {
  const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  let v = cache.get(key);
  if (v !== undefined) return v;
  const l = lab([r, g, b]); let best = 0, bd = Infinity;
  LABS.forEach((s, i) => { const d = (s[0] - l[0]) ** 2 + (s[1] - l[1]) ** 2 + (s[2] - l[2]) ** 2; if (d < bd) { bd = d; best = i; } });
  cache.set(key, best); return best;
}
(async () => {
  const dir = process.argv[2], out = process.argv[3] || 'app/assets/data/flag-palettes.json';
  const result = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.png')).sort()) {
    const { data, info } = await sharp(path.join(dir, f)).resize(160, null, { kernel: 'nearest' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const counts = new Array(KEYS.length).fill(0); let n = 0;
    const W = info.width, Hh = info.height, cls = new Int16Array(W * Hh);
    for (let p = 0; p < W * Hh; p++) cls[p] = data[p * 4 + 3] < 128 ? -1 : nearest(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
    // skip edge pixels (any neighbour in another class): anti-aliased blends otherwise show up as phantom colours (brown on Mauritania)
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const c = cls[y * W + x]; if (c < 0) continue;
      let edge = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= Hh) continue;
        if (cls[yy * W + xx] !== c) { edge = true; break; }
      }
      if (!edge) { counts[c]++; n++; }
    }
    const parts = counts.map((c, i) => [KEYS[i], (100 * c) / n]).filter((p) => p[1] > 1.5).sort((a, b) => b[1] - a[1]);
    const kept = parts.reduce((s, p) => s + p[1], 0);
    const rounded = parts.map(([k, v]) => [k, Math.round(v * 10) / 10]);
    if (100 - kept > 1) rounded.push(['other', Math.round((100 - kept) * 10) / 10]);
    result[path.basename(f, '.png').toUpperCase()] = rounded;
  }
  fs.writeFileSync(out, JSON.stringify(result));
  console.log('palettes:', Object.keys(result).length, '->', out);
})();
