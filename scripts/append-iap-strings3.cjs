const fs = require('fs');
const L = ['en', 'es', 'fr', 'hi', 'zh-Hans', 'he', 'ar'];
const T = { 'alerts.getTickets': ['Get Tickets', 'Conseguir tickets', 'Obtenir des tickets', 'टिकट पाएं', '获取门票', 'קבל כרטיסים', 'احصل على تذاكر'] };
const K = {};
for (const [k, v] of Object.entries(T)) { K[k] = {}; L.forEach((l, i) => { K[k][l] = v[i]; }); }
const block = `{\r\n  const K: Record<string, Record<string, string>> = ${JSON.stringify(K)};\r\n  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {\r\n    const parts = path.split(".");\r\n    let o: any = translations[loc];\r\n    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});\r\n    o[parts[parts.length - 1]] = v;\r\n  }\r\n}\r\n`;
const f = 'app/lib/locales/strings.ts';
let s = fs.readFileSync(f, 'utf8');
if (s.includes('"alerts.getTickets"')) { console.log('already'); process.exit(0); }
if (!s.endsWith('\n')) s += '\r\n';
fs.writeFileSync(f, s + block);
console.log('ok');
