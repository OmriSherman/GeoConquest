// Settings screen strings (sound, account, website reward), registered by i18n.ts.
import { translations } from './strings';

// Settings screen
const S: Record<string, Record<string, string>> = {
  en: { title: 'Settings', sound: 'Sound', soundEffects: 'Sound effects', volume: 'Volume', account: 'Account' },
  es: { title: 'Ajustes', sound: 'Sonido', soundEffects: 'Efectos de sonido', volume: 'Volumen', account: 'Cuenta' },
  fr: { title: 'Réglages', sound: 'Son', soundEffects: 'Effets sonores', volume: 'Volume', account: 'Compte' },
  hi: { title: 'सेटिंग्स', sound: 'ध्वनि', soundEffects: 'ध्वनि प्रभाव', volume: 'वॉल्यूम', account: 'खाता' },
  'zh-Hans': { title: '设置', sound: '声音', soundEffects: '音效', volume: '音量', account: '账户' },
  he: { title: 'הגדרות', sound: 'צליל', soundEffects: 'אפקטים קוליים', volume: 'עוצמה', account: 'חשבון' },
  ar: { title: 'الإعدادات', sound: 'الصوت', soundEffects: 'المؤثرات الصوتية', volume: 'مستوى الصوت', account: 'الحساب' },
};
for (const [loc, d] of Object.entries(S)) (translations[loc] as any).settings = d;
{
  const K: Record<string, Record<string, string>> = {"settings.adPrivacy":{"en":"Ad privacy options","es":"Opciones de privacidad de anuncios","fr":"Options de confidentialité des pubs","hi":"विज्ञापन गोपनीयता विकल्प","zh-Hans":"广告隐私选项","he":"אפשרויות פרטיות לפרסומות","ar":"خيارات خصوصية الإعلانات"},"reward.title": {"en": "Website reward", "es": "Recompensa de la web", "fr": "Récompense du site", "hi": "वेबसाइट इनाम", "zh-Hans": "网站奖励", "he": "פרס מהאתר", "ar": "مكافأة الموقع"}, "reward.hint": {"en": "Finished a quiz on playgeoconquest.com? Enter your code for bonus gold (once per account).", "es": "¿Terminaste un quiz en playgeoconquest.com? Introduce tu código para ganar oro extra (una vez por cuenta).", "fr": "Vous avez fini un quiz sur playgeoconquest.com ? Entrez votre code pour de l'or bonus (une fois par compte).", "hi": "playgeoconquest.com पर क्विज़ पूरा किया? बोनस सोने के लिए अपना कोड डालें (हर खाते में एक बार)।", "zh-Hans": "在 playgeoconquest.com 完成了测验？输入你的代码领取额外金币（每个账户限一次）。", "he": "סיימת חידון ב-playgeoconquest.com? הזן את הקוד שלך לקבלת זהב בונוס (פעם אחת לחשבון).", "ar": "أنهيت اختبارًا على playgeoconquest.com؟ أدخل رمزك لتحصل على ذهب إضافي (مرة واحدة لكل حساب)."}, "reward.redeem": {"en": "Redeem", "es": "Canjear", "fr": "Utiliser", "hi": "भुनाएं", "zh-Hans": "兑换", "he": "מימוש", "ar": "استبدال"}, "reward.successTitle": {"en": "Reward claimed!", "es": "¡Recompensa obtenida!", "fr": "Récompense obtenue !", "hi": "इनाम मिल गया!", "zh-Hans": "奖励已领取！", "he": "הפרס התקבל!", "ar": "تم استلام المكافأة!"}, "reward.success": {"en": "+%{n} gold added to your balance.", "es": "+%{n} de oro añadido a tu saldo.", "fr": "+%{n} or ajouté à votre solde.", "hi": "+%{n} सोना आपके बैलेंस में जोड़ा गया।", "zh-Hans": "已向你的余额添加 %{n} 金币。", "he": "נוספו %{n} זהב ליתרה שלך.", "ar": "تمت إضافة %{n} ذهب إلى رصيدك."}, "reward.already": {"en": "You've already redeemed a website reward on this account.", "es": "Ya canjeaste una recompensa de la web en esta cuenta.", "fr": "Vous avez déjà utilisé une récompense du site sur ce compte.", "hi": "आप इस खाते पर पहले ही वेबसाइट इनाम भुना चुके हैं।", "zh-Hans": "此账户已兑换过网站奖励。", "he": "כבר מימשת פרס מהאתר בחשבון הזה.", "ar": "لقد استبدلت مكافأة الموقع مسبقًا على هذا الحساب."}, "reward.invalid": {"en": "That code isn't valid. It looks like WEB-XXXX.", "es": "Ese código no es válido. Tiene el formato WEB-XXXX.", "fr": "Ce code n'est pas valide. Il ressemble à WEB-XXXX.", "hi": "यह कोड मान्य नहीं है। यह WEB-XXXX जैसा दिखता है।", "zh-Hans": "该代码无效。格式应为 WEB-XXXX。", "he": "הקוד אינו תקין. הוא נראה כך: WEB-XXXX.", "ar": "هذا الرمز غير صالح. يبدو هكذا: WEB-XXXX."}, "reward.failed": {"en": "Couldn't redeem the code. Check your connection and try again.", "es": "No se pudo canjear el código. Revisa tu conexión e inténtalo de nuevo.", "fr": "Impossible d'utiliser le code. Vérifiez votre connexion et réessayez.", "hi": "कोड नहीं भुनाया जा सका। अपना कनेक्शन जांचें और फिर कोशिश करें।", "zh-Hans": "无法兑换代码。请检查网络后重试。", "he": "לא ניתן לממש את הקוד. בדוק את החיבור ונסה שוב.", "ar": "تعذّر استبدال الرمز. تحقق من اتصالك وحاول مرة أخرى."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
