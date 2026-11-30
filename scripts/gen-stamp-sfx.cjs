// Synthesises the Passport stamp-drop sound (app/assets/sfx/stamp.wav): rising whoosh, heavy stamp thump on landing (~0.75s, matches the haptic), bell shimmer.
// Run from the repo root: node scripts/gen-stamp-sfx.cjs
const fs = require('fs');
const RATE = 22050, LEN = 2.6;
const out = new Array(Math.floor(LEN * RATE)).fill(0);
function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
  return buf;
}
function note(start, freq, dur, vol, decay) {
  const n = Math.floor(dur * RATE), o = Math.floor(start * RATE);
  for (let i = 0; i < n && o + i < out.length; i++) {
    const t = i / RATE, env = Math.min(1, t / 0.004) * Math.exp(-t * decay);
    out[o + i] += (Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 2.76 * t) * Math.exp(-t * decay) + 0.2 * Math.sin(2 * Math.PI * freq * 5.4 * t) * Math.exp(-t * decay * 2)) * env * vol;
  }
}
// 1) whoosh 0.1-0.75s: smoothed noise whose brightness and volume rise toward the landing
let lp = 0;
for (let i = Math.floor(0.1 * RATE); i < Math.floor(0.75 * RATE); i++) {
  const p = (i / RATE - 0.1) / 0.65, a = 0.05 + 0.9 * p * p;
  lp += (Math.random() * 2 - 1 - lp) * a;
  out[i] += lp * 0.35 * p;
}
// 2) thump at 0.75s: falling sine + noise click
const T = Math.floor(0.75 * RATE);
for (let i = 0; i < 0.5 * RATE; i++) {
  const t = i / RATE, f = 40 + 90 * Math.exp(-t * 18);
  out[T + i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) * 0.9 + (i < 400 ? (Math.random() * 2 - 1) * 0.5 * (1 - i / 400) : 0);
}
// 3) bell shimmer (G5 C6 E6 G6 C7) after the landing
[[0.8, 784], [0.88, 1046.5], [0.96, 1318.5], [1.04, 1568], [1.12, 2093]].forEach(([t, f], i) => note(t, f, 1.4, 0.2, 3 + i * 0.6));
const peak = Math.max(...out.map(Math.abs));
fs.writeFileSync('app/assets/sfx/stamp.wav', wav(out.map((s) => s / peak * 0.9)));
console.log('ok');
