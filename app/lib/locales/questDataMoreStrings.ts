// Titles + descriptions of the 24 Quests added with the Passport / Wonders / Gem Hunt / Daily Challenge / Compass / Map Maker update
// (app/lib/achievementsData.ts, migration 20261205000000). Registered by i18n.ts into questData.<id>.{title,desc} for every locale.
import { translations } from './strings';

type Kind = 'stamps' | 'wonders' | 'hunt' | 'dcStreak' | 'dcCorrect' | 'bulls' | 'ace' | 'perf' | 'plays' | 'level';
// id, kind, number used in the description (same order as the title lists below)
const Q: [string, Kind, number][] = [
  ['stamp_1', 'stamps', 1], ['stamp_5', 'stamps', 5], ['stamp_15', 'stamps', 15], ['stamp_40', 'stamps', 40],
  ['wonder_1', 'wonders', 1], ['wonder_3', 'wonders', 3], ['wonder_6', 'wonders', 6], ['wonder_10', 'wonders', 10],
  ['hunt_1', 'hunt', 1], ['hunt_5', 'hunt', 5], ['hunt_15', 'hunt', 15], ['hunt_30', 'hunt', 30],
  ['dc_streak_7', 'dcStreak', 7], ['dc_streak_30', 'dcStreak', 30], ['dc_correct_100', 'dcCorrect', 100],
  ['compass_bull_20', 'bulls', 20], ['compass_bull_50', 'bulls', 50], ['compass_triple', 'ace', 3],
  ['draw_perf_20', 'perf', 20], ['draw_perf_50', 'perf', 50], ['draw_plays_50', 'plays', 50],
  ['level_400', 'level', 400], ['level_500', 'level', 500], ['level_600', 'level', 600],
];

type D = Record<Kind, (n: number) => string>;
const L: Record<string, { titles: string[]; d: D }> = {
  en: {
    titles: ['First Stamp', 'Frequent Flyer', 'Seasoned Traveler', 'Passport Full', 'Brush of Wonder', 'Wonder Painter', 'Wonder Curator', 'Wonder Master',
      'Gem Hunter', 'Gem Seeker', 'Gem Hoarder', 'Gem Legend', 'Week Warrior', 'Habit Formed', 'Daily Scholar', 'Sharpshooter', 'True North', 'Perfect Bearing',
      'Steady Hand', 'Master Cartographer', 'Map Maker Regular', 'Realm Breaker', 'Titan of Knowledge', 'The Last Horizon'],
    d: {
      stamps: (n) => (n === 1 ? 'Collect 1 Passport stamp.' : `Collect ${n} Passport stamps.`),
      wonders: (n) => (n === 1 ? 'Complete 1 Wonder.' : n === 10 ? 'Complete all 10 Wonders.' : `Complete ${n} Wonders.`),
      hunt: (n) => (n === 1 ? 'Win 1 Gem Hunt.' : `Win ${n} Gem Hunts.`),
      dcStreak: (n) => `Reach a ${n}-day Daily Challenge streak.`,
      dcCorrect: (n) => `Answer ${n} Daily Challenge questions correctly.`,
      bulls: (n) => `Hit ${n} bullseyes in Compass.`,
      ace: () => 'Hit 3 bullseyes in a single Compass quiz.',
      perf: (n) => `Draw ${n} Perfect borders in Map Maker.`,
      plays: (n) => `Play ${n} Map Maker quizzes.`,
      level: (n) => `Reach Level ${n}.`,
    },
  },
  es: {
    titles: ['Primer sello', 'Viajero frecuente', 'Viajero experimentado', 'Pasaporte lleno', 'Pincelada de asombro', 'Pintor de maravillas', 'Curador de maravillas', 'Maestro de maravillas',
      'Cazador de gemas', 'Buscador de gemas', 'Acumulador de gemas', 'Leyenda de gemas', 'Guerrero semanal', 'Hábito formado', 'Erudito diario', 'Tirador certero', 'Norte verdadero', 'Rumbo perfecto',
      'Pulso firme', 'Maestro cartógrafo', 'Habitual del Creador de Mapas', 'Rompe-reinos', 'Titán del saber', 'El último horizonte'],
    d: {
      stamps: (n) => (n === 1 ? 'Consigue 1 sello del Pasaporte.' : `Consigue ${n} sellos del Pasaporte.`),
      wonders: (n) => (n === 1 ? 'Completa 1 Maravilla.' : n === 10 ? 'Completa las 10 Maravillas.' : `Completa ${n} Maravillas.`),
      hunt: (n) => (n === 1 ? 'Gana 1 Caza de gemas.' : `Gana ${n} Cazas de gemas.`),
      dcStreak: (n) => `Alcanza una racha de ${n} días en el Desafío diario.`,
      dcCorrect: (n) => `Acierta ${n} preguntas del Desafío diario.`,
      bulls: (n) => `Da en la diana ${n} veces en Brújula.`,
      ace: () => 'Da en la diana 3 veces en un solo quiz de Brújula.',
      perf: (n) => `Dibuja ${n} fronteras Perfectas en Creador de Mapas.`,
      plays: (n) => `Juega ${n} quizzes de Creador de Mapas.`,
      level: (n) => `Alcanza el Nivel ${n}.`,
    },
  },
  fr: {
    titles: ['Premier tampon', 'Voyageur assidu', 'Voyageur aguerri', 'Passeport complet', 'Coup de pinceau', 'Peintre de merveilles', 'Conservateur de merveilles', 'Maître des merveilles',
      'Chasseur de gemmes', 'Chercheur de gemmes', 'Accumulateur de gemmes', 'Légende des gemmes', 'Guerrier de la semaine', 'Habitude acquise', 'Érudit du jour', 'Tireur d’élite', 'Vrai nord', 'Cap parfait',
      'Main sûre', 'Maître cartographe', 'Habitué du Cartographe', 'Briseur de royaumes', 'Titan du savoir', 'Le dernier horizon'],
    d: {
      stamps: (n) => (n === 1 ? 'Obtenez 1 tampon du Passeport.' : `Obtenez ${n} tampons du Passeport.`),
      wonders: (n) => (n === 1 ? 'Terminez 1 Merveille.' : n === 10 ? 'Terminez les 10 Merveilles.' : `Terminez ${n} Merveilles.`),
      hunt: (n) => (n === 1 ? 'Gagnez 1 Chasse aux gemmes.' : `Gagnez ${n} Chasses aux gemmes.`),
      dcStreak: (n) => `Atteignez une série de ${n} jours au Défi quotidien.`,
      dcCorrect: (n) => `Répondez juste à ${n} questions du Défi quotidien.`,
      bulls: (n) => `Faites ${n} mille dans Boussole.`,
      ace: () => 'Faites 3 mille dans un seul quiz Boussole.',
      perf: (n) => `Tracez ${n} frontières Parfaites dans Cartographe.`,
      plays: (n) => `Jouez à ${n} quiz Cartographe.`,
      level: (n) => `Atteignez le Niveau ${n}.`,
    },
  },
  hi: {
    titles: ['पहला स्टैम्प', 'बार-बार यात्री', 'अनुभवी यात्री', 'भरा पासपोर्ट', 'अजूबे की पहली कूची', 'अजूबों का चित्रकार', 'अजूबों का संरक्षक', 'अजूबों का महारथी',
      'रत्न शिकारी', 'रत्न खोजी', 'रत्न संग्राहक', 'रत्न किंवदंती', 'हफ़्ते का योद्धा', 'आदत बन गई', 'दैनिक विद्वान', 'अचूक निशानेबाज़', 'सच्चा उत्तर', 'सटीक दिशा',
      'स्थिर हाथ', 'महान मानचित्रकार', 'मानचित्रकार के नियमित', 'साम्राज्य भेदक', 'ज्ञान का टाइटन', 'अंतिम क्षितिज'],
    d: {
      stamps: (n) => `पासपोर्ट के ${n} स्टैम्प पाएँ।`,
      wonders: (n) => (n === 10 ? 'सभी 10 अजूबे पूरे करें।' : `${n} अजूबे पूरे करें।`),
      hunt: (n) => `${n} रत्न की खोज जीतें।`,
      dcStreak: (n) => `दैनिक चुनौती में ${n} दिन की लकीर बनाएँ।`,
      dcCorrect: (n) => `दैनिक चुनौती के ${n} प्रश्न सही करें।`,
      bulls: (n) => `कम्पास में ${n} बुल्सआई लगाएँ।`,
      ace: () => 'एक ही कम्पास क्विज़ में 3 बुल्सआई लगाएँ।',
      perf: (n) => `मानचित्रकार में ${n} परफेक्ट सीमाएँ बनाएँ।`,
      plays: (n) => `${n} मानचित्रकार क्विज़ खेलें।`,
      level: (n) => `स्तर ${n} तक पहुँचें।`,
    },
  },
  'zh-Hans': {
    titles: ['第一枚印章', '常飞旅客', '资深旅行家', '护照集满', '奇迹初笔', '奇迹画师', '奇迹策展人', '奇迹大师',
      '宝石猎人', '宝石探寻者', '宝石囤积者', '宝石传奇', '本周勇士', '习惯养成', '每日学者', '神射手', '真北', '完美方位',
      '稳健之手', '制图大师', '制图师常客', '破界者', '知识泰坦', '最后的地平线'],
    d: {
      stamps: (n) => `收集 ${n} 枚护照印章。`,
      wonders: (n) => (n === 10 ? '完成全部 10 个奇迹。' : `完成 ${n} 个奇迹。`),
      hunt: (n) => `赢得 ${n} 次宝石大搜寻。`,
      dcStreak: (n) => `每日挑战连续 ${n} 天。`,
      dcCorrect: (n) => `答对 ${n} 道每日挑战题。`,
      bulls: (n) => `在指南针中命中 ${n} 次靶心。`,
      ace: () => '在一场指南针测验中命中 3 次靶心。',
      perf: (n) => `在制图师中画出 ${n} 条完美边界。`,
      plays: (n) => `玩 ${n} 场制图师测验。`,
      level: (n) => `达到等级${n}。`,
    },
  },
  he: {
    titles: ['חותמת ראשונה', 'טייס מתמיד', 'מטייל ותיק', 'דרכון מלא', 'משיכת מכחול ראשונה', 'צייר הפלאים', 'אוצר הפלאים', 'אדון הפלאים',
      'צייד אבני חן', 'מחפש אבני חן', 'אוגר אבני חן', 'אגדת אבני החן', 'לוחם השבוע', 'הרגל נקבע', 'חוקר יומי', 'צלף', 'צפון אמיתי', 'כיוון מושלם',
      'יד יציבה', 'קרטוגרף ראשי', 'מבקר קבוע ביוצר מפות', 'שובר ממלכות', 'טיטאן הידע', 'האופק האחרון'],
    d: {
      stamps: (n) => (n === 1 ? 'אספו חותמת דרכון אחת.' : `אספו ${n} חותמות דרכון.`),
      wonders: (n) => (n === 1 ? 'השלימו פלא אחד.' : n === 10 ? 'השלימו את כל 10 הפלאים.' : `השלימו ${n} פלאים.`),
      hunt: (n) => (n === 1 ? 'נצחו בציד אבני חן אחד.' : `נצחו ב-${n} ציודי אבני חן.`),
      dcStreak: (n) => `הגיעו לרצף של ${n} ימים באתגר היומי.`,
      dcCorrect: (n) => `ענו נכון על ${n} שאלות באתגר היומי.`,
      bulls: (n) => `פגעו ב-${n} בולסאיי במצפן.`,
      ace: () => 'פגעו ב-3 בולסאיי בחידון מצפן אחד.',
      perf: (n) => `שרטטו ${n} גבולות מושלמים ביוצר מפות.`,
      plays: (n) => `שחקו ${n} חידוני יוצר מפות.`,
      level: (n) => `הגיעו לרמה ${n}.`,
    },
  },
  ar: {
    titles: ['الختم الأول', 'مسافر دائم', 'مسافر مخضرم', 'جواز ممتلئ', 'ريشة العجائب', 'رسام العجائب', 'أمين العجائب', 'سيد العجائب',
      'صائد الجواهر', 'باحث عن الجواهر', 'جامع الجواهر', 'أسطورة الجواهر', 'محارب الأسبوع', 'عادة راسخة', 'عالم اليوم', 'القناص', 'الشمال الحقيقي', 'اتجاه مثالي',
      'يد ثابتة', 'كبير راسمي الخرائط', 'زبون صانع الخرائط', 'كاسر الممالك', 'عملاق المعرفة', 'الأفق الأخير'],
    d: {
      stamps: (n) => (n === 1 ? 'اجمع ختمًا واحدًا في جواز السفر.' : `اجمع ${n} أختام في جواز السفر.`),
      wonders: (n) => (n === 1 ? 'أكمل عجيبة واحدة.' : n === 10 ? 'أكمل العجائب العشر.' : `أكمل ${n} عجائب.`),
      hunt: (n) => (n === 1 ? 'اربح صيد جواهر واحدًا.' : `اربح ${n} من صيد الجواهر.`),
      dcStreak: (n) => `حقق سلسلة ${n} يومًا في التحدي اليومي.`,
      dcCorrect: (n) => `أجب بشكل صحيح عن ${n} سؤالاً في التحدي اليومي.`,
      bulls: (n) => `أصب المركز ${n} مرات في البوصلة.`,
      ace: () => 'أصب المركز 3 مرات في اختبار بوصلة واحد.',
      perf: (n) => `ارسم ${n} حدود مثالية في صانع الخرائط.`,
      plays: (n) => `العب ${n} اختبارات صانع الخرائط.`,
      level: (n) => `ابلغ المستوى ${n}.`,
    },
  },
};

for (const locale of Object.keys(L)) {
  const tr = translations[locale] as any;
  if (!tr) continue;
  tr.questData = tr.questData ?? {};
  Q.forEach(([id, kind, n], i) => { tr.questData[id] = { title: L[locale].titles[i], desc: L[locale].d[kind](n) }; });
}

// Section names of the Quests tab (achievements.sec.<key>)
const SEC: Record<string, Record<string, string>> = {
  en: { levels: 'Levels', territory: 'Territory', continents: 'Continents', quizzes: 'Quizzes', passport: 'Passport', collection: 'Collection', endgame: 'Endgame', wonders: 'Wonders & Gems', highLevels: 'High Levels' },
  es: { levels: 'Niveles', territory: 'Territorio', continents: 'Continentes', quizzes: 'Quizzes', passport: 'Pasaporte', collection: 'Colección', endgame: 'Fase final', wonders: 'Maravillas y gemas', highLevels: 'Niveles altos' },
  fr: { levels: 'Niveaux', territory: 'Territoire', continents: 'Continents', quizzes: 'Quiz', passport: 'Passeport', collection: 'Collection', endgame: 'Fin de partie', wonders: 'Merveilles et gemmes', highLevels: 'Hauts niveaux' },
  hi: { levels: 'स्तर', territory: 'क्षेत्र', continents: 'महाद्वीप', quizzes: 'क्विज़', passport: 'पासपोर्ट', collection: 'संग्रह', endgame: 'अंतिम चरण', wonders: 'अजूबे और रत्न', highLevels: 'उच्च स्तर' },
  'zh-Hans': { levels: '等级', territory: '领土', continents: '大洲', quizzes: '测验', passport: '护照', collection: '收藏', endgame: '终局', wonders: '奇迹与宝石', highLevels: '高等级' },
  he: { levels: 'רמות', territory: 'שטחים', continents: 'יבשות', quizzes: 'חידונים', passport: 'דרכון', collection: 'אוסף', endgame: 'שלב הסיום', wonders: 'פלאים ואבני חן', highLevels: 'רמות גבוהות' },
  ar: { levels: 'المستويات', territory: 'الأراضي', continents: 'القارات', quizzes: 'الاختبارات', passport: 'جواز السفر', collection: 'المجموعة', endgame: 'المرحلة الأخيرة', wonders: 'العجائب والجواهر', highLevels: 'المستويات العليا' },
};
for (const locale of Object.keys(SEC)) {
  const tr = translations[locale] as any;
  if (!tr) continue;
  tr.achievements = tr.achievements ?? {};
  tr.achievements.sec = SEC[locale];
}

// Purchase pop-ups now point to Passport > Collection (the Shop has no Owned page any more)
const COLL: Record<string, { equip: string; open: string; reward: string }> = {
  en: { equip: 'Equip it in Passport → Collection.', open: 'Open Collection', reward: 'Unlocked! Equip it in Passport → Collection.' },
  es: { equip: 'Equípalo en Pasaporte → Colección.', open: 'Abrir Colección', reward: '¡Desbloqueado! Equípalo en Pasaporte → Colección.' },
  fr: { equip: 'Équipez-le dans Passeport → Collection.', open: 'Ouvrir la Collection', reward: 'Débloqué ! Équipez-le dans Passeport → Collection.' },
  hi: { equip: 'इसे पासपोर्ट → संग्रह में लगाएँ।', open: 'संग्रह खोलें', reward: 'अनलॉक हुआ! इसे पासपोर्ट → संग्रह में लगाएँ।' },
  'zh-Hans': { equip: '请在“护照 → 收藏”中装备。', open: '打开收藏', reward: '已解锁！请在“护照 → 收藏”中装备。' },
  he: { equip: 'צייד אותו בדרכון ← אוסף.', open: 'פתח את האוסף', reward: 'נפתח! צייד אותו בדרכון ← אוסף.' },
  ar: { equip: 'جهّزه من جواز السفر ← المجموعة.', open: 'افتح المجموعة', reward: 'تم الفتح! جهّزه من جواز السفر ← المجموعة.' },
};
for (const locale of Object.keys(COLL)) {
  const tr = translations[locale] as any;
  if (!tr) continue;
  tr.shop = { ...(tr.shop ?? {}), equipInCollection: COLL[locale].equip, goToCollection: COLL[locale].open };
  tr.dailyChest = { ...(tr.dailyChest ?? {}), rewardAvatar: COLL[locale].reward };
}
