// Settings screen strings (sound controls only; notifications were dropped), registered by i18n.ts.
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
  const K: Record<string, Record<string, string>> = {"settings.adPrivacy":{"en":"Ad privacy options","es":"Opciones de privacidad de anuncios","fr":"Options de confidentialité des pubs","hi":"विज्ञापन गोपनीयता विकल्प","zh-Hans":"广告隐私选项","he":"אפשרויות פרטיות לפרסומות","ar":"خيارات خصوصية الإعلانات"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
