// Daily Challenge copy for every supported locale. Registered by i18n.ts (mutates the shared catalog).
import { translations } from './strings';

const S: Record<string, Record<string, any>> = {
  en: {
    title: 'Daily Challenge', subtitle: 'Three questions. One guess each. The same for everyone.', play: 'Play', resume: 'Continue',
    results: 'See results', progress: '%{n}/3 done', streak: '%{n}-day streak', resetsIn: 'New challenge in %{time}', doneToday: 'Done for today',
    palette: 'Palette', zoom: 'Zoom', neighbours: 'Neighbours',
    askPalette: 'Which country has a flag with these colours?', askZoom: 'Which country is this border from?', askNeighbours: 'Which country borders all of these?',
    typeCountry: 'Type a country…', lockIn: 'Lock in answer', pickFromList: 'Pick a country from the list so your one guess counts.',
    timeUp: "Time's up!", correct: 'Correct!', wrong: 'Not quite', answerWas: 'The answer was %{name}', next: 'Next question', finish: 'See results',
    summaryTitle: 'Challenge complete', perfect: 'Perfect day! Bonus: +%{n} ticket', share: 'Share result', loadError: 'Could not load the Daily Challenge.',
    retry: 'Retry', other: 'Other', oneGuess: 'One guess per question', secondsLeft: '%{n}s', questionOf: 'Question %{n} of 3',
    ready: 'Ready?', start: 'Start', reward: '+%{gold} gold · +%{xp} XP', conquerorNote: 'Conqueror 2× rewards included',
  },
  es: {
    title: 'Desafío diario', subtitle: 'Tres preguntas. Un solo intento cada una. Igual para todos.', play: 'Jugar', resume: 'Continuar',
    results: 'Ver resultados', progress: '%{n}/3 hechas', streak: 'Racha de %{n} días', resetsIn: 'Nuevo desafío en %{time}', doneToday: 'Completado por hoy',
    palette: 'Paleta', zoom: 'Zoom', neighbours: 'Vecinos',
    askPalette: '¿Qué país tiene una bandera con estos colores?', askZoom: '¿De qué país es esta frontera?', askNeighbours: '¿Qué país limita con todos estos?',
    typeCountry: 'Escribe un país…', lockIn: 'Confirmar respuesta', pickFromList: 'Elige un país de la lista para que tu único intento cuente.',
    timeUp: '¡Se acabó el tiempo!', correct: '¡Correcto!', wrong: 'No exactamente', answerWas: 'La respuesta era %{name}', next: 'Siguiente pregunta', finish: 'Ver resultados',
    summaryTitle: 'Desafío completado', perfect: '¡Día perfecto! Bonus: +%{n} billete', share: 'Compartir resultado', loadError: 'No se pudo cargar el Desafío diario.',
    retry: 'Reintentar', other: 'Otro', oneGuess: 'Un intento por pregunta', secondsLeft: '%{n}s', questionOf: 'Pregunta %{n} de 3',
    ready: '¿Listo?', start: 'Empezar', reward: '+%{gold} de oro · +%{xp} XP', conquerorNote: 'Incluye recompensas ×2 de Conquistador',
  },
  fr: {
    title: 'Défi quotidien', subtitle: 'Trois questions. Un seul essai chacune. Les mêmes pour tous.', play: 'Jouer', resume: 'Continuer',
    results: 'Voir les résultats', progress: '%{n}/3 faites', streak: 'Série de %{n} jours', resetsIn: 'Nouveau défi dans %{time}', doneToday: 'Terminé pour aujourd’hui',
    palette: 'Palette', zoom: 'Zoom', neighbours: 'Voisins',
    askPalette: 'Quel pays a un drapeau avec ces couleurs ?', askZoom: 'De quel pays est cette frontière ?', askNeighbours: 'Quel pays borde tous ceux-ci ?',
    typeCountry: 'Tapez un pays…', lockIn: 'Valider la réponse', pickFromList: 'Choisissez un pays dans la liste pour que votre essai unique compte.',
    timeUp: 'Temps écoulé !', correct: 'Correct !', wrong: 'Pas tout à fait', answerWas: 'La réponse était %{name}', next: 'Question suivante', finish: 'Voir les résultats',
    summaryTitle: 'Défi terminé', perfect: 'Journée parfaite ! Bonus : +%{n} ticket', share: 'Partager le résultat', loadError: 'Impossible de charger le Défi quotidien.',
    retry: 'Réessayer', other: 'Autre', oneGuess: 'Un seul essai par question', secondsLeft: '%{n} s', questionOf: 'Question %{n} sur 3',
    ready: 'Prêt ?', start: 'Commencer', reward: '+%{gold} or · +%{xp} XP', conquerorNote: 'Récompenses Conquérant ×2 incluses',
  },
  hi: {
    title: 'दैनिक चुनौती', subtitle: 'तीन प्रश्न। हर एक पर एक ही प्रयास। सबके लिए समान।', play: 'खेलें', resume: 'जारी रखें',
    results: 'परिणाम देखें', progress: '%{n}/3 पूरे', streak: '%{n} दिन की स्ट्रीक', resetsIn: '%{time} में नई चुनौती', doneToday: 'आज के लिए पूरा',
    palette: 'रंग पैलेट', zoom: 'ज़ूम', neighbours: 'पड़ोसी',
    askPalette: 'किस देश के झंडे में ये रंग हैं?', askZoom: 'यह सीमा किस देश की है?', askNeighbours: 'कौन सा देश इन सभी से लगा है?',
    typeCountry: 'देश का नाम लिखें…', lockIn: 'उत्तर पक्का करें', pickFromList: 'अपना एकमात्र प्रयास गिनने के लिए सूची से देश चुनें।',
    timeUp: 'समय समाप्त!', correct: 'सही!', wrong: 'बिल्कुल नहीं', answerWas: 'उत्तर था %{name}', next: 'अगला प्रश्न', finish: 'परिणाम देखें',
    summaryTitle: 'चुनौती पूरी', perfect: 'शानदार दिन! बोनस: +%{n} टिकट', share: 'परिणाम साझा करें', loadError: 'दैनिक चुनौती लोड नहीं हो सकी।',
    retry: 'फिर कोशिश करें', other: 'अन्य', oneGuess: 'हर प्रश्न पर एक प्रयास', secondsLeft: '%{n} से', questionOf: 'प्रश्न %{n} / 3',
    ready: 'तैयार?', start: 'शुरू करें', reward: '+%{gold} सोना · +%{xp} XP', conquerorNote: 'कॉन्कर्र 2× इनाम शामिल',
  },
  'zh-Hans': {
    title: '每日挑战', subtitle: '三道题，每题只有一次机会，所有人题目相同。', play: '开始', resume: '继续',
    results: '查看结果', progress: '已完成 %{n}/3', streak: '连续 %{n} 天', resetsIn: '%{time}后刷新挑战', doneToday: '今日已完成',
    palette: '配色', zoom: '放大', neighbours: '邻国',
    askPalette: '哪个国家的国旗是这些颜色？', askZoom: '这是哪个国家的边界？', askNeighbours: '哪个国家与这些国家都接壤？',
    typeCountry: '输入国家名称…', lockIn: '确认答案', pickFromList: '请从列表中选择国家，你唯一的一次机会才会生效。',
    timeUp: '时间到！', correct: '回答正确！', wrong: '不对哦', answerWas: '答案是 %{name}', next: '下一题', finish: '查看结果',
    summaryTitle: '挑战完成', perfect: '完美的一天！奖励：+%{n} 张门票', share: '分享结果', loadError: '无法加载每日挑战。',
    retry: '重试', other: '其他', oneGuess: '每题只有一次机会', secondsLeft: '%{n} 秒', questionOf: '第 %{n} 题 / 共 3 题',
    ready: '准备好了吗？', start: '开始', reward: '+%{gold} 金币 · +%{xp} 经验', conquerorNote: '已包含征服者 2 倍奖励',
  },
  he: {
    title: 'אתגר יומי', subtitle: 'שלוש שאלות. ניחוש אחד לכל שאלה. אותן שאלות לכולם.', play: 'שחק', resume: 'המשך',
    results: 'ראה תוצאות', progress: '%{n}/3 הושלמו', streak: 'רצף של %{n} ימים', resetsIn: 'אתגר חדש בעוד %{time}', doneToday: 'הושלם להיום',
    palette: 'פלטה', zoom: 'זום', neighbours: 'שכנות',
    askPalette: 'לאיזו מדינה יש דגל בצבעים האלה?', askZoom: 'של איזו מדינה הגבול הזה?', askNeighbours: 'איזו מדינה גובלת בכולן?',
    typeCountry: 'הקלד מדינה…', lockIn: 'נעל תשובה', pickFromList: 'בחר מדינה מהרשימה כדי שהניחוש היחיד שלך יספר.',
    timeUp: 'נגמר הזמן!', correct: 'נכון!', wrong: 'לא בדיוק', answerWas: 'התשובה הייתה %{name}', next: 'השאלה הבאה', finish: 'ראה תוצאות',
    summaryTitle: 'האתגר הושלם', perfect: 'יום מושלם! בונוס: +%{n} כרטיס', share: 'שתף תוצאה', loadError: 'לא ניתן לטעון את האתגר היומי.',
    retry: 'נסה שוב', other: 'אחר', oneGuess: 'ניחוש אחד לכל שאלה', secondsLeft: '%{n} שנ׳', questionOf: 'שאלה %{n} מתוך 3',
    ready: 'מוכן?', start: 'התחל', reward: '+%{gold} זהב · +%{xp} XP', conquerorNote: 'כולל פרסי כובש ×2',
  },
  ar: {
    title: 'التحدي اليومي', subtitle: 'ثلاثة أسئلة. تخمين واحد لكل سؤال. نفس الأسئلة للجميع.', play: 'العب', resume: 'متابعة',
    results: 'عرض النتائج', progress: 'أُنجز %{n}/3', streak: 'سلسلة %{n} أيام', resetsIn: 'تحدٍّ جديد بعد %{time}', doneToday: 'اكتمل لليوم',
    palette: 'الألوان', zoom: 'تكبير', neighbours: 'الجيران',
    askPalette: 'أي دولة علمها بهذه الألوان؟', askZoom: 'حدود أي دولة هذه؟', askNeighbours: 'أي دولة تحدّ كل هذه الدول؟',
    typeCountry: 'اكتب اسم دولة…', lockIn: 'تأكيد الإجابة', pickFromList: 'اختر دولة من القائمة حتى تُحتسب محاولتك الوحيدة.',
    timeUp: 'انتهى الوقت!', correct: 'صحيح!', wrong: 'ليس تمامًا', answerWas: 'الإجابة كانت %{name}', next: 'السؤال التالي', finish: 'عرض النتائج',
    summaryTitle: 'اكتمل التحدي', perfect: 'يوم مثالي! مكافأة: +%{n} تذكرة', share: 'مشاركة النتيجة', loadError: 'تعذّر تحميل التحدي اليومي.',
    retry: 'أعد المحاولة', other: 'أخرى', oneGuess: 'تخمين واحد لكل سؤال', secondsLeft: '%{n} ث', questionOf: 'السؤال %{n} من 3',
    ready: 'مستعد؟', start: 'ابدأ', reward: '+%{gold} ذهب · +%{xp} خبرة', conquerorNote: 'تشمل مكافآت الفاتح ×2',
  },
};

const H: Record<string, Record<string, any>> = {
  en: { hint: 'Hint', hintRegion: 'Continent: %{region}', hintLetter: 'Starts with %{letter}', hintCost: '-%{pct}% reward per hint', perCorrect: 'per correct answer',
    region: { Africa: 'Africa', Americas: 'Americas', Asia: 'Asia', Europe: 'Europe', Oceania: 'Oceania', Antarctic: 'Antarctica' } },
  es: { hint: 'Pista', hintRegion: 'Continente: %{region}', hintLetter: 'Empieza por %{letter}', hintCost: '-%{pct}% de recompensa por pista', perCorrect: 'por respuesta correcta',
    region: { Africa: 'África', Americas: 'América', Asia: 'Asia', Europe: 'Europa', Oceania: 'Oceanía', Antarctic: 'Antártida' } },
  fr: { hint: 'Indice', hintRegion: 'Continent : %{region}', hintLetter: 'Commence par %{letter}', hintCost: '-%{pct} % de récompense par indice', perCorrect: 'par bonne réponse',
    region: { Africa: 'Afrique', Americas: 'Amériques', Asia: 'Asie', Europe: 'Europe', Oceania: 'Océanie', Antarctic: 'Antarctique' } },
  hi: { hint: 'संकेत', hintRegion: 'महाद्वीप: %{region}', hintLetter: '%{letter} से शुरू', hintCost: 'हर संकेत पर इनाम -%{pct}%', perCorrect: 'प्रति सही उत्तर',
    region: { Africa: 'अफ़्रीका', Americas: 'अमेरिका', Asia: 'एशिया', Europe: 'यूरोप', Oceania: 'ओशिनिया', Antarctic: 'अंटार्कटिका' } },
  'zh-Hans': { hint: '提示', hintRegion: '大洲：%{region}', hintLetter: '首字：%{letter}', hintCost: '每次提示奖励 -%{pct}%', perCorrect: '每答对一题',
    region: { Africa: '非洲', Americas: '美洲', Asia: '亚洲', Europe: '欧洲', Oceania: '大洋洲', Antarctic: '南极洲' } },
  he: { hint: 'רמז', hintRegion: 'יבשת: %{region}', hintLetter: 'מתחיל ב-%{letter}', hintCost: '-%{pct}% מהפרס לכל רמז', perCorrect: 'לכל תשובה נכונה',
    region: { Africa: 'אפריקה', Americas: 'אמריקה', Asia: 'אסיה', Europe: 'אירופה', Oceania: 'אוקיאניה', Antarctic: 'אנטארקטיקה' } },
  ar: { hint: 'تلميح', hintRegion: 'القارة: %{region}', hintLetter: 'تبدأ بحرف %{letter}', hintCost: '-%{pct}% من المكافأة لكل تلميح', perCorrect: 'لكل إجابة صحيحة',
    region: { Africa: 'أفريقيا', Americas: 'الأمريكتان', Asia: 'آسيا', Europe: 'أوروبا', Oceania: 'أوقيانوسيا', Antarctic: 'القارة القطبية الجنوبية' } },
};
for (const l of Object.keys(H)) Object.assign(S[l], H[l]);

const H2: Record<string, Record<string, string>> = {
  en: { perCorrect: 'max · faster = more', perfect: 'Perfect day! Bonus:', ticketPromo: 'All 3 correct earns a bonus:', hintCost: '-%{pct}% of the max per hint' },
  es: { perCorrect: 'máx. · más rápido = más', perfect: '¡Día perfecto! Bonus:', ticketPromo: 'Acertar las 3 da un bonus:', hintCost: '-%{pct}% del máx. por pista' },
  fr: { perCorrect: 'max · plus vite = plus', perfect: 'Journée parfaite ! Bonus :', ticketPromo: '3 bonnes réponses = un bonus :', hintCost: '-%{pct} % du max par indice' },
  hi: { perCorrect: 'अधिकतम · जल्दी = ज़्यादा', perfect: 'शानदार दिन! बोनस:', ticketPromo: 'तीनों सही पर बोनस:', hintCost: 'हर संकेत पर अधिकतम का -%{pct}%' },
  'zh-Hans': { perCorrect: '最高 · 越快越多', perfect: '完美的一天！奖励：', ticketPromo: '三题全对可得奖励：', hintCost: '每次提示扣除最高奖励的 %{pct}%' },
  he: { perCorrect: 'מקסימום · מהר = יותר', perfect: 'יום מושלם! בונוס:', ticketPromo: 'שלוש תשובות נכונות מזכות בבונוס:', hintCost: '-%{pct}% מהמקסימום לכל רמז' },
  ar: { perCorrect: 'الأقصى · الأسرع = أكثر', perfect: 'يوم مثالي! مكافأة:', ticketPromo: 'الإجابات الثلاث الصحيحة تمنحك مكافأة:', hintCost: '-%{pct}% من الحد الأقصى لكل تلميح' },
};
for (const l of Object.keys(H2)) Object.assign(S[l], H2[l]);

const H3: Record<string, string> = {
  en: 'This is the maximum reward. It stays at the maximum from %{a}s to %{b}s left, then drops steadily as time runs out.',
  es: 'Esta es la recompensa máxima. Se mantiene al máximo de %{a} s a %{b} s restantes y luego baja de forma constante al acabarse el tiempo.',
  fr: 'C’est la récompense maximale. Elle reste au maximum de %{a} s à %{b} s restantes, puis diminue régulièrement quand le temps s’écoule.',
  hi: 'यह अधिकतम इनाम है। %{a} से %{b} सेकंड बचे रहने तक यह अधिकतम रहता है, फिर समय घटने के साथ लगातार कम होता जाता है।',
  'zh-Hans': '这是最高奖励。剩余时间从 %{a} 秒到 %{b} 秒期间保持最高，之后随时间流逝逐渐减少。',
  he: 'זה הפרס המקסימלי. הוא נשאר מקסימלי מ-%{a} ש׳ עד %{b} ש׳ לסיום, ואז יורד בהדרגה ככל שהזמן עובר.',
  ar: 'هذه هي المكافأة القصوى. تبقى كاملة من %{a} ث إلى %{b} ث متبقية، ثم تنخفض تدريجيًا مع انقضاء الوقت.',
};
for (const l of Object.keys(H3)) S[l].rewardExplain = H3[l];

const H4: Record<string, Record<string, string>> = {
  en: { perCorrect: 'max', hintCost: '-%{pct}% of the reward per hint', available: 'Daily Challenge Available' },
  es: { perCorrect: 'máx.', hintCost: '-%{pct}% de la recompensa por pista', available: 'Desafío diario disponible' },
  fr: { perCorrect: 'max', hintCost: '-%{pct} % de la récompense par indice', available: 'Défi quotidien disponible' },
  hi: { perCorrect: 'अधिकतम', hintCost: 'हर संकेत पर इनाम का -%{pct}%', available: 'दैनिक चुनौती उपलब्ध' },
  'zh-Hans': { perCorrect: '最高', hintCost: '每次提示扣除 %{pct}% 的奖励', available: '每日挑战已开启' },
  he: { perCorrect: 'מקס׳', hintCost: '-%{pct}% מהפרס לכל רמז', available: 'האתגר היומי זמין' },
  ar: { perCorrect: 'الأقصى', hintCost: '-%{pct}% من المكافأة لكل تلميح', available: 'التحدي اليومي متاح' },
};
for (const l of Object.keys(H4)) Object.assign(S[l], H4[l]);

for (const locale of Object.keys(S)) (translations[locale] as any).dailyChallenge = S[locale];
{
  const K: Record<string, Record<string, string>> = {"dailyChallenge.lockedTitle":{"en":"Free challenge used this week","es":"Ya usaste el desafío gratis de esta semana","fr":"Défi gratuit utilisé cette semaine","hi":"इस हफ़्ते की मुफ़्त चुनौती हो चुकी","zh-Hans":"本周免费挑战已使用","he":"האתגר החינמי של השבוע נוצל","ar":"استخدمت التحدي المجاني لهذا الأسبوع"},"dailyChallenge.lockedBody":{"en":"Conquerors play the Daily Challenge every day. Your next free challenge unlocks in %{time}.","es":"Los Conquistadores juegan el Desafío diario todos los días. Tu próximo desafío gratis se desbloquea en %{time}.","fr":"Les Conquérants jouent au Défi quotidien chaque jour. Ton prochain défi gratuit se débloque dans %{time}.","hi":"कॉन्कर्र हर दिन दैनिक चुनौती खेलते हैं। आपकी अगली मुफ़्त चुनौती %{time} में खुलेगी।","zh-Hans":"征服者每天都能玩每日挑战。你的下一次免费挑战将在 %{time} 后解锁。","he":"כובשים משחקים באתגר היומי כל יום. האתגר החינמי הבא שלך ייפתח בעוד %{time}.","ar":"الفاتحون يلعبون التحدي اليومي كل يوم. يُفتح تحديك المجاني التالي بعد %{time}."},"dailyChallenge.goConqueror":{"en":"Play every day with Conqueror","es":"Juega cada día con Conquistador","fr":"Joue chaque jour avec Conquérant","hi":"कॉन्कर्र के साथ हर दिन खेलें","zh-Hans":"成为征服者，每天都能玩","he":"שחק כל יום עם כובש","ar":"العب كل يوم مع الفاتح"},"dailyChallenge.nextFree":{"en":"Next free challenge in %{time}","es":"Próximo desafío gratis en %{time}","fr":"Prochain défi gratuit dans %{time}","hi":"अगली मुफ़्त चुनौती %{time} में","zh-Hans":"下一次免费挑战：%{time}后","he":"האתגר החינמי הבא בעוד %{time}","ar":"التحدي المجاني التالي بعد %{time}"},"dailyChallenge.weeklyNote":{"en":"Free players: 1 Daily Challenge per week. Conquerors: every day.","es":"Gratis: 1 Desafío diario por semana. Conquistadores: todos los días.","fr":"Gratuit : 1 Défi quotidien par semaine. Conquérants : chaque jour.","hi":"मुफ़्त खिलाड़ी: हफ़्ते में 1 दैनिक चुनौती। कॉन्कर्र: हर दिन।","zh-Hans":"免费玩家：每周 1 次每日挑战。征服者：每天都能玩。","he":"שחקנים חינמיים: אתגר יומי אחד בשבוע. כובשים: כל יום.","ar":"اللاعبون المجانيون: تحدٍّ يومي واحد أسبوعيًا. الفاتحون: كل يوم."},"dailyChallenge.levelBonus":{"en":"Level bonus ×%{n}","es":"Bono de nivel ×%{n}","fr":"Bonus de niveau ×%{n}","hi":"लेवल बोनस ×%{n}","zh-Hans":"等级加成 ×%{n}","he":"בונוס רמה ×%{n}","ar":"مكافأة المستوى ×%{n}"},"dailyChallenge.lockedCard":{"en":"Daily Challenge · Conqueror only until next week","es":"Desafío diario · Solo Conquistador hasta la próxima semana","fr":"Défi quotidien · Réservé aux Conquérants jusqu’à la semaine prochaine","hi":"दैनिक चुनौती · अगले हफ़्ते तक सिर्फ़ कॉन्कर्र","zh-Hans":"每日挑战 · 下周前仅限征服者","he":"אתגר יומי · לכובשים בלבד עד השבוע הבא","ar":"التحدي اليومي · للفاتحين فقط حتى الأسبوع القادم"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
