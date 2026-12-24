import type { AppLocale } from '../i18n';

type Copy = {
  slides: [string, string][];
  confirm: string;
  keep: string;
  go: string;
  invite: string;
  shortfall: string;
  avatars: Record<string, string>;
  credit: string;
};

export const firstExperience: Record<AppLocale, Copy> = {
  "en": {
    "slides": [
      [
        "Your conquest begins.",
        "There's a lot going on in here. I'll show you around in about a minute."
      ],
      [
        "Passport: Your Empire",
        "Win gold in quizzes, then spend it on new countries. The bigger the empire, the bigger the glory."
      ],
      [
        "Passport: Quests",
        "Quests unlock as you play. Try new modes and reach new milestones, and more appear."
      ],
      [
        "Passport: Collection",
        "Your trophies, stamps and finds are kept here. Fill the shelves and show off."
      ],
      [
        "Daily Missions",
        "Three new missions every day: easy, medium and hard. Finish the *medium* one to open your *free Daily Chest*. Conqueror’s Pass players can earn up to two chests per day."
      ],
      [
        "Daily Missions",
        "Open your Daily Chest every day and it climbs to a better tier. Miss a day and it drops back."
      ],
      [
        "Locked Quizzes",
        "Some quizzes are locked. Tap a padlock to see exactly what it takes to open it."
      ],
      [
        "Shop: Countries",
        "Here's where your gold becomes land. Pick a country and claim it."
      ],
      [
        "Shop: Avatars",
        "Pick your style. Your avatar shows on the leaderboards and in the challenges, so make it yours. Some avatars are exclusive to Conqueror’s Pass."
      ],
      [
        "Weekly Challenges: Compete",
        "Every week, a new contest. Climb the leaderboard and earn rewards."
      ],
      [
        "Weekly Challenges: Qualify",
        "Play enough to qualify for the rankings. The card shows your progress toward the minimum."
      ],
      [
        "That's the tour!",
        "Play your first quiz and your empire starts growing. I'll be around if you need me."
      ]
    ],
    "confirm": "Sure? You can replay this any time from your Passport.",
    "keep": "Keep going",
    "go": "Let's go",
    "invite": "Keep {country} and claim more rewards.",
    "shortfall": "Not enough gold",
    "avatars": {
      "png_explorer_male": "Explorer",
      "png_explorer_female": "Explorer (F)",
      "png_explorer_dog": "Dog",
      "png_explorer_cat": "Cat"
    },
    "credit": "Powered by BigBrainGlob"
  },
  "es": {
    "slides": [
      [
        "Comienza tu conquista.",
        "Hay mucho por descubrir. En un minuto te enseño cómo funciona."
      ],
      [
        "Pasaporte: tu imperio",
        "Gana oro en los concursos y compra países. ¡Cuanto más grande sea tu imperio, mayor será la gloria!"
      ],
      [
        "Pasaporte: misiones",
        "Al jugar desbloqueas misiones. Prueba otros modos y alcanza nuevas metas para descubrir más."
      ],
      [
        "Pasaporte: colección",
        "Aquí guardas tus trofeos, sellos y hallazgos. ¡Llena las estanterías y presume de tu colección!"
      ],
      [
        "Misiones diarias",
        "Cada día hay tres misiones: fácil, media y difícil. Completa la *media* para abrir tu *cofre diario gratis*. Con el pase de Conquistador puedes ganar hasta dos cofres al día."
      ],
      [
        "Misiones diarias",
        "Abre el cofre diario cada día para subir de categoría. Si te saltas un día, baja."
      ],
      [
        "Concursos bloqueados",
        "Toca un candado para ver qué necesitas para desbloquear ese concurso."
      ],
      [
        "Tienda: países",
        "Aquí conviertes tu oro en territorio. Elige un país y hazlo tuyo."
      ],
      [
        "Tienda: avatares",
        "Tu avatar aparece en las clasificaciones y los desafíos. Elige uno a tu estilo. Algunos son exclusivos del pase de Conquistador."
      ],
      [
        "Desafíos semanales: compite",
        "Cada semana hay una competición nueva. Sube en la clasificación y gana premios."
      ],
      [
        "Desafíos semanales: clasifícate",
        "Para entrar en la clasificación debes alcanzar un mínimo. La tarjeta muestra cuánto te falta."
      ],
      [
        "¡Fin del recorrido!",
        "Juega tu primer concurso y empieza a ampliar tu imperio. Aquí estaré si me necesitas."
      ]
    ],
    "confirm": "¿Seguro? Puedes repetir el recorrido desde tu pasaporte cuando quieras.",
    "keep": "Continuar",
    "go": "¡Vamos!",
    "invite": "Conserva {country} y consigue más premios.",
    "shortfall": "Oro insuficiente",
    "avatars": {
      "png_explorer_male": "Explorador",
      "png_explorer_female": "Exploradora",
      "png_explorer_dog": "Perro",
      "png_explorer_cat": "Gato"
    },
    "credit": "Desarrollado por BigBrainGlob"
  },
  "fr": {
    "slides": [
      [
        "Ta conquête commence.",
        "Il y a beaucoup à découvrir. Je te fais visiter en une minute."
      ],
      [
        "Passeport : ton empire",
        "Gagne de l’or dans les quiz et achète de nouveaux pays. Plus ton empire grandit, plus ta gloire grandit !"
      ],
      [
        "Passeport : quêtes",
        "Les quêtes se débloquent en jouant. Essaie de nouveaux modes et franchis des étapes pour en découvrir davantage."
      ],
      [
        "Passeport : collection",
        "Tes trophées, tes tampons et tes trouvailles sont ici. Remplis tes étagères et montre ta collection !"
      ],
      [
        "Missions du jour",
        "Trois missions par jour : facile, moyenne et difficile. Termine la *moyenne* pour ouvrir ton *coffre quotidien gratuit*. Avec le pass Conquérant, gagne jusqu’à deux coffres par jour."
      ],
      [
        "Missions du jour",
        "Ouvre ton coffre chaque jour pour le faire monter en gamme. Si tu rates un jour, il redescend."
      ],
      [
        "Quiz verrouillés",
        "Touche un cadenas pour voir les conditions à remplir pour débloquer le quiz."
      ],
      [
        "Boutique : pays",
        "Ici, ton or devient territoire. Choisis un pays et ajoute-le à ton empire."
      ],
      [
        "Boutique : avatars",
        "Ton avatar apparaît dans les classements et les défis. Choisis ton style ! Certains avatars sont réservés au pass Conquérant."
      ],
      [
        "Défis hebdo : participe",
        "Un nouveau concours chaque semaine. Grimpe au classement et gagne des récompenses."
      ],
      [
        "Défis hebdo : qualifie-toi",
        "Atteins le minimum requis pour entrer au classement. Suis ta progression sur la carte du défi."
      ],
      [
        "Fin de la visite !",
        "Lance ton premier quiz pour agrandir ton empire. Je reste dans les parages si tu as besoin de moi."
      ]
    ],
    "confirm": "Tu veux arrêter ? Tu peux refaire la visite depuis ton passeport à tout moment.",
    "keep": "Continuer",
    "go": "C’est parti !",
    "invite": "Garde ta conquête ({country}) et gagne plus de récompenses.",
    "shortfall": "Pas assez d’or",
    "avatars": {
      "png_explorer_male": "Explorateur",
      "png_explorer_female": "Exploratrice",
      "png_explorer_dog": "Chien",
      "png_explorer_cat": "Chat"
    },
    "credit": "Développé par BigBrainGlob"
  },
  "hi": {
    "slides": [
      [
        "आपकी विजय शुरू होती है।",
        "यहाँ बहुत कुछ है। आइए, एक मिनट में सब जान लें।"
      ],
      [
        "पासपोर्ट: आपका साम्राज्य",
        "क्विज़ में सोना जीतें और उससे नए देश खरीदें। जितना बड़ा साम्राज्य, उतनी बड़ी शान!"
      ],
      [
        "पासपोर्ट: अभियान",
        "खेलते हुए नए अभियान खुलते हैं। अलग-अलग मोड आज़माएँ और नए लक्ष्य पूरे करें।"
      ],
      [
        "पासपोर्ट: संग्रह",
        "आपकी ट्रॉफ़ियाँ, मोहरें और खोजी हुई चीज़ें यहाँ हैं। अपना संग्रह बढ़ाएँ और सबको दिखाएँ।"
      ],
      [
        "दैनिक मिशन",
        "रोज़ तीन मिशन मिलते हैं: आसान, मध्यम और कठिन। *मध्यम* मिशन पूरा करके *मुफ़्त दैनिक चेस्ट* खोलें। कॉन्करर पास से रोज़ दो चेस्ट तक जीत सकते हैं।"
      ],
      [
        "दैनिक मिशन",
        "हर दिन चेस्ट खोलने पर उसका स्तर बढ़ता है। एक दिन छूट जाए तो स्तर गिर जाता है।"
      ],
      [
        "लॉक किए गए क्विज़",
        "किसी भी ताले पर टैप करके जानें कि उस क्विज़ को खोलने के लिए क्या करना होगा।"
      ],
      [
        "दुकान: देश",
        "यहाँ सोने से अपना साम्राज्य बढ़ाएँ। कोई देश चुनें और उसे खरीदें।"
      ],
      [
        "दुकान: अवतार",
        "आपका अवतार लीडरबोर्ड और चुनौतियों में दिखता है। अपनी पसंद का अवतार चुनें। कुछ अवतार सिर्फ़ कॉन्करर पास के साथ मिलते हैं।"
      ],
      [
        "साप्ताहिक चुनौतियाँ: मुकाबला",
        "हर हफ़्ते एक नई प्रतियोगिता। लीडरबोर्ड पर ऊपर चढ़ें और इनाम जीतें।"
      ],
      [
        "साप्ताहिक चुनौतियाँ: योग्यता",
        "रैंक पाने के लिए न्यूनतम लक्ष्य पूरा करें। कार्ड पर अपनी प्रगति देखें।"
      ],
      [
        "परिचय पूरा हुआ!",
        "अपना पहला क्विज़ खेलें और साम्राज्य बढ़ाएँ। ज़रूरत पड़े तो मैं यहीं हूँ।"
      ]
    ],
    "confirm": "परिचय छोड़ें? इसे पासपोर्ट से कभी भी दोबारा देख सकते हैं।",
    "keep": "जारी रखें",
    "go": "चलिए!",
    "invite": "{country} अपने पास रखें और ज़्यादा इनाम पाएँ।",
    "shortfall": "सोना कम है",
    "avatars": {
      "png_explorer_male": "खोजकर्ता",
      "png_explorer_female": "खोजकर्त्री",
      "png_explorer_dog": "कुत्ता",
      "png_explorer_cat": "बिल्ली"
    },
    "credit": "BigBrainGlob द्वारा विकसित"
  },
  "zh-Hans": {
    "slides": [
      [
        "征途开始了。",
        "这里有很多玩法。给我一分钟，带你逛一圈。"
      ],
      [
        "护照：你的帝国",
        "答题赢金币，再用金币购买新国家。帝国越大，荣耀越多！"
      ],
      [
        "护照：任务",
        "边玩边解锁任务。尝试不同模式，达成新目标，就能发现更多任务。"
      ],
      [
        "护照：收藏",
        "你的奖杯、印章和发现都在这里。摆满架子，展示你的收藏吧！"
      ],
      [
        "每日任务",
        "每天都有简单、中等和困难三个任务。完成*中等*任务即可开启*免费每日宝箱*。征服者通行证玩家每天最多可获得两个宝箱。"
      ],
      [
        "每日任务",
        "每天开启宝箱就能逐步提升等级。漏掉一天，等级就会下降。"
      ],
      [
        "未解锁的测验",
        "点按锁图标，即可查看解锁该测验的具体条件。"
      ],
      [
        "商店：国家",
        "在这里用金币拓展领土。选一个国家，把它收入囊中。"
      ],
      [
        "商店：头像",
        "你的头像会显示在排行榜和挑战中。挑一个喜欢的吧！部分头像仅限征服者通行证玩家使用。"
      ],
      [
        "每周挑战：参赛",
        "每周都有新比赛。冲上排行榜，赢取奖励。"
      ],
      [
        "每周挑战：上榜",
        "达到最低要求才能上榜。挑战卡片会显示你的进度。"
      ],
      [
        "介绍完毕！",
        "开始第一场测验，壮大你的帝国吧。需要帮助时我就在这里。"
      ]
    ],
    "confirm": "确定跳过吗？随时可以从护照重新查看引导。",
    "keep": "继续",
    "go": "出发！",
    "invite": "保留{country}，领取更多奖励。",
    "shortfall": "金币不足",
    "avatars": {
      "png_explorer_male": "男探险家",
      "png_explorer_female": "女探险家",
      "png_explorer_dog": "小狗",
      "png_explorer_cat": "小猫"
    },
    "credit": "由 BigBrainGlob 提供支持"
  },
  "he": {
    "slides": [
      [
        "הכיבוש שלכם מתחיל.",
        "יש כאן הרבה מה לגלות. בואו לסיור של דקה."
      ],
      [
        "דרכון: האימפריה שלכם",
        "זכו בזהב בחידונים וקנו בו מדינות חדשות. ככל שהאימפריה גדלה, כך גדלה התהילה!"
      ],
      [
        "דרכון: משימות",
        "משימות נפתחות תוך כדי משחק. נסו מצבים חדשים והגיעו ליעדים נוספים כדי לפתוח עוד משימות."
      ],
      [
        "דרכון: אוסף",
        "כאן נשמרים הגביעים, החותמות והמציאות שלכם. מלאו את המדפים והשוויצו באוסף!"
      ],
      [
        "משימות יומיות",
        "בכל יום יש שלוש משימות: קלה, בינונית וקשה. השלימו את המשימה ה*בינונית* כדי לפתוח *תיבה יומית בחינם*. עם מנוי הכובש אפשר לזכות בעד שתי תיבות ביום."
      ],
      [
        "משימות יומיות",
        "פתחו את התיבה בכל יום כדי להעלות את הדרגה שלה. אם תפספסו יום, הדרגה תרד."
      ],
      [
        "חידונים נעולים",
        "לחצו על מנעול כדי לראות בדיוק מה נדרש כדי לפתוח את החידון."
      ],
      [
        "חנות: מדינות",
        "כאן הזהב הופך לשטח. בחרו מדינה והוסיפו אותה לאימפריה שלכם."
      ],
      [
        "חנות: דמויות",
        "הדמות שלכם מופיעה בדירוגים ובאתגרים. בחרו את הסגנון שלכם. חלק מהדמויות זמינות רק למנויי הכובש."
      ],
      [
        "אתגרים שבועיים: תחרות",
        "בכל שבוע מחכה תחרות חדשה. טפסו בטבלת הדירוג וזכו בפרסים."
      ],
      [
        "אתגרים שבועיים: כניסה לדירוג",
        "כדי להיכנס לדירוג צריך לעמוד בדרישת המינימום. בכרטיס תראו כמה התקדמתם."
      ],
      [
        "סיימנו את הסיור!",
        "שחקו בחידון הראשון והתחילו להרחיב את האימפריה. אני כאן אם תצטרכו אותי."
      ]
    ],
    "confirm": "בטוחים? אפשר לחזור על הסיור בכל עת מהדרכון.",
    "keep": "ממשיכים",
    "go": "בואו נתחיל",
    "invite": "שמרו על {country} וקבלו עוד פרסים.",
    "shortfall": "אין מספיק זהב",
    "avatars": {
      "png_explorer_male": "חוקר",
      "png_explorer_female": "חוקרת",
      "png_explorer_dog": "כלב",
      "png_explorer_cat": "חתול"
    },
    "credit": "פותח על ידי BigBrainGlob"
  },
  "ar": {
    "slides": [
      [
        "تبدأ رحلتك الآن.",
        "هناك الكثير لتكتشفه. سأصحبك في جولة تستغرق نحو دقيقة."
      ],
      [
        "جواز السفر: إمبراطوريتك",
        "اربح الذهب في الاختبارات واشترِ به دولًا جديدة. كلما كبرت إمبراطوريتك زاد مجدك!"
      ],
      [
        "جواز السفر: المهام",
        "تُفتح المهام أثناء اللعب. جرّب أوضاعًا جديدة وحقّق أهدافًا أخرى لفتح المزيد."
      ],
      [
        "جواز السفر: المجموعة",
        "هنا تجد كؤوسك وأختامك ومكتشفاتك. املأ الرفوف واستعرض مجموعتك!"
      ],
      [
        "المهام اليومية",
        "كل يوم ثلاث مهام: سهلة ومتوسطة وصعبة. أكمل المهمة *المتوسطة* لفتح *الصندوق اليومي المجاني*. مع اشتراك الفاتح يمكنك كسب صندوقين يوميًا."
      ],
      [
        "المهام اليومية",
        "افتح صندوقك كل يوم ليرتقي إلى فئة أفضل. إذا فاتك يوم، تنخفض فئته."
      ],
      [
        "الاختبارات المقفلة",
        "اضغط على القفل لمعرفة ما يلزم لفتح الاختبار."
      ],
      [
        "المتجر: الدول",
        "هنا يتحول ذهبك إلى أراضٍ. اختر دولة وضمّها إلى إمبراطوريتك."
      ],
      [
        "المتجر: الصور الرمزية",
        "تظهر صورتك في لوحات الصدارة والتحديات. اختر ما يناسبك. بعض الصور حصرية لمشتركي باقة الفاتح."
      ],
      [
        "التحديات الأسبوعية: المنافسة",
        "مسابقة جديدة كل أسبوع. تقدّم في لوحة الصدارة واربح المكافآت."
      ],
      [
        "التحديات الأسبوعية: التأهل",
        "عليك بلوغ الحد الأدنى لدخول الترتيب. تُظهر البطاقة مدى تقدمك."
      ],
      [
        "انتهت الجولة!",
        "ابدأ اختبارك الأول ووسّع إمبراطوريتك. أنا هنا إذا احتجت إليّ."
      ]
    ],
    "confirm": "هل أنت متأكد؟ يمكنك إعادة الجولة في أي وقت من جواز سفرك.",
    "keep": "متابعة",
    "go": "لنبدأ",
    "invite": "احتفظ بالسيطرة على {country} واحصل على المزيد من المكافآت.",
    "shortfall": "الذهب غير كافٍ",
    "avatars": {
      "png_explorer_male": "مستكشف",
      "png_explorer_female": "مستكشفة",
      "png_explorer_dog": "كلب",
      "png_explorer_cat": "قطة"
    },
    "credit": "من تطوير BigBrainGlob"
  }
};


// Authentication services may return English technical messages in any locale.
const authCopy = {
 en: ['Check your email and password.', 'This email is already registered. Sign in instead.', 'Check your inbox to confirm your email.', 'Please enter a valid email.', 'Too many attempts. Try again later.', 'Could not finish. Check your connection and try again.'],
 es: ['Revisa tu correo y contraseña.', 'Este correo ya está registrado. Inicia sesión.', 'Revisa tu bandeja de entrada para confirmar tu correo.', 'Introduce un correo válido.', 'Demasiados intentos. Vuelve a intentarlo más tarde.', 'No se pudo completar la acción. Revisa tu conexión e inténtalo de nuevo.'],
 fr: ['Vérifie ton e-mail et ton mot de passe.', 'Cette adresse est déjà utilisée. Connecte-toi.', 'Consulte ta boîte de réception pour confirmer ton adresse.', 'Saisis une adresse e-mail valide.', 'Trop de tentatives. Réessaie plus tard.', 'Impossible de terminer. Vérifie ta connexion et réessaie.'],
 hi: ['अपना ईमेल और पासवर्ड जाँचें।', 'यह ईमेल पहले से पंजीकृत है। साइन इन करें।', 'ईमेल की पुष्टि के लिए अपना इनबॉक्स देखें।', 'सही ईमेल पता दर्ज करें।', 'बहुत ज़्यादा प्रयास हो गए। बाद में फिर कोशिश करें।', 'कार्रवाई पूरी नहीं हुई। कनेक्शन जाँचें और फिर कोशिश करें।'],
 'zh-Hans': ['请检查邮箱和密码。','该邮箱已注册，请登录。','请查看收件箱并确认邮箱。','请输入有效的邮箱地址。','尝试次数过多，请稍后再试。','操作未完成。请检查网络连接并重试。'],
 he: ['בדקו את כתובת המייל והסיסמה.', 'כתובת המייל כבר רשומה. היכנסו לחשבון.', 'בדקו את תיבת הדואר כדי לאשר את כתובת המייל.', 'הזינו כתובת מייל תקינה.', 'יותר מדי ניסיונות. נסו שוב מאוחר יותר.', 'הפעולה לא הושלמה. בדקו את החיבור ונסו שוב.'],
 ar: ['تحقق من بريدك الإلكتروني وكلمة المرور.', 'هذا البريد مسجل بالفعل. سجّل الدخول.', 'تحقق من صندوق الوارد لتأكيد بريدك الإلكتروني.', 'أدخل عنوان بريد إلكتروني صالحًا.', 'محاولات كثيرة. أعد المحاولة لاحقًا.', 'تعذر إكمال العملية. تحقق من اتصالك وحاول مجددًا.'],
} satisfies Record<AppLocale, string[]>;

export function accountError(locale: AppLocale, error: { code?: string; status?: number; message?: string }) {
  const messages = authCopy[locale];
  switch (error.code) {
    case 'invalid_credentials': return messages[0];
    case 'email_exists':
    case 'user_already_exists': return messages[1];
    case 'email_not_confirmed': return messages[2];
    case 'email_address_invalid': return messages[3];
    default: return error.status === 429 ? messages[4] : (locale === 'en' && error.message) || messages[5];
  }
}
