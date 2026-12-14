// Synthesises the Dark Scroll assembly ritual sounds (app/assets/sfx/ritual_rise.wav, ritual_forge.wav).
// Run from the repo root: node scripts/gen-ritual-sfx.cjs
const fs = require('fs');
const RATE = 22050;
function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
  return buf;
}
const TAU = Math.PI * 2;
// band-limited-ish sawtooth (a few harmonics) -> dark, buzzy drone
const saw = (ph) => Math.sin(ph) + Math.sin(2 * ph) / 2 + Math.sin(3 * ph) / 3 + Math.sin(4 * ph) / 4 + Math.sin(5 * ph) / 5;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function normalize(a, peak) { const m = a.reduce((x, v) => Math.max(x, Math.abs(v)), 0) || 1; return a.map((v) => (v / m) * peak); }

// ── Rise (3.9 s): a low tritone drone that climbs and swells, a rumble, and a heartbeat that speeds up ──
{
  const D = 3.9, n = Math.floor(D * RATE), out = new Array(n).fill(0);
  const ph = [0, 0, 0, 0]; let lp = 0, lp2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, k = t / D;                 // 0..1 progress
    const base = 55 * Math.pow(2, k * 0.9);         // A1 climbing ~ a major sixth
    const freqs = [base, base * 1.006, base * Math.SQRT2, base * 2 * 0.997]; // root, detuned root, tritone, octave
    let s = 0;
    freqs.forEach((f, j) => { ph[j] += (TAU * f) / RATE; s += saw(ph[j]) * (j === 2 ? 0.55 : 0.35); });
    const trem = 1 - 0.35 * (0.5 + 0.5 * Math.sin(TAU * (3 + k * 14) * t)); // tremolo speeding up
    lp += (s - lp) * (0.04 + k * 0.18);              // filter opens as it rises
    const n1 = rnd(); lp2 += (n1 - lp2) * 0.02;      // low rumble
    const env = Math.pow(k, 1.6) * 0.85 + 0.08;
    out[i] = (lp * trem * 0.6 + lp2 * 3.2 * (0.3 + k)) * env;
  }
  // heartbeat: double thumps, each beat closer than the last
  for (let t = 0.25, gap = 0.75; t < D - 0.1; t += gap, gap = Math.max(0.2, gap * 0.82)) {
    [0, 0.13].forEach((dt, b) => {
      const o = Math.floor((t + dt) * RATE);
      for (let i = 0; i < 0.18 * RATE && o + i < n; i++) {
        const tt = i / RATE, f = 62 - 30 * tt / 0.18;
        out[o + i] += Math.sin(TAU * f * tt) * Math.exp(-tt * 22) * (b ? 0.55 : 0.9) * (0.5 + (t / D));
      }
    });
  }
  // fade the very end into silence so the boom lands clean
  for (let i = n - 400; i < n; i++) out[i] *= (n - i) / 400;
  fs.writeFileSync('app/assets/sfx/ritual_rise.wav', wav(normalize(out, 0.9)));
}

// ── Forge (5.5 s): the scroll is formed. Reverse swell -> impact at 0.5 s -> demonic choir chord + brass stab -> falling bells -> cavern tail ──
{
  const D = 5.5, HIT = 0.5, n = Math.floor(D * RATE), out = new Array(n).fill(0);
  let lp = 0, ph = 0;
  // choir: many detuned voices with vibrato and a vowel-ish (odd harmonics) timbre, D minor with a tritone stab, one octave low and one high
  const chord = [36.7, 73.4, 110, 146.8, 174.6, 220, 293.7, 369.99]; // D1 D2 A2 D3 F3 A3 D4 F#4(major 3rd glimmer fades fast)
  const vo = chord.map((fr, j) => ({ fr, p: Math.random() * 6, vib: 4.5 + j * 0.3 }));
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let s = 0;
    // 1. reverse swell into the hit: noise + rising saw, filter opening
    if (t < HIT) {
      const k = t / HIT;
      ph += (TAU * (80 + 700 * k * k)) / RATE;
      lp += (rnd() - lp) * (0.02 + k * 0.5);
      s += (saw(ph) * 0.25 + lp * 1.6) * Math.pow(k, 2.2);
    }
    if (t >= HIT) {
      const u = t - HIT;
      // 2. impact: sub drop, crack, low bell
      s += Math.sin(TAU * (28 + 90 * Math.exp(-u * 7)) * u) * Math.exp(-u * 1.3) * 1.2;
      s += rnd() * Math.exp(-u * 22) * 0.9;
      [[73.4, 1], [103.8, 0.7], [202.6, 0.35], [395, 0.2]].forEach(([fr, a2]) => { s += Math.sin(TAU * fr * u) * a2 * Math.exp(-u * (0.9 + fr / 350)) * 0.5; });
      // 3. choir: swells in over 1.2 s, holds, then decays
      const env = Math.min(1, u / 1.2) * Math.exp(-Math.max(0, u - 1.8) * 0.9);
      vo.forEach((v, j) => {
        const f = v.fr * (1 + 0.006 * Math.sin(TAU * v.vib * t + v.p));
        const w = Math.sin(TAU * f * t + v.p) + 0.5 * Math.sin(TAU * f * 3 * t) + 0.3 * Math.sin(TAU * f * 5 * t) + 0.12 * Math.sin(TAU * f * 7 * t);
        s += w * env * (j === 7 ? Math.exp(-u * 2.5) * 0.05 : 0.08);
      });
      // 4. brass-like tritone stab (D + G#) that cuts through at the hit
      const stab = Math.exp(-u * 3.2) * Math.min(1, u / 0.015);
      s += (saw(TAU * 146.8 * t) + saw(TAU * 207.7 * t) * 0.8) * stab * 0.16;
    }
    out[i] = s;
  }
  // 5. falling bells: a descending minor arpeggio shimmering above
  [[1.1, 880], [1.35, 784], [1.6, 659.3], [1.9, 587.3], [2.3, 440]].forEach(([at, fr], k) => {
    const o = Math.floor(at * RATE);
    for (let i = 0; i < 2.5 * RATE && o + i < n; i++) {
      const u = i / RATE;
      out[o + i] += (Math.sin(TAU * fr * u) + 0.4 * Math.sin(TAU * fr * 2.76 * u)) * Math.exp(-u * 2.4) * 0.14 * Math.min(1, u / 0.004);
    }
  });
  // 6. cavernous echoes
  const res = out.slice();
  [[0.23, 0.38], [0.47, 0.26], [0.79, 0.18], [1.2, 0.1]].forEach(([d, g]) => { const o = Math.floor(d * RATE); for (let i = o; i < n; i++) res[i] += out[i - o] * g; });
  for (let i = n - 3000; i < n; i++) res[i] *= (n - i) / 3000;
  fs.writeFileSync('app/assets/sfx/ritual_forge.wav', wav(normalize(res, 0.95)));
}
console.log('ritual_rise.wav + ritual_forge.wav written');
