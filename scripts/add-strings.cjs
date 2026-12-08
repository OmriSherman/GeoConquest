// Appends i18n keys to app/lib/locales/strings.ts.  node scripts/add-strings.cjs file.json
// file.json: { "section.key": { "en": "...", "es": "...", "fr": "...", "hi": "...", "zh-Hans": "...", "he": "...", "ar": "..." }, ... }
const fs = require('fs'), path = require('path');
// optional 2nd arg: locale file to append to (sections that a later file replaces wholesale, e.g. dailyQuests -> questStrings.ts)
const f = path.join(__dirname, '..', 'app', 'lib', 'locales', process.argv[3] || 'strings.ts');
let s = fs.readFileSync(f, 'utf8');
const eol = s.includes('\r\n') ? '\r\n' : '\n';
const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const block = ['{', '  const K: Record<string, Record<string, string>> = ' + JSON.stringify(data) + ';',
  '  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {',
  '    const parts = path.split(".");', '    let o: any = translations[loc];', '    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});',
  '    o[parts[parts.length - 1]] = v;', '  }', '}', ''].join(eol);
fs.writeFileSync(f, s.replace(/\s*$/, eol) + block);
