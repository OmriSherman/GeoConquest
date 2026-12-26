// Synthesises the streak milestone hits (app/assets/sfx/streak_{3,6,...,30}.wav): low thump + rising major arpeggio.
// Each is tuned to the ding_streak_N chime it plays over, so the two never clash. Run from the repo root: node scripts/gen-streak-sfx.cjs
const fs = require('fs');
const RATE = 22050;
function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2));
  return buf;
}
// [streak, main frequency of ding_streak_N (the ding stops rising at 10, so 12+ use that one), arpeggio in semitones, seconds]
// From 18 it is the 15 sound again, one semitone higher each time (like the dings).
const TOP = [-12, -8, -5, 0, 4, 7, 12];
const up = (n) => [15 + 3 * n, 1565 * 2 ** (n / 12), TOP, 1.6];
for (const [n, root, steps, len] of [[3, 1190, [-12, -8, -5], 0.7], [6, 1338, [-12, -8, -5, 0], 0.85], [9, 1505, [-12, -8, -5, 0, 4], 1], [12, 1565, [-12, -8, -5, 0, 4, 7], 1.3], up(0), up(1), up(2), up(3), up(4), up(5)]) {
  const out = new Array(Math.floor(len * RATE)).fill(0);
  for (let i = 0; i < 0.35 * RATE; i++) { // thump
    const t = i / RATE;
    out[i] += Math.sin(2 * Math.PI * (50 * t + (90 / 22) * (1 - Math.exp(-t * 22)))) * Math.exp(-t * 11) * 0.8;
  }
  for (const [k, s] of steps.entries()) {
    const f = root * 2 ** (s / 12), at = Math.floor(k * 0.055 * RATE), decay = k === steps.length - 1 ? 4 : 6.5, vol = 0.3 * Math.min(1, (2500 / f) ** 0.8); // top notes softer, or they turn shrill
    const h = (m) => (f * m < 10000 ? Math.sin : () => 0); // drop harmonics the sample rate cannot hold
    for (let i = 0; at + i < out.length; i++) {
      const t = i / RATE;
      out[at + i] += (Math.sin(2 * Math.PI * f * t) + 0.3 * h(2)(4 * Math.PI * f * t) + 0.12 * h(3)(6 * Math.PI * f * t)) * Math.min(1, t / 0.004) * Math.exp(-t * decay) * vol;
    }
  }
  const peak = Math.max(...out.map(Math.abs)), fade = 0.05 * RATE;
  fs.writeFileSync(`app/assets/sfx/streak_${n}.wav`, wav(out.map((s, i) => (s / peak) * 0.8 * Math.min(1, (out.length - 1 - i) / fade))));
}
console.log('ok');
