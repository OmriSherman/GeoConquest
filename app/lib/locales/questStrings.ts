// Daily Quests copy for every supported locale. Registered by i18n.ts (mutates the shared catalog).
// Quest titles are built from the template's `metric` (dailyQuests.metric.<metric>), so a new template
// that reuses an existing metric needs no new text.
import { translations } from './strings';

const S: Record<string, Record<string, any>> = {
  en: {
    title: 'Daily Missions', resetsIn: 'Resets in %{time}', easy: 'Easy', medium: 'Medium', hard: 'Hard',
    claim: 'Claim', claimed: 'Claimed', openChest: 'Open chest', swap: 'Swap', swapTitle: 'Swap this mission?',
    swapBody: 'You get one free swap a day. The new mission replaces this one.', cancel: 'Cancel',
    loadError: 'Could not load your missions.', retry: 'Retry', conqueror: 'Conqueror: rewards doubled',
    chestLocked: "Finish today's Medium mission to open your Daily Chest.", dailyChest: 'Daily Chest',
    rewardToast: 'Mission reward', gold: '%{n} gold', xp: '%{n} XP',
    metric: {
      quizzes: { one: 'Complete %{n} quiz', other: 'Complete %{n} quizzes' },
      correct: { one: 'Answer %{n} question correctly', other: 'Answer %{n} questions correctly' },
      xp: 'Earn %{n} XP', gold: 'Earn %{n} gold from quizzes', minutes: 'Play for %{n} minutes',
      best_pct: 'Score %{n}% or more in a quiz',
      pct_count: { one: 'Score %{pct}% or more in %{n} quiz', other: 'Score %{pct}% or more in %{n} quizzes' },
      fast_quiz: 'Finish a quiz in under %{pct} seconds with 70%+ correct',
      mode_played: 'Play a %{mode} quiz', mode_correct: 'Get %{n} correct answers in %{mode}',
      distinct_modes: 'Play %{n} different quiz modes', perfect_easy_flag: 'Get a perfect score in Flags on Easy',
      beat_best: 'Beat your best score in %{mode}', dc_play: 'Play the Daily Challenge',
    },
  },
  es: {
    title: 'Misiones diarias', resetsIn: 'Se reinicia en %{time}', easy: 'Fácil', medium: 'Media', hard: 'Difícil',
    claim: 'Reclamar', claimed: 'Reclamada', openChest: 'Abrir cofre', swap: 'Cambiar', swapTitle: '¿Cambiar esta misión?',
    swapBody: 'Tienes un cambio gratis al día. La nueva misión reemplaza a esta.', cancel: 'Cancelar',
    loadError: 'No se pudieron cargar tus misiones.', retry: 'Reintentar', conqueror: 'Conquistador: recompensas dobles',
    chestLocked: 'Termina la misión Media de hoy para abrir tu Cofre diario.', dailyChest: 'Cofre diario',
    rewardToast: 'Recompensa de misión', gold: '%{n} de oro', xp: '%{n} XP',
    metric: {
      quizzes: { one: 'Completa %{n} quiz', other: 'Completa %{n} quizzes' },
      correct: { one: 'Responde %{n} pregunta correctamente', other: 'Responde %{n} preguntas correctamente' },
      xp: 'Gana %{n} XP', gold: 'Gana %{n} de oro en quizzes', minutes: 'Juega durante %{n} minutos',
      best_pct: 'Consigue %{n}% o más en un quiz',
      pct_count: { one: 'Consigue %{pct}% o más en %{n} quiz', other: 'Consigue %{pct}% o más en %{n} quizzes' },
      fast_quiz: 'Termina un quiz en menos de %{pct} segundos con más de 70% de aciertos',
      mode_played: 'Juega un quiz de %{mode}', mode_correct: 'Acierta %{n} respuestas en %{mode}',
      distinct_modes: 'Juega %{n} modos de quiz distintos', perfect_easy_flag: 'Consigue una puntuación perfecta en Banderas en Fácil',
      beat_best: 'Supera tu mejor puntuación en %{mode}', dc_play: 'Juega el Desafío diario',
    },
  },
  fr: {
    title: 'Missions quotidiennes', resetsIn: 'Réinitialisation dans %{time}', easy: 'Facile', medium: 'Moyenne', hard: 'Difficile',
    claim: 'Récupérer', claimed: 'Récupérée', openChest: 'Ouvrir le coffre', swap: 'Changer', swapTitle: 'Changer cette mission ?',
    swapBody: 'Vous avez un changement gratuit par jour. La nouvelle mission remplace celle-ci.', cancel: 'Annuler',
    loadError: 'Impossible de charger vos missions.', retry: 'Réessayer', conqueror: 'Conquérant : récompenses doublées',
    chestLocked: "Terminez la mission Moyenne du jour pour ouvrir votre Coffre quotidien.", dailyChest: 'Coffre quotidien',
    rewardToast: 'Récompense de mission', gold: '%{n} or', xp: '%{n} XP',
    metric: {
      quizzes: { one: 'Terminez %{n} quiz', other: 'Terminez %{n} quiz' },
      correct: { one: 'Répondez correctement à %{n} question', other: 'Répondez correctement à %{n} questions' },
      xp: 'Gagnez %{n} XP', gold: 'Gagnez %{n} or avec des quiz', minutes: 'Jouez pendant %{n} minutes',
      best_pct: 'Obtenez %{n} % ou plus à un quiz',
      pct_count: { one: 'Obtenez %{pct} % ou plus à %{n} quiz', other: 'Obtenez %{pct} % ou plus à %{n} quiz' },
      fast_quiz: 'Terminez un quiz en moins de %{pct} secondes avec 70 % de réussite ou plus',
      mode_played: 'Jouez à un quiz %{mode}', mode_correct: 'Donnez %{n} bonnes réponses en %{mode}',
      distinct_modes: 'Jouez à %{n} modes de quiz différents', perfect_easy_flag: 'Faites un sans-faute en Drapeaux en Facile',
      beat_best: 'Battez votre meilleur score en %{mode}', dc_play: 'Jouez au Défi quotidien',
    },
  },
  hi: {
    title: 'दैनिक मिशन', resetsIn: '%{time} में रीसेट', easy: 'आसान', medium: 'मध्यम', hard: 'कठिन',
    claim: 'पाएँ', claimed: 'प्राप्त', openChest: 'चेस्ट खोलें', swap: 'बदलें', swapTitle: 'यह मिशन बदलें?',
    swapBody: 'रोज़ एक बार मुफ़्त बदलाव मिलता है। नया मिशन इसकी जगह लेगी।', cancel: 'रद्द करें',
    loadError: 'आपके मिशन लोड नहीं हो सके।', retry: 'फिर कोशिश करें', conqueror: 'कॉन्कर्र: इनाम दोगुने',
    chestLocked: 'दैनिक चेस्ट खोलने के लिए आज की मध्यम मिशन पूरी करें।', dailyChest: 'दैनिक चेस्ट',
    rewardToast: 'मिशन इनाम', gold: '%{n} सोना', xp: '%{n} XP',
    metric: {
      quizzes: { one: '%{n} क्विज़ पूरा करें', other: '%{n} क्विज़ पूरे करें' },
      correct: { one: '%{n} प्रश्न सही हल करें', other: '%{n} प्रश्न सही हल करें' },
      xp: '%{n} XP कमाएँ', gold: 'क्विज़ से %{n} सोना कमाएँ', minutes: '%{n} मिनट खेलें',
      best_pct: 'एक क्विज़ में %{n}% या अधिक स्कोर करें',
      pct_count: { one: '%{n} क्विज़ में %{pct}% या अधिक स्कोर करें', other: '%{n} क्विज़ में %{pct}% या अधिक स्कोर करें' },
      fast_quiz: '70%+ सही के साथ एक क्विज़ %{pct} सेकंड से कम में पूरा करें',
      mode_played: '%{mode} क्विज़ खेलें', mode_correct: '%{mode} में %{n} सही उत्तर दें',
      distinct_modes: '%{n} अलग क्विज़ मोड खेलें', perfect_easy_flag: 'आसान स्तर पर झंडों में पूरा स्कोर पाएँ',
      beat_best: '%{mode} में अपना सर्वश्रेष्ठ स्कोर तोड़ें', dc_play: 'दैनिक चुनौती खेलें',
    },
  },
  'zh-Hans': {
    title: '每日任务', resetsIn: '%{time}后重置', easy: '简单', medium: '中等', hard: '困难',
    claim: '领取', claimed: '已领取', openChest: '打开宝箱', swap: '更换', swapTitle: '更换此任务？',
    swapBody: '每天可免费更换一次，新任务将替换当前任务。', cancel: '取消',
    loadError: '无法加载你的任务。', retry: '重试', conqueror: '征服者：奖励翻倍',
    chestLocked: '完成今天的中等任务即可打开每日宝箱。', dailyChest: '每日宝箱',
    rewardToast: '任务奖励', gold: '%{n} 金币', xp: '%{n} 经验',
    metric: {
      quizzes: { one: '完成 %{n} 次测验', other: '完成 %{n} 次测验' },
      correct: { one: '答对 %{n} 道题', other: '答对 %{n} 道题' },
      xp: '获得 %{n} 经验', gold: '通过测验赚取 %{n} 金币', minutes: '游玩 %{n} 分钟',
      best_pct: '在一次测验中得分达到 %{n}% 以上',
      pct_count: { one: '在 %{n} 次测验中得分达到 %{pct}% 以上', other: '在 %{n} 次测验中得分达到 %{pct}% 以上' },
      fast_quiz: '在 %{pct} 秒内完成一次测验且正确率不低于 70%',
      mode_played: '玩一次%{mode}测验', mode_correct: '在%{mode}中答对 %{n} 题',
      distinct_modes: '玩 %{n} 种不同的测验模式', perfect_easy_flag: '在简单难度的国旗测验中拿到满分',
      beat_best: '刷新你在%{mode}中的最高分', dc_play: '参加每日挑战',
    },
  },
  he: {
    title: 'משימות יומיות', resetsIn: 'מתאפס בעוד %{time}', easy: 'קלה', medium: 'בינונית', hard: 'קשה',
    claim: 'קבל', claimed: 'התקבל', openChest: 'פתח תיבה', swap: 'החלף', swapTitle: 'להחליף את המשימה?',
    swapBody: 'יש החלפה חינם אחת ביום. המשימה החדשה תחליף את זו.', cancel: 'ביטול',
    loadError: 'לא ניתן לטעון את המשימות.', retry: 'נסה שוב', conqueror: 'כובש: פרסים כפולים',
    chestLocked: 'סיימו את המשימה הבינונית של היום כדי לפתוח את התיבה היומית.', dailyChest: 'תיבה יומית',
    rewardToast: 'פרס משימה', gold: '%{n} זהב', xp: '%{n} XP',
    metric: {
      quizzes: { one: 'השלם חידון %{n}', other: 'השלם %{n} חידונים' },
      correct: { one: 'ענה נכון על שאלה %{n}', other: 'ענה נכון על %{n} שאלות' },
      xp: 'הרווח %{n} XP', gold: 'הרווח %{n} זהב מחידונים', minutes: 'שחק %{n} דקות',
      best_pct: 'קבל %{n}% ומעלה בחידון',
      pct_count: { one: 'קבל %{pct}% ומעלה בחידון %{n}', other: 'קבל %{pct}% ומעלה ב-%{n} חידונים' },
      fast_quiz: 'סיים חידון תוך פחות מ-%{pct} שניות עם 70%+ נכון',
      mode_played: 'שחק חידון %{mode}', mode_correct: 'ענה נכון %{n} פעמים ב%{mode}',
      distinct_modes: 'שחק ב-%{n} מצבי חידון שונים', perfect_easy_flag: 'קבל ציון מושלם בדגלים ברמה קלה',
      beat_best: 'שבור את השיא שלך ב%{mode}', dc_play: 'שחק באתגר היומי',
    },
  },
  ar: {
    title: 'المهام اليومية', resetsIn: 'يُعاد التعيين بعد %{time}', easy: 'سهلة', medium: 'متوسطة', hard: 'صعبة',
    claim: 'استلام', claimed: 'تم الاستلام', openChest: 'افتح الصندوق', swap: 'استبدال', swapTitle: 'استبدال هذه المهمة؟',
    swapBody: 'لديك استبدال مجاني واحد يوميًا. ستحل المهمة الجديدة محل هذه.', cancel: 'إلغاء',
    loadError: 'تعذّر تحميل مهامك.', retry: 'أعد المحاولة', conqueror: 'الفاتح: المكافآت مضاعفة',
    chestLocked: 'أكمل مهمة اليوم المتوسطة لفتح الصندوق اليومي.', dailyChest: 'الصندوق اليومي',
    rewardToast: 'مكافأة المهمة', gold: '%{n} ذهب', xp: '%{n} خبرة',
    metric: {
      quizzes: { one: 'أكمل اختبارًا واحدًا', other: 'أكمل %{n} اختبارات' },
      correct: { one: 'أجب عن سؤال واحد بشكل صحيح', other: 'أجب عن %{n} أسئلة بشكل صحيح' },
      xp: 'اكسب %{n} خبرة', gold: 'اكسب %{n} ذهب من الاختبارات', minutes: 'العب لمدة %{n} دقيقة',
      best_pct: 'احصل على %{n}% أو أكثر في اختبار',
      pct_count: { one: 'احصل على %{pct}% أو أكثر في اختبار واحد', other: 'احصل على %{pct}% أو أكثر في %{n} اختبارات' },
      fast_quiz: 'أنهِ اختبارًا في أقل من %{pct} ثانية مع 70% صحيحة على الأقل',
      mode_played: 'العب اختبار %{mode}', mode_correct: 'أجب %{n} إجابات صحيحة في %{mode}',
      distinct_modes: 'العب %{n} أوضاع اختبار مختلفة', perfect_easy_flag: 'احصل على درجة كاملة في الأعلام بمستوى سهل',
      beat_best: 'تفوّق على أفضل نتيجة لك في %{mode}', dc_play: 'العب التحدي اليومي',
    },
  },
};

const H: Record<string, Record<string, string>> = {
  en: { questComplete: 'Mission complete!', questCompleteBody: 'Claim your reward in the Quizzes tab.', chestBonus: '+%{pct}% level bonus' },
  es: { questComplete: '¡Misión completada!', questCompleteBody: 'Reclama tu recompensa en la pestaña Quizzes.', chestBonus: '+%{pct}% por nivel' },
  fr: { questComplete: 'Mission terminée !', questCompleteBody: 'Récupérez votre récompense dans l’onglet Quiz.', chestBonus: '+%{pct} % bonus de niveau' },
  hi: { questComplete: 'मिशन पूरा!', questCompleteBody: 'क्विज़ टैब में अपना इनाम लें।', chestBonus: '+%{pct}% लेवल बोनस' },
  'zh-Hans': { questComplete: '任务完成！', questCompleteBody: '请在“测验”标签页领取奖励。', chestBonus: '+%{pct}% 等级加成' },
  he: { questComplete: 'המשימה הושלמה!', questCompleteBody: 'אספו את הפרס בלשונית החידונים.', chestBonus: '+%{pct}% בונוס רמה' },
  ar: { questComplete: 'اكتملت المهمة!', questCompleteBody: 'استلم مكافأتك من تبويب الاختبارات.', chestBonus: '+%{pct}% مكافأة المستوى' },
};
for (const l of Object.keys(H)) Object.assign(S[l], H[l]);

const M: Record<string, { metric: Record<string, any>; diff: Record<string, string>; region: Record<string, string> }> = {
  en: {
    metric: {
      streak_run: 'Get %{n} correct answers in a row in one quiz', continent_correct: 'Answer %{n} questions about %{arg} correctly',
      new_country: { one: 'Get %{n} country right for the first time', other: 'Get %{n} countries right for the first time' },
      weak_correct: { one: 'Get %{n} country right that you missed before', other: 'Get %{n} countries right that you missed before' },
      diff_score: { one: 'Score %{pct}% or more on %{arg} difficulty', other: 'Score %{pct}% or more on %{arg} difficulty in %{n} quizzes' },
      perfect: { one: 'Get a perfect score in a quiz', other: 'Get %{n} perfect scores' },
      gold_one: 'Earn %{n} gold in a single quiz', xp_one: 'Earn %{n} XP in a single quiz', mode_best: 'Reach a score of %{n} in %{mode}',
      dc_correct: { one: 'Get %{n} Daily Challenge answer right', other: 'Get %{n} Daily Challenge answers right' },
      dc_nohint: 'Get %{n} Daily Challenge answers right without hints', dc_fast: 'Answer a Daily Challenge question correctly in under %{pct} seconds',
      mode_played: { one: 'Play a %{mode} quiz', other: 'Play %{n} %{mode} quizzes' },
    },
    diff: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    region: { Africa: 'Africa', Americas: 'the Americas', Asia: 'Asia', Europe: 'Europe', Oceania: 'Oceania' },
  },
  es: {
    metric: {
      streak_run: 'Acierta %{n} respuestas seguidas en un quiz', continent_correct: 'Responde correctamente %{n} preguntas sobre %{arg}',
      new_country: { one: 'Acierta %{n} país por primera vez', other: 'Acierta %{n} países por primera vez' },
      weak_correct: { one: 'Acierta %{n} país que fallaste antes', other: 'Acierta %{n} países que fallaste antes' },
      diff_score: { one: 'Consigue %{pct}% o más en dificultad %{arg}', other: 'Consigue %{pct}% o más en dificultad %{arg} en %{n} quizzes' },
      perfect: { one: 'Consigue una puntuación perfecta en un quiz', other: 'Consigue %{n} puntuaciones perfectas' },
      gold_one: 'Gana %{n} de oro en un solo quiz', xp_one: 'Gana %{n} XP en un solo quiz', mode_best: 'Alcanza una puntuación de %{n} en %{mode}',
      dc_correct: { one: 'Acierta %{n} respuesta del Desafío diario', other: 'Acierta %{n} respuestas del Desafío diario' },
      dc_nohint: 'Acierta %{n} respuestas del Desafío diario sin pistas', dc_fast: 'Acierta una pregunta del Desafío diario en menos de %{pct} segundos',
      mode_played: { one: 'Juega un quiz de %{mode}', other: 'Juega %{n} quizzes de %{mode}' },
    },
    diff: { easy: 'fácil', medium: 'media', hard: 'difícil' },
    region: { Africa: 'África', Americas: 'América', Asia: 'Asia', Europe: 'Europa', Oceania: 'Oceanía' },
  },
  fr: {
    metric: {
      streak_run: 'Obtenez %{n} bonnes réponses d’affilée dans un quiz', continent_correct: 'Répondez juste à %{n} questions sur %{arg}',
      new_country: { one: 'Trouvez %{n} pays pour la première fois', other: 'Trouvez %{n} pays pour la première fois' },
      weak_correct: { one: 'Trouvez %{n} pays que vous aviez raté avant', other: 'Trouvez %{n} pays que vous aviez ratés avant' },
      diff_score: { one: 'Obtenez au moins %{pct} % en difficulté %{arg}', other: 'Obtenez au moins %{pct} % en difficulté %{arg} dans %{n} quiz' },
      perfect: { one: 'Faites un sans-faute dans un quiz', other: 'Faites %{n} sans-faute' },
      gold_one: 'Gagnez %{n} or dans un seul quiz', xp_one: 'Gagnez %{n} XP dans un seul quiz', mode_best: 'Atteignez un score de %{n} dans %{mode}',
      dc_correct: { one: 'Réussissez %{n} réponse du Défi quotidien', other: 'Réussissez %{n} réponses du Défi quotidien' },
      dc_nohint: 'Réussissez %{n} réponses du Défi quotidien sans indice', dc_fast: 'Répondez juste à une question du Défi quotidien en moins de %{pct} secondes',
      mode_played: { one: 'Jouez à un quiz %{mode}', other: 'Jouez à %{n} quiz %{mode}' },
    },
    diff: { easy: 'facile', medium: 'moyenne', hard: 'difficile' },
    region: { Africa: 'l’Afrique', Americas: 'les Amériques', Asia: 'l’Asie', Europe: 'l’Europe', Oceania: 'l’Océanie' },
  },
  hi: {
    metric: {
      streak_run: 'एक क्विज़ में लगातार %{n} सही उत्तर दें', continent_correct: '%{arg} के बारे में %{n} प्रश्नों के सही उत्तर दें',
      new_country: { one: 'पहली बार %{n} देश सही पहचानें', other: 'पहली बार %{n} देश सही पहचानें' },
      weak_correct: { one: 'पहले गलत हुआ %{n} देश सही पहचानें', other: 'पहले गलत हुए %{n} देश सही पहचानें' },
      diff_score: { one: '%{arg} कठिनाई में %{pct}% या अधिक स्कोर करें', other: '%{arg} कठिनाई में %{n} क्विज़ में %{pct}% या अधिक स्कोर करें' },
      perfect: { one: 'एक क्विज़ में पूर्ण स्कोर पाएँ', other: '%{n} पूर्ण स्कोर पाएँ' },
      gold_one: 'एक ही क्विज़ में %{n} सोना कमाएँ', xp_one: 'एक ही क्विज़ में %{n} XP कमाएँ', mode_best: '%{mode} में %{n} का स्कोर पाएँ',
      dc_correct: { one: 'दैनिक चुनौती के %{n} उत्तर सही दें', other: 'दैनिक चुनौती के %{n} उत्तर सही दें' },
      dc_nohint: 'बिना संकेत के दैनिक चुनौती के %{n} उत्तर सही दें', dc_fast: 'दैनिक चुनौती का एक प्रश्न %{pct} सेकंड से कम में सही हल करें',
      mode_played: { one: 'एक %{mode} क्विज़ खेलें', other: '%{n} %{mode} क्विज़ खेलें' },
    },
    diff: { easy: 'आसान', medium: 'मध्यम', hard: 'कठिन' },
    region: { Africa: 'अफ़्रीका', Americas: 'अमेरिका', Asia: 'एशिया', Europe: 'यूरोप', Oceania: 'ओशिनिया' },
  },
  'zh-Hans': {
    metric: {
      streak_run: '在一次测验中连续答对 %{n} 题', continent_correct: '答对 %{n} 道关于%{arg}的题',
      new_country: { one: '首次答对 %{n} 个国家', other: '首次答对 %{n} 个国家' },
      weak_correct: { one: '答对 %{n} 个之前答错过的国家', other: '答对 %{n} 个之前答错过的国家' },
      diff_score: { one: '在%{arg}难度下得分达到 %{pct}% 或更高', other: '在%{arg}难度下 %{n} 次测验得分达到 %{pct}% 或更高' },
      perfect: { one: '在一次测验中拿到满分', other: '拿到 %{n} 次满分' },
      gold_one: '在单次测验中赚取 %{n} 金币', xp_one: '在单次测验中赚取 %{n} 经验', mode_best: '在%{mode}中达到 %{n} 分',
      dc_correct: { one: '答对 %{n} 道每日挑战题', other: '答对 %{n} 道每日挑战题' },
      dc_nohint: '不使用提示答对 %{n} 道每日挑战题', dc_fast: '在 %{pct} 秒内答对一道每日挑战题',
      mode_played: { one: '玩一次%{mode}测验', other: '玩 %{n} 次%{mode}测验' },
    },
    diff: { easy: '简单', medium: '中等', hard: '困难' },
    region: { Africa: '非洲', Americas: '美洲', Asia: '亚洲', Europe: '欧洲', Oceania: '大洋洲' },
  },
  he: {
    metric: {
      streak_run: 'ענו נכון על %{n} שאלות ברצף בחידון אחד', continent_correct: 'ענו נכון על %{n} שאלות על %{arg}',
      new_country: { one: 'זהו נכון %{n} מדינה בפעם הראשונה', other: 'זהו נכון %{n} מדינות בפעם הראשונה' },
      weak_correct: { one: 'זהו נכון %{n} מדינה שטעיתם בה בעבר', other: 'זהו נכון %{n} מדינות שטעיתם בהן בעבר' },
      diff_score: { one: 'השיגו %{pct}% ומעלה ברמת קושי %{arg}', other: 'השיגו %{pct}% ומעלה ברמת קושי %{arg} ב-%{n} חידונים' },
      perfect: { one: 'השיגו ציון מושלם בחידון', other: 'השיגו %{n} ציונים מושלמים' },
      gold_one: 'הרוויחו %{n} זהב בחידון אחד', xp_one: 'הרוויחו %{n} XP בחידון אחד', mode_best: 'הגיעו לציון %{n} ב%{mode}',
      dc_correct: { one: 'ענו נכון על %{n} שאלה באתגר היומי', other: 'ענו נכון על %{n} שאלות באתגר היומי' },
      dc_nohint: 'ענו נכון על %{n} שאלות באתגר היומי בלי רמזים', dc_fast: 'ענו נכון על שאלה באתגר היומי תוך פחות מ-%{pct} שניות',
      mode_played: { one: 'שחקו חידון %{mode}', other: 'שחקו %{n} חידוני %{mode}' },
    },
    diff: { easy: 'קלה', medium: 'בינונית', hard: 'קשה' },
    region: { Africa: 'אפריקה', Americas: 'אמריקה', Asia: 'אסיה', Europe: 'אירופה', Oceania: 'אוקיאניה' },
  },
  ar: {
    metric: {
      streak_run: 'أجب عن %{n} أسئلة متتالية بشكل صحيح في اختبار واحد', continent_correct: 'أجب بشكل صحيح عن %{n} أسئلة حول %{arg}',
      new_country: { one: 'تعرّف على %{n} دولة للمرة الأولى', other: 'تعرّف على %{n} دول للمرة الأولى' },
      weak_correct: { one: 'أجب صحيحًا عن %{n} دولة أخطأت فيها سابقًا', other: 'أجب صحيحًا عن %{n} دول أخطأت فيها سابقًا' },
      diff_score: { one: 'احصل على %{pct}% أو أكثر في مستوى %{arg}', other: 'احصل على %{pct}% أو أكثر في مستوى %{arg} في %{n} اختبارات' },
      perfect: { one: 'احصل على درجة كاملة في اختبار', other: 'احصل على %{n} درجات كاملة' },
      gold_one: 'اكسب %{n} ذهب في اختبار واحد', xp_one: 'اكسب %{n} خبرة في اختبار واحد', mode_best: 'اصل إلى %{n} نقطة في %{mode}',
      dc_correct: { one: 'أجب صحيحًا عن %{n} سؤال في التحدي اليومي', other: 'أجب صحيحًا عن %{n} أسئلة في التحدي اليومي' },
      dc_nohint: 'أجب صحيحًا عن %{n} أسئلة في التحدي اليومي بدون تلميحات', dc_fast: 'أجب عن سؤال في التحدي اليومي بشكل صحيح خلال أقل من %{pct} ثوانٍ',
      mode_played: { one: 'العب اختبار %{mode}', other: 'العب %{n} اختبارات %{mode}' },
    },
    diff: { easy: 'السهل', medium: 'المتوسط', hard: 'الصعب' },
    region: { Africa: 'أفريقيا', Americas: 'الأمريكتين', Asia: 'آسيا', Europe: 'أوروبا', Oceania: 'أوقيانوسيا' },
  },
};
for (const l of Object.keys(M)) { S[l].metric = { ...S[l].metric, ...M[l].metric }; S[l].diff = M[l].diff; S[l].region = M[l].region; }

const L: Record<string, any> = {
  en: { one: 'Score %{pct}% or more in a %{arg}-question quiz', other: 'Score %{pct}% or more in %{n} quizzes of %{arg} questions' },
  es: { one: 'Consigue %{pct}% o más en un quiz de %{arg} preguntas', other: 'Consigue %{pct}% o más en %{n} quizzes de %{arg} preguntas' },
  fr: { one: 'Obtenez au moins %{pct} % dans un quiz de %{arg} questions', other: 'Obtenez au moins %{pct} % dans %{n} quiz de %{arg} questions' },
  hi: { one: '%{arg} प्रश्नों वाले क्विज़ में %{pct}% या अधिक स्कोर करें', other: '%{arg} प्रश्नों वाले %{n} क्विज़ में %{pct}% या अधिक स्कोर करें' },
  'zh-Hans': { one: '在 %{arg} 题的测验中得分达到 %{pct}% 或更高', other: '在 %{n} 次 %{arg} 题的测验中得分达到 %{pct}% 或更高' },
  he: { one: 'השיגו %{pct}% ומעלה בחידון של %{arg} שאלות', other: 'השיגו %{pct}% ומעלה ב-%{n} חידונים של %{arg} שאלות' },
  ar: { one: 'احصل على %{pct}% أو أكثر في اختبار من %{arg} سؤالًا', other: 'احصل على %{pct}% أو أكثر في %{n} اختبارات من %{arg} سؤالًا' },
};
for (const l of Object.keys(L)) S[l].metric.long_pct = L[l];

const K: Record<string, Record<string, any>> = {
  en: {
    mode_pct: { one: 'Score %{pct}% or more in a %{mode} quiz', other: 'Score %{pct}% or more in %{n} %{mode} quizzes' },
    mode_pct_diff: { one: 'Score %{pct}% or more in a %{mode} quiz on %{arg} difficulty', other: 'Score %{pct}% or more in %{n} %{mode} quizzes on %{arg} difficulty' },
    perfect_mode: { one: 'Get a perfect score in %{mode}', other: 'Get %{n} perfect scores in %{mode}' },
    perfect_mode_diff: { one: 'Get a perfect score in %{mode} on %{arg} difficulty', other: 'Get %{n} perfect scores in %{mode} on %{arg} difficulty' },
    speed_run: { one: 'Finish a %{q}-question %{mode} quiz in under %{pct} seconds with %{acc}%+ correct', other: 'Finish %{n} %{q}-question %{mode} quizzes in under %{pct} seconds each with %{acc}%+ correct' },
  },
  es: {
    mode_pct: { one: 'Consigue %{pct}% o más en un quiz de %{mode}', other: 'Consigue %{pct}% o más en %{n} quizzes de %{mode}' },
    mode_pct_diff: { one: 'Consigue %{pct}% o más en un quiz de %{mode} en dificultad %{arg}', other: 'Consigue %{pct}% o más en %{n} quizzes de %{mode} en dificultad %{arg}' },
    perfect_mode: { one: 'Consigue una puntuación perfecta en %{mode}', other: 'Consigue %{n} puntuaciones perfectas en %{mode}' },
    perfect_mode_diff: { one: 'Consigue una puntuación perfecta en %{mode} en dificultad %{arg}', other: 'Consigue %{n} puntuaciones perfectas en %{mode} en dificultad %{arg}' },
    speed_run: { one: 'Termina un quiz de %{mode} de %{q} preguntas en menos de %{pct} segundos con %{acc}%+ de aciertos', other: 'Termina %{n} quizzes de %{mode} de %{q} preguntas en menos de %{pct} segundos cada uno con %{acc}%+ de aciertos' },
  },
  fr: {
    mode_pct: { one: 'Obtenez au moins %{pct} % dans un quiz %{mode}', other: 'Obtenez au moins %{pct} % dans %{n} quiz %{mode}' },
    mode_pct_diff: { one: 'Obtenez au moins %{pct} % dans un quiz %{mode} en difficulté %{arg}', other: 'Obtenez au moins %{pct} % dans %{n} quiz %{mode} en difficulté %{arg}' },
    perfect_mode: { one: 'Faites un sans-faute dans %{mode}', other: 'Faites %{n} sans-faute dans %{mode}' },
    perfect_mode_diff: { one: 'Faites un sans-faute dans %{mode} en difficulté %{arg}', other: 'Faites %{n} sans-faute dans %{mode} en difficulté %{arg}' },
    speed_run: { one: 'Terminez un quiz %{mode} de %{q} questions en moins de %{pct} secondes avec %{acc} %+ de bonnes réponses', other: 'Terminez %{n} quiz %{mode} de %{q} questions en moins de %{pct} secondes chacun avec %{acc} %+ de bonnes réponses' },
  },
  hi: {
    mode_pct: { one: '%{mode} क्विज़ में %{pct}% या अधिक स्कोर करें', other: '%{n} %{mode} क्विज़ में %{pct}% या अधिक स्कोर करें' },
    mode_pct_diff: { one: '%{arg} कठिनाई में %{mode} क्विज़ में %{pct}% या अधिक स्कोर करें', other: '%{arg} कठिनाई में %{n} %{mode} क्विज़ में %{pct}% या अधिक स्कोर करें' },
    perfect_mode: { one: '%{mode} में पूर्ण स्कोर पाएँ', other: '%{mode} में %{n} पूर्ण स्कोर पाएँ' },
    perfect_mode_diff: { one: '%{arg} कठिनाई में %{mode} में पूर्ण स्कोर पाएँ', other: '%{arg} कठिनाई में %{mode} में %{n} पूर्ण स्कोर पाएँ' },
    speed_run: { one: '%{q} प्रश्नों वाला %{mode} क्विज़ %{pct} सेकंड से कम में %{acc}%+ सही के साथ पूरा करें', other: '%{q} प्रश्नों वाले %{n} %{mode} क्विज़ हर बार %{pct} सेकंड से कम में %{acc}%+ सही के साथ पूरे करें' },
  },
  'zh-Hans': {
    mode_pct: { one: '在一次%{mode}测验中得分达到 %{pct}% 或更高', other: '在 %{n} 次%{mode}测验中得分达到 %{pct}% 或更高' },
    mode_pct_diff: { one: '在%{arg}难度的一次%{mode}测验中得分达到 %{pct}% 或更高', other: '在%{arg}难度的 %{n} 次%{mode}测验中得分达到 %{pct}% 或更高' },
    perfect_mode: { one: '在%{mode}中拿到满分', other: '在%{mode}中拿到 %{n} 次满分' },
    perfect_mode_diff: { one: '在%{arg}难度的%{mode}中拿到满分', other: '在%{arg}难度的%{mode}中拿到 %{n} 次满分' },
    speed_run: { one: '在 %{pct} 秒内完成一次 %{q} 题的%{mode}测验，正确率达到 %{acc}%+', other: '每次在 %{pct} 秒内完成 %{n} 次 %{q} 题的%{mode}测验，正确率达到 %{acc}%+' },
  },
  he: {
    mode_pct: { one: 'השיגו %{pct}% ומעלה בחידון %{mode}', other: 'השיגו %{pct}% ומעלה ב-%{n} חידוני %{mode}' },
    mode_pct_diff: { one: 'השיגו %{pct}% ומעלה בחידון %{mode} ברמת קושי %{arg}', other: 'השיגו %{pct}% ומעלה ב-%{n} חידוני %{mode} ברמת קושי %{arg}' },
    perfect_mode: { one: 'השיגו ציון מושלם ב%{mode}', other: 'השיגו %{n} ציונים מושלמים ב%{mode}' },
    perfect_mode_diff: { one: 'השיגו ציון מושלם ב%{mode} ברמת קושי %{arg}', other: 'השיגו %{n} ציונים מושלמים ב%{mode} ברמת קושי %{arg}' },
    speed_run: { one: 'סיימו חידון %{mode} של %{q} שאלות תוך פחות מ-%{pct} שניות עם %{acc}%+ תשובות נכונות', other: 'סיימו %{n} חידוני %{mode} של %{q} שאלות, כל אחד תוך פחות מ-%{pct} שניות עם %{acc}%+ תשובות נכונות' },
  },
  ar: {
    mode_pct: { one: 'احصل على %{pct}% أو أكثر في اختبار %{mode}', other: 'احصل على %{pct}% أو أكثر في %{n} اختبارات %{mode}' },
    mode_pct_diff: { one: 'احصل على %{pct}% أو أكثر في اختبار %{mode} بمستوى %{arg}', other: 'احصل على %{pct}% أو أكثر في %{n} اختبارات %{mode} بمستوى %{arg}' },
    perfect_mode: { one: 'احصل على درجة كاملة في %{mode}', other: 'احصل على %{n} درجات كاملة في %{mode}' },
    perfect_mode_diff: { one: 'احصل على درجة كاملة في %{mode} بمستوى %{arg}', other: 'احصل على %{n} درجات كاملة في %{mode} بمستوى %{arg}' },
    speed_run: { one: 'أنهِ اختبار %{mode} من %{q} سؤالًا في أقل من %{pct} ثانية مع %{acc}%+ إجابات صحيحة', other: 'أنهِ %{n} اختبارات %{mode} من %{q} سؤالًا، كلٌّ في أقل من %{pct} ثانية مع %{acc}%+ إجابات صحيحة' },
  },
};
for (const l of Object.keys(K)) Object.assign(S[l].metric, K[l]);

const K2: Record<string, Record<string, any>> = {
  en: {
    compass_pct: { one: 'In a %{mode}, get %{pct}% of the rounds within 10°', other: 'In %{n} %{mode} runs, get %{pct}% of the rounds within 10°' },
    bullseyes: 'Hit %{n} bullseyes (within 3°) in the %{mode}', compass_ace: 'Hit a bullseye in every round of a %{mode}',
    trail_lives: { one: 'Finish a %{mode} quiz with %{q} or more lives left', other: 'Finish %{n} %{mode} quizzes with %{q} or more lives left' },
    draw_perfects: 'Draw %{n} borders with a Perfect rating in %{mode}',
  },
  es: {
    compass_pct: { one: 'En un %{mode}, deja el %{pct}% de las rondas a menos de 10°', other: 'En %{n} partidas de %{mode}, deja el %{pct}% de las rondas a menos de 10°' },
    bullseyes: 'Da en la diana %{n} veces (a menos de 3°) en el %{mode}', compass_ace: 'Da en la diana en todas las rondas de un %{mode}',
    trail_lives: { one: 'Termina un quiz de %{mode} con %{q} o más vidas', other: 'Termina %{n} quizzes de %{mode} con %{q} o más vidas' },
    draw_perfects: 'Dibuja %{n} fronteras con valoración Perfecta en %{mode}',
  },
  fr: {
    compass_pct: { one: 'Dans un %{mode}, placez %{pct} % des manches à moins de 10°', other: 'Dans %{n} parties de %{mode}, placez %{pct} % des manches à moins de 10°' },
    bullseyes: 'Faites %{n} en plein dans le mille (à moins de 3°) dans le %{mode}', compass_ace: 'Faites mouche à chaque manche d’un %{mode}',
    trail_lives: { one: 'Terminez un quiz %{mode} avec au moins %{q} vies restantes', other: 'Terminez %{n} quiz %{mode} avec au moins %{q} vies restantes' },
    draw_perfects: 'Tracez %{n} frontières avec la note Parfait dans %{mode}',
  },
  hi: {
    compass_pct: { one: '%{mode} में %{pct}% राउंड 10° के भीतर रखें', other: '%{n} %{mode} में %{pct}% राउंड 10° के भीतर रखें' },
    bullseyes: '%{mode} में %{n} बार बुल्सआई (3° के भीतर) लगाएँ', compass_ace: '%{mode} के हर राउंड में बुल्सआई लगाएँ',
    trail_lives: { one: '%{mode} क्विज़ कम से कम %{q} जीवन बचे रहते पूरा करें', other: '%{n} %{mode} क्विज़ कम से कम %{q} जीवन बचे रहते पूरे करें' },
    draw_perfects: '%{mode} में %{n} सीमाएँ “परफेक्ट” रेटिंग के साथ बनाएँ',
  },
  'zh-Hans': {
    compass_pct: { one: '在一次%{mode}中，让 %{pct}% 的回合误差在 10° 以内', other: '在 %{n} 次%{mode}中，让 %{pct}% 的回合误差在 10° 以内' },
    bullseyes: '在%{mode}中命中 %{n} 次靶心（误差 3° 以内）', compass_ace: '在一次%{mode}中每一轮都命中靶心',
    trail_lives: { one: '完成一次%{mode}测验并保留至少 %{q} 条生命', other: '完成 %{n} 次%{mode}测验并保留至少 %{q} 条生命' },
    draw_perfects: '在%{mode}中画出 %{n} 条获得“完美”评级的边界',
  },
  he: {
    compass_pct: { one: 'ב%{mode}, השיגו %{pct}% מהסיבובים בטווח 10°', other: 'ב-%{n} משחקי %{mode}, השיגו %{pct}% מהסיבובים בטווח 10°' },
    bullseyes: 'קלעו %{n} פעמים בול (בטווח 3°) ב%{mode}', compass_ace: 'קלעו בול בכל סיבוב של %{mode}',
    trail_lives: { one: 'סיימו חידון %{mode} עם %{q} חיים או יותר', other: 'סיימו %{n} חידוני %{mode} עם %{q} חיים או יותר' },
    draw_perfects: 'צרו %{n} גבולות בדירוג מושלם ב%{mode}',
  },
  ar: {
    compass_pct: { one: 'في %{mode}، اجعل %{pct}% من الجولات ضمن 10°', other: 'في %{n} جولات من %{mode}، اجعل %{pct}% من الجولات ضمن 10°' },
    bullseyes: 'أصب المركز %{n} مرات (ضمن 3°) في %{mode}', compass_ace: 'أصب المركز في كل جولة من %{mode}',
    trail_lives: { one: 'أنهِ اختبار %{mode} مع بقاء %{q} أرواح أو أكثر', other: 'أنهِ %{n} اختبارات %{mode} مع بقاء %{q} أرواح أو أكثر' },
    draw_perfects: 'ارسم %{n} حدود بتقييم ممتاز في %{mode}',
  },
};
for (const l of Object.keys(K2)) Object.assign(S[l].metric, K2[l]);

const SHORT: Record<string, Record<string, any>> = {
  en: {
    maps: '%{n} maps',
    correct: { one: 'Get %{n} answer right', other: 'Get %{n} answers right' }, gold: 'Earn %{n} gold', best_pct: 'Score %{n}%+ in a quiz',
    pct_count: { one: 'Score %{pct}%+ in a quiz', other: 'Score %{pct}%+ in %{n} quizzes' },
    fast_quiz: 'Finish a quiz in under %{pct}s with 70%+', mode_correct: 'Get %{n} right in %{mode}', distinct_modes: 'Play %{n} different modes',
    perfect_easy_flag: 'Perfect Flags quiz on Easy', beat_best: 'Beat your best in %{mode}',
    mode_pct: { one: 'Score %{pct}%+ in %{mode}', other: 'Score %{pct}%+ in %{n} %{mode} quizzes' },
    mode_pct_diff: { one: 'Score %{pct}%+ in %{mode} (%{arg})', other: 'Score %{pct}%+ in %{n} %{mode} quizzes (%{arg})' },
    perfect_mode: { one: 'Perfect score in %{mode}', other: '%{n} perfect scores in %{mode}' },
    perfect_mode_diff: { one: 'Perfect %{mode} on %{arg}', other: '%{n} perfect %{mode} on %{arg}' },
    speed_run: { one: '%{mode}: %{q} questions in %{pct}s, %{acc}%+ right', other: '%{n}x %{mode}: %{q} questions in %{pct}s, %{acc}%+ right' },
    compass_pct: { one: '%{mode}: %{pct}% of rounds within 10°', other: '%{n}x %{mode}: %{pct}% within 10°' },
    bullseyes: 'Hit %{n} bullseyes in %{mode}', compass_ace: 'Bullseye every round in %{mode}',
    trail_lives: { one: '%{mode} with %{q}+ lives left', other: '%{n}x %{mode} with %{q}+ lives left' },
    draw_perfects: 'Get %{n} Perfect borders in %{mode}', continent_correct: 'Get %{n} %{arg} answers right',
    diff_score: { one: 'Score %{pct}%+ on %{arg}', other: 'Score %{pct}%+ on %{arg} (%{n} quizzes)' },
    long_pct: { one: 'Score %{pct}%+ in a %{arg}-question quiz', other: 'Score %{pct}%+ in %{n} quizzes of %{arg}' },
    mode_best: 'Reach %{n} in %{mode}',
  },
  es: {
    maps: '%{n} mapas',
    speed_run: { one: '%{q} preguntas de %{mode} en %{pct} s con %{acc}%+', other: '%{n}×: %{q} preguntas de %{mode} en %{pct} s con %{acc}%+' },
    mode_pct_diff: { one: '%{pct}%+ en %{mode} (%{arg})', other: '%{pct}%+ en %{n} %{mode} (%{arg})' },
    perfect_mode_diff: { one: '%{mode} perfecto en %{arg}', other: '%{n} %{mode} perfectos en %{arg}' },
    compass_pct: { one: '%{mode}: %{pct}% a menos de 10°', other: '%{n}× %{mode}: %{pct}% a menos de 10°' },
    trail_lives: { one: '%{mode} con %{q}+ vidas', other: '%{n}× %{mode} con %{q}+ vidas' },
    bullseyes: '%{n} dianas en %{mode}', compass_ace: 'Diana en cada ronda de %{mode}', draw_perfects: '%{n} fronteras Perfectas en %{mode}',
    diff_score: { one: '%{pct}%+ en dificultad %{arg}', other: '%{pct}%+ en dificultad %{arg} (%{n} quizzes)' },
  },
  fr: {
    maps: '%{n} cartes',
    speed_run: { one: '%{q} questions %{mode} en %{pct} s, %{acc} %+', other: '%{n} × %{q} questions %{mode} en %{pct} s, %{acc} %+' },
    mode_pct_diff: { one: '%{pct} %+ en %{mode} (%{arg})', other: '%{pct} %+ dans %{n} %{mode} (%{arg})' },
    perfect_mode_diff: { one: '%{mode} parfait en %{arg}', other: '%{n} %{mode} parfaits en %{arg}' },
    compass_pct: { one: '%{mode} : %{pct} % à moins de 10°', other: '%{n} × %{mode} : %{pct} % à moins de 10°' },
    trail_lives: { one: '%{mode} avec %{q}+ vies', other: '%{n} × %{mode} avec %{q}+ vies' },
    bullseyes: '%{n} mille dans %{mode}', compass_ace: 'Mille à chaque manche de %{mode}', draw_perfects: '%{n} frontières Parfaites dans %{mode}',
    diff_score: { one: '%{pct} %+ en difficulté %{arg}', other: '%{pct} %+ en difficulté %{arg} (%{n} quiz)' },
  },
  hi: {
    maps: '%{n} नक्शे',
    speed_run: { one: '%{mode}: %{q} प्रश्न %{pct} सेकंड में, %{acc}%+', other: '%{n}× %{mode}: %{q} प्रश्न %{pct} सेकंड में, %{acc}%+' },
    mode_pct_diff: { one: '%{mode} (%{arg}) में %{pct}%+', other: '%{n} %{mode} (%{arg}) में %{pct}%+' },
    perfect_mode_diff: { one: '%{mode} (%{arg}) में पूर्ण स्कोर', other: '%{mode} (%{arg}) में %{n} पूर्ण स्कोर' },
    compass_pct: { one: '%{mode}: %{pct}% राउंड 10° के भीतर', other: '%{n}× %{mode}: %{pct}% राउंड 10° के भीतर' },
    trail_lives: { one: '%{mode} में %{q}+ जीवन बचाकर पूरा करें', other: '%{n}× %{mode} में %{q}+ जीवन बचाकर पूरा करें' },
    bullseyes: '%{mode} में %{n} बुल्सआई', compass_ace: '%{mode} के हर राउंड में बुल्सआई', draw_perfects: '%{mode} में %{n} परफेक्ट सीमाएँ',
    diff_score: { one: '%{arg} कठिनाई में %{pct}%+', other: '%{arg} कठिनाई में %{pct}%+ (%{n} क्विज़)' },
  },
  'zh-Hans': {
    maps: '%{n} 张地图',
    speed_run: { one: '%{mode}：%{q} 题 %{pct} 秒内，正确率 %{acc}%+', other: '%{n} 次 %{mode}：%{q} 题 %{pct} 秒内，正确率 %{acc}%+' },
    mode_pct_diff: { one: '%{mode}（%{arg}）得分 %{pct}%+', other: '%{n} 次 %{mode}（%{arg}）得分 %{pct}%+' },
    perfect_mode_diff: { one: '%{mode}（%{arg}）满分', other: '%{mode}（%{arg}）满分 %{n} 次' },
    compass_pct: { one: '%{mode}：%{pct}% 回合误差 10° 内', other: '%{n} 次%{mode}：%{pct}% 回合误差 10° 内' },
    trail_lives: { one: '%{mode} 保留 %{q}+ 条生命通关', other: '%{n} 次 %{mode} 保留 %{q}+ 条生命通关' },
    bullseyes: '%{mode}中命中 %{n} 次靶心', compass_ace: '%{mode}每轮命中靶心', draw_perfects: '%{mode}中 %{n} 条“完美”边界',
    diff_score: { one: '%{arg}难度得分 %{pct}%+', other: '%{arg}难度得分 %{pct}%+（%{n} 次）' },
  },
  he: {
    maps: '%{n} מפות',
    speed_run: { one: '%{mode}: %{q} שאלות ב-%{pct} שנ׳, %{acc}%+', other: '%{n}× %{mode}: %{q} שאלות ב-%{pct} שנ׳, %{acc}%+' },
    mode_pct_diff: { one: '%{pct}%+ ב%{mode} (%{arg})', other: '%{pct}%+ ב-%{n} חידוני %{mode} (%{arg})' },
    perfect_mode_diff: { one: 'ציון מושלם ב%{mode} (%{arg})', other: '%{n} ציונים מושלמים ב%{mode} (%{arg})' },
    compass_pct: { one: '%{mode}: %{pct}% מהסיבובים בטווח 10°', other: '%{n}× %{mode}: %{pct}% מהסיבובים בטווח 10°' },
    trail_lives: { one: '%{mode} עם %{q}+ חיים', other: '%{n}× %{mode} עם %{q}+ חיים' },
    bullseyes: '%{n} פעמים בול ב%{mode}', compass_ace: 'בול בכל סיבוב ב%{mode}', draw_perfects: '%{n} גבולות מושלמים ב%{mode}',
    diff_score: { one: '%{pct}%+ ברמת קושי %{arg}', other: '%{pct}%+ ברמת קושי %{arg} (%{n} חידונים)' },
  },
  ar: {
    maps: '%{n} خرائط',
    speed_run: { one: '%{mode}: %{q} سؤالًا خلال %{pct} ث، %{acc}%+', other: '%{n}× %{mode}: %{q} سؤالًا خلال %{pct} ث، %{acc}%+' },
    mode_pct_diff: { one: '%{pct}%+ في %{mode} (%{arg})', other: '%{pct}%+ في %{n} اختبارات %{mode} (%{arg})' },
    perfect_mode_diff: { one: 'درجة كاملة في %{mode} (%{arg})', other: '%{n} درجات كاملة في %{mode} (%{arg})' },
    compass_pct: { one: '%{mode}: %{pct}% من الجولات ضمن 10°', other: '%{n}× %{mode}: %{pct}% من الجولات ضمن 10°' },
    trail_lives: { one: '%{mode} مع %{q}+ أرواح', other: '%{n}× %{mode} مع %{q}+ أرواح' },
    bullseyes: '%{n} إصابات مركز في %{mode}', compass_ace: 'إصابة مركز في كل جولة من %{mode}', draw_perfects: '%{n} حدود ممتازة في %{mode}',
    diff_score: { one: '%{pct}%+ بمستوى %{arg}', other: '%{pct}%+ بمستوى %{arg} (%{n} اختبارات)' },
  },
};
for (const l of Object.keys(SHORT)) {
  const { maps, ...metrics } = SHORT[l];
  S[l].maps = maps;
  Object.assign(S[l].metric, metrics);
}

const QC: Record<string, string> = { en: 'Daily Missions complete!', es: '¡Misiones diarias completadas!', fr: 'Missions quotidiennes terminées !', hi: 'दैनिक मिशन पूरे!', 'zh-Hans': '每日任务完成！', he: 'המשימות היומיות הושלמו!', ar: 'اكتملت المهام اليومية!' };
for (const l of Object.keys(QC)) S[l].questsComplete = QC[l];
for (const locale of Object.keys(S)) (translations[locale] as any).dailyQuests = S[locale];
{
  const K: Record<string, Record<string, string>> = {"dailyQuests.conquerorTier":{"en":"Conqueror","es":"Conquistador","fr":"Conquérant","hi":"विजेता","zh-Hans":"征服者","he":"כובש","ar":"الفاتح"},"dailyQuests.conquerorChest":{"en":"%{tier} Chest","es":"Cofre %{tier}","fr":"Coffre %{tier}","hi":"%{tier} संदूक","zh-Hans":"%{tier}宝箱","he":"תיבת %{tier}","ar":"صندوق %{tier}"},"dailyQuests.conquerorLocked":{"en":"Finish today's Conqueror quest to open this chest. It is one tier above your Daily Chest.","es":"Completa la misión de Conquistador de hoy para abrir este cofre. Es un nivel superior a tu Cofre diario.","fr":"Terminez la quête Conquérant du jour pour ouvrir ce coffre. Il a un niveau de plus que votre Coffre quotidien.","hi":"यह संदूक खोलने के लिए आज की विजेता क्वेस्ट पूरी करें। यह आपके दैनिक संदूक से एक स्तर ऊपर है।","zh-Hans":"完成今天的征服者任务即可打开这个宝箱。它比你的每日宝箱高一级。","he":"סיימו את משימת הכובש של היום כדי לפתוח את התיבה. היא דרגה אחת מעל התיבה היומית שלכם.","ar":"أكمل مهمة الفاتح اليوم لفتح هذا الصندوق. إنه أعلى بمستوى واحد من صندوقك اليومي."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"dailyQuests.conquerorOnly":{"en":"Conqueror only","es":"Solo Conquistador","fr":"Conquérant uniquement","hi":"केवल विजेता","zh-Hans":"仅限征服者","he":"לכובשים בלבד","ar":"للفاتحين فقط"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"dailyQuests.metric.mode_best_millionaire":{"en":"Reach question %{n} in %{mode}","es":"Llega a la pregunta %{n} en %{mode}","fr":"Atteignez la question %{n} dans %{mode}","hi":"%{mode} में प्रश्न %{n} तक पहुँचें","zh-Hans":"在%{mode}中答到第 %{n} 题","he":"הגיעו לשאלה %{n} ב%{mode}","ar":"اوصل إلى السؤال %{n} في %{mode}"},"dailyQuests.metric.mode_best_gauntlet":{"en":"Reach round %{n} in %{mode}","es":"Llega a la ronda %{n} en %{mode}","fr":"Atteignez la manche %{n} dans %{mode}","hi":"%{mode} में राउंड %{n} तक पहुँचें","zh-Hans":"在%{mode}中闯到第 %{n} 轮","he":"הגיעו לסיבוב %{n} ב%{mode}","ar":"اوصل إلى الجولة %{n} في %{mode}"},"dailyQuests.conquerorLocked":{"en":"Finish today's Conqueror mission to open this chest. It is one tier above your Daily Chest.","es":"Completa la misión de Conquistador de hoy para abrir este cofre. Es un nivel superior a tu Cofre diario.","fr":"Terminez la mission Conquérant du jour pour ouvrir ce coffre. Il a un niveau de plus que votre Coffre quotidien.","hi":"यह संदूक खोलने के लिए आज का विजेता मिशन पूरा करें। यह आपके दैनिक संदूक से एक स्तर ऊपर है।","zh-Hans":"完成今天的征服者任务即可打开这个宝箱。它比你的每日宝箱高一级。","he":"סיימו את משימת הכובש של היום כדי לפתוח את התיבה. היא דרגה אחת מעל התיבה היומית שלכם.","ar":"أكمل مهمة الفاتح اليوم لفتح هذا الصندوق. إنه أعلى بمستوى واحد من صندوقك اليومي."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"dailyQuests.metric.mode_best_gauntlet":{"en":"Reach stage %{n} in %{mode}","es":"Llega a la etapa %{n} en %{mode}","fr":"Atteignez l’étape %{n} dans %{mode}","hi":"%{mode} में चरण %{n} तक पहुँचें","zh-Hans":"在%{mode}中到达第 %{n} 阶段","he":"הגיעו לשלב %{n} ב%{mode}","ar":"اوصل إلى المرحلة %{n} في %{mode}"},"dailyQuests.metric.perfect_mode_millionaire":{"en":"Win a %{mode} game","es":"Gana una partida de %{mode}","fr":"Gagnez une partie de %{mode}","hi":"%{mode} का एक गेम जीतें","zh-Hans":"赢得一局%{mode}","he":"נצחו במשחק %{mode}","ar":"اربح لعبة %{mode}"},"dailyQuests.metric.perfect_mode_nightmare":{"en":"Complete the %{mode} quiz","es":"Completa el quiz %{mode}","fr":"Terminez le quiz %{mode}","hi":"%{mode} क्विज़ पूरा करें","zh-Hans":"完成%{mode}测验","he":"השלימו את חידון %{mode}","ar":"أكمل اختبار %{mode}"},"dailyQuests.metric.draw_greats":{"en":"Draw %{n} borders rated Great or better in %{mode}","es":"Dibuja %{n} fronteras con valoración Genial o mejor en %{mode}","fr":"Tracez %{n} frontières notées Super ou mieux dans %{mode}","hi":"%{mode} में %{n} सीमाएँ “ग्रेट” या बेहतर रेटिंग के साथ बनाएँ","zh-Hans":"在%{mode}中画出 %{n} 条“很棒”或更高评级的边界","he":"צרו %{n} גבולות בדירוג מצוין ומעלה ב%{mode}","ar":"ارسم %{n} حدود بتقييم رائع أو أفضل في %{mode}"},"dailyQuests.metric.compass_good":{"en":"Get %{n} good rounds (within 10°) in the %{mode}","es":"Consigue %{n} rondas buenas (a menos de 10°) en el %{mode}","fr":"Réussissez %{n} bonnes manches (à moins de 10°) dans le %{mode}","hi":"%{mode} में %{n} अच्छे राउंड (10° के भीतर) पाएँ","zh-Hans":"在%{mode}中获得 %{n} 个好回合（误差 10° 以内）","he":"השיגו %{n} סיבובים טובים (בטווח 10°) ב%{mode}","ar":"احصل على %{n} جولات جيدة (ضمن 10°) في %{mode}"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"dailyQuests.chestDropRule":{"en":"Miss a day and your chest drops one tier.","es":"Si faltas un día, tu cofre baja un nivel.","fr":"Manquez un jour et votre coffre perd un niveau.","hi":"एक दिन चूके तो आपका संदूक एक स्तर नीचे चला जाता है।","zh-Hans":"缺席一天，宝箱降一级。","he":"פספסת יום? התיבה יורדת דרגה אחת.","ar":"إذا فاتك يوم ينخفض صندوقك مستوى واحداً."},"dailyQuests.conquerorLocked":{"en":"Complete today's Conqueror mission to open this chest. It is the same tier as your Daily Chest.","es":"Completa la misión de Conquistador de hoy para abrir este cofre. Es del mismo nivel que tu Cofre diario.","fr":"Terminez la mission Conquérant du jour pour ouvrir ce coffre. Il est du même niveau que votre Coffre quotidien.","hi":"यह संदूक खोलने के लिए आज का विजेता मिशन पूरा करें। यह आपके दैनिक संदूक के समान स्तर का है।","zh-Hans":"完成今日征服者任务即可开启此宝箱。它与你的每日宝箱同一等级。","he":"השלם את משימת הכובש של היום כדי לפתוח את התיבה. היא באותה דרגה כמו התיבה היומית שלך.","ar":"أكمل مهمة الفاتح اليوم لفتح هذا الصندوق. إنه بنفس مستوى صندوقك اليومي."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"dailyQuests.close":{"en":"Got it","es":"Entendido","fr":"Compris","hi":"ठीक है","zh-Hans":"知道了","he":"הבנתי","ar":"حسناً"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"dailyQuests.metric.diff_score_any.one":{"en":"Score %{pct}% or more in a quiz","es":"Consigue %{pct}% o más en un quiz","fr":"Obtenez au moins %{pct} % dans un quiz","hi":"किसी क्विज़ में %{pct}% या अधिक स्कोर करें","zh-Hans":"在一次测验中得分达到 %{pct}% 或更高","he":"השיגו %{pct}% ומעלה בחידון","ar":"احصل على %{pct}% أو أكثر في اختبار"},"dailyQuests.metric.diff_score_any.other":{"en":"Score %{pct}% or more in %{n} quizzes","es":"Consigue %{pct}% o más en %{n} quizzes","fr":"Obtenez au moins %{pct} % dans %{n} quiz","hi":"%{n} क्विज़ में %{pct}% या अधिक स्कोर करें","zh-Hans":"在 %{n} 次测验中得分达到 %{pct}% 或更高","he":"השיגו %{pct}% ומעלה ב-%{n} חידונים","ar":"احصل على %{pct}% أو أكثر في %{n} اختبارات"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
