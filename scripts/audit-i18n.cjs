// Lists t('key') keys used in app/ that are missing in any locale. node scripts/audit-i18n.cjs
const ts = require('typescript'), fs = require('fs'), path = require('path'), Module = require('module');
Module._extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText, f);
const base = path.join(__dirname, '..', 'app', 'lib', 'locales');
const { translations } = require(path.join(base, 'strings.ts'));
for (const f of ['questStrings', 'dailyChallengeStrings', 'weeklyStrings', 'notificationStrings']) require(path.join(base, f + '.ts'));
const get = (o, k) => k.split('.').reduce((a, p) => (a == null ? a : a[p]), o);
const used = {};
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name) && !p.includes('locales')) { const s = fs.readFileSync(p, 'utf8'); for (const m of s.matchAll(/\bt\(\s*['"`]([A-Za-z0-9_.]+)['"`]/g)) (used[m[1]] ??= new Set()).add(path.basename(p)); } } })(path.join(__dirname, '..', 'app'));
const filter = process.argv[2];
for (const [k, files] of Object.entries(used)) {
  if (filter && !k.startsWith(filter)) continue;
  const miss = Object.keys(translations).filter(l => typeof get(translations[l], k) !== 'string');
  if (miss.length) console.log(k, '| missing:', miss.join(','), '|', [...files].join(','));
}
// Values identical to English in other locales (likely untranslated): node scripts/audit-i18n.cjs same millionaireQuiz
if (filter === 'same') {
  const pre = process.argv[3];
  (function w(en, loc, p) { for (const [k, v] of Object.entries(en)) { const kp = p ? p + '.' + k : k; if (typeof v === 'object') w(v, loc, kp); else if (kp.startsWith(pre)) for (const l of Object.keys(translations)) if (l !== 'en') { const x = get(translations[l], kp); if (x === v && /[A-Za-z]{4,}/.test(v)) console.log(l, kp, '=', v); } } })(translations.en, 0, '');
}
