// Appends the IAP Store / weekly+yearly Conqueror strings to app/lib/locales/strings.ts (CRLF file).
const fs = require('fs');
const L = ['en', 'es', 'fr', 'hi', 'zh-Hans', 'he', 'ar'];
const T = {
  'premium.weekly': ['Weekly', 'Semanal', 'Hebdomadaire', 'साप्ताहिक', '每周', 'שבועי', 'أسبوعي'],
  'premium.yearly': ['Yearly', 'Anual', 'Annuel', 'वार्षिक', '每年', 'שנתי', 'سنوي'],
  'premium.weeklyPer': ['/week', '/semana', '/semaine', '/सप्ताह', '/周', '/שבוע', '/أسبوع'],
  'premium.yearlyPer': ['/year', '/año', '/an', '/वर्ष', '/年', '/שנה', '/سنة'],
  'premium.getWeekly': ['Start Weekly', 'Comenzar Semanal', 'Commencer Hebdomadaire', 'साप्ताहिक शुरू करें', '开始每周订阅', 'התחל שבועי', 'ابدأ الخطة الأسبوعية'],
  'premium.getYearly': ['Start Yearly', 'Comenzar Anual', 'Commencer Annuel', 'वार्षिक शुरू करें', '开始每年订阅', 'התחל שנתי', 'ابدأ الخطة السنوية'],
  'premium.urgencyBanner': ['Weekly or yearly plan — cancel anytime — ', 'Plan semanal o anual — cancela cuando quieras — ', 'Plan hebdomadaire ou annuel — annulez à tout moment — ', 'साप्ताहिक या वार्षिक प्लान — कभी भी रद्द करें — ', '每周或每年计划 — 随时取消 — ', 'תוכנית שבועית או שנתית — ביטול בכל עת — ', 'خطة أسبوعية أو سنوية — إلغاء في أي وقت — '],
  'premium.faq1q': ['Which plans are available?', '¿Qué planes hay?', 'Quels plans sont disponibles ?', 'कौन से प्लान उपलब्ध हैं?', '有哪些计划？', 'אילו תוכניות זמינות?', 'ما الخطط المتاحة؟'],
  'premium.faq1a': ['Weekly and yearly subscriptions. Both include every Conqueror perk, and the yearly plan costs less per week.', 'Suscripciones semanal y anual. Ambas incluyen todas las ventajas de Conquistador; la anual sale más barata por semana.', 'Abonnements hebdomadaire et annuel. Les deux incluent tous les avantages Conquérant ; l\'annuel coûte moins cher par semaine.', 'साप्ताहिक और वार्षिक सदस्यता। दोनों में सभी Conqueror लाभ शामिल हैं, और वार्षिक प्लान प्रति सप्ताह सस्ता है।', '每周和每年订阅。两者都包含所有征服者特权，年度计划每周更划算。', 'מנוי שבועי ושנתי. שניהם כוללים את כל ההטבות של כובש, והשנתי זול יותר לשבוע.', 'اشتراك أسبوعي وسنوي. كلاهما يشمل كل مزايا الفاتح، والسنوي أرخص لكل أسبوع.'],
  'premium.faq2q': ['Can I cancel anytime?', '¿Puedo cancelar cuando quiera?', 'Puis-je annuler à tout moment ?', 'क्या मैं कभी भी रद्द कर सकता हूं?', '我可以随时取消吗？', 'האם אפשר לבטל בכל עת?', 'هل يمكنني الإلغاء في أي وقت؟'],
  'premium.faq2a': ['Yes. Cancel in one tap from your App Store / Google Play subscription settings. You keep Conqueror until the end of the paid period.', 'Sí. Cancela con un toque desde los ajustes de suscripción de App Store / Google Play. Conservas Conquistador hasta el final del periodo pagado.', 'Oui. Annulez en un clic depuis les réglages d\'abonnement App Store / Google Play. Vous gardez Conquérant jusqu\'à la fin de la période payée.', 'हां। App Store / Google Play सदस्यता सेटिंग से एक टैप में रद्द करें। भुगतान की अवधि तक Conqueror बना रहता है।', '可以。在 App Store / Google Play 订阅设置中一键取消，付费期结束前仍享有征服者权益。', 'כן. בטל בלחיצה אחת מהגדרות המנוי ב-App Store / Google Play. כובש נשאר פעיל עד סוף התקופה ששולמה.', 'نعم. ألغِ بنقرة واحدة من إعدادات الاشتراك في App Store / Google Play. تبقى مزايا الفاتح حتى نهاية الفترة المدفوعة.'],
  'store.title': ['Store', 'Tienda', 'Boutique', 'स्टोर', '商店', 'חנות', 'المتجر'],
  'store.sectionGold': ['Gold', 'Oro', 'Or', 'सोना', '金币', 'זהב', 'الذهب'],
  'store.sectionTickets': ['Tickets', 'Tickets', 'Tickets', 'टिकट', '门票', 'כרטיסים', 'التذاكر'],
  'store.sectionMaps': ['Unlimited Maps', 'Mapas ilimitados', 'Cartes illimitées', 'असीमित मैप', '无限地图', 'מפות ללא הגבלה', 'خرائط غير محدودة'],
  'store.sectionSpecial': ['More', 'Más', 'Plus', 'और', '更多', 'עוד', 'المزيد'],
  'store.ticketsTitle': ['%{n} Tickets', '%{n} tickets', '%{n} tickets', '%{n} टिकट', '%{n} 张门票', '%{n} כרטיסים', '%{n} تذكرة'],
  'store.ticketsSub': ['Play Millionaire and more', 'Juega Millonario y más', 'Jouez à Millionnaire et plus', 'Millionaire और बहुत कुछ खेलें', '畅玩百万富翁等模式', 'שחק מיליונר ועוד', 'العب المليونير والمزيد'],
  'store.ticketsAmount': ['+%{n} Tickets', '+%{n} tickets', '+%{n} tickets', '+%{n} टिकट', '+%{n} 张门票', '+%{n} כרטיסים', '+%{n} تذكرة'],
  'store.ticketsAdded': ['+%{n} Tickets added', '+%{n} tickets añadidos', '+%{n} tickets ajoutés', '+%{n} टिकट जोड़े गए', '已添加 %{n} 张门票', 'נוספו %{n} כרטיסים', 'تمت إضافة %{n} تذكرة'],
  'store.unlimitedMapsTitle': ['Unlimited Maps', 'Mapas ilimitados', 'Cartes illimitées', 'असीमित मैप', '无限地图', 'מפות ללא הגבלה', 'خرائط غير محدودة'],
  'store.unlimitedMapsSub': ['One-time purchase. Play map quizzes with no limit, forever.', 'Pago único. Juega cuestionarios de mapas sin límite, para siempre.', 'Achat unique. Jouez aux quiz de cartes sans limite, pour toujours.', 'एक बार का भुगतान। मैप क्विज़ बिना सीमा के, हमेशा के लिए।', '一次性购买。永久无限畅玩地图测验。', 'רכישה חד פעמית. שחק חידוני מפות ללא הגבלה, לתמיד.', 'دفعة واحدة. العب اختبارات الخرائط بلا حدود، للأبد.'],
  'store.mapsAmount': ['Unlimited, forever', 'Ilimitado, para siempre', 'Illimité, pour toujours', 'असीमित, हमेशा', '永久无限', 'ללא הגבלה, לתמיד', 'غير محدود، للأبد'],
  'store.mapsUnlocked': ['Unlimited Maps unlocked!', '¡Mapas ilimitados desbloqueados!', 'Cartes illimitées débloquées !', 'असीमित मैप अनलॉक हो गए!', '已解锁无限地图！', 'מפות ללא הגבלה נפתחו!', 'تم فتح الخرائط غير المحدودة!'],
  'store.owned': ['Owned', 'Adquirido', 'Possédé', 'आपके पास है', '已拥有', 'ברשותך', 'مملوك'],
  'store.mythicTitle': ['Mythic Chest', 'Cofre Mítico', 'Coffre Mythique', 'Mythic चेस्ट', '神话宝箱', 'תיבת מית׳יק', 'صندوق أسطوري'],
  'store.mythicSub': ['Open for rare rewards and avatars', 'Ábrelo para recompensas y avatares raros', 'Ouvrez pour des récompenses et avatars rares', 'दुर्लभ इनाम और अवतार पाएं', '开启获得稀有奖励和头像', 'פתח לפרסים ואווטארים נדירים', 'افتحه لمكافآت وصور رمزية نادرة'],
  'store.conquerorTitle': ['Conqueror', 'Conquistador', 'Conquérant', 'Conqueror', '征服者', 'כובש', 'الفاتح'],
  'store.conquerorSub': ['Weekly or yearly — 2x rewards, unlimited maps', 'Semanal o anual — 2x recompensas, mapas ilimitados', 'Hebdo ou annuel — 2x récompenses, cartes illimitées', 'साप्ताहिक या वार्षिक — 2x इनाम, असीमित मैप', '每周或每年 — 双倍奖励、无限地图', 'שבועי או שנתי — פי 2 פרסים, מפות ללא הגבלה', 'أسبوعي أو سنوي — مكافآت 2x، خرائط غير محدودة'],
  'store.conquerorActive': ['Your Conqueror is active', 'Tu Conquistador está activo', 'Votre Conquérant est actif', 'आपका Conqueror सक्रिय है', '你的征服者已激活', 'הכובש שלך פעיל', 'الفاتح لديك نشط'],
  'store.restore': ['Restore Purchases','Restaurar compras','Restaurer les achats','खरीद पुनर्स्थापित करें','恢复购买','שחזר רכישות','استعادة المشتريات'],
  'store.restored': ['Purchases restored','Compras restauradas','Achats restaurés','खरीद पुनर्स्थापित हो गई','购买已恢复','הרכישות שוחזרו','تمت استعادة المشتريات'],
  'premium.renewalNote': ['Subscriptions auto-renew weekly or yearly until cancelled in your App Store / Google Play account settings.','Las suscripciones se renuevan automáticamente cada semana o año hasta que las canceles en los ajustes de App Store / Google Play.','Les abonnements se renouvellent automatiquement chaque semaine ou année jusqu’à annulation dans les réglages App Store / Google Play.','सदस्यताएं App Store / Google Play सेटिंग में रद्द करने तक साप्ताहिक या वार्षिक रूप से अपने-आप नवीनीकृत होती हैं।','订阅将按周或按年自动续订，直至你在 App Store / Google Play 账户设置中取消。','המנויים מתחדשים אוטומטית מדי שבוע או שנה עד לביטול בהגדרות החשבון ב-App Store / Google Play.','تتجدد الاشتراكات تلقائيًا أسبوعيًا أو سنويًا حتى تلغيها من إعدادات حسابك في App Store / Google Play.'],
  'store.view': ['View', 'Ver', 'Voir', 'देखें', '查看', 'הצג', 'عرض'],
};
for (const k of Object.keys(T)) if (!['store.restore','store.restored','premium.renewalNote'].includes(k)) delete T[k];
const K = {};
for (const [k, v] of Object.entries(T)) { K[k] = {}; L.forEach((l, i) => { K[k][l] = v[i]; }); }
const block = `{\r\n  const K: Record<string, Record<string, string>> = ${JSON.stringify(K)};\r\n  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {\r\n    const parts = path.split(".");\r\n    let o: any = translations[loc];\r\n    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});\r\n    o[parts[parts.length - 1]] = v;\r\n  }\r\n}\r\n`;
const f = 'app/lib/locales/strings.ts';
let s = fs.readFileSync(f, 'utf8');
if (s.includes('"store.restored"')) { console.log('already appended'); process.exit(0); }
if (!s.endsWith('\n')) s += '\r\n';
fs.writeFileSync(f, s + block);
console.log('ok', Object.keys(T).length);
