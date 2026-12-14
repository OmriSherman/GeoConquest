// Daily Quests copy for the quests added with the Passport / Gem Hunt / Daily Challenge update (migration 20261204000000).
// Registered by i18n.ts (mutates the shared catalog), same pattern as weeklyStrings.ts, so it never conflicts with strings.ts.
// A quest title is dailyQuests.metric.<metric>; only metrics that did not exist before need text here.
import { translations } from './strings';

const M: Record<string, { metric: Record<string, any>; bonus: string }> = {
  en: {
    bonus: 'Mission bonus',
    metric: {
      stamp_found: 'Collect a Passport stamp',
      stamp_hunt: 'Get %{n} countries right that you have no stamp for yet',
      hunt_play: { one: 'Start a Gem Hunt', other: 'Start %{n} Gem Hunts' },
      hunt_win: 'Win a Gem Hunt',
      hunt_best: 'Get %{n} questions right in one Gem Hunt',
      hunt_correct: 'Get %{n} Gem Hunt questions right',
      dc_flawless: 'Ace the Daily Challenge: all right, no hints, each in under %{pct} seconds',
      mode_plays: 'Play %{n} %{mode} quizzes',
    },
  },
  es: {
    bonus: 'Bono de misión',
    metric: {
      stamp_found: 'Consigue un sello del Pasaporte',
      stamp_hunt: 'Acierta %{n} países de los que aún no tienes sello',
      hunt_play: { one: 'Empieza una Caza de gemas', other: 'Empieza %{n} Cazas de gemas' },
      hunt_win: 'Gana una Caza de gemas',
      hunt_best: 'Acierta %{n} preguntas en una Caza de gemas',
      hunt_correct: 'Acierta %{n} preguntas de la Caza de gemas',
      dc_flawless: 'Domina el Desafío diario: todo bien, sin pistas y cada una en menos de %{pct} segundos',
      mode_plays: 'Juega %{n} quizzes de %{mode}',
    },
  },
  fr: {
    bonus: 'Bonus de mission',
    metric: {
      stamp_found: 'Obtenez un tampon du Passeport',
      stamp_hunt: 'Répondez juste pour %{n} pays dont vous n’avez pas encore le tampon',
      hunt_play: { one: 'Lancez une Chasse aux gemmes', other: 'Lancez %{n} Chasses aux gemmes' },
      hunt_win: 'Gagnez une Chasse aux gemmes',
      hunt_best: 'Répondez juste à %{n} questions dans une même Chasse aux gemmes',
      hunt_correct: 'Répondez juste à %{n} questions de la Chasse aux gemmes',
      dc_flawless: 'Réussissez le Défi quotidien : tout juste, sans indice, chacun en moins de %{pct} secondes',
      mode_plays: 'Jouez à %{n} quiz %{mode}',
    },
  },
  hi: {
    bonus: 'मिशन बोनस',
    metric: {
      stamp_found: 'पासपोर्ट का एक स्टैम्प पाएँ',
      stamp_hunt: '%{n} ऐसे देशों के सही उत्तर दें जिनका स्टैम्प आपके पास नहीं है',
      hunt_play: { one: 'एक रत्न की खोज शुरू करें', other: '%{n} रत्न की खोज शुरू करें' },
      hunt_win: 'एक रत्न की खोज जीतें',
      hunt_best: 'एक ही रत्न की खोज में %{n} प्रश्न सही करें',
      hunt_correct: 'रत्न की खोज में %{n} प्रश्न सही करें',
      dc_flawless: 'दैनिक चुनौती में महारत: सब सही, बिना संकेत, हर एक %{pct} सेकंड से कम में',
      mode_plays: '%{n} %{mode} क्विज़ खेलें',
    },
  },
  'zh-Hans': {
    bonus: '任务奖励',
    metric: {
      stamp_found: '收集一枚护照印章',
      stamp_hunt: '答对 %{n} 个你还没有印章的国家',
      hunt_play: '开始 %{n} 次宝石大搜寻',
      hunt_win: '赢得一次宝石大搜寻',
      hunt_best: '在一次宝石大搜寻中答对 %{n} 题',
      hunt_correct: '在宝石大搜寻中答对 %{n} 题',
      dc_flawless: '完美完成每日挑战：全部答对、不用提示、每题少于 %{pct} 秒',
      mode_plays: '玩 %{n} 次%{mode}测验',
    },
  },
  he: {
    bonus: 'בונוס משימה',
    metric: {
      stamp_found: 'אספו חותמת דרכון',
      stamp_hunt: 'ענו נכון על %{n} מדינות שעדיין אין לכם חותמת עבורן',
      hunt_play: { one: 'התחילו ציד אבני חן', other: 'התחילו %{n} ציודי אבני חן' },
      hunt_win: 'נצחו בציד אבני חן',
      hunt_best: 'ענו נכון על %{n} שאלות בציד אבני חן אחד',
      hunt_correct: 'ענו נכון על %{n} שאלות בציד אבני חן',
      dc_flawless: 'שלטו באתגר היומי: הכול נכון, בלי רמזים, כל תשובה תוך פחות מ-%{pct} שניות',
      mode_plays: 'שחקו %{n} חידוני %{mode}',
    },
  },
  ar: {
    bonus: 'مكافأة المهمة',
    metric: {
      stamp_found: 'اجمع ختمًا في جواز السفر',
      stamp_hunt: 'أجب بشكل صحيح عن %{n} دولة ليس لديك ختمها بعد',
      hunt_play: { one: 'ابدأ صيد جواهر', other: 'ابدأ %{n} من صيد الجواهر' },
      hunt_win: 'اربح صيد جواهر',
      hunt_best: 'أجب بشكل صحيح عن %{n} سؤالاً في صيد جواهر واحد',
      hunt_correct: 'أجب بشكل صحيح عن %{n} سؤالاً في صيد الجواهر',
      dc_flawless: 'أتقن التحدي اليومي: كل الإجابات صحيحة بلا تلميحات وكل واحدة في أقل من %{pct} ثانية',
      mode_plays: 'العب %{n} اختبارات %{mode}',
    },
  },
};

for (const locale of Object.keys(M)) {
  const tr = translations[locale] as any;
  if (!tr) continue;
  tr.dailyQuests = tr.dailyQuests ?? {};
  tr.dailyQuests.bonus = M[locale].bonus;
  tr.dailyQuests.metric = { ...(tr.dailyQuests.metric ?? {}), ...M[locale].metric };
}
