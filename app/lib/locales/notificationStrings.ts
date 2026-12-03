// Notification permission copy (Feature 11) for every supported locale. Registered by i18n.ts like weeklyStrings.ts.
import { translations } from './strings';

const N: Record<string, { promptTitle: string; promptBody: string; notNow: string; enable: string }> = {
  en: { promptTitle: 'Never miss a challenge', promptBody: 'Get a nudge when the Weekly Challenge starts, results are in, or a double-rewards day begins. You can change this anytime.', notNow: 'Not now', enable: 'Turn on' },
  es: { promptTitle: 'No te pierdas ningún reto', promptBody: 'Te avisamos cuando empieza el Reto Semanal, salen los resultados o llega un día de recompensas dobles. Puedes cambiarlo cuando quieras.', notNow: 'Ahora no', enable: 'Activar' },
  fr: { promptTitle: 'Ne manquez aucun défi', promptBody: 'Soyez prévenu au début du Défi hebdo, à la publication des résultats ou lors d\'un jour de récompenses doubles. Modifiable à tout moment.', notNow: 'Plus tard', enable: 'Activer' },
  hi: { promptTitle: 'कोई चुनौती न छूटे', promptBody: 'साप्ताहिक चुनौती शुरू होने, नतीजे आने या दोगुने इनाम वाले दिन की सूचना पाएँ। आप इसे कभी भी बदल सकते हैं।', notNow: 'अभी नहीं', enable: 'चालू करें' },
  'zh-Hans': { promptTitle: '不错过任何挑战', promptBody: '每周挑战开始、结果公布或双倍奖励日到来时通知你。可随时更改。', notNow: '以后再说', enable: '开启' },
  he: { promptTitle: 'לא מפספסים אתגר', promptBody: 'נעדכן אותך כשהאתגר השבועי מתחיל, כשהתוצאות מוכנות או ביום פרסים כפולים. אפשר לשנות בכל עת.', notNow: 'לא עכשיו', enable: 'הפעל' },
  ar: { promptTitle: 'لا تفوّت أي تحدٍّ', promptBody: 'سننبّهك عند بدء التحدي الأسبوعي أو صدور النتائج أو بدء يوم المكافآت المضاعفة. يمكنك التغيير في أي وقت.', notNow: 'ليس الآن', enable: 'تفعيل' },
};

for (const [loc, d] of Object.entries(N)) (translations[loc] as any).notifications = d;

// Settings screen (sound + notification switches)
const S: Record<string, Record<string, string>> = {
  en: { title: 'Settings', sound: 'Sound', soundEffects: 'Sound effects', volume: 'Volume', notifications: 'Notifications', openSystemSettings: 'Open system settings', cat_weekly: 'Weekly Challenge', cat_events: 'Events & sales', cat_daily: 'Daily Challenge', cat_announcements: 'News & announcements', quietHours: 'We never notify you between 22:00 and 08:00, and send at most 2 a day.' },
  es: { title: 'Ajustes', sound: 'Sonido', soundEffects: 'Efectos de sonido', volume: 'Volumen', notifications: 'Notificaciones', openSystemSettings: 'Abrir ajustes del sistema', cat_weekly: 'Reto Semanal', cat_events: 'Eventos y ofertas', cat_daily: 'Reto Diario', cat_announcements: 'Novedades y anuncios', quietHours: 'Nunca te avisamos entre las 22:00 y las 08:00, y enviamos como máximo 2 al día.' },
  fr: { title: 'Réglages', sound: 'Son', soundEffects: 'Effets sonores', volume: 'Volume', notifications: 'Notifications', openSystemSettings: 'Ouvrir les réglages système', cat_weekly: 'Défi hebdo', cat_events: 'Événements et soldes', cat_daily: 'Défi du jour', cat_announcements: 'Actualités et annonces', quietHours: 'Aucune notification entre 22h00 et 08h00, et 2 par jour maximum.' },
  hi: { title: 'सेटिंग्स', sound: 'ध्वनि', soundEffects: 'ध्वनि प्रभाव', volume: 'वॉल्यूम', notifications: 'सूचनाएँ', openSystemSettings: 'सिस्टम सेटिंग्स खोलें', cat_weekly: 'साप्ताहिक चुनौती', cat_events: 'इवेंट और सेल', cat_daily: 'दैनिक चुनौती', cat_announcements: 'समाचार और घोषणाएँ', quietHours: 'हम रात 22:00 से सुबह 08:00 के बीच सूचना नहीं भेजते, और दिन में अधिकतम 2 भेजते हैं।' },
  'zh-Hans': { title: '设置', sound: '声音', soundEffects: '音效', volume: '音量', notifications: '通知', openSystemSettings: '打开系统设置', cat_weekly: '每周挑战', cat_events: '活动与促销', cat_daily: '每日挑战', cat_announcements: '新闻与公告', quietHours: '22:00 至 08:00 不会打扰你，每天最多 2 条。' },
  he: { title: 'הגדרות', sound: 'צליל', soundEffects: 'אפקטים קוליים', volume: 'עוצמה', notifications: 'התראות', openSystemSettings: 'פתח הגדרות מערכת', cat_weekly: 'אתגר שבועי', cat_events: 'אירועים ומבצעים', cat_daily: 'אתגר יומי', cat_announcements: 'חדשות והודעות', quietHours: 'לא נשלח התראות בין 22:00 ל-08:00, ולכל היותר 2 ביום.' },
  ar: { title: 'الإعدادات', sound: 'الصوت', soundEffects: 'المؤثرات الصوتية', volume: 'مستوى الصوت', notifications: 'الإشعارات', openSystemSettings: 'فتح إعدادات النظام', cat_weekly: 'التحدي الأسبوعي', cat_events: 'الفعاليات والعروض', cat_daily: 'التحدي اليومي', cat_announcements: 'الأخبار والإعلانات', quietHours: 'لن نرسل إشعارات بين 22:00 و08:00، وبحد أقصى 2 يوميًا.' },
};
for (const [loc, d] of Object.entries(S)) (translations[loc] as any).settings = d;

// Mascot card buttons
const M: Record<string, { go: string; later: string }> = {
  en: { go: "Let's go", later: 'Later' }, es: { go: 'Vamos', later: 'Luego' }, fr: { go: "C'est parti", later: 'Plus tard' },
  hi: { go: 'चलिए', later: 'बाद में' }, 'zh-Hans': { go: '出发', later: '稍后' }, he: { go: 'יאללה', later: 'אחר כך' }, ar: { go: 'هيا بنا', later: 'لاحقًا' },
};
for (const [loc, d] of Object.entries(M)) Object.assign((translations[loc] as any).notifications, d);

// Permission explainer, in Pip's voice
const P: Record<string, { promptTitle: string; promptBody: string }> = {
  en: { promptTitle: 'Let Pip nudge you', promptBody: "I'll tell you when the Weekly Challenge starts, results are in, or rewards double. Promise: no spam, never at night." },
  es: { promptTitle: 'Deja que Pip te avise', promptBody: 'Te diré cuándo empieza el Reto Semanal, salen los resultados o se doblan las recompensas. Prometido: sin spam y nunca de noche.' },
  fr: { promptTitle: 'Laissez Pip vous prévenir', promptBody: 'Je vous préviens quand le Défi hebdo démarre, que les résultats tombent ou que les récompenses doublent. Promis : pas de spam, jamais la nuit.' },
  hi: { promptTitle: 'पिप को याद दिलाने दो', promptBody: 'साप्ताहिक चुनौती शुरू होने, नतीजे आने या इनाम दोगुने होने पर मैं बता दूँगा। वादा: कोई स्पैम नहीं, रात में कभी नहीं।' },
  'zh-Hans': { promptTitle: '让 Pip 提醒你', promptBody: '每周挑战开始、结果公布或奖励翻倍时我会告诉你。保证不打扰：不发垃圾通知，夜里绝不发。' },
  he: { promptTitle: 'תנו לפיפ לעדכן אתכם', promptBody: 'אגיד לכם כשהאתגר השבועי מתחיל, כשהתוצאות מוכנות או כשהפרסים מוכפלים. הבטחה: בלי ספאם ובלי הודעות בלילה.' },
  ar: { promptTitle: 'دع بيب يُنبّهك', promptBody: 'سأخبرك عندما يبدأ التحدي الأسبوعي أو تصدر النتائج أو تتضاعف المكافآت. وعد: لا إزعاج ولا رسائل ليلًا.' },
};
for (const [loc, d] of Object.entries(P)) Object.assign((translations[loc] as any).notifications, d);
