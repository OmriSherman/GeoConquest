// Weekly Challenge + Weekly Winners copy for every supported locale. Registered by i18n.ts (mutates the shared catalog),
// same pattern as dailyChallengeStrings.ts, so it never conflicts with edits to strings.ts.
import { translations } from './strings';

type Fmt = Record<'A' | 'B' | 'C' | 'G' | 'K' | 'M' | 'N', string>;
interface Pack { w: Record<string, any>; fmt: Fmt; desc: Fmt; quest: string }

const P: Record<string, Pack> = {
  en: {
    w: {
      title: 'Weekly Challenge', champions: "Last Week's Champions", thisWeek: 'This week', resetsIn: 'Ends in %{time}',
      play: 'Play now', yourRank: 'Your rank: #%{rank} of %{total}', yourScore: 'Your score',
      notRanked: 'Not ranked yet', progress: '%{played}/%{min} to qualify', progressGold: '%{played}/%{min} gold earned',
      prizes: 'Prizes', conqueror: 'Conqueror: gold prizes ×%{n}', noPlayers: 'Nobody is ranked yet. Be the first!',
      lockedUpgrade: 'Unlock %{mode} in the Shop to play this week’s challenge.', lockedLevel: 'Reach level %{level} to play %{mode}.', loadError: 'Could not load the Weekly Challenge.', retry: 'Retry',
      resultsIn: 'The results are in!', youWon: 'You won 1st place!', youPodium: 'You made the podium: #%{rank}!', youPlaced: 'You placed #%{rank} of %{total}', topPct: 'Top %{pct}%',
      didntPlay: 'You didn’t play this week', claim: 'Claim reward', claimed: 'Reward claimed', claimedMsg: '+%{gold} gold', ticketsMsg: '+%{n} tickets', share: 'Share', skip: 'Skip',
      cont: 'Continue', nextChallenge: 'This week’s challenge', wins: 'Weekly wins: %{n}', pts: 'pts', shareText: 'GeoConquest Weekly: %{title}\nI placed #%{rank} of %{total} (Top %{pct}%)',
      shareWon: 'GeoConquest Weekly: %{title}\nI won 1st place out of %{total} players!', players: '%{n} players', prize: 'Prize', score: 'Score',
    },
    fmt: { A: 'Speed & Accuracy', B: 'Gold Efficiency', C: 'Consistency', G: 'Hard Mode', K: 'Continent Clash', M: 'Perfect Rate', N: 'Compass Precision' },
    desc: {
      A: 'Be accurate AND fast in %{mode}. Ranked by % correct with a speed bonus (play at least %{n} quizzes).',
      B: 'Spend the gold you earn this week. Ranked by gold spent ÷ gold earned (earn at least %{gold} gold).',
      C: 'The share of your %{mode} quizzes that score 80% or more (play at least %{n}).',
      G: 'The share of correct answers in %{mode} on Hard difficulty (at least %{n} answers).',
      K: 'The share of correct answers about %{arg} in %{mode} (at least %{n} answers).',
      M: 'The share of your %{mode} quizzes that were perfect (play at least %{n}).',
      N: 'Your average angle error in Compass quizzes. Lower is better (play at least %{n}).',
    },
    quest: 'Play this week’s Weekly Challenge',
  },
  es: {
    w: {
      title: 'Desafío semanal', champions: 'Campeones de la semana pasada', thisWeek: 'Esta semana', resetsIn: 'Termina en %{time}',
      play: 'Jugar ahora', yourRank: 'Tu puesto: #%{rank} de %{total}', yourScore: 'Tu puntuación',
      notRanked: 'Sin clasificar', progress: '%{played}/%{min} para clasificar', progressGold: '%{played}/%{min} de oro ganado',
      prizes: 'Premios', conqueror: 'Conquistador: premios de oro ×%{n}', noPlayers: 'Nadie está clasificado. ¡Sé el primero!',
      lockedUpgrade: 'Desbloquea %{mode} en la Tienda para jugar el desafío de esta semana.', lockedLevel: 'Alcanza el nivel %{level} para jugar %{mode}.', loadError: 'No se pudo cargar el Desafío semanal.', retry: 'Reintentar',
      resultsIn: '¡Ya están los resultados!', youWon: '¡Ganaste el 1.er puesto!', youPodium: '¡Estás en el podio: #%{rank}!', youPlaced: 'Quedaste #%{rank} de %{total}', topPct: 'Top %{pct}%',
      didntPlay: 'No jugaste esta semana', claim: 'Reclamar premio', claimed: 'Premio reclamado', claimedMsg: '+%{gold} de oro', ticketsMsg: '+%{n} billetes', share: 'Compartir', skip: 'Omitir',
      cont: 'Continuar', nextChallenge: 'El desafío de esta semana', wins: 'Victorias semanales: %{n}', pts: 'pts', shareText: 'GeoConquest Semanal: %{title}\nQuedé #%{rank} de %{total} (Top %{pct}%)',
      shareWon: 'GeoConquest Semanal: %{title}\n¡Gané el 1.er puesto entre %{total} jugadores!', players: '%{n} jugadores', prize: 'Premio', score: 'Puntos',
    },
    fmt: { A: 'Velocidad y precisión', B: 'Eficiencia de oro', C: 'Constancia', G: 'Modo difícil', K: 'Choque de continentes', M: 'Tasa de perfectos', N: 'Precisión de brújula' },
    desc: {
      A: 'Sé preciso Y rápido en %{mode}. Se clasifica por % de aciertos con bonus de velocidad (juega al menos %{n} quizzes).',
      B: 'Gasta el oro que ganas esta semana. Se clasifica por oro gastado ÷ oro ganado (gana al menos %{gold} de oro).',
      C: 'El porcentaje de tus quizzes de %{mode} con 80% o más (juega al menos %{n}).',
      G: 'El porcentaje de aciertos en %{mode} en dificultad Difícil (al menos %{n} respuestas).',
      K: 'El porcentaje de aciertos sobre %{arg} en %{mode} (al menos %{n} respuestas).',
      M: 'El porcentaje de tus quizzes de %{mode} que fueron perfectos (juega al menos %{n}).',
      N: 'Tu error medio de ángulo en los quizzes de Brújula. Menos es mejor (juega al menos %{n}).',
    },
    quest: 'Juega el Desafío semanal de esta semana',
  },
  fr: {
    w: {
      title: 'Défi hebdomadaire', champions: 'Champions de la semaine dernière', thisWeek: 'Cette semaine', resetsIn: 'Se termine dans %{time}',
      play: 'Jouer', yourRank: 'Votre rang : n°%{rank} sur %{total}', yourScore: 'Votre score',
      notRanked: 'Pas encore classé', progress: '%{played}/%{min} pour se qualifier', progressGold: '%{played}/%{min} or gagné',
      prizes: 'Récompenses', conqueror: 'Conquérant : récompenses en or ×%{n}', noPlayers: 'Personne n’est encore classé. Soyez le premier !',
      lockedUpgrade: 'Débloquez %{mode} dans la Boutique pour jouer le défi de la semaine.', lockedLevel: 'Atteignez le niveau %{level} pour jouer %{mode}.', loadError: 'Impossible de charger le Défi hebdomadaire.', retry: 'Réessayer',
      resultsIn: 'Les résultats sont là !', youWon: 'Vous avez gagné la 1re place !', youPodium: 'Vous êtes sur le podium : n°%{rank} !', youPlaced: 'Vous êtes n°%{rank} sur %{total}', topPct: 'Top %{pct} %',
      didntPlay: 'Vous n’avez pas joué cette semaine', claim: 'Réclamer la récompense', claimed: 'Récompense récupérée', claimedMsg: '+%{gold} or', ticketsMsg: '+%{n} tickets', share: 'Partager', skip: 'Passer',
      cont: 'Continuer', nextChallenge: 'Le défi de cette semaine', wins: 'Victoires hebdo : %{n}', pts: 'pts', shareText: 'GeoConquest Hebdo : %{title}\nJe suis n°%{rank} sur %{total} (Top %{pct} %)',
      shareWon: 'GeoConquest Hebdo : %{title}\nJ’ai gagné la 1re place sur %{total} joueurs !', players: '%{n} joueurs', prize: 'Récompense', score: 'Score',
    },
    fmt: { A: 'Vitesse et précision', B: 'Efficacité de l’or', C: 'Régularité', G: 'Mode difficile', K: 'Duel de continents', M: 'Taux de perfection', N: 'Précision boussole' },
    desc: {
      A: 'Soyez précis ET rapide en %{mode}. Classé par % de bonnes réponses avec un bonus de vitesse (au moins %{n} quiz).',
      B: 'Dépensez l’or gagné cette semaine. Classé par or dépensé ÷ or gagné (gagnez au moins %{gold} or).',
      C: 'La part de vos quiz %{mode} avec 80 % ou plus (au moins %{n} quiz).',
      G: 'La part de bonnes réponses en %{mode} en difficulté Difficile (au moins %{n} réponses).',
      K: 'La part de bonnes réponses sur %{arg} en %{mode} (au moins %{n} réponses).',
      M: 'La part de vos quiz %{mode} à 100 % (au moins %{n} quiz).',
      N: 'Votre erreur d’angle moyenne aux quiz Boussole. Plus bas, c’est mieux (au moins %{n} quiz).',
    },
    quest: 'Jouer le Défi hebdomadaire de cette semaine',
  },
  hi: {
    w: {
      title: 'साप्ताहिक चुनौती', champions: 'पिछले सप्ताह के चैंपियन', thisWeek: 'यह सप्ताह', resetsIn: '%{time} में समाप्त',
      play: 'अभी खेलें', yourRank: 'आपकी रैंक: %{total} में #%{rank}', yourScore: 'आपका स्कोर',
      notRanked: 'अभी रैंक नहीं', progress: 'योग्यता के लिए %{played}/%{min}', progressGold: '%{played}/%{min} सोना कमाया',
      prizes: 'इनाम', conqueror: 'कॉन्करर: सोने के इनाम ×%{n}', noPlayers: 'अभी कोई रैंक में नहीं। पहले बनें!',
      lockedUpgrade: 'इस सप्ताह की चुनौती खेलने के लिए शॉप में %{mode} अनलॉक करें।', lockedLevel: '%{mode} खेलने के लिए लेवल %{level} पर पहुंचें।', loadError: 'साप्ताहिक चुनौती लोड नहीं हो सकी।', retry: 'फिर से कोशिश करें',
      resultsIn: 'नतीजे आ गए!', youWon: 'आप पहले स्थान पर रहे!', youPodium: 'आप पॉडियम पर हैं: #%{rank}!', youPlaced: 'आप %{total} में #%{rank} पर रहे', topPct: 'शीर्ष %{pct}%',
      didntPlay: 'आपने इस सप्ताह नहीं खेला', claim: 'इनाम लें', claimed: 'इनाम लिया गया', claimedMsg: '+%{gold} सोना', ticketsMsg: '+%{n} टिकट', share: 'शेयर करें', skip: 'छोड़ें',
      cont: 'जारी रखें', nextChallenge: 'इस सप्ताह की चुनौती', wins: 'साप्ताहिक जीत: %{n}', pts: 'अंक', shareText: 'GeoConquest साप्ताहिक: %{title}\nमैं %{total} में #%{rank} पर रहा (शीर्ष %{pct}%)',
      shareWon: 'GeoConquest साप्ताहिक: %{title}\nमैं %{total} खिलाड़ियों में पहले स्थान पर रहा!', players: '%{n} खिलाड़ी', prize: 'इनाम', score: 'स्कोर',
    },
    fmt: { A: 'गति और सटीकता', B: 'सोने की दक्षता', C: 'निरंतरता', G: 'हार्ड मोड', K: 'महाद्वीप मुकाबला', M: 'परफेक्ट दर', N: 'कंपास सटीकता' },
    desc: {
      A: '%{mode} में सटीक और तेज़ दोनों बनें। सही % और गति बोनस से रैंक (कम से कम %{n} क्विज़ खेलें)।',
      B: 'इस सप्ताह कमाया सोना खर्च करें। खर्च सोना ÷ कमाया सोना से रैंक (कम से कम %{gold} सोना कमाएं)।',
      C: '%{mode} के उन क्विज़ का हिस्सा जिनमें 80% या अधिक आए (कम से कम %{n} खेलें)।',
      G: '%{mode} में कठिन स्तर पर सही जवाबों का हिस्सा (कम से कम %{n} जवाब)।',
      K: '%{mode} में %{arg} से जुड़े सही जवाबों का हिस्सा (कम से कम %{n} जवाब)।',
      M: '%{mode} के उन क्विज़ का हिस्सा जो परफेक्ट रहे (कम से कम %{n} खेलें)।',
      N: 'कंपास क्विज़ में औसत कोण त्रुटि। कम बेहतर है (कम से कम %{n} खेलें)।',
    },
    quest: 'इस सप्ताह की साप्ताहिक चुनौती खेलें',
  },
  'zh-Hans': {
    w: {
      title: '每周挑战', champions: '上周冠军', thisWeek: '本周', resetsIn: '%{time} 后结束',
      play: '马上挑战', yourRank: '你的排名：#%{rank} / %{total}', yourScore: '你的成绩',
      notRanked: '尚未上榜', progress: '达标进度 %{played}/%{min}', progressGold: '已赚金币 %{played}/%{min}',
      prizes: '奖励', conqueror: '征服者：金币奖励 ×%{n}', noPlayers: '还没有人上榜，快来抢第一！',
      lockedUpgrade: '在商店解锁%{mode}后即可参加本周挑战。', lockedLevel: '达到 %{level} 级即可游玩%{mode}。', loadError: '无法加载每周挑战。', retry: '重试',
      resultsIn: '结果出炉啦！', youWon: '你获得了第一名！', youPodium: '你登上了领奖台：第 %{rank} 名！', youPlaced: '你在 %{total} 人中排第 %{rank} 名', topPct: '前 %{pct}%',
      didntPlay: '你本周没有参加', claim: '领取奖励', claimed: '已领取', claimedMsg: '+%{gold} 金币', ticketsMsg: '+%{n} 张门票', share: '分享', skip: '跳过',
      cont: '继续', nextChallenge: '本周挑战', wins: '周冠军次数：%{n}', pts: '分', shareText: 'GeoConquest 每周挑战：%{title}\n我在 %{total} 人中排第 %{rank}（前 %{pct}%）',
      shareWon: 'GeoConquest 每周挑战：%{title}\n我在 %{total} 名玩家中获得第一名！', players: '%{n} 名玩家', prize: '奖励', score: '成绩',
    },
    fmt: { A: '速度与准确', B: '金币效率', C: '稳定发挥', G: '困难模式', K: '大洲对决', M: '完美率', N: '指南针精度' },
    desc: {
      A: '在%{mode}中既要准又要快。按正确率加速度加成排名（至少玩 %{n} 次测验）。',
      B: '把本周赚到的金币花掉。按花费金币 ÷ 赚取金币排名（至少赚取 %{gold} 金币）。',
      C: '你的%{mode}测验中得分 80% 以上的比例（至少玩 %{n} 次）。',
      G: '在%{mode}中，困难难度下的正确率（至少 %{n} 次作答）。',
      K: '在%{mode}中关于%{arg}的题目正确率（至少 %{n} 道题）。',
      M: '你的%{mode}测验中满分的比例（至少玩 %{n} 次）。',
      N: '指南针测验的平均角度误差，越低越好（至少玩 %{n} 次）。',
    },
    quest: '参加本周的每周挑战',
  },
  he: {
    w: {
      title: 'אתגר שבועי', champions: 'אלופי השבוע שעבר', thisWeek: 'השבוע', resetsIn: 'נגמר בעוד %{time}',
      play: 'שחקו עכשיו', yourRank: 'הדירוג שלך: #%{rank} מתוך %{total}', yourScore: 'הציון שלך',
      notRanked: 'עדיין לא מדורג', progress: '%{played}/%{min} להתקבלות', progressGold: '%{played}/%{min} זהב שהרווחת',
      prizes: 'פרסים', conqueror: 'כובש: פרסי זהב ×%{n}', noPlayers: 'עדיין אף אחד לא מדורג. היו הראשונים!',
      lockedUpgrade: 'שחררו את %{mode} בחנות כדי לשחק באתגר השבוע.', lockedLevel: 'הגיעו לרמה %{level} כדי לשחק %{mode}.', loadError: 'לא הצלחנו לטעון את האתגר השבועי.', retry: 'נסו שוב',
      resultsIn: 'התוצאות הגיעו!', youWon: 'זכיתם במקום הראשון!', youPodium: 'עליתם לבמה: #%{rank}!', youPlaced: 'הגעתם למקום #%{rank} מתוך %{total}', topPct: 'ה-%{pct}% העליונים',
      didntPlay: 'לא שיחקתם השבוע', claim: 'קבלו פרס', claimed: 'הפרס נאסף', claimedMsg: '+%{gold} זהב', ticketsMsg: '+%{n} כרטיסים', share: 'שתף', skip: 'דלג',
      cont: 'המשך', nextChallenge: 'האתגר השבוע', wins: 'ניצחונות שבועיים: %{n}', pts: 'נק׳', shareText: 'GeoConquest שבועי: %{title}\nהגעתי למקום #%{rank} מתוך %{total} (ה-%{pct}% העליונים)',
      shareWon: 'GeoConquest שבועי: %{title}\nזכיתי במקום הראשון מתוך %{total} שחקנים!', players: '%{n} שחקנים', prize: 'פרס', score: 'ציון',
    },
    fmt: { A: 'מהירות ודיוק', B: 'יעילות זהב', C: 'עקביות', G: 'מצב קשה', K: 'קרב יבשות', M: 'שיעור מושלמים', N: 'דיוק מצפן' },
    desc: {
      A: 'היו דיוקיים וגם מהירים ב-%{mode}. דירוג לפי אחוז הצלחות עם בונוס מהירות (לפחות %{n} חידונים).',
      B: 'הוציאו את הזהב שהרווחתם השבוע. דירוג לפי זהב שהוצא ÷ זהב שהרווח (הרוויחו לפחות %{gold} זהב).',
      C: 'אחוז חידוני %{mode} שלכם שקיבלו 80% ומעלה (לפחות %{n}).',
      G: 'אחוז התשובות הנכונות ב-%{mode} ברמת קושי קשה (לפחות %{n} תשובות).',
      K: 'אחוז התשובות הנכונות על %{arg} ב-%{mode} (לפחות %{n} תשובות).',
      M: 'אחוז חידוני %{mode} שלכם שהיו מושלמים (לפחות %{n}).',
      N: 'השגיאה הממוצעת שלכם בזווית בחידוני מצפן. נמוך יותר טוב יותר (לפחות %{n}).',
    },
    quest: 'שחקו באתגר השבועי של השבוע',
  },
  ar: {
    w: {
      title: 'التحدي الأسبوعي', champions: 'أبطال الأسبوع الماضي', thisWeek: 'هذا الأسبوع', resetsIn: 'ينتهي خلال %{time}',
      play: 'العب الآن', yourRank: 'ترتيبك: #%{rank} من %{total}', yourScore: 'نتيجتك',
      notRanked: 'غير مصنّف بعد', progress: '%{played}/%{min} للتأهل', progressGold: '%{played}/%{min} ذهب مكتسب',
      prizes: 'الجوائز', conqueror: 'الفاتح: جوائز الذهب ×%{n}', noPlayers: 'لا أحد مصنّف بعد. كن أول من يدخل!',
      lockedUpgrade: 'افتح %{mode} من المتجر لتلعب تحدي هذا الأسبوع.', lockedLevel: 'صل إلى المستوى %{level} لتلعب %{mode}.', loadError: 'تعذّر تحميل التحدي الأسبوعي.', retry: 'إعادة المحاولة',
      resultsIn: 'صدرت النتائج!', youWon: 'فزت بالمركز الأول!', youPodium: 'صعدت إلى المنصة: #%{rank}!', youPlaced: 'حصلت على المركز #%{rank} من %{total}', topPct: 'أفضل %{pct}%',
      didntPlay: 'لم تشارك هذا الأسبوع', claim: 'استلم الجائزة', claimed: 'تم استلام الجائزة', claimedMsg: '+%{gold} ذهب', ticketsMsg: '+%{n} تذاكر', share: 'مشاركة', skip: 'تخطّ',
      cont: 'متابعة', nextChallenge: 'تحدي هذا الأسبوع', wins: 'الانتصارات الأسبوعية: %{n}', pts: 'نقطة', shareText: 'GeoConquest أسبوعي: %{title}\nحصلت على المركز #%{rank} من %{total} (أفضل %{pct}%)',
      shareWon: 'GeoConquest أسبوعي: %{title}\nفزت بالمركز الأول بين %{total} لاعب!', players: '%{n} لاعب', prize: 'الجائزة', score: 'النتيجة',
    },
    fmt: { A: 'السرعة والدقة', B: 'كفاءة الذهب', C: 'الثبات', G: 'الوضع الصعب', K: 'مواجهة القارات', M: 'نسبة الكمال', N: 'دقة البوصلة' },
    desc: {
      A: 'كن دقيقًا وسريعًا في %{mode}. الترتيب حسب نسبة الإجابات الصحيحة مع مكافأة السرعة (العب %{n} اختبارات على الأقل).',
      B: 'اصرف الذهب الذي تكسبه هذا الأسبوع. الترتيب حسب الذهب المصروف ÷ الذهب المكتسب (اكسب %{gold} ذهب على الأقل).',
      C: 'نسبة اختبارات %{mode} التي حققت 80% أو أكثر (العب %{n} على الأقل).',
      G: 'نسبة الإجابات الصحيحة في %{mode} على مستوى الصعوبة الصعب (%{n} إجابات على الأقل).',
      K: 'نسبة الإجابات الصحيحة عن %{arg} في %{mode} (%{n} إجابة على الأقل).',
      M: 'نسبة اختبارات %{mode} التي كانت كاملة (العب %{n} على الأقل).',
      N: 'متوسط خطأ الزاوية في اختبارات البوصلة. الأقل أفضل (العب %{n} على الأقل).',
    },
    quest: 'العب التحدي الأسبوعي لهذا الأسبوع',
  },
};

for (const locale of Object.keys(P)) {
  const tr = translations[locale] as any;
  if (!tr) continue;
  tr.weekly = { ...P[locale].w, fmt: P[locale].fmt, desc: P[locale].desc };
  tr.dailyQuests = tr.dailyQuests ?? {};
  tr.dailyQuests.metric = { ...(tr.dailyQuests.metric ?? {}), weekly_play: P[locale].quest };
}
