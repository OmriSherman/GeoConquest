// Generates supabase/migrations/20261110000000_notification_copy_mascots.sql (texts in each mascot's voice, 7 languages).
// Captain Compass = weekly (nautical drama), Pip = daily (nagging nerd), Madame Merchant = events/sales (smug, flattering).
const fs = require('fs');
const C = {
  weekly_start: {
    en: ['All hands on deck!', 'A new Weekly Challenge has set sail. Hoist your score and climb the board!'],
    es: ['¡Todos a cubierta!', 'Zarpa un nuevo Reto Semanal. ¡Sube esa puntuación y escala la clasificación!'],
    fr: ['Tout l\'équipage sur le pont !', 'Un nouveau Défi hebdo prend la mer. Hissez votre score et grimpez au classement !'],
    hi: ['सब डेक पर आ जाओ!', 'नई साप्ताहिक चुनौती रवाना हो गई। अपना स्कोर ऊँचा करो और बोर्ड पर चढ़ो!'],
    'zh-Hans': ['全体上甲板！', '新的每周挑战启航了。提高分数，冲上排行榜！'],
    he: ['כולם על הסיפון!', 'אתגר שבועי חדש יצא להפלגה. הרימו את הניקוד ועלו בטבלה!'],
    ar: ['الجميع إلى سطح السفينة!', 'أبحر التحدي الأسبوعي الجديد. ارفع نتيجتك وتسلّق اللوحة!'],
  },
  weekly_last_day: {
    en: ['Last day at sea!', 'You are #%{rank}, matey. One more voyage before the tide turns!'],
    es: ['¡Último día en el mar!', 'Vas #%{rank}, grumete. ¡Una travesía más antes de que cambie la marea!'],
    fr: ['Dernier jour en mer !', 'Vous êtes #%{rank}, moussaillon. Une dernière traversée avant que la marée tourne !'],
    hi: ['समंदर में आख़िरी दिन!', 'तुम #%{rank} पर हो, साथी। ज्वार पलटने से पहले एक और सफ़र!'],
    'zh-Hans': ['海上最后一天！', '你现在第 %{rank} 名，水手。潮水转向前再出一次海！'],
    he: ['היום האחרון בים!', 'אתם במקום #%{rank}, מלח. עוד הפלגה אחת לפני שהגאות מתהפכת!'],
    ar: ['آخر يوم في البحر!', 'أنت في المركز #%{rank} يا بحّار. رحلة أخيرة قبل أن ينقلب المدّ!'],
  },
  weekly_results: {
    en: ['Land ho! Results are in', 'You docked at #%{rank} this week. Come see the final standings!'],
    es: ['¡Tierra a la vista! Ya hay resultados', 'Atracaste en el puesto #%{rank}. ¡Ven a ver la clasificación final!'],
    fr: ['Terre en vue ! Les résultats sont là', 'Vous accostez à la place #%{rank}. Venez voir le classement final !'],
    hi: ['ज़मीन दिखी! नतीजे आ गए', 'तुम इस हफ़्ते #%{rank} पर पहुँचे। आख़िरी तालिका देखने आओ!'],
    'zh-Hans': ['发现陆地！结果出炉', '你本周停靠在第 %{rank} 名。快来看最终排名！'],
    he: ['יבשה באופק! התוצאות כאן', 'עגנתם במקום #%{rank} השבוע. בואו לראות את הדירוג הסופי!'],
    ar: ['أرض في الأفق! صدرت النتائج', 'رسوت في المركز #%{rank} هذا الأسبوع. تعال وشاهد الترتيب النهائي!'],
  },
  weekly_win: {
    en: ['Victory, Captain!', 'You sailed home at #%{rank} and a prize chest awaits on deck!'],
    es: ['¡Victoria, capitán!', 'Llegaste a puerto en el puesto #%{rank} y un cofre de premios te espera en cubierta.'],
    fr: ['Victoire, capitaine !', 'Vous rentrez au port #%{rank} et un coffre de récompenses vous attend sur le pont !'],
    hi: ['जीत मुबारक, कप्तान!', 'तुम #%{rank} पर लौटे और इनाम का संदूक डेक पर इंतज़ार कर रहा है!'],
    'zh-Hans': ['胜利，船长！', '你以第 %{rank} 名返航，奖励宝箱正在甲板上等你！'],
    he: ['ניצחון, קפטן!', 'חזרתם לנמל במקום #%{rank} ותיבת פרסים מחכה על הסיפון!'],
    ar: ['نصر يا قبطان!', 'عدت إلى الميناء في المركز #%{rank} وصندوق الجوائز ينتظرك على السطح!'],
  },
  daily_challenge: {
    en: ['Pip is checking his watch...', 'Today\'s three questions are still unanswered. Don\'t let your streak go cold!'],
    es: ['Pip mira su reloj...', 'Las tres preguntas de hoy siguen sin respuesta. ¡No dejes que tu racha se enfríe!'],
    fr: ['Pip regarde sa montre...', 'Les trois questions du jour attendent toujours. Ne laissez pas votre série refroidir !'],
    hi: ['पिप घड़ी देख रहा है...', 'आज के तीन सवाल अब भी बाकी हैं। अपनी स्ट्रीक ठंडी मत होने दो!'],
    'zh-Hans': ['Pip 正在看表……', '今天的三道题还没答。别让你的连胜凉掉！'],
    he: ['פיפ מסתכל בשעון...', 'שלוש שאלות היום עדיין מחכות. אל תתנו לרצף להתקרר!'],
    ar: ['بيب ينظر إلى ساعته...', 'أسئلة اليوم الثلاثة ما زالت بلا إجابة. لا تدع سلسلتك تبرد!'],
  },
  event_double: {
    en: ['Double the gold, darling!', 'Today one quiz pays x%{mult}. Find it before I raise my prices.'],
    es: ['¡Doble de oro, querido!', 'Hoy un cuestionario paga x%{mult}. Encuéntralo antes de que suba mis precios.'],
    fr: ['Deux fois plus d\'or, mon cher !', 'Aujourd\'hui un quiz rapporte x%{mult}. Trouvez-le avant que je monte mes prix.'],
    hi: ['सोना दोगुना, डार्लिंग!', 'आज एक क्विज़ x%{mult} देता है। मेरे दाम बढ़ाने से पहले उसे ढूँढ लो।'],
    'zh-Hans': ['双倍金币，亲爱的！', '今天有一个测验奖励 x%{mult}。趁我还没涨价，快去找到它。'],
    he: ['כפול זהב, יקירי!', 'היום חידון אחד משלם x%{mult}. מצאו אותו לפני שאעלה מחירים.'],
    ar: ['ذهب مضاعف يا عزيزي!', 'اليوم اختبار واحد يدفع x%{mult}. جده قبل أن أرفع أسعاري.'],
  },
  event_sale: {
    en: ['Psst, darling... a sale!', 'Up to %{pct}% off in my shop today. So cheap I almost feel guilty.'],
    es: ['Psst, querido... ¡oferta!', 'Hasta un %{pct}% de descuento en mi tienda hoy. Tan barato que casi me da culpa.'],
    fr: ['Psst, mon cher... des soldes !', 'Jusqu\'à -%{pct}% dans ma boutique aujourd\'hui. Si avantageux que j\'en culpabilise presque.'],
    hi: ['श्श्श, डार्लिंग... सेल!', 'आज मेरी दुकान में %{pct}% तक की छूट। इतना सस्ता कि मुझे थोड़ा अपराधबोध है।'],
    'zh-Hans': ['嘘……亲爱的，特卖！', '今天我的商店最高 %{pct}% 折扣。便宜得我都有点内疚。'],
    he: ['פסס, יקירי... מבצע!', 'עד %{pct}% הנחה בחנות שלי היום. כל כך משתלם שכמעט נעים לי באשמה.'],
    ar: ['ششش يا عزيزي... تخفيضات!', 'خصم يصل إلى %{pct}% في متجري اليوم. رخيص لدرجة أنني أشعر بالذنب.'],
  },
};
const q = (s) => "'" + s.replace(/'/g, "''") + "'";
const rows = [];
for (const [k, byLoc] of Object.entries(C)) for (const [loc, [t, b]] of Object.entries(byLoc)) rows.push(` (${q(k)},${q(loc)},${q(t)},${q(b)})`);
const sql = `-- Feature 11: notification texts in each mascot's voice (Captain Compass = weekly, Pip = daily, Madame Merchant = events/sales).
-- Run after 20261109000000_notifications_server.sql. This REPLACES the neutral texts; edit single rows in the dashboard afterwards
-- (don't re-run this file after editing, it would overwrite your changes). Generated by scripts/gen-notif-copy.cjs.
INSERT INTO public.notification_copy (key, locale, title, body) VALUES
${rows.join(',\n')}
ON CONFLICT (key, locale) DO UPDATE SET title = EXCLUDED.title, body = EXCLUDED.body;
`;
fs.writeFileSync('supabase/migrations/20261110000000_notification_copy_mascots.sql', sql.replace(/\n/g, '\r\n'));
console.log(rows.length, 'rows');
