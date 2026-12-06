const fs = require('fs');
const L = ['en', 'es', 'fr', 'hi', 'zh-Hans', 'he', 'ar'];
const T = {
  'tickets.pack40Title': ['40 Tickets', '40 tickets', '40 tickets', '40 टिकट', '40 张门票', '40 כרטיסים', '40 تذكرة'],
  'tickets.pack40Sub': ['Best value — save 30%', 'Mejor valor — ahorra 30 %', 'Meilleur prix — économisez 30 %', 'सबसे बढ़िया — 30% बचाएं', '超值 — 省30%', 'הכי משתלם — חסוך 30%', 'أفضل قيمة — وفّر 30%'],
  'results.boostBtn': ['Watch ad: 2x rewards next quiz', 'Ver anuncio: 2x recompensas en el próximo quiz', 'Voir une pub : 2x récompenses au prochain quiz', 'विज्ञापन देखें: अगले क्विज़ में 2x इनाम', '看广告：下次测验双倍奖励', 'צפה בפרסומת: פי 2 פרסים בחידון הבא', 'شاهد إعلانًا: مكافآت 2x في الاختبار التالي'],
  'results.boostBtnLeft': ['%{left} of %{max} left today', 'Quedan %{left} de %{max} hoy', 'Il en reste %{left} sur %{max} aujourd’hui', 'आज %{max} में से %{left} बचे', '今天还剩 %{left}/%{max} 次', 'נותרו %{left} מתוך %{max} היום', 'تبقى %{left} من %{max} اليوم'],
};
const K = {};
for (const [k, v] of Object.entries(T)) { K[k] = {}; L.forEach((l, i) => { K[k][l] = v[i]; }); }
const block = `{\r\n  const K: Record<string, Record<string, string>> = ${JSON.stringify(K)};\r\n  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {\r\n    const parts = path.split(".");\r\n    let o: any = translations[loc];\r\n    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});\r\n    o[parts[parts.length - 1]] = v;\r\n  }\r\n}\r\n`;
const f = 'app/lib/locales/strings.ts';
let s = fs.readFileSync(f, 'utf8');
if (s.includes('"tickets.pack40Title"')) { console.log('already'); process.exit(0); }
if (!s.endsWith('\n')) s += '\r\n';
fs.writeFileSync(f, s + block);
console.log('ok');
