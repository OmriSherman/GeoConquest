// Runnable check for the Daily Challenge typed-answer matching + palette data: node scripts/check-daily-challenge.cjs
const fs = require('fs'), path = require('path'), ts = require('typescript'), assert = require('assert');
const root = path.join(__dirname, '..');
const out = ts.transpileModule(fs.readFileSync(path.join(root, 'app/lib/dailyChallenge.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2019' } }).outputText;
const mod = { exports: {} };
new Function('require', 'module', 'exports', out)((id) => id === './supabase' ? { supabase: {} } : id === './i18n' ? { t: (k) => k } : id === '../assets/data/flag-palettes.json' ? require('../app/assets/data/flag-palettes.json') : require(id), mod, mod.exports);
const { buildNameIndex, resolveGuess, suggest, paletteFor } = mod.exports;
const c = require('../app/assets/data/countries-offline.json');
const idx = buildNameIndex(c, c);
assert.strictEqual(resolveGuess(idx, 'france').cca2, 'FR');
assert.strictEqual(resolveGuess(idx, 'Frnace').cca2, 'FR', 'transposed letters');
assert.strictEqual(resolveGuess(idx, 'switzerlnd').cca2, 'CH', 'missing letter');
assert.strictEqual(resolveGuess(idx, 'xyzzy'), null, 'nonsense is never guessed');
assert.ok(suggest(idx, 'ger').some((e) => e.cca2 === 'DE'));
assert.ok(Math.abs(paletteFor('FR').reduce((s, p) => s + p.pct, 0) - 100) < 1, 'pie adds up to 100%');
console.log('daily challenge checks ok');
