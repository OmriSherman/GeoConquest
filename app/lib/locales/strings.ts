// UI string catalog. Grows as screens are migrated to t().
// Country/capital names are NOT here — those come from
// app/assets/data/country-i18n.json (generated). See scripts/gen-country-i18n.js.
// NOTE: nested objects — i18n-js reads a dot in t('quiz.flag') as a path, so keys
// must be nested (translations.en.quiz.flag), NOT flat "quiz.flag" strings.

type Catalog = Record<string, unknown>;

export const translations: Record<string, Catalog> = {
  en: {
    quizzes: { title: 'Quizzes' },
    quiz: {
      millionaire: 'Millionaire Quiz',
      flag: 'Flags',
      shape: 'Shapes',
      capitals: 'Capitals',
      borders: 'Borders',
      trail: 'Trail',
      draw: 'Map Maker',
      gauntlet: 'The Gauntlet',
      nightmare: 'The Nightmare',
    },
    menu: { language: 'Language', signOut: 'Sign Out', deleteAccount: 'Delete Account' },
    tabs: {
      home: 'Home',
      quizzes: 'Quizzes',
      shop: 'Shop',
      leaderboard: 'Leaderboard',
      quests: 'Quests',
    },
    nav: {
      flagQuiz: 'Flag Quiz',
      shapeQuiz: 'Shape Quiz',
      bordersQuiz: 'Borders Quiz',
      capitalsQuiz: 'Capitals Quiz',
      trailQuiz: 'Trail Quiz',
      millionaireQuiz: 'Millionaire Quiz',
      nightmareMode: 'Nightmare Mode',
      nightmareQuiz: 'The Nightmare',
      drawBorder: 'Draw the Border',
      results: 'Results',
      setPassword: 'Set New Password',
      setPasswordMsg: 'Enter a new password for your account.',
      newPassword: 'New password',
      confirmPassword: 'Confirm new password',
      saving: 'Saving…',
      savePassword: 'Save Password',
      passwordMismatch: 'Passwords must match and cannot be empty.',
      passwordShort: 'Password must be at least 6 characters.',
      passwordSuccess: 'Your password has been updated!',
      passwordFailed: 'Failed to update password.',
    },
    difficulty: { title: 'Difficulty', easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    quizCommon: {
      paused: 'PAUSED',
      resume: 'RESUME',
      quit: 'Quit',
      letsGo: "LET'S GO",
      goBack: 'Go Back',
      tapToContinue: 'Tap anywhere to continue →',
      sixOptions: '6 OPTIONS',
      noQuestions: 'No questions available',
      offline: {
        title: "You're Offline",
        body: "Upgrade to Conqueror's Pass to play offline.",
        upgrade: 'Upgrade',
      },
      learn: 'Learn',
      stay: 'Stay',
      leaveQuiz: 'Leave Quiz?',
      progressLost: 'Your progress will be lost.',
    },
    infoModal: {
      capital: 'Capital',
      region: 'Region',
      population: 'Population',
      area: 'Area',
      neighbors: 'Neighbors',
      islandNation: '🏝️ Island nation',
      gotIt: 'Got it!',
      na: 'N/A',
    },
    flagQuiz: {
      subtitle: 'Identify countries by their flags.',
      loading: 'Preparing flags…',
      whichFlagOf: 'Which flag belongs to %{country}?',
      whichCountry: 'Which country does this flag belong to?',
    },
    shapeQuiz: {
      subtitle: 'Identify countries by their shape.',
      loading: 'Preparing shapes…',
      whichCountry: 'Which country has this shape?',
      whichShapeOf: 'Which shape belongs to %{country}?',
    },
    bordersQuiz: {
      subtitle: 'Identify countries that border each other.',
      loading: 'Preparing borders…',
      doesBorder: 'Does %{a} border %{b}?',
      doesNotBorder: "Which country doesn't border %{country}?",
      sharesBorder: 'Which country shares a border with %{country}?',
      yes: 'Yes',
      no: 'No',
    },
    capitalsQuiz: {
      subtitle: 'Match countries to their capitals.',
      loading: 'Preparing capitals…',
      capitalOf: 'What is the capital of %{country}?',
      countryOf: 'Which country has %{capital} as its capital?',
    },
    trailQuiz: {
      subtitle: 'Navigate a trail of neighboring countries.',
      loading: 'Preparing trail…',
      question: 'Which country comes next in the trail?',
      whatCountry: 'What country is this?',
      whatCapital: 'What is the capital of this country?',
      whatFlag: "What is this country's flag?",
    },
    millionaireQuiz: {
      loading: 'Preparing questions…',
      lifeline50: '50/50',
      lifelineSkip: 'Swap',
      lifelineAudience: 'Audience',
      walkTitle: "You're on Fire!",
      walkBody: 'Walk away with %{amount} gold?',
      walk: 'Walk Away',
      keepGoing: 'Keep Going',
      winTitle: 'JACKPOT!',
      winBody: 'You won %{amount} gold!',
      secondChanceTitle: 'Second Chance?',
      secondChanceBody: 'Use a ticket for one more try?',
      useTicket: 'Use Ticket',
      noThanks: 'No Thanks',
      pushForward: 'Push Forward!',
      takeGold: 'Take my %{amount} gold',
      readySubtitle: '15 questions for the jackpot, make sure you\'re ready',
      loadingChallenge: 'Preparing your challenge…',
      prizeNow: 'Now',
      prizeNext: 'Next',
      claimGold: 'Claim Your Gold',
      conquerBody: "You've conquered all 15 questions!",
      walkNoXp: "Taking the gold ends the run with no XP. XP is only awarded for a perfect 15/15.", checkpointBody: "You're so close to the next tier. One more correct answer could change everything.",
      secondChanceWatchBody: 'Watch an ad to replace this question and keep going.',
      watchAd: 'Watch ad',
      loadingAd: 'Loading ad…',
      powerUpLocked: 'Power-Up Locked',
      powerUpLockedBody: 'This power-up needs to be purchased from the Upgrades shop.',
    },
    nightmareQuiz: {
      loading: 'Preparing nightmare…',
      curseDrawn: 'CURSE DRAWN',
      penaltyRoll: 'ROLL FOR YOUR PENALTY',
      penaltyTaken: '%{pct}% of your gold is taken.',
      blind: 'BLIND',
      blindDesc: 'The question is hidden behind a haze that slowly clears.',
      shuffle: 'SHUFFLE',
      shuffleDesc: 'Answer options shuffle every 3 seconds.',
      rush: 'RUSH',
      rushDesc: 'Timer is halved for this question.',
      phantom: 'PHANTOM',
      phantomDesc: 'One correct answer is hidden.',
      winTitle: 'The beast mark is yours',
      winBody: 'You conquered the nightmare.',
      readySubtitle: 'You VS the Dark Lord',
      loadingChallenge: 'Awakening the Nightmare…',
      blindReveal: 'Through the haze...',
      shuffleReveal: 'Careful where you click.',
      rushReveal: '5 seconds. Clock starts now.',
      phantomReveal: 'Trust the Phantom.',
      winKing: 'You are the new king of the underworld',
      takeOwed: 'Take What Is Owed',
      leaveTitle: 'Leave Nightmare?',
    },
    gauntlet: {
      welcomeTo: 'WELCOME TO',
      inARow: 'CORRECT IN A ROW',
      round: 'Round %{n}',
      bossRound: 'BOSS ROUND  x2',
      shieldAbsorbed: 'SHIELD ABSORBED',
      shieldAcquired: 'SHIELD ACQUIRED',
      whichFlag: 'Which country has this flag?',
      whichCapital: 'What is the capital of %{country}?',
      whichCountryCapital: 'Which country has this capital?',
      sharesBorder: 'Which country shares a border with %{country}?',
      whichShape: 'Which country has this shape?',
      t2FlagCapital: 'Which capital belongs to this flag?',
      t2FlagBorder: "Which country borders this flag's country?",
      t2FlagShape: 'Which shape belongs to this flag?',
      t2ShapeCapital: 'Which capital belongs to this shape?',
      t2ShapeBorder: "Which country borders this shape's country?",
      t2ShapeFlag: 'Which flag belongs to this shape?',
      t2CapitalFlag: 'Which flag belongs to this capital?',
      t2CapitalShape: 'Which shape belongs to this capital?',
      t2CapitalBorder: "Which country borders this capital's country?",
      tiers: {
        eternity: 'ETERNITY',
        oblivion: 'OBLIVION',
        inferno: 'INFERNO',
        hell: 'HELL',
        void: 'VOID',
        abyss: 'ABYSS',
        peril: 'PERIL',
        danger: 'DANGER',
      },
      loading: 'Entering the Gauntlet...',
      title: 'THE GAUNTLET',
      finalPhase: 'FINAL PHASE',
      nextPhase: 'NEXT PHASE %{progress}/%{step}',
      correctLeft: '%{n} more to advance',
      readySubtitle: 'Your quest only begins',
      keepGoing: 'KEEP GOING',
      tierDescPeril: 'The heat is rising...',
      tierDescAbyss: 'The deep unknown...',
      tierDescVoid: 'Endless conquest',
      tierDescHell: 'Hell - REBORN',
      tierDescInferno: 'Subjugation',
      tierDescOblivion: 'Nothing remains',
      tierDescEternity: 'The beyond',
      milestone5: 'JUST GETTING STARTED',
      milestone10: 'DOUBLE DIGITS',
      milestone15: 'LOCKED IN',
      milestone20: 'INTO THE ABYSS',
      milestone25: 'QUARTER CENTURY',
      milestone30: 'THE VOID OPENS',
      milestone40: 'WELCOME TO HELL',
      milestone50: 'HALFWAY TO INFERNO',
      milestone60: 'NO TURNING BACK',
      milestone70: 'OBLIVION REACHED',
      milestone75: 'LEGENDARY',
      milestone100: 'UNSTOPPABLE',
      leaveTitle: 'Leave Gauntlet?',
    },
    drawQuiz: {
      submit: 'Submit',
      nextRound: 'Next Round',
      done: 'Done',
      round: 'Round %{current} / %{total}',
      drawBorderBetween: 'Draw the border between %{a} and %{b}',
      loading: 'Building border pairs…',
      error: 'Could not build enough quiz pairs. Try again later.',
      title: 'MAP MAKER',
      subtitle: 'Draw the borders of the earth as accurately as you can',
      borderParts: 'This border has %{n} parts: draw each one', drawPrompt: 'Draw the border between them:',
      revealPrompt: "Here's the actual border:",
      actualBorder: 'Actual border',
      yourStroke: 'Your stroke',
      clear: 'Clear',
      seeResults: 'See Results',
      next: 'Next →',
      ratingPerfect: 'Perfect!',
      ratingGreat: 'Great!',
      ratingGood: 'Good',
      ratingClose: 'Close',
      ratingMiss: 'Missed',
      rating: {
        gold: 'GOLD',
        silver: 'SILVER',
        bronze: 'BRONZE',
        miss: 'MISS',
      },
    },
    results: {
      score: 'Score',
      totalTime: 'Total Time',
      xpEarned: 'XP Earned',
      boost: 'Boost',
      x2Applied: 'x2 Applied',
      level: 'Level %{n}',
      levelUpBonus: 'Level-Up Bonus +%{bonus}',
      gold: 'Gold',
      balance: 'Balance',
      penalty: 'PENALTY',
      reward: 'REWARD',
      playAgain: 'Play Again',
      backToQuizzes: 'Back to Quizzes',
      shareResult: 'Share Result',
      shareText: 'This is how much I scored on %{quiz}... Download Geo Conquest!',
      shareHeadline: "This is how much I scored in the quiz,\nthink you can do better?",
      shareDownload: 'Download Geo Conquest',
      levelUpTitle: 'Level Up — Level %{n} (+%{bonus})',
      remarks: {
        wellPlayed: 'Well played!',
        almostThere: 'Almost there!',
        pumpNumbers: 'Gotta pump those numbers up',
        solidEffort: 'Solid effort',
        oof: 'Oof...',
        wellPlayedGauntlet: 'Well played..',
        payUp: 'Pay up and get out',
        flawless: 'Flawless Victory!',
        notGoodEnough: 'Not good enough',
        wastedTicket: 'No way you wasted a ticket for this..',
      },
      doubleRewardsTitle: 'Double Rewards Next Quiz?',
      doubleRewardsBody: 'Watch one ad now to get x2 Gold + x2 XP on your next quiz.',
      watchAdBtn: 'Watch Ad',
      notNow: 'Not now',
      boostReady: 'Boost Ready',
      boostReadyMsg: 'Your next quiz rewards will be doubled.',
      adUnavailableTitle: 'Ad Unavailable',
      noTicketsPlayMsg: 'You need at least 1 ticket to play again.\n\nEarn tickets from daily rewards or buy them in Shop → Items.',
      ticketCostMsg: 'This will cost 1 ticket. You have %{n} ticket%{s}.',
      play: 'Play',
      cancelBtn: 'Cancel',
      go: 'Go',
      watch: 'Watch',
    },
    maps: {
      outOfMaps: 'Out of Maps!',
      readyToConquer: 'Ready to Conquer!',
      refillRate: 'Maps refill 1 every 60 minutes.',
      becomeConqueror: 'Become a Conqueror',
      unlimitedMaps: 'Unlimited maps — never wait again',
      watchAd: 'Watch an Ad',
      comeBackTomorrow: 'Come back tomorrow',
      getMap: 'Get 1 map · %{left} left today',
      wait: 'Wait',
      noTickets: 'No Tickets',
      playAgainPrompt: 'Play Again?',
    },
    achievements: {
      title: 'Quests',
      progress: '%{claimed} / %{total} Claimed',
      conquerorPass: "Conqueror's Pass — Unlock Everything",
      locked: '???',
      claim: 'Claim',
      rewards: 'Rewards',
      error: 'Error',
    },
    home: {
      empire: 'Your Empire',
      worldProgress: 'World Domination Progress',
      countries: 'Countries ▸',
      invite: 'Invite a Friend — Both get 1,500 gold',
      dailyReward: 'Daily Reward',
      claim: 'Claim',
      streak: '%{n} day streak',
      deleteAccount: 'Delete Account',
      deleteBody: 'This will permanently delete your account and all your data. This cannot be undone.',
      deleteForever: 'Delete Forever',
      earthArea: '%{pct}% of Earth\'s land area',
      questsDone: 'Quests Done',
      avatarsOwned: 'Avatars Owned',
      quizzesDone: 'Quizzes Done',
      topExplorers: 'Top Explorers',
      loadingRankings: 'Loading rankings...',
      you: ' (You)',
      level: 'Level %{n}',
      becomeConqueror: 'Become a Conqueror',
      manageSubscription: 'Manage Subscription',
      closeGoldShop: '✕ Close',
      ownedCountries: 'Owned Countries (%{n})',
      noCountries: 'No countries owned yet. Earn gold and visit the Shop!',
      welcomeTitle: 'Welcome, Explorer!',
      welcomeSubtitle: 'Time to build your empire.',
      welcomeStep1: 'Earn gold by taking quizzes. The better you score, the more you earn.',
      welcomeStep2: 'Spend gold in the Shop to buy countries, avatars, and gameplay upgrades.',
      welcomeStep3: 'Complete quests to unlock exclusive rewards and rare avatars.',
      welcomeStep4: 'Compete in daily challenges against explorers from around the world.',
      letsConquer: "Let's Conquer!",
      updateTitle: 'v%{version} is Available!',
      updateBody: "You're on v%{current}. Update to get the latest features and fixes.",
      updateNow: 'Update Now',
      later: 'Later',
    },
    login: {
      tagline: 'Conquer the world, one quiz at a time',
      email: 'Email',
      password: 'Password',
      signIn: 'Sign In',
      forgotPassword: 'Forgot Password?',
      noAccount: "Don't have an account? Sign Up",
      signingIn: 'Signing in…',
      resetSent: 'Password reset email sent!',
      error: 'Error',
      or: 'or',
      continueWithGoogle: 'Continue with Google',
      connecting: 'Connecting…',
      forgotPasswordTitle: 'Reset Password',
      forgotPasswordBody: "Enter your email and we'll send you a reset link.",
      emailSentTitle: 'Email Sent',
      emailSentBody: 'Check your inbox for a password reset link.',
      done: 'Done',
      sending: 'Sending…',
      sendResetLink: 'Send Reset Link',
      cancel: 'Cancel',
      fillFields: 'Please fill in all fields',
      enterEmail: 'Please enter your email address.',
      signInFailed: 'Sign In Failed',
      googleFailed: 'Google Sign In Failed',
      appleFailed: 'Apple Sign In Failed',
    },
    signup: {
      title: 'Start your conquest',
      email: 'Email',
      password: 'Password',
      signUp: 'Sign Up',
      haveAccount: 'Already have an account? Sign In',
      signingUp: 'Creating account…',
      error: 'Error',
      or: 'or',
      continueWithGoogle: 'Continue with Google',
      connecting: 'Connecting…',
      passwordMin: 'Password (min 6 characters)',
      fillFields: 'Please fill in all fields',
      passwordTooShort: 'Password must be at least 6 characters',
      googleFailed: 'Google Sign In Failed',
      appleFailed: 'Apple Sign In Failed',
    },
    onboarding: {
      chooseName: 'Choose Your Name',
      chooseAvatar: 'Choose Your Avatar',
      chooseFlag: 'Choose Your Flag',
      referral: 'Got a Referral Code?',
      usernamePlaceholder: 'Username',
      referralPlaceholder: 'Referral code (optional)',
      next: 'Next →',
      finish: 'Start Conquering!',
      usernameTaken: 'This username is already taken',
      usernameShort: 'Username must be at least 3 characters',
      referralAccepted: 'Referral accepted! You both get 1,500 gold',
      referralInvalid: 'Invalid referral code',
      error: 'Error',
      usernameSubtitle: 'Pick a unique username for the leaderboard',
      enterUsername: 'Enter your username',
      usernameHint: '3–20 characters, letters, numbers, underscores',
      checking: 'Checking…',
      avatarSubtitle: 'This will represent you in the game',
      avatarHint: 'Not feeling it? Unlock 50+ more characters in the Avatar Shop anytime.',
      back: '← Back',
      flagSubtitle: "Pick your country's flag to fly beside your avatar",
      searchCountry: 'Search country…',
      referralSubtitle: 'If a friend invited you to the conquest, enter their username below.',
      verify: 'Verify',
      creating: 'Creating…',
      imReady: "I'm ready",
      ownUsername: "You can't use your own username as a referral code.",
      referralNotFound: 'Referral code not found. Please check and try again.',
    },
    goldShop: {
      title: 'Gold Shop',
      subtitle: 'Supercharge your conquest',
      mostPopular: 'MOST POPULAR',
      bestValue: 'BEST VALUE',
      confirmTitle: 'Confirm Purchase',
      youReceive: 'You receive',
      price: 'Price',
      buy: 'Buy',
      cancel: 'Cancel',
      goldAdded: '%{amount} Gold Added!',
      goldAddedBody: 'Your gold balance has been updated.',
      pending: 'Purchase Pending',
      pendingBody: 'Your purchase is being processed.',
      error: 'Error',
      devWarning: 'Dev mode — no real purchase',
      purchaseSuccessTitle: 'Purchase Successful',
      goldAddedTitle: '%{amount} Gold Added',
      goldAddedSubtitle: 'Your balance has been updated.',
      purchaseFailedTitle: 'Purchase Failed',
      purchaseFailed: 'Please try again.',
      iapTitle: 'In-App Purchases',
      tempUnavailableTitle: 'Temporarily Unavailable',
      tempUnavailableBody: 'This gold pack is not available from the store right now. Please try again in a little while.',
      gold: 'Gold',
      devModeWarning: '⚠️ Running in development mode. Build with EAS for real purchases.',
      previewMode: 'Preview — build with EAS to purchase',
      pendingDelivery: 'Your payment was detected, but the gold could not be confirmed yet. Please reopen the Gold Shop and we will retry the delivery.',
    },
    crateShop: {
      title: 'Mystery Crates',
      legendary: 'Legendary Crate',
      legendaryDesc: 'SVG avatars & faction flags. Chance at Legendary drops!',
      dropRates: 'Drop Rates',
      common: 'Common',
      rare: 'Rare',
      epic: 'Epic',
      legendaryRarity: 'LEGENDARY',
      notEnoughGold: 'Not enough gold to open this crate.',
      open: 'Open Crate',
      error: 'Error',
    },
    shop: {
      countries: 'Countries',
      avatars: 'Avatars',
      flags: 'Flags',
      upgrades: 'Upgrades',
      buy: 'Buy',
      owned: 'Owned',
      equipped: 'Equipped',
      equip: 'Equip',
      notEnoughGold: 'Not enough gold',
      purchaseSuccess: 'Purchase successful!',
      error: 'Error',
      conquererPass: "Conqueror's Pass — Unlock Everything",
      needMoreGold: 'Need more Gold?',
      buyGold: 'Buy Gold →',
      bulkBuy: 'Bulk Buy',
      bulkBuyDesc: 'Conquer %{count} countries for %{cost} gold',
      goldRemaining: '%{n} gold remaining',
      buyAll: 'Buy All',
      loadingCountries: 'Loading countries…',
      searchCountries: 'Search countries…',
      ownedCheck: 'Owned ✓',
      ownedMinus: '- Owned',
      locked: 'Locked',
      conquered: 'Conquered!',
      countriesAdded: '%{n} countries added to your empire.',
      avatarUnlockedTitle: 'Avatar Unlocked!',
      flagUnlockedTitle: 'Flag Unlocked!',
      switchToOwned: 'Switch to the Owned tab to equip it.',
      avatarEquippedTitle: 'Avatar Equipped!',
      avatarEquippedBody: 'Your avatar is visible to everyone on the leaderboard.',
      mustOwnFirst: 'You must own %{name} first.',
      easterEggTitle: '🎉 Easter Egg Found!',
      easterEggBody: 'Good job on finding the easter egg! Here are 5 free tickets.',
      ticketPackAddedTitle: 'Ticket Pack Added',
      ticketsAddedBody: '5 tickets added to your inventory.',
      ticketAddedTitle: 'Ticket Added',
      ticketAddedBody: 'Added to your inventory.',
      thanksForWatchingTitle: 'Thanks for Watching!',
      ticketWatchBody: '1 ticket added to your inventory.',
      upgradesSubtitle: 'Extend your map expeditions to earn massive streak multipliers.',
      capitalsQuizUpgrade: 'Capitals Quiz',
      bordersQuizUpgrade: 'Borders Quiz',
      standardExpedition: 'Standard Expedition (10)', level2Expedition: 'Level 2 Expedition',
      level2Desc: 'Play up to 20 turns per quiz',
      level3Expedition: 'Level 3 Expedition',
      level3Desc: 'Play up to 30 turns per quiz',
      millionaireSwap: 'Millionaire Swap',
      millionaireSwapDesc: 'Swap one question in the Millionaire Quiz',
      darkScroll: 'Dark Scroll',
      darkScrollDesc: 'Unlocks the Nightmare Quiz',
      speedDetectiveQuest: 'Turn in Speed Detective quest',
      groundInvasionQuest: 'Turn in Ground Invasion quest',
      acquireTickets: 'acquire millionaire tickets',
      millionaireTicket: 'Millionaire Ticket',
      oneTicket: '1 ticket',
      ticketPack: 'Ticket Pack',
      ticketsCount: '5 millionaire tickets',
      watchAnAd: 'Watch an ad',
      oneAdTicket: '1 ticket for 1 ad',
      bulkBuyTitle: 'Bulk Buy',
      purchaseFailed: 'Purchase Failed',
      purchaseFailedBody: 'Something went wrong.',
      conqueredTitle: 'Conquered!',
      previousTier: 'Previous Tier',
      featuredToday: 'FEATURED TODAY',
      todayOff: '%{pct}% off today only',
      adUnavailable: 'Ad Unavailable',
      free: 'Free',
      cancel: 'Cancel',
      claim: 'Claim!',
      tapToClose: 'Tap anywhere to close',
      premiumTreasure: 'PREMIUM TREASURE',
      mythicChestSubtitle: 'Unique avatars and rare rewards',
      mythicAvatarTitle: '✦ MYTHIC AVATARS',
      mythicAvatarSubtitle: 'Unique avatars with hidden bonuses',
      mythicAvatarEmpty: 'Open Mythic Chests to discover avatars with unique bonuses.',
      mythicAvatarBonusHint: '? BONUS',
      mythicAvatarBonusBadge: '✦ UNIQUE MYTHIC BONUS',
      mythicBonusGold: '+10% Gold gained',
      mythicBonusXp: '+10% XP gained',
    },
    premium: {
      heroTitle: 'Become a\nWorld Conqueror',
      heroSubtitle: "The world won't conquer itself.",
      heroSub: 'Master geography. Dominate the leaderboard.\nConquer the world without limits.',
      joinExplorers: 'Join 1,200 Premium Explorers',
      hookHighlight: 'Conqueror-tier explorers own 3× more territory',
      hookSuffix: 'and climb the leaderboard 5× faster than free players.',
      sectionEverything: 'Everything in Conqueror',
      sectionFreeVsPro: 'Free vs Conqueror',
      featureHeader: 'Feature',
      freeHeader: 'Free',
      sectionChoosePlan: 'Choose Your Plan',
      once: 'once',
      lifetimeBreakdown: 'One-time payment · Lifetime access',
      monthlyPer: '/mo',
      cancelAnytime: 'Cancel anytime',
      securePayment: 'Processed securely via App Store / Google Play',
      trustSecure: 'Secure Payment',
      trustLifetime: 'Lifetime Access',
      trustInstant: 'Instant Access',
      sectionTestimonials: 'What Conquerors Say',
      ratingLabel: '4.9 / 5 from 2,000+ commanders',
      urgencyBanner: 'Monthly plan — first month 50% off — expires in ',
      mostPopular: 'MOST POPULAR',
      flagOnly: 'Flag only',
      allQuizzes: 'All quizzes',
      feature1Title: 'Bonus Daily Chest',
      feature1Desc: 'Finish the daily Conqueror mission for a second treasure chest every day.',
      feature2Title: '2× Quiz Rewards',
      feature2Desc: 'Double gold and XP from every quiz you complete.',
      feature3Title: 'Play Offline',
      feature3Desc: 'Capitals, Borders & Shape quizzes work with no internet connection.',
      feature4Title: 'Unique Avatars',
      feature4Desc: 'Exclusive Conqueror avatars not available anywhere else.',
      feature5Title: 'Unique Quests',
      feature5Desc: 'Access to exclusive quest content and rewards only for Conquerors.',
      feature6Title: 'Conqueror Badge',
      feature6Desc: 'Exclusive crown badge displayed on the global leaderboard.',
      compare1: 'Daily Login Gold Multiplier',
      compare2: 'Daily Login Ticket Multiplier',
      compare3: 'Leaderboard Badge',
      compare4: 'Unique Avatars',
      compare5: 'Unique Quests',
      compare6: 'Quiz Gold & XP',
      compare7: 'Early Feature Access',
      compare8: 'Play Offline',
      faq1q: 'How does the Lifetime plan work?',
      faq1a: "It's a one-time payment — no subscription, no renewals. You get permanent Conqueror access plus 10 tickets and 3 Mythic Chests credited instantly.",
      faq2q: 'Can I cancel my subscription?',
      faq2a: 'Yes. Cancel with one tap from your App Store / Google Play subscription settings at any time. You keep Conqueror access until the end of your billing period.',
      faq3q: 'Do I keep my items if I cancel?',
      faq3a: "Yes! Every country, avatar, and flag you've purchased remains yours permanently, regardless of subscription status.",
      faq4q: 'What payment methods are accepted?',
      faq4a: 'All payments are processed securely via the App Store or Google Play Billing — no direct card details are ever stored by us.',
      lifetime: 'Lifetime',
      monthly: 'Monthly',
      bestDeal: 'BEST DEAL',
      getLifetime: 'Get Lifetime Access',
      getMonthly: 'Start Monthly',
      restore: 'Restore Purchase',
      restoring: 'Restoring…',
      terms: 'Terms',
      privacy: 'Privacy',
      faq: 'FAQ',
      welcomeTitle: 'Welcome, Conqueror!',
      welcomeBody: "You now have unlimited access. Let's go!",
      failedTitle: 'Purchase Failed',
      failedBody: 'Something went wrong. Please try again.',
      restoredTitle: 'Restored!',
      restoredBody: 'Your purchase has been restored.',
      nothingTitle: 'Nothing to Restore',
      nothingBody: 'No previous purchase found.',
      ok: 'OK',
    },
    leaderboard: {
      title: 'Leaderboard',
      mostXP: 'Most XP Earned',
      mostQuizzes: 'Most Quizzes Done',
      mostGold: 'Most Gold Earned',
      mostCorrect: 'Most Correct Answers',
      highestAccuracy: 'Highest Accuracy',
      loading: 'Loading…',
      error: 'Error',
      rank: '#%{n}',
      daily: 'Daily',
      weekly: 'Weekly',
      allTime: 'All-Time',
      searchPlayers: 'Search players…',
      explorers: '%{n} explorers',
      competingToday: '%{n} competing today',
      competingThisWeek: '%{n} competing this week',
      thisWeeksChallenge: "This week's Challenge:",
      weeklyChallengeRewards: 'Weekly Challenge Rewards',
      resetsIn: 'resets in',
      updatesIn: 'updates in',
      todaysChallenge: "Today's Challenge:",
      rewards: 'Rewards',
      noPlayersFound: 'No players found for "%{query}"',
      noExplorers: 'No explorers yet. Be the first!',
      levelShort: 'Lv %{n}',
      you: ' (You)',
      awesome: 'Awesome!',
      dailyChallengeRewards: 'Daily Challenge Rewards',
      explorerProfile: 'Explorer Profile',
      loadingProfile: 'Loading profile…',
      memberSince: 'Member since %{date}',
      worldDomination: 'World Domination',
      conquestLabel: "%{pct}% of Earth's land · %{area}M km²",
      empireMap: 'Empire Map',
      questsCount: 'Quests (%{claimed} / %{total})',
      inventory: 'Inventory',
      avatarsCount: 'Avatars (%{n})',
      flagsCount: 'Flags (%{n})',
      tapToClose: 'Tap anywhere to close',
      paidOut: "Paid out when the countdown reaches zero · Top 3 by today's challenge",
      metricXP: 'XP',
      metricQuizzes: 'Quizzes',
      metricGold: 'Gold',
      metricCorrect: 'Correct',
      metricAccuracy: 'Accuracy',
      catXP: 'XP',
      catLand: 'Land',
      catQuizzes: 'Quizzes',
      catAvatars: 'Avatars',
      toppedYesterday: "You topped yesterday's leaderboard!",
      finishedYesterday: 'You finished #%{rank} on yesterday\'s leaderboard!',
      rankPlace: '#%{rank} Place!',
    },
    mythicChest: {
      header: 'MYTHIC CHEST',
      eyebrow: 'THE HIGHEST TIER OF TREASURE',
      title: 'A reward worthy of legends',
      subtitle: 'Every opening grants Mythic Dust. Ten Dust lets you choose any reward.',
      rewardUnlocked: 'MYTHIC REWARD UNLOCKED',
      rewardAppliedXp: 'Applied instantly · no level-up gold bonus',
      rewardPotionStored: '+200% for 10 quizzes · stored in your Potions',
      rewardAdded: 'Added to your account instantly',
      dustAward: '+1 Mythic Dust',
      chestsAvailable: 'CHESTS AVAILABLE',
      monthlyOpened: 'Monthly Conqueror chests opened',
      dust: 'MYTHIC DUST',
      opening: 'OPENING…',
      rewardClaimed: 'REWARD CLAIMED',
      openAnother: 'Open another', openChest: 'OPEN MYTHIC CHEST',
      noChests: 'NO CHESTS AVAILABLE',
      openGuaranteed: '✦ OPEN GUARANTEED CHOICE',
      hideRates: 'HIDE DROP RATES',
      viewRates: 'VIEW DROP RATES',
      dropRatesTitle: 'MYTHIC DROP RATES',
      dustGuaranteed: '+1 Mythic Dust is guaranteed with every chest',
      devPreview: 'Developer chest preview · no rewards granted',
      hidePreview: 'Hide developer preview',
      previewRewards: 'Preview rewards',
      chooseReward: 'Choose any Mythic reward',
      consumeDust: '10 Mythic Dust will be consumed.',
      uniqueAvatars: 'UNIQUE AVATARS',
      errors: {
        open: 'Could not open the Mythic Chest. Please try again.',
        choice: 'Could not choose the Mythic reward. Please try again.',
      },
      accessibility: { rewardReceived: '%{reward} received.' },
      rewards: {
        gold: '%{amount} Gold',
        xp: '%{amount} XP',
        xpPotion: 'Mythic XP Potion',
        goldPotion: 'Mythic Gold Potion',
        avatar: 'Mythic Avatar',
      },
      dropRates: {
        gold_25000: '25,000 Gold',
        gold_75000: '75,000 Gold',
        gold_150000: '150,000 Gold',
        xp: '20,000 XP',
        xp_potion: 'Mythic XP Potion · 10 quizzes',
        gold_potion: 'Mythic Gold Potion · 10 quizzes',
        avatar: 'Unique Mythic Avatar',
      },
      avatars: {
        png_worldbreaker_empress: 'Worldbreaker Empress',
        png_storm_navigator: 'Storm Navigator',
        png_mapless_heroine: 'Mapless Heroine',
        png_mapless_hero: 'Mapless Hero',
        png_longitude_ronin: 'Longitude Ronin',
        png_meridian_oracle: 'Meridian Oracle',
        png_border_phantom: 'Border Phantom',
        png_cosmic_pigeon: 'Cosmic Pigeon',
        png_globe_eater: 'Globe Eater',
        png_conquest_frog: 'Conquest Frog',
      },
    },
    worldMap: {
      title: 'World Map',
      subtitle: '%{n} countries to conquer',
      loading: 'Loading countries…',
      purchaseTitle: 'Purchase %{country}?',
      purchaseBody: 'Conquer %{country} for %{cost} gold?',
      confirm: 'Confirm',
      cancel: 'Cancel',
      success: '%{country} conquered!',
      successTitle: 'Conquered!',
      notEnoughGold: 'Not enough gold',
      notEnoughGoldBody: 'You need %{cost} gold to purchase %{country}.',
      alreadyOwned: 'You already own this country!',
      error: 'Error',
    },
    quizMenu: {
      howItWorks: 'How It Works',
      mapsLeft: '%{n} maps left',
      trailLocked: 'Trail Quiz Locked',
      trailLockedBody: 'Complete more quizzes to unlock Trail Quiz.',
      gauntletLocked: 'Gauntlet Locked',
      gauntletLockedBody: 'Reach a higher level to unlock The Gauntlet.',
      acquireTickets: 'Acquire Millionaire Tickets',
      acquireTicketsBody: 'Win tickets by completing quests.',
      tickets: '%{n} tickets',
      goldSuffix: 'gold',
      quizLocked: 'Quiz Locked',
      unlockCapitals: 'Unlock the Capitals Quiz in the Shop.',
      unlockBorders: 'Unlock the Borders Quiz in the Shop.',
      displayInShop: 'Display in Shop',
      gotIt: 'Got it',
      noTicketsBody: 'You need at least 1 ticket to play the Millionaire Quiz.\n\nEarn tickets from daily rewards or buy them in Shop → Items.',
      watch: 'Watch',
      nextMap: 'Next map in %{min}m',
      mapsRemaining: '%{n} / %{max} maps remaining. 1 per quiz.',
      endgame: 'ENDGAME',
      acquireTicketsModalTitle: 'Acquire Millionaire Tickets',
      oneTicketLabel: '1 Ticket',
      fiveTicketsLabel: '5 Tickets',
      adTicketLabel: '1 Ad = 1 Ticket',
      watchBtn: 'Watch',
      cancelBtn: 'Cancel',
      perCorrect: 'per correct',
      byAccuracy: 'by accuracy',
      maxPrize: 'max prize',
      repeatReward: 'repeat reward',
      oneTimeReward: 'one-time reward',
    },
    common: {
      error: 'Error',
      cancel: 'Cancel',
      ok: 'OK',
      loading: 'Loading…',
      retry: 'Retry',
    },
    dailyChest: {
      hubTitle: 'Daily chest',
      tapToRetry: 'Tap to retry',
      loading: 'Loading…',
      readyToOpen: 'Ready to open',
      claimedToday: 'Claimed today',
      potions: 'Potions',
      active: 'ACTIVE',
      eyebrow: 'DAILY TREASURE',
      yoursToKeep: 'Yours to keep.',
      revealedSubtitle: 'One chest. One new reward.',
      previewSubtitle: 'Preview mode · no rewards are granted.',
      availableSubtitle: "A little treasure for today's adventure.",
      nextSubtitle: 'Your next treasure arrives at 00:00 UTC.',
      nextChestTomorrow: 'New %{tier} chest tomorrow',
      chestUpgraded: 'CHEST UPGRADED',
      maxTier: 'Maximum chest tier reached',
      daysToUpgrade: '%{n} more %{day} to %{tier}',
      rules: 'Miss a day: drop one tier. Daily reset: 00:00 UTC.',
      letsPlay: "Let's play",
      opening: 'Opening…',
      openChest: 'Open chest',
      comeBackTomorrow: 'Come back tomorrow',
      retry: 'Retry',
      viewOdds: 'Rewards & drop rates',
      hideOdds: 'Hide rewards & drop rates',
      oneRewardPerChest: 'Exactly one reward per chest',
      randomAvatar: 'Random avatar',
      goldAmount: '%{n} gold',
      ticketsAmount: '%{n} tickets',
      potionWithDuration: '1 %{name} · %{n} quizzes',
      conquerorNote: 'Conqueror ×3 is included in gold and ticket amounts.',
      potionNote: 'Potions add 50% of base quiz earnings. Activate them from Potions when ready.',
      avatarCollectionTitle: 'Avatar collection · %{n} left',
      avatarUnlockNote: 'Unowned avatars from this tier and lower tiers have equal chances within the avatar drop. When all are owned, receive %{n} gold instead.',
      yourPotions: 'YOUR POTIONS',
      pickYourBoost: 'Pick your boost.',
      potionStackNote: 'Activate a potion before a quiz. Each completed quiz uses one charge.',
      emptyPotions: 'No potions yet.',
      use: 'Use',
      activateLabel: 'Active',
      potionActiveStatus: '%{name} active · +%{boost}% · %{n} quizzes left',
      rewardPotion: '+%{boost}% for %{n} completed quizzes. Saved to Potions.',
      rewardAvatar: 'Unlocked! Equip it in Shop → Owned.',
      rewardDuplicate: 'Avatar collection complete — gold awarded instead.',
      rewardBalance: 'Added to your balance.',
      chestLabel: '%{tier} Chest',
      previewChest: 'Preview chest',
      quizCount: '%{n} quizzes',
      tiers: {
        Wooden: 'Wooden',
        Bronze: 'Bronze',
        Silver: 'Silver',
        Gold: 'Gold',
        Royal: 'Royal',
        Legendary: 'Legendary',
      },
      rewardNames: {
        gold: 'Gold',
        tickets: 'Tickets',
        xp_potion: 'XP potion',
        gold_potion: 'Gold potion',
        avatar: 'New avatar',
      },
    },
    questData: {
      level_10: { title: 'First Ascension', desc: 'Reach Level 10.' },
      level_25: { title: 'Seasoned Explorer', desc: 'Reach Level 25.' },
      level_30: { title: 'Veteran Tactician', desc: 'Reach Level 30.' },
      level_50: { title: 'Elite Conqueror', desc: 'Reach Level 50.' },
      level_80: { title: 'Legendary Commander', desc: 'Reach Level 80.' },
      level_100: { title: 'God of Geography', desc: 'Reach Level 100.' },
      first_blood: { title: 'First Conquest', desc: 'Claim your very first country on the map.' },
      empire_5: { title: 'Growing Empire', desc: 'Claim 5 different countries.' },
      empire_10: { title: 'Imperial Ambitions', desc: 'Claim 10 different countries.' },
      empire_25: { title: 'World Power', desc: 'Claim 25 different countries.' },
      empire_50: { title: 'Global Hegemon', desc: 'Claim 50 different countries.' },
      streak_20: { title: 'GeoConquest Addict', desc: 'Log in for 20 days in a row.' },
      area_1m: { title: 'Vast Territories', desc: 'Control over 1M sq km.' },
      area_10m: { title: 'Continental Span', desc: 'Control over 10M sq km.' },
      area_100m: { title: 'Master of Earth', desc: 'Control over 100M sq km.' },
      conquer_africa: { title: 'Sovereign of Africa', desc: 'Own every country on the African continent.' },
      conquer_europe: { title: 'Emperor of Europe', desc: 'Own every country in Europe.' },
      conquer_asia: { title: 'Sultan of Asia', desc: 'Own every country in Asia.' },
      conquer_oceania: { title: 'Pacific Overlord', desc: 'Own every country in Oceania.' },
      conquer_americas: { title: 'Commander of the Americas', desc: 'Own every country in the Americas.' },
      flag_mastery_30s: { title: 'Speed Detective', desc: 'Finish the Flag Quiz with >90% accuracy in under 30s.' },
      ground_invasion: { title: 'Ground Invasion', desc: 'Finish the Capitals Quiz with >90% accuracy in under 30s.' },
      quiz_10: { title: 'Quiz Rookie', desc: 'Complete 10 quizzes of any type.' },
      quiz_50: { title: 'Quiz Veteran', desc: 'Complete 50 quizzes of any type.' },
      excellence_20: { title: 'Scholar of the World', desc: 'Score 85% or higher in 20 different quizzes.' },
      trail_blazer_50: { title: 'Trail Blazer', desc: 'Answer 30 questions correctly in a single Trail Quiz run.' },
      gauntlet_ascendant: { title: 'Ascendant', desc: 'Reach level 100 in the Gauntlet.' },
      perfect_accuracy_15: { title: 'Precision', desc: 'Achieve 100% accuracy in 15 different quizzes.' },
      game_master: { title: 'Game Master', desc: 'Complete a Millionaire Quiz perfectly without using 50/50, Audience, or Swap.' },
      daily_champion_5: { title: 'Champion of the Day', desc: 'Finish in 1st place in the daily challenge 5 times.' },
      avatar_collector_10: { title: 'Avatar Hunter', desc: 'Collect 10 different avatars.' },
      max_tier_avatar: { title: 'Pinnacle Collector', desc: 'Obtain the highest tier avatar in any collection.' },
      complete_the_world: { title: 'World Domination', desc: 'Own all 250 countries in the world.' },
      nightmare_complete: { title: 'Nightmare Survived', desc: 'Well played, conqueror of the underworld.' },
      true_conqueror: { title: 'There is only one.', desc: 'Wield the Divine High King, Divine High Queen, and Beast Mark.' },
      never_enough: { title: 'Never Enough', desc: 'Wield the Divine High King and the Cosmic Armor.' },
      level_150: { title: 'Ascended Mind', desc: 'Reach Level 150.' },
      level_200: { title: 'Myth of the Atlas', desc: 'Reach Level 200.' },
      level_250: { title: 'Eternal Sovereign', desc: 'Reach Level 250.' },
      level_300: { title: 'Beyond the Veil', desc: 'Reach Level 300.' },
    },
  },

  es: {
    quizzes: { title: 'Cuestionarios' },
    quiz: {
      millionaire: 'Cuestionario Millonario',
      flag: 'Banderas',
      shape: 'Formas',
      capitals: 'Capitales',
      borders: 'Fronteras',
      trail: 'Ruta',
      draw: 'Creador de Mapas',
      gauntlet: 'El Desafío',
      nightmare: 'La Pesadilla',
    },
    menu: { language: 'Idioma', signOut: 'Cerrar Sesión', deleteAccount: 'Eliminar Cuenta' },
    tabs: { home: 'Inicio', quizzes: 'Cuestionarios', shop: 'Tienda', leaderboard: 'Clasificación', quests: 'Misiones' },
    nav: {
      flagQuiz: 'Cuestionario de Banderas',
      shapeQuiz: 'Cuestionario de Formas',
      bordersQuiz: 'Cuestionario de Fronteras',
      capitalsQuiz: 'Cuestionario de Capitales',
      trailQuiz: 'Cuestionario de Ruta',
      millionaireQuiz: 'Cuestionario Millonario',
      nightmareMode: 'Modo Pesadilla',
      drawBorder: 'Dibuja la Frontera',
      results: 'Resultados',
      setPassword: 'Establecer Nueva Contraseña',
      setPasswordMsg: 'Ingresa una nueva contraseña para tu cuenta.',
      newPassword: 'Nueva contraseña',
      confirmPassword: 'Confirmar nueva contraseña',
      saving: 'Guardando…',
      savePassword: 'Guardar Contraseña',
      passwordMismatch: 'Las contraseñas deben coincidir y no pueden estar vacías.',
      passwordShort: 'La contraseña debe tener al menos 6 caracteres.',
      passwordSuccess: '¡Tu contraseña ha sido actualizada!',
      passwordFailed: 'Error al actualizar la contraseña.',
    },
    difficulty: { title: 'Dificultad', easy: 'Fácil', medium: 'Media', hard: 'Difícil' },
    quizCommon: {
      paused: 'PAUSADO',
      resume: 'CONTINUAR',
      quit: 'Salir',
      letsGo: '¡VAMOS!',
      goBack: 'Volver',
      tapToContinue: 'Toca en cualquier lugar para continuar →',
      noQuestions: 'No hay preguntas disponibles',
      offline: { title: 'Sin conexión', body: "Actualiza al Pase del Conquistador para jugar sin conexión.", upgrade: 'Actualizar' },
      learn: 'Aprender',
    },
    infoModal: { capital: 'Capital', region: 'Región', population: 'Población', area: 'Área', neighbors: 'Vecinos', islandNation: '🏝️ Nación insular', gotIt: '¡Entendido!', na: 'N/D' },
    flagQuiz: { subtitle: 'Identifica países por sus banderas.', loading: 'Preparando banderas…', whichFlagOf: '¿Qué bandera pertenece a %{country}?', whichCountry: '¿A qué país pertenece esta bandera?' },
    shapeQuiz: { subtitle: 'Identifica países por su forma.', loading: 'Preparando formas…', whichCountry: '¿Qué país tiene esta forma?', whichShapeOf: '¿Qué forma pertenece a %{country}?' },
    bordersQuiz: { subtitle: 'Identifica países que comparten frontera.', loading: 'Preparando fronteras…', doesBorder: '¿%{a} tiene frontera con %{b}?', doesNotBorder: '¿Qué país no tiene frontera con %{country}?', sharesBorder: '¿Qué país comparte frontera con %{country}?', yes: 'Sí', no: 'No' },
    capitalsQuiz: { subtitle: 'Relaciona países con sus capitales.', loading: 'Preparando capitales…', capitalOf: '¿Cuál es la capital de %{country}?', countryOf: '¿En qué país %{capital} es la capital?' },
    trailQuiz: { subtitle: 'Navega por países vecinos.', loading: 'Preparando ruta…', question: '¿Qué país sigue en la ruta?', whatCountry: '¿Qué país es este?', whatCapital: '¿Cuál es la capital de este país?', whatFlag: '¿Cuál es la bandera de este país?' },
    millionaireQuiz: { loading: 'Preparando preguntas…', lifeline50: '50/50', lifelineSkip: 'Cambiar', lifelineAudience: 'Público', walkTitle: '¡Estás en racha!', walkBody: '¿Retirarte con %{amount} de oro?', walk: 'Retirarme', keepGoing: 'Seguir', winTitle: '¡JACKPOT!', winBody: '¡Ganaste %{amount} de oro!', secondChanceTitle: '¿Segunda oportunidad?', secondChanceBody: '¿Usar un boleto para otro intento?', useTicket: 'Usar boleto', noThanks: 'No, gracias', pushForward: '¡Adelante!', takeGold: 'Tomar mis %{amount} de oro', readySubtitle: '15 preguntas por el jackpot, asegúrate de estar listo', loadingChallenge: 'Preparando tu desafío…', prizeNow: 'Ahora', prizeNext: 'Siguiente', claimGold: 'Reclamar Oro', conquerBody: '¡Conquistaste las 15 preguntas!', walkNoXp: "Retirarte termina la partida sin XP. Solo se gana XP con un 15/15 perfecto.", checkpointBody: 'Estás muy cerca del siguiente nivel. Una respuesta más podría cambiarlo todo.', secondChanceWatchBody: 'Mira un anuncio para reemplazar esta pregunta y seguir.', watchAd: 'Ver anuncio', loadingAd: 'Cargando anuncio…', powerUpLocked: 'Mejora Bloqueada', powerUpLockedBody: 'Esta mejora debe comprarse en la tienda de Mejoras.' },
    nightmareQuiz: { penaltyRoll: 'TIRA POR TU CASTIGO', penaltyTaken: 'Se lleva el %{pct}% de tu oro.', loading: 'Preparando pesadilla…', curseDrawn: 'MALDICIÓN ACTIVADA', blind: 'CIEGO', blindDesc: 'La pregunta está oculta tras una neblina que se disipa poco a poco.', shuffle: 'MEZCLA', shuffleDesc: 'Las opciones se mezclan cada 3 segundos.', rush: 'PRISA', rushDesc: 'El tiempo se reduce a la mitad.', phantom: 'FANTASMA', phantomDesc: 'Una respuesta correcta está oculta.', winTitle: 'La marca de la bestia es tuya', winBody: 'Conquistaste la pesadilla.', readySubtitle: 'Tú contra el Señor Oscuro', loadingChallenge: 'Despertando la Pesadilla…', blindReveal: 'A través de la neblina...', shuffleReveal: 'Cuidado donde haces clic.', rushReveal: '5 segundos. El reloj empieza ya.', phantomReveal: 'Confía en el Fantasma.', winKing: 'Eres el nuevo rey del inframundo', takeOwed: 'Toma Lo Que Se Te Debe' },
    gauntlet: { inARow: 'ACIERTOS SEGUIDOS', welcomeTo: 'BIENVENIDO A', round: 'Ronda %{n}', bossRound: 'RONDA JEFE  x2', shieldAbsorbed: 'ESCUDO ABSORBIDO', shieldAcquired: 'ESCUDO ADQUIRIDO', whichFlag: '¿Qué país tiene esta bandera?', whichCapital: '¿Cuál es la capital de %{country}?', whichCountryCapital: '¿Qué país tiene esta capital?', sharesBorder: '¿Qué país comparte frontera con %{country}?', whichShape: '¿Qué país tiene esta forma?', t2FlagCapital: '¿Qué capital pertenece a esta bandera?', t2FlagBorder: '¿Qué país bordea el país de esta bandera?', t2FlagShape: '¿Qué forma pertenece a esta bandera?', t2ShapeCapital: '¿Qué capital pertenece a esta forma?', t2ShapeBorder: '¿Qué país bordea el país de esta forma?', t2ShapeFlag: '¿Qué bandera pertenece a esta forma?', t2CapitalFlag: '¿Qué bandera pertenece a esta capital?', t2CapitalShape: '¿Qué forma pertenece a esta capital?', t2CapitalBorder: '¿Qué país bordea el país de esta capital?', tiers: { eternity: 'ETERNIDAD', oblivion: 'OLVIDO', inferno: 'INFIERNO', hell: 'INFIERNO', void: 'VACÍO', abyss: 'ABISMO', peril: 'PELIGRO', danger: 'PELIGRO' }, loading: 'Entrando al Desafío...', title: 'EL DESAFÍO', finalPhase: 'FASE FINAL', nextPhase: 'PRÓXIMA FASE %{progress}/%{step}', correctLeft: '%{n} más para avanzar', readySubtitle: 'Tu aventura apenas comienza', keepGoing: 'SIGUE', tierDescPeril: 'El calor sube...', tierDescAbyss: 'Lo desconocido profundo...', tierDescVoid: 'Conquista sin fin', tierDescHell: 'Infierno - RENACIDO', tierDescInferno: 'Subyugación', tierDescOblivion: 'No queda nada', tierDescEternity: 'Más allá', milestone5: 'EMPEZANDO', milestone10: 'DOBLE DÍGITO', milestone15: 'CONCENTRADO', milestone20: 'AL ABISMO', milestone25: 'CUARTO DE SIGLO', milestone30: 'EL VACÍO SE ABRE', milestone40: 'BIENVENIDO AL INFIERNO', milestone50: 'A MITAD DEL CAMINO', milestone60: 'SIN RETORNO', milestone70: 'OLVIDO ALCANZADO', milestone75: 'LEGENDARIO', milestone100: 'IMPARABLE' },
    drawQuiz: { submit: 'Enviar', nextRound: 'Siguiente Ronda', done: 'Listo', round: 'Ronda %{current} / %{total}', drawBorderBetween: 'Dibuja la frontera entre %{a} y %{b}', loading: 'Construyendo pares de fronteras…', error: 'No se pudo crear suficientes pares. Inténtalo más tarde.', title: 'CREADOR DE MAPAS', subtitle: 'Dibuja las fronteras del mundo con la mayor precisión posible', borderParts: 'Esta frontera tiene %{n} partes: dibuja cada una', drawPrompt: 'Dibuja la frontera entre ellos:', revealPrompt: 'Aquí está la frontera real:', actualBorder: 'Frontera real', yourStroke: 'Tu trazo', clear: 'Borrar', seeResults: 'Ver Resultados', next: 'Siguiente →', ratingPerfect: '¡Perfecto!', ratingGreat: '¡Genial!', ratingGood: 'Bien', ratingClose: 'Cerca', ratingMiss: 'Fallado', rating: { gold: 'ORO', silver: 'PLATA', bronze: 'BRONCE', miss: 'FALLO' } },
    results: { score: 'Puntuación', totalTime: 'Tiempo Total', xpEarned: 'XP Ganado', boost: 'Impulso', x2Applied: 'x2 Aplicado', level: 'Nivel %{n}', levelUpBonus: 'Bono de Nivel +%{bonus}', gold: 'Oro', balance: 'Saldo', penalty: 'PENALIZACIÓN', reward: 'RECOMPENSA', playAgain: 'Jugar de Nuevo', backToQuizzes: 'Volver a Cuestionarios', shareResult: 'Compartir Resultado', shareText: 'Esta es mi puntuación en %{quiz}... ¡Descarga Geo Conquest!', shareHeadline: "Esta es mi puntuación en el cuestionario,\n¿crees que puedes hacerlo mejor?", shareDownload: 'Descarga Geo Conquest', levelUpTitle: 'Subiste de Nivel — Nivel %{n} (+%{bonus})', remarks: { wellPlayed: '¡Bien jugado!', almostThere: '¡Casi!', pumpNumbers: 'Hay que mejorar esos números', solidEffort: 'Buen esfuerzo', oof: 'Uf...', wellPlayedGauntlet: 'Bien jugado..', payUp: 'Paga y sal', flawless: '¡Victoria Perfecta!', notGoodEnough: 'No es suficiente', wastedTicket: 'No puede ser que hayas gastado un boleto para esto...' } },
    maps: { outOfMaps: '¡Sin mapas!', readyToConquer: '¡Listo para conquistar!', refillRate: 'Los mapas se recargan 1 cada 60 minutos.', becomeConqueror: 'Conviértete en Conquistador', unlimitedMaps: 'Mapas ilimitados — nunca esperes', watchAd: 'Ver un anuncio', comeBackTomorrow: 'Vuelve mañana', getMap: 'Obtener 1 mapa · %{left} restantes hoy', wait: 'Esperar', noTickets: 'Sin Boletos', playAgainPrompt: '¿Jugar de nuevo?' },
    achievements: { title: 'Misiones', progress: '%{claimed} / %{total} Reclamadas', conquerorPass: "Pase del Conquistador — Desbloquea Todo", locked: '???', claim: 'Reclamar', rewards: 'Recompensas', error: 'Error' },
    home: { empire: 'Tu Imperio', worldProgress: 'Progreso de Dominación Mundial', countries: 'Países ▸', invite: 'Invita a un amigo — Ambos reciben 1.500 de oro', dailyReward: 'Recompensa Diaria', claim: 'Reclamar', streak: '%{n} días seguidos', deleteAccount: 'Eliminar cuenta', deleteBody: 'Esto eliminará permanentemente tu cuenta y todos tus datos. No se puede deshacer.', deleteForever: 'Eliminar para siempre', earthArea: '%{pct}% del área terrestre de la Tierra', questsDone: 'Misiones completadas', avatarsOwned: 'Avatares poseídos', quizzesDone: 'Cuestionarios hechos', topExplorers: 'Mejores exploradores', loadingRankings: 'Cargando clasificaciones...', you: ' (Tú)', level: 'Nivel %{n}', becomeConqueror: 'Conviértete en Conquistador', manageSubscription: 'Gestionar suscripción', closeGoldShop: '✕ Cerrar', ownedCountries: 'Países poseídos (%{n})', noCountries: 'Aún no tienes países. ¡Gana oro y visita la tienda!', welcomeTitle: '¡Bienvenido, Explorador!', welcomeSubtitle: 'Es hora de construir tu imperio.', welcomeStep1: 'Gana oro haciendo cuestionarios. Cuanto mejor puntúes, más ganas.', welcomeStep2: 'Gasta oro en la tienda para comprar países, avatares y mejoras.', welcomeStep3: 'Completa misiones para desbloquear recompensas exclusivas y avatares raros.', welcomeStep4: 'Compite en desafíos diarios contra exploradores de todo el mundo.', letsConquer: '¡A conquistar!', updateTitle: '¡v%{version} está disponible!', updateBody: 'Estás en v%{current}. Actualiza para obtener las últimas funciones y correcciones.', updateNow: 'Actualizar ahora', later: 'Más tarde' },
    login: { tagline: 'Conquista el mundo, un cuestionario a la vez', email: 'Correo', password: 'Contraseña', signIn: 'Iniciar Sesión', forgotPassword: '¿Olvidaste tu contraseña?', noAccount: '¿No tienes cuenta? Regístrate', signingIn: 'Iniciando sesión…', resetSent: '¡Correo de restablecimiento enviado!', error: 'Error', or: 'o', continueWithGoogle: 'Continuar con Google', connecting: 'Conectando…', forgotPasswordTitle: 'Restablecer Contraseña', forgotPasswordBody: 'Ingresa tu correo y te enviaremos un enlace de restablecimiento.', emailSentTitle: 'Correo Enviado', emailSentBody: 'Revisa tu bandeja de entrada para el enlace de restablecimiento.', done: 'Listo', sending: 'Enviando…', sendResetLink: 'Enviar Enlace', cancel: 'Cancelar', fillFields: 'Por favor completa todos los campos', enterEmail: 'Por favor ingresa tu correo.', signInFailed: 'Error al Iniciar Sesión', googleFailed: 'Error con Google', appleFailed: 'Error con Apple' },
    signup: { title: 'Empieza tu conquista', email: 'Correo', password: 'Contraseña', signUp: 'Registrarse', haveAccount: '¿Ya tienes cuenta? Inicia sesión', signingUp: 'Creando cuenta…', error: 'Error', or: 'o', continueWithGoogle: 'Continuar con Google', connecting: 'Conectando…', passwordMin: 'Contraseña (mín 6 caracteres)', fillFields: 'Por favor completa todos los campos', passwordTooShort: 'La contraseña debe tener al menos 6 caracteres', googleFailed: 'Error con Google', appleFailed: 'Error con Apple' },
    onboarding: { chooseName: 'Elige Tu Nombre', chooseAvatar: 'Elige Tu Avatar', chooseFlag: 'Elige Tu Bandera', referral: '¿Tienes un código de referido?', usernamePlaceholder: 'Nombre de usuario', referralPlaceholder: 'Código de referido (opcional)', next: 'Siguiente →', finish: '¡Empieza a Conquistar!', usernameTaken: 'Este nombre de usuario ya está en uso', usernameShort: 'El nombre debe tener al menos 3 caracteres', referralAccepted: '¡Referido aceptado! Ambos reciben 1.500 de oro', referralInvalid: 'Código de referido inválido', error: 'Error', usernameSubtitle: 'Elige un nombre de usuario único para la clasificación', enterUsername: 'Ingresa tu nombre de usuario', usernameHint: '3–20 caracteres, letras, números, guiones bajos', checking: 'Verificando…', avatarSubtitle: 'Te representará en el juego', avatarHint: '¿No te convence? Desbloquea 50+ personajes en la Tienda de Avatares.', back: '← Atrás', flagSubtitle: 'Elige la bandera de tu país para mostrar junto a tu avatar', searchCountry: 'Buscar país…', referralSubtitle: 'Si un amigo te invitó a la conquista, ingresa su nombre de usuario abajo.', verify: 'Verificar', creating: 'Creando…', imReady: 'Estoy listo', ownUsername: 'No puedes usar tu propio nombre como código de referido.', referralNotFound: 'Código no encontrado. Por favor verifica e intenta de nuevo.' },
    shop: { countries: 'Países', avatars: 'Avatares', flags: 'Banderas', upgrades: 'Mejoras', buy: 'Comprar', owned: 'Adquirido', equipped: 'Equipado', equip: 'Equipar', notEnoughGold: 'Oro insuficiente', purchaseSuccess: '¡Compra exitosa!', error: 'Error', conquererPass: 'Pase del Conquistador — Desbloquea Todo', needMoreGold: '¿Necesitas más Oro?', buyGold: 'Comprar Oro →', bulkBuy: 'Compra Masiva', bulkBuyDesc: 'Conquista %{count} países por %{cost} de oro', goldRemaining: '%{n} de oro restante', buyAll: 'Comprar Todo', loadingCountries: 'Cargando países…', searchCountries: 'Buscar países…', ownedCheck: 'Adquirido ✓', ownedMinus: '- Adquirido', locked: 'Bloqueado', conquered: '¡Conquistado!', countriesAdded: '%{n} países añadidos a tu imperio.', avatarUnlockedTitle: '¡Avatar Desbloqueado!', flagUnlockedTitle: '¡Bandera Desbloqueada!', switchToOwned: 'Ve a la pestaña Adquirido para equiparlo.', avatarEquippedTitle: '¡Avatar Equipado!', avatarEquippedBody: 'Tu avatar es visible para todos en la clasificación.', mustOwnFirst: 'Debes tener %{name} primero.', easterEggTitle: '🎉 ¡Huevo de Pascua Encontrado!', easterEggBody: '¡Buen trabajo! Aquí tienes 5 tickets gratis.', ticketPackAddedTitle: 'Pack de Tickets Añadido', ticketsAddedBody: '5 tickets añadidos a tu inventario.', ticketAddedTitle: 'Ticket Añadido', ticketAddedBody: 'Añadido a tu inventario.', thanksForWatchingTitle: '¡Gracias por Ver!', ticketWatchBody: '1 ticket añadido a tu inventario.', upgradesSubtitle: 'Amplía tus expediciones para ganar multiplicadores de racha masivos.', capitalsQuizUpgrade: 'Cuestionario de Capitales', bordersQuizUpgrade: 'Cuestionario de Fronteras', standardExpedition: 'Expedición estándar (10)', level2Expedition: 'Expedición Nivel 2', level2Desc: 'Juega hasta 20 turnos por cuestionario', level3Expedition: 'Expedición Nivel 3', level3Desc: 'Juega hasta 30 turnos por cuestionario', millionaireSwap: 'Cambio Millonario', millionaireSwapDesc: 'Cambia una pregunta en el Cuestionario Millonario', darkScroll: 'Pergamino Oscuro', darkScrollDesc: 'Desbloquea el Cuestionario Pesadilla', infiniteMaps: 'Mapas Infinitos', infiniteMapsDesc: 'Nunca esperes mapas de nuevo', speedDetectiveQuest: 'Entrega la misión Detective Veloz', groundInvasionQuest: 'Entrega la misión Invasión Terrestre', acquireTickets: 'conseguir tickets millonario', millionaireTicket: 'Ticket Millonario', oneTicket: '1 ticket', ticketPack: 'Pack de Tickets', ticketsCount: '5 tickets millonario', watchAnAd: 'Ver un anuncio', oneAdTicket: '1 ticket por 1 anuncio', bulkBuyTitle: 'Compra Masiva', purchaseFailed: 'Compra Fallida', purchaseFailedBody: 'Algo salió mal.', conqueredTitle: '¡Conquistado!', previousTier: 'Nivel Anterior', featuredToday: 'DESTACADO HOY', todayOff: '%{pct}% de descuento hoy', adUnavailable: 'Anuncio No Disponible', free: 'Gratis', cancel: 'Cancelar', claim: '¡Reclamar!', tapToClose: 'Toca en cualquier lugar para cerrar' },
    goldShop: { title: 'Tienda de Oro', subtitle: 'Potencia tu conquista', mostPopular: 'MÁS POPULAR', bestValue: 'MEJOR VALOR', confirmTitle: 'Confirmar Compra', youReceive: 'Recibes', price: 'Precio', buy: 'Comprar', cancel: 'Cancelar', goldAdded: '¡%{amount} de Oro Añadido!', goldAddedBody: 'Tu saldo de oro ha sido actualizado.', pending: 'Compra Pendiente', pendingBody: 'Tu compra está siendo procesada.', error: 'Error', devWarning: 'Modo dev — sin compra real', purchaseSuccessTitle: '¡Compra Exitosa!', goldAddedTitle: '%{amount} de Oro Añadido', goldAddedSubtitle: 'Tu saldo ha sido actualizado.', purchaseFailedTitle: 'Compra Fallida', purchaseFailed: 'Por favor intenta de nuevo.', iapTitle: 'Compras en la App', tempUnavailableTitle: 'Temporalmente No Disponible', tempUnavailableBody: 'Este paquete no está disponible ahora. Intenta de nuevo en un momento.', gold: 'Oro', devModeWarning: '⚠️ Modo de desarrollo. Construye con EAS para compras reales.', previewMode: 'Vista previa — construye con EAS para comprar', pendingDelivery: 'Tu pago fue detectado pero el oro no pudo confirmarse aún. Reabre la Tienda de Oro y reintentaremos la entrega.' },
    crateShop: { title: 'Cajas Misteriosas', legendary: 'Caja Legendaria', legendaryDesc: 'Avatares SVG y banderas de facción. ¡Posibilidad de drops Legendarios!', dropRates: 'Tasas de Caída', common: 'Común', rare: 'Raro', epic: 'Épico', legendaryRarity: 'LEGENDARIO', notEnoughGold: 'No tienes suficiente oro para abrir esta caja.', open: 'Abrir Caja', error: 'Error' },
    premium: { heroTitle: 'Conviértete en\nConquistador Mundial', heroSubtitle: 'El mundo no se conquistará solo.', heroSub: 'Domina la geografía. Lidera la clasificación.\nConquista el mundo sin límites.', joinExplorers: 'Únete a 1.200 Exploradores Premium', hookHighlight: 'Los Conquistadores tienen 3× más territorios', hookSuffix: 'y suben 5× más rápido en la clasificación que los jugadores gratuitos.', sectionEverything: 'Todo en Conquistador', sectionFreeVsPro: 'Gratuito vs Conquistador', featureHeader: 'Función', freeHeader: 'Gratuito', sectionChoosePlan: 'Elige Tu Plan', once: 'única vez', lifetimeBreakdown: 'Pago único · Acceso de por vida', monthlyPer: '/mes', cancelAnytime: 'Cancela en cualquier momento', securePayment: 'Procesado de forma segura vía App Store / Google Play', trustSecure: 'Pago Seguro', trustLifetime: 'Acceso de por Vida', trustInstant: 'Acceso Inmediato', sectionTestimonials: 'Lo que Dicen los Conquistadores', ratingLabel: '4.9 / 5 de más de 2.000 comandantes', urgencyBanner: 'Plan mensual — primer mes 50% de descuento — expira en ', mostPopular: 'MÁS POPULAR', flagOnly: 'Solo bandera', allQuizzes: 'Todos los cuestionarios', feature1Title: 'Cofre Diario Extra', feature1Desc: 'Completa la misión diaria de Conquistador y gana un segundo cofre cada día.', feature2Title: '2× Recompensas de Cuestionario', feature2Desc: 'Doble oro y XP de cada cuestionario completado.', feature3Title: 'Jugar Sin Conexión', feature3Desc: 'Los cuestionarios de Capitales, Fronteras y Formas funcionan sin internet.', feature4Title: 'Avatares Únicos', feature4Desc: 'Avatares exclusivos del Conquistador no disponibles en ningún otro lugar.', feature5Title: 'Misiones Únicas', feature5Desc: 'Acceso a contenido y recompensas exclusivos solo para Conquistadores.', feature6Title: 'Insignia de Conquistador', feature6Desc: 'Insignia de corona exclusiva en la clasificación global.', compare1: 'Multiplicador de Oro de Inicio Diario', compare2: 'Multiplicador de Tickets de Inicio Diario', compare3: 'Insignia en Clasificación', compare4: 'Avatares Únicos', compare5: 'Misiones Únicas', compare6: 'Oro y XP del Cuestionario', compare7: 'Acceso Anticipado', compare8: 'Jugar Sin Conexión', faq1q: '¿Cómo funciona el plan de por vida?', faq1a: 'Es un pago único — sin suscripción ni renovaciones. Obtienes acceso permanente al Conquistador más 10 tickets y 3 Cofres Míticos al instante.', faq2q: '¿Puedo cancelar mi suscripción?', faq2a: 'Sí. Cancela con un toque desde los ajustes de suscripción de la App Store / Google Play en cualquier momento.', faq3q: '¿Conservo mis artículos si cancelo?', faq3a: '¡Sí! Cada país, avatar y bandera que compraste permanece tuyo de forma permanente.', faq4q: '¿Qué métodos de pago se aceptan?', faq4a: 'Todos los pagos se procesan de forma segura a través de la App Store o Google Play Billing.', lifetime: 'De por Vida', monthly: 'Mensual', bestDeal: 'MEJOR OFERTA', getLifetime: 'Acceso de por Vida', getMonthly: 'Comenzar Mensual', restore: 'Restaurar Compra', restoring: 'Restaurando…', terms: 'Términos', privacy: 'Privacidad', faq: 'Preguntas', welcomeTitle: '¡Bienvenido, Conquistador!', welcomeBody: '¡Ya tienes acceso ilimitado. ¡Vamos!', failedTitle: 'Compra Fallida', failedBody: 'Algo salió mal. Por favor intenta de nuevo.', restoredTitle: '¡Restaurado!', restoredBody: 'Tu compra ha sido restaurada.', nothingTitle: 'Nada que Restaurar', nothingBody: 'No se encontró ninguna compra anterior.', ok: 'OK' },
    leaderboard: { title: 'Clasificación', mostXP: 'Más XP Ganado', mostQuizzes: 'Más Cuestionarios', mostGold: 'Más oro ganado', mostCorrect: 'Más respuestas correctas', highestAccuracy: 'Mayor precisión', loading: 'Cargando…', error: 'Error', rank: '#%{n}', daily: 'Diario', allTime: 'Total', searchPlayers: 'Buscar jugadores…', explorers: '%{n} exploradores', competingToday: '%{n} compitiendo hoy', resetsIn: 'se reinicia en', updatesIn: 'actualiza en', todaysChallenge: 'Desafío de hoy:', rewards: 'Recompensas', noPlayersFound: 'No se encontraron jugadores para "%{query}"', noExplorers: 'Aún no hay exploradores. ¡Sé el primero!', levelShort: 'Nv %{n}', you: ' (Tú)', awesome: '¡Genial!', dailyChallengeRewards: 'Recompensas del desafío diario', explorerProfile: 'Perfil del explorador', loadingProfile: 'Cargando perfil…', memberSince: 'Miembro desde %{date}', worldDomination: 'Dominación mundial', conquestLabel: '%{pct}% de la tierra · %{area}M km²', empireMap: 'Mapa del imperio', questsCount: 'Misiones (%{claimed} / %{total})', inventory: 'Inventario', avatarsCount: 'Avatares (%{n})', flagsCount: 'Banderas (%{n})', tapToClose: 'Toca en cualquier lugar para cerrar', paidOut: 'Pagado cuando el contador llegue a cero · Top 3 en el desafío de hoy', metricXP: 'XP', metricQuizzes: 'Cuestionarios', metricGold: 'Oro', metricCorrect: 'Correctas', metricAccuracy: 'Precisión', catXP: 'XP', catLand: 'Tierra', catQuizzes: 'Cuestionarios', catAvatars: 'Avatares' },
    worldMap: { title: 'Mapa Mundial', subtitle: '%{n} países por conquistar', loading: 'Cargando países…', purchaseTitle: '¿Comprar %{country}?', purchaseBody: '¿Conquistar %{country} por %{cost} de oro?', confirm: 'Confirmar', cancel: 'Cancelar', success: '¡%{country} conquistado!', successTitle: '¡Conquistado!', notEnoughGold: 'Oro insuficiente', notEnoughGoldBody: 'Necesitas %{cost} de oro para comprar %{country}.', alreadyOwned: 'Ya posees este país', error: 'Error' },
    quizMenu: { howItWorks: 'Cómo Funciona', mapsLeft: '%{n} mapas restantes', trailLocked: 'Ruta Bloqueada', trailLockedBody: 'Completa más cuestionarios para desbloquear.', gauntletLocked: 'Desafío Bloqueado', gauntletLockedBody: 'Alcanza un nivel más alto para desbloquearlo.', acquireTickets: 'Adquirir Boletos', acquireTicketsBody: 'Gana boletos completando misiones.', tickets: '%{n} boletos', goldSuffix: 'oro', quizLocked: 'Cuestionario Bloqueado', unlockCapitals: 'Desbloquea el Cuestionario de Capitales en la Tienda.', unlockBorders: 'Desbloquea el Cuestionario de Fronteras en la Tienda.', displayInShop: 'Ver en Tienda', gotIt: 'Entendido', noTicketsBody: 'Necesitas al menos 1 boleto para jugar al Cuestionario Millonario.\n\nGana boletos de recompensas diarias o cómpralos en Tienda → Artículos.', watch: 'Ver', nextMap: 'Próximo mapa en %{min}m', mapsRemaining: '%{n} / %{max} mapas restantes. 1 por cuestionario.' },
    common: { error: 'Error', cancel: 'Cancelar', ok: 'OK', loading: 'Cargando…', retry: 'Reintentar' },
    questData: { level_10: { title: 'Primera Ascensión', desc: 'Alcanza el Nivel 10.' }, level_25: { title: 'Explorador Experimentado', desc: 'Alcanza el Nivel 25.' }, level_30: { title: 'Táctico Veterano', desc: 'Alcanza el Nivel 30.' }, level_50: { title: 'Conquistador de Élite', desc: 'Alcanza el Nivel 50.' }, level_80: { title: 'Comandante Legendario', desc: 'Alcanza el Nivel 80.' }, level_100: { title: 'Dios de la Geografía', desc: 'Alcanza el Nivel 100.' }, first_blood: { title: 'Primera Conquista', desc: 'Reclama tu primer país en el mapa.' }, empire_5: { title: 'Imperio en Crecimiento', desc: 'Reclama 5 países diferentes.' }, empire_10: { title: 'Ambiciones Imperiales', desc: 'Reclama 10 países diferentes.' }, empire_25: { title: 'Potencia Mundial', desc: 'Reclama 25 países diferentes.' }, empire_50: { title: 'Hegemon Global', desc: 'Reclama 50 países diferentes.' }, streak_20: { title: 'Adicto a GeoConquest', desc: 'Inicia sesión 20 días seguidos.' }, area_1m: { title: 'Vastos Territorios', desc: 'Controla más de 1M km².' }, area_10m: { title: 'Extensión Continental', desc: 'Controla más de 10M km².' }, area_100m: { title: 'Amo de la Tierra', desc: 'Controla más de 100M km².' }, conquer_africa: { title: 'Soberano de África', desc: 'Posee todos los países del continente africano.' }, conquer_europe: { title: 'Emperador de Europa', desc: 'Posee todos los países de Europa.' }, conquer_asia: { title: 'Sultán de Asia', desc: 'Posee todos los países de Asia.' }, conquer_oceania: { title: 'Señor del Pacífico', desc: 'Posee todos los países de Oceanía.' }, conquer_americas: { title: 'Comandante de las Américas', desc: 'Posee todos los países de las Américas.' }, flag_mastery_30s: { title: 'Detective Veloz', desc: 'Termina el Cuestionario de Banderas con >90% de precisión en menos de 30s.' }, ground_invasion: { title: 'Invasión Terrestre', desc: 'Termina el Cuestionario de Capitales con >90% de precisión en menos de 30s.' }, quiz_10: { title: 'Novato de Cuestionarios', desc: 'Completa 10 cuestionarios de cualquier tipo.' }, quiz_50: { title: 'Veterano de Cuestionarios', desc: 'Completa 50 cuestionarios de cualquier tipo.' }, excellence_20: { title: 'Erudito del Mundo', desc: 'Obtén 85% o más en 20 cuestionarios.' }, trail_blazer_50: { title: 'Pionero del Camino', desc: 'Responde 30 preguntas correctamente en una partida de Cuestionario de Ruta.' }, gauntlet_ascendant: { title: 'Ascendido', desc: 'Alcanza el nivel 100 en el Desafío.' }, perfect_accuracy_15: { title: 'Precisión', desc: 'Logra 100% de precisión en 15 cuestionarios.' }, daily_champion_5: { title: 'Campeón del Día', desc: 'Termina en 1er lugar en el desafío diario 5 veces.' }, avatar_collector_10: { title: 'Cazador de Avatares', desc: 'Colecciona 10 avatares diferentes.' }, max_tier_avatar: { title: 'Coleccionista Cumbre', desc: 'Obtén el avatar de mayor nivel en cualquier colección.' }, complete_the_world: { title: 'Dominación Mundial', desc: 'Posee los 250 países del mundo.' }, nightmare_complete: { title: 'Pesadilla Superada', desc: 'Bien jugado, conquistador del inframundo.' }, true_conqueror: { title: 'No hay más que uno.', desc: 'Empuña al Rey Divino, la Reina Divina y la Marca de la Bestia.' }, never_enough: { title: 'Nunca es Suficiente', desc: 'Empuña al Rey Divino y la Armadura Cósmica.' }, level_150: { title: 'Mente Ascendida', desc: 'Alcanza el Nivel 150.' }, level_200: { title: 'Mito del Atlas', desc: 'Alcanza el Nivel 200.' }, level_250: { title: 'Soberano Eterno', desc: 'Alcanza el Nivel 250.' }, level_300: { title: 'Más Allá del Velo', desc: 'Alcanza el Nivel 300.' } },
  },

  fr: {
    quizzes: { title: 'Quiz' },
    quiz: {
      millionaire: 'Quiz Millionnaire',
      flag: 'Drapeaux',
      shape: 'Formes',
      capitals: 'Capitales',
      borders: 'Frontières',
      trail: 'Parcours',
      draw: 'Cartographe',
      gauntlet: 'Le Défi',
      nightmare: 'Le Cauchemar',
    },
    menu: { language: 'Langue', signOut: 'Se Déconnecter', deleteAccount: 'Supprimer le Compte' },
    tabs: { home: 'Accueil', quizzes: 'Quiz', shop: 'Boutique', leaderboard: 'Classement', quests: 'Quêtes' },
    nav: {
      flagQuiz: 'Quiz des Drapeaux',
      shapeQuiz: 'Quiz des Formes',
      bordersQuiz: 'Quiz des Frontières',
      capitalsQuiz: 'Quiz des Capitales',
      trailQuiz: 'Quiz du Parcours',
      millionaireQuiz: 'Quiz Millionnaire',
      nightmareMode: 'Mode Cauchemar',
      drawBorder: 'Dessine la Frontière',
      results: 'Résultats',
      setPassword: 'Nouveau Mot de Passe',
      setPasswordMsg: 'Entrez un nouveau mot de passe pour votre compte.',
      newPassword: 'Nouveau mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
      saving: 'Enregistrement…',
      savePassword: 'Enregistrer',
      passwordMismatch: 'Les mots de passe doivent correspondre et ne peuvent pas être vides.',
      passwordShort: 'Le mot de passe doit contenir au moins 6 caractères.',
      passwordSuccess: 'Votre mot de passe a été mis à jour !',
      passwordFailed: 'Échec de la mise à jour du mot de passe.',
    },
    difficulty: { title: 'Difficulté', easy: 'Facile', medium: 'Moyen', hard: 'Difficile' },
    quizCommon: { paused: 'EN PAUSE', resume: 'REPRENDRE', quit: 'Quitter', letsGo: 'ALLONS-Y !', goBack: 'Retour', tapToContinue: 'Appuyez pour continuer →', noQuestions: 'Aucune question disponible', offline: { title: 'Hors ligne', body: "Passez au Passe Conquérant pour jouer hors ligne.", upgrade: 'Améliorer' }, learn: 'Apprendre' },
    infoModal: { capital: 'Capitale', region: 'Région', population: 'Population', area: 'Superficie', neighbors: 'Voisins', islandNation: '🏝️ Nation insulaire', gotIt: 'Compris !', na: 'N/A' },
    flagQuiz: { subtitle: 'Identifiez les pays par leurs drapeaux.', loading: 'Préparation des drapeaux…', whichFlagOf: 'Quel drapeau appartient à %{country} ?', whichCountry: 'À quel pays appartient ce drapeau ?' },
    shapeQuiz: { subtitle: 'Identifiez les pays par leur forme.', loading: 'Préparation des formes…', whichCountry: 'Quel pays a cette forme ?', whichShapeOf: 'Quelle forme appartient à %{country} ?' },
    bordersQuiz: { subtitle: 'Identifiez les pays frontaliers.', loading: 'Préparation des frontières…', doesBorder: '%{a} est-il frontalier de %{b} ?', doesNotBorder: 'Quel pays ne partage pas de frontière avec %{country} ?', sharesBorder: 'Quel pays partage une frontière avec %{country} ?', yes: 'Oui', no: 'Non' },
    capitalsQuiz: { subtitle: 'Associez les pays à leurs capitales.', loading: 'Préparation des capitales…', capitalOf: 'Quelle est la capitale de %{country} ?', countryOf: 'Dans quel pays %{capital} est la capitale ?' },
    trailQuiz: { subtitle: 'Naviguez à travers des pays voisins.', loading: 'Préparation du parcours…', question: 'Quel pays vient ensuite ?', whatCountry: 'Quel est ce pays ?', whatCapital: 'Quelle est la capitale de ce pays ?', whatFlag: 'Quel est le drapeau de ce pays ?' },
    millionaireQuiz: { loading: 'Préparation des questions…', lifeline50: '50/50', lifelineSkip: 'Changer', lifelineAudience: 'Public', walkTitle: 'Vous êtes en feu !', walkBody: 'Partir avec %{amount} or ?', walk: 'Partir', keepGoing: 'Continuer', winTitle: 'JACKPOT !', winBody: 'Vous avez gagné %{amount} or !', secondChanceTitle: 'Deuxième chance ?', secondChanceBody: 'Utiliser un ticket pour un nouvel essai ?', useTicket: 'Utiliser ticket', noThanks: 'Non merci', pushForward: 'En avant !', takeGold: 'Prendre mes %{amount} or', readySubtitle: '15 questions pour le jackpot, soyez prêt', loadingChallenge: 'Préparation de votre défi…', prizeNow: 'Maintenant', prizeNext: 'Suivant', claimGold: 'Réclamer votre or', conquerBody: 'Vous avez conquis les 15 questions !', walkNoXp: "Encaisser met fin à la partie sans XP. L'XP n'est accordée que pour un 15/15 parfait.", checkpointBody: 'Vous êtes si proche du prochain palier. Une bonne réponse de plus peut tout changer.', secondChanceWatchBody: 'Regardez une pub pour remplacer cette question et continuer.', watchAd: 'Voir pub', loadingAd: 'Chargement pub…', powerUpLocked: 'Amélioration Verrouillée', powerUpLockedBody: "Cette amélioration doit être achetée dans la boutique d'Améliorations." },
    nightmareQuiz: { penaltyRoll: 'LANCEZ POUR VOTRE PÉNALITÉ', penaltyTaken: '%{pct} % de votre or est prélevé.', loading: 'Préparation du cauchemar…', curseDrawn: 'MALÉDICTION ACTIVÉE', blind: 'AVEUGLE', blindDesc: 'La question est cachée par une brume qui se dissipe lentement.', shuffle: 'MÉLANGE', shuffleDesc: 'Les options se mélangent toutes les 3 secondes.', rush: 'RUSH', rushDesc: 'Le temps est réduit de moitié.', phantom: 'FANTÔME', phantomDesc: 'Une bonne réponse est cachée.', winTitle: 'La marque de la bête est à vous', winBody: 'Vous avez vaincu le cauchemar.', readySubtitle: 'Vous contre le Seigneur des Ténèbres', loadingChallenge: 'Réveil du Cauchemar…', blindReveal: 'À travers la brume...', shuffleReveal: 'Attention où vous cliquez.', rushReveal: '5 secondes. Le chrono commence maintenant.', phantomReveal: 'Faites confiance au Fantôme.', winKing: 'Vous êtes le nouveau roi des enfers', takeOwed: 'Prenez Ce Qui Vous Est Dû' },
    gauntlet: { inARow: 'BONNES RÉPONSES DE SUITE', welcomeTo: 'BIENVENUE DANS', round: 'Round %{n}', bossRound: 'ROUND BOSS  x2', shieldAbsorbed: 'BOUCLIER ABSORBÉ', shieldAcquired: 'BOUCLIER ACQUIS', whichFlag: 'Quel pays a ce drapeau ?', whichCapital: 'Quelle est la capitale de %{country} ?', whichCountryCapital: 'Quel pays a cette capitale ?', sharesBorder: 'Quel pays partage une frontière avec %{country} ?', whichShape: 'Quel pays a cette forme ?', t2FlagCapital: 'Quelle capitale appartient à ce drapeau ?', t2FlagBorder: 'Quel pays borde le pays de ce drapeau ?', t2FlagShape: 'Quelle forme appartient à ce drapeau ?', t2ShapeCapital: 'Quelle capitale appartient à cette forme ?', t2ShapeBorder: 'Quel pays borde le pays de cette forme ?', t2ShapeFlag: 'Quel drapeau appartient à cette forme ?', t2CapitalFlag: 'Quel drapeau appartient à cette capitale ?', t2CapitalShape: 'Quelle forme appartient à cette capitale ?', t2CapitalBorder: 'Quel pays borde le pays de cette capitale ?', tiers: { eternity: 'ÉTERNITÉ', oblivion: 'OUBLI', inferno: 'ENFER', hell: 'ENFER', void: 'VIDE', abyss: 'ABÎME', peril: 'PÉRIL', danger: 'DANGER' }, loading: 'Entrée dans le Défi...', title: 'LE DÉFI', finalPhase: 'PHASE FINALE', nextPhase: 'PROCHAINE PHASE %{progress}/%{step}', correctLeft: 'encore %{n} pour avancer', readySubtitle: 'Votre quête ne fait que commencer', keepGoing: 'CONTINUEZ', tierDescPeril: 'La chaleur monte...', tierDescAbyss: 'L\'inconnu profond...', tierDescVoid: 'Conquête sans fin', tierDescHell: 'Enfer - RENAISSANCE', tierDescInferno: 'Soumission', tierDescOblivion: 'Il ne reste rien', tierDescEternity: 'L\'au-delà', milestone5: 'DÉBUT', milestone10: 'DEUX CHIFFRES', milestone15: 'CONCENTRÉ', milestone20: 'DANS L\'ABÎME', milestone25: 'UN QUART DE SIÈCLE', milestone30: 'LE VIDE S\'OUVRE', milestone40: 'BIENVENUE EN ENFER', milestone50: 'À MI-CHEMIN', milestone60: 'SANS RETOUR', milestone70: 'OUBLI ATTEINT', milestone75: 'LÉGENDAIRE', milestone100: 'INARRÊTABLE' },
    drawQuiz: { submit: 'Valider', nextRound: 'Round Suivant', done: 'Terminé', round: 'Round %{current} / %{total}', drawBorderBetween: 'Tracez la frontière entre %{a} et %{b}', loading: 'Construction des paires de frontières…', error: 'Impossible de créer assez de paires. Réessayez plus tard.', title: 'CARTOGRAPHE', subtitle: 'Dessinez les frontières du monde aussi précisément que possible', borderParts: 'Cette frontière a %{n} parties : dessinez-les toutes', drawPrompt: 'Dessinez la frontière entre eux :', revealPrompt: 'Voici la vraie frontière :', actualBorder: 'Frontière réelle', yourStroke: 'Votre trait', clear: 'Effacer', seeResults: 'Voir les Résultats', next: 'Suivant →', ratingPerfect: 'Parfait !', ratingGreat: 'Super !', ratingGood: 'Bien', ratingClose: 'Proche', ratingMiss: 'Raté', rating: { gold: 'OR', silver: 'ARGENT', bronze: 'BRONZE', miss: 'RATÉ' } },
    results: { score: 'Score', totalTime: 'Temps Total', xpEarned: 'XP Gagné', boost: 'Boost', x2Applied: 'x2 Appliqué', level: 'Niveau %{n}', levelUpBonus: 'Bonus de Niveau +%{bonus}', gold: 'Or', balance: 'Solde', penalty: 'PÉNALITÉ', reward: 'RÉCOMPENSE', playAgain: 'Rejouer', backToQuizzes: 'Retour aux Quiz', shareResult: 'Partager', shareText: 'Voici mon score sur %{quiz}… Téléchargez Geo Conquest !', shareHeadline: "Voici mon score au quiz,\nvous pensez faire mieux ?", shareDownload: 'Téléchargez Geo Conquest', levelUpTitle: 'Niveau Supérieur — Niveau %{n} (+%{bonus})', remarks: { wellPlayed: 'Bien joué !', almostThere: 'Presque !', pumpNumbers: 'Il faut améliorer ces chiffres', solidEffort: 'Bon effort', oof: 'Aïe...', wellPlayedGauntlet: 'Bien joué..', payUp: 'Paye et sors', flawless: 'Victoire Parfaite !', notGoodEnough: 'Pas assez bien', wastedTicket: "Impossible que tu aies gaspillé un ticket pour ça..." } },
    maps: { outOfMaps: 'Plus de cartes !', readyToConquer: 'Prêt à conquérir !', refillRate: 'Les cartes se rechargent 1 toutes les 60 minutes.', becomeConqueror: 'Devenir Conquérant', unlimitedMaps: 'Cartes illimitées — sans attente', watchAd: 'Voir une pub', comeBackTomorrow: 'Revenez demain', getMap: 'Obtenir 1 carte · %{left} restantes', wait: 'Attendre', noTickets: 'Sans Tickets', playAgainPrompt: 'Rejouer ?' },
    achievements: { title: 'Quêtes', progress: '%{claimed} / %{total} Réclamées', conquerorPass: "Passe Conquérant — Tout Débloquer", locked: '???', claim: 'Réclamer', rewards: 'Récompenses', error: 'Erreur' },
    home: { empire: 'Votre Empire', worldProgress: 'Progression Mondiale', countries: 'Pays ▸', invite: 'Invitez un ami — Chacun reçoit 1 500 or', dailyReward: 'Récompense Quotidienne', claim: 'Réclamer', streak: '%{n} jours consécutifs', deleteAccount: 'Supprimer le compte', deleteBody: 'Cela supprimera définitivement votre compte et toutes vos données. Cette action est irréversible.', deleteForever: 'Supprimer définitivement', earthArea: '%{pct}% des terres de la Terre', questsDone: 'Quêtes accomplies', avatarsOwned: 'Avatars possédés', quizzesDone: 'Quiz effectués', topExplorers: 'Meilleurs explorateurs', loadingRankings: 'Chargement des classements...', you: ' (Vous)', level: 'Niveau %{n}', becomeConqueror: 'Devenez Conquérant', manageSubscription: "Gérer l'abonnement", closeGoldShop: '✕ Fermer', ownedCountries: 'Pays possédés (%{n})', noCountries: "Aucun pays possédé. Gagnez de l'or et visitez la boutique !", welcomeTitle: 'Bienvenue, Explorateur !', welcomeSubtitle: 'Il est temps de construire votre empire.', welcomeStep1: "Gagnez de l'or en passant des quiz. Meilleur est votre score, plus vous gagnez.", welcomeStep2: "Dépensez de l'or dans la boutique pour acheter des pays, avatars et améliorations.", welcomeStep3: 'Accomplissez des quêtes pour débloquer des récompenses exclusives et des avatars rares.', welcomeStep4: 'Affrontez des explorateurs du monde entier dans des défis quotidiens.', letsConquer: 'À la conquête !', updateTitle: 'v%{version} est disponible !', updateBody: 'Vous êtes sur v%{current}. Mettez à jour pour les dernières fonctionnalités et corrections.', updateNow: 'Mettre à jour', later: 'Plus tard' },
    login: { tagline: 'Conquérez le monde, un quiz à la fois', email: 'E-mail', password: 'Mot de passe', signIn: 'Se Connecter', forgotPassword: 'Mot de passe oublié ?', noAccount: 'Pas de compte ? Inscrivez-vous', signingIn: 'Connexion…', resetSent: 'E-mail de réinitialisation envoyé !', error: 'Erreur', or: 'ou', continueWithGoogle: 'Continuer avec Google', connecting: 'Connexion…', forgotPasswordTitle: 'Réinitialiser le mot de passe', forgotPasswordBody: 'Entrez votre e-mail et nous vous enverrons un lien.', emailSentTitle: 'E-mail envoyé', emailSentBody: 'Vérifiez votre boîte de réception pour le lien de réinitialisation.', done: 'Terminé', sending: 'Envoi…', sendResetLink: 'Envoyer le lien', cancel: 'Annuler', fillFields: 'Veuillez remplir tous les champs', enterEmail: 'Veuillez entrer votre adresse e-mail.', signInFailed: 'Échec de la connexion', googleFailed: 'Échec Google', appleFailed: 'Échec Apple' },
    signup: { title: 'Commencez votre conquête', email: 'E-mail', password: 'Mot de passe', signUp: "S'inscrire", haveAccount: 'Déjà un compte ? Se connecter', signingUp: 'Création du compte…', error: 'Erreur', or: 'ou', continueWithGoogle: 'Continuer avec Google', connecting: 'Connexion…', passwordMin: 'Mot de passe (min 6 caractères)', fillFields: 'Veuillez remplir tous les champs', passwordTooShort: 'Le mot de passe doit comporter au moins 6 caractères', googleFailed: 'Échec Google', appleFailed: 'Échec Apple' },
    onboarding: { chooseName: 'Choisissez Votre Nom', chooseAvatar: 'Choisissez Votre Avatar', chooseFlag: 'Choisissez Votre Drapeau', referral: 'Avez-vous un code de parrainage ?', usernamePlaceholder: "Nom d'utilisateur", referralPlaceholder: 'Code de parrainage (facultatif)', next: 'Suivant →', finish: 'Commencer à Conquérir !', usernameTaken: "Ce nom d'utilisateur est déjà pris", usernameShort: 'Le nom doit avoir au moins 3 caractères', referralAccepted: 'Parrainage accepté ! Chacun reçoit 1 500 or', referralInvalid: 'Code de parrainage invalide', error: 'Erreur', usernameSubtitle: 'Choisissez un pseudo unique pour le classement', enterUsername: "Entrez votre nom d'utilisateur", usernameHint: '3–20 caractères, lettres, chiffres, underscores', checking: 'Vérification…', avatarSubtitle: 'Il vous représentera dans le jeu', avatarHint: 'Pas convaincu ? Débloquez 50+ personnages dans la Boutique.', back: '← Retour', flagSubtitle: 'Choisissez le drapeau de votre pays', searchCountry: 'Rechercher un pays…', referralSubtitle: 'Si un ami vous a invité, entrez son pseudo ci-dessous.', verify: 'Vérifier', creating: 'Création…', imReady: "Je suis prêt", ownUsername: 'Vous ne pouvez pas utiliser votre propre pseudo.', referralNotFound: 'Code introuvable. Vérifiez et réessayez.' },
    shop: { countries: 'Pays', avatars: 'Avatars', flags: 'Drapeaux', upgrades: 'Améliorations', buy: 'Acheter', owned: 'Possédé', equipped: 'Équipé', equip: 'Équiper', notEnoughGold: "Pas assez d'or", purchaseSuccess: 'Achat réussi !', error: 'Erreur', conquererPass: 'Pass Conquérant — Tout Débloquer', needMoreGold: "Besoin d'or ?", buyGold: "Acheter de l'Or →", bulkBuy: 'Achat Groupé', bulkBuyDesc: 'Conquérir %{count} pays pour %{cost} or', goldRemaining: '%{n} or restant', buyAll: 'Tout Acheter', loadingCountries: 'Chargement des pays…', searchCountries: 'Rechercher des pays…', ownedCheck: 'Possédé ✓', ownedMinus: '- Possédé', locked: 'Verrouillé', conquered: 'Conquis !', countriesAdded: '%{n} pays ajoutés à votre empire.', avatarUnlockedTitle: 'Avatar Débloqué !', flagUnlockedTitle: 'Drapeau Débloqué !', switchToOwned: "Allez dans l'onglet Possédé pour l'équiper.", avatarEquippedTitle: 'Avatar Équipé !', avatarEquippedBody: 'Votre avatar est visible dans le classement.', mustOwnFirst: 'Vous devez posséder %{name} en premier.', easterEggTitle: '🎉 Œuf de Pâques Trouvé !', easterEggBody: 'Bravo ! Voici 5 tickets gratuits.', ticketPackAddedTitle: 'Pack de Tickets Ajouté', ticketsAddedBody: '5 tickets ajoutés à votre inventaire.', ticketAddedTitle: 'Ticket Ajouté', ticketAddedBody: 'Ajouté à votre inventaire.', thanksForWatchingTitle: 'Merci de regarder !', ticketWatchBody: '1 ticket ajouté à votre inventaire.', upgradesSubtitle: 'Étendez vos expéditions pour gagner des multiplicateurs massifs.', capitalsQuizUpgrade: 'Quiz Capitales', bordersQuizUpgrade: 'Quiz Frontières', standardExpedition: 'Expédition standard (10)', level2Expedition: 'Expédition Niveau 2', level2Desc: "Jouez jusqu'à 20 tours par quiz", level3Expedition: 'Expédition Niveau 3', level3Desc: "Jouez jusqu'à 30 tours par quiz", millionaireSwap: 'Échange Millionnaire', millionaireSwapDesc: 'Échangez une question dans le Quiz Millionnaire', darkScroll: 'Parchemin Sombre', darkScrollDesc: 'Débloque le Quiz Cauchemar', infiniteMaps: 'Cartes Infinies', infiniteMapsDesc: "Ne attendez plus jamais de cartes", speedDetectiveQuest: 'Terminez la quête Détective Express', groundInvasionQuest: 'Terminez la quête Invasion Terrestre', acquireTickets: 'obtenir tickets millionnaire', millionaireTicket: 'Ticket Millionnaire', oneTicket: '1 ticket', ticketPack: 'Pack de Tickets', ticketsCount: '5 tickets millionnaire', watchAnAd: 'Regarder une pub', oneAdTicket: '1 ticket pour 1 pub', bulkBuyTitle: 'Achat Groupé', purchaseFailed: 'Achat Échoué', purchaseFailedBody: "Une erreur s'est produite.", conqueredTitle: 'Conquis !', previousTier: 'Niveau Précédent', featuredToday: "EN VEDETTE AUJOURD'HUI", todayOff: '%{pct}% de réduction aujourd\'hui', adUnavailable: 'Pub Indisponible', free: 'Gratuit', cancel: 'Annuler', claim: 'Réclamer !', tapToClose: "Appuyez n'importe où pour fermer" },
    goldShop: { title: "Boutique d'Or", subtitle: 'Boostez votre conquête', mostPopular: 'PLUS POPULAIRE', bestValue: 'MEILLEUR RAPPORT', confirmTitle: "Confirmer l'Achat", youReceive: 'Vous recevez', price: 'Prix', buy: 'Acheter', cancel: 'Annuler', goldAdded: '%{amount} Or Ajouté !', goldAddedBody: 'Votre solde a été mis à jour.', pending: 'Achat en Attente', pendingBody: 'Votre achat est en cours de traitement.', error: 'Erreur', devWarning: 'Mode dev — pas de vrai achat', purchaseSuccessTitle: 'Achat Réussi !', goldAddedTitle: '%{amount} Or Ajouté', goldAddedSubtitle: 'Votre solde a été mis à jour.', purchaseFailedTitle: "Échec de l'Achat", purchaseFailed: 'Veuillez réessayer.', iapTitle: 'Achats in-app', tempUnavailableTitle: 'Temporairement Indisponible', tempUnavailableBody: "Ce pack n'est pas disponible pour l'instant. Réessayez plus tard.", gold: 'Or', devModeWarning: '⚠️ Mode développement. Construisez avec EAS pour de vrais achats.', previewMode: 'Aperçu — construisez avec EAS pour acheter', pendingDelivery: "Paiement détecté mais l'or n'a pas pu être confirmé. Rouvrez la Boutique d'Or." },
    crateShop: { title: 'Caisses Mystères', legendary: 'Caisse Légendaire', legendaryDesc: 'Avatars SVG et drapeaux de faction. Chance de drops Légendaires !', dropRates: 'Taux de Chute', common: 'Commun', rare: 'Rare', epic: 'Épique', legendaryRarity: 'LÉGENDAIRE', notEnoughGold: "Pas assez d'or pour ouvrir cette caisse.", open: 'Ouvrir', error: 'Erreur' },
    premium: { heroTitle: 'Devenez un\nConquérant Mondial', heroSubtitle: 'Le monde ne se conquerra pas tout seul.', heroSub: 'Maîtrisez la géographie. Dominez le classement.\nConquérez le monde sans limites.', joinExplorers: '1 200 Explorateurs Premium', hookHighlight: 'Les Conquérants possèdent 3× plus de territoires', hookSuffix: 'et montent 5× plus vite dans le classement que les joueurs gratuits.', sectionEverything: 'Tout dans Conquérant', sectionFreeVsPro: 'Gratuit vs Conquérant', featureHeader: 'Fonctionnalité', freeHeader: 'Gratuit', sectionChoosePlan: 'Choisissez votre plan', once: 'une fois', lifetimeBreakdown: 'Paiement unique · Accès à vie', monthlyPer: '/mois', cancelAnytime: 'Annulez à tout moment', securePayment: 'Traité en toute sécurité via App Store / Google Play', trustSecure: 'Paiement Sécurisé', trustLifetime: 'Accès à Vie', trustInstant: 'Accès Instantané', sectionTestimonials: 'Ce que disent les Conquérants', ratingLabel: '4,9 / 5 de plus de 2 000 commandants', urgencyBanner: 'Plan mensuel — 50% de remise le premier mois — expire dans ', mostPopular: 'PLUS POPULAIRE', flagOnly: 'Drapeau seulement', allQuizzes: 'Tous les quiz', feature1Title: 'Coffre Quotidien Bonus', feature1Desc: 'Terminez la mission quotidienne du Conquérant pour un second coffre chaque jour.', feature2Title: '2× Récompenses Quiz', feature2Desc: "Double or et XP de chaque quiz complété.", feature3Title: 'Jouer Hors Ligne', feature3Desc: 'Les quiz Capitales, Frontières et Formes fonctionnent sans connexion.', feature4Title: 'Avatars Uniques', feature4Desc: 'Avatars Conquérant exclusifs non disponibles ailleurs.', feature5Title: 'Quêtes Uniques', feature5Desc: 'Accès au contenu exclusif réservé aux Conquérants.', feature6Title: 'Badge Conquérant', feature6Desc: 'Badge couronne exclusif dans le classement mondial.', compare1: 'Multiplicateur Or Quotidien', compare2: 'Multiplicateur Tickets Quotidien', compare3: 'Badge Classement', compare4: 'Avatars Uniques', compare5: 'Quêtes Uniques', compare6: 'Or et XP Quiz', compare7: 'Accès Anticipé', compare8: 'Jouer Hors Ligne', faq1q: 'Comment fonctionne le plan À Vie ?', faq1a: "C'est un paiement unique — pas d'abonnement. Vous obtenez un accès permanent plus 10 tickets et 3 Coffres Mythiques.", faq2q: 'Puis-je annuler mon abonnement ?', faq2a: "Oui. Annulez en un clic depuis vos paramètres App Store / Google Play.", faq3q: 'Est-ce que je conserve mes articles si j\'annule ?', faq3a: "Oui ! Chaque pays, avatar et drapeau acheté reste définitivement le vôtre.", faq4q: 'Quels moyens de paiement sont acceptés ?', faq4a: 'Tous les paiements sont traités via App Store ou Google Play Billing.', lifetime: 'À Vie', monthly: 'Mensuel', bestDeal: 'MEILLEURE OFFRE', getLifetime: 'Accès À Vie', getMonthly: 'Commencer Mensuel', restore: "Restaurer l'Achat", restoring: 'Restauration…', terms: 'Conditions', privacy: 'Confidentialité', faq: 'FAQ', welcomeTitle: 'Bienvenue, Conquérant !', welcomeBody: "Vous avez maintenant un accès illimité. Allons-y !", failedTitle: "Échec de l'Achat", failedBody: "Une erreur s'est produite. Veuillez réessayer.", restoredTitle: 'Restauré !', restoredBody: 'Votre achat a été restauré.', nothingTitle: 'Rien à Restaurer', nothingBody: 'Aucun achat précédent trouvé.', ok: 'OK' },
    leaderboard: { title: 'Classement', mostXP: 'Plus de XP Gagné', mostQuizzes: 'Plus de Quiz', mostGold: "Plus d'or gagné", mostCorrect: 'Meilleures réponses', highestAccuracy: 'Meilleure précision', loading: 'Chargement…', error: 'Erreur', rank: '#%{n}', daily: 'Quotidien', allTime: 'Historique', searchPlayers: 'Rechercher des joueurs…', explorers: '%{n} explorateurs', competingToday: "%{n} en compétition aujourd'hui", resetsIn: 'réinitialisation dans', updatesIn: 'mise à jour dans', todaysChallenge: 'Défi du jour :', rewards: 'Récompenses', noPlayersFound: 'Aucun joueur trouvé pour "%{query}"', noExplorers: "Aucun explorateur pour l'instant. Soyez le premier !", levelShort: 'Nv %{n}', you: ' (Vous)', awesome: 'Super !', dailyChallengeRewards: 'Récompenses du défi quotidien', explorerProfile: "Profil de l'explorateur", loadingProfile: 'Chargement du profil…', memberSince: 'Membre depuis %{date}', worldDomination: 'Domination mondiale', conquestLabel: "%{pct}% des terres · %{area}M km²", empireMap: "Carte de l'empire", questsCount: 'Quêtes (%{claimed} / %{total})', inventory: 'Inventaire', avatarsCount: 'Avatars (%{n})', flagsCount: 'Drapeaux (%{n})', tapToClose: "Appuyez n'importe où pour fermer", paidOut: 'Versé quand le compte à rebours atteint zéro · Top 3 du défi du jour', metricXP: 'XP', metricQuizzes: 'Quiz', metricGold: 'Or', metricCorrect: 'Correctes', metricAccuracy: 'Précision', catXP: 'XP', catLand: 'Terre', catQuizzes: 'Quiz', catAvatars: 'Avatars' },
    worldMap: { title: 'Carte du Monde', subtitle: '%{n} pays à conquérir', loading: 'Chargement des pays…', purchaseTitle: 'Acheter %{country} ?', purchaseBody: 'Conquérir %{country} pour %{cost} or ?', confirm: 'Confirmer', cancel: 'Annuler', success: '%{country} conquis !', successTitle: 'Conquis !', notEnoughGold: "Pas assez d'or", notEnoughGoldBody: "Vous avez besoin de %{cost} or pour acheter %{country}.", alreadyOwned: 'Vous possédez déjà ce pays', error: 'Erreur' },
    quizMenu: { howItWorks: 'Comment ça marche', mapsLeft: '%{n} cartes restantes', trailLocked: 'Parcours Verrouillé', trailLockedBody: 'Complétez plus de quiz pour débloquer.', gauntletLocked: 'Défi Verrouillé', gauntletLockedBody: 'Atteignez un niveau supérieur pour débloquer.', acquireTickets: 'Acquérir des Tickets', acquireTicketsBody: 'Gagnez des tickets en complétant des quêtes.', tickets: '%{n} tickets', goldSuffix: 'or', quizLocked: 'Quiz Verrouillé', unlockCapitals: 'Débloquez le Quiz Capitales dans la Boutique.', unlockBorders: 'Débloquez le Quiz Frontières dans la Boutique.', displayInShop: 'Voir en Boutique', gotIt: 'Compris', noTicketsBody: 'Vous avez besoin d\'au moins 1 ticket pour jouer au Quiz Millionnaire.\n\nGagnez des tickets avec les récompenses quotidiennes ou achetez-en en Boutique → Articles.', watch: 'Regarder', nextMap: 'Prochaine carte dans %{min}m', mapsRemaining: '%{n} / %{max} cartes restantes. 1 par quiz.' },
    common: { error: 'Erreur', cancel: 'Annuler', ok: 'OK', loading: 'Chargement…', retry: 'Réessayer' },
    questData: { level_10: { title: 'Première Ascension', desc: 'Atteindre le Niveau 10.' }, level_25: { title: 'Explorateur Aguerri', desc: 'Atteindre le Niveau 25.' }, level_30: { title: 'Tacticien Vétéran', desc: 'Atteindre le Niveau 30.' }, level_50: { title: "Conquérant d'Élite", desc: 'Atteindre le Niveau 50.' }, level_80: { title: 'Commandant Légendaire', desc: 'Atteindre le Niveau 80.' }, level_100: { title: 'Dieu de la Géographie', desc: 'Atteindre le Niveau 100.' }, first_blood: { title: 'Première Conquête', desc: 'Revendiquez votre tout premier pays sur la carte.' }, empire_5: { title: 'Empire Naissant', desc: 'Revendiquez 5 pays différents.' }, empire_10: { title: 'Ambitions Impériales', desc: 'Revendiquez 10 pays différents.' }, empire_25: { title: 'Puissance Mondiale', desc: 'Revendiquez 25 pays différents.' }, empire_50: { title: 'Hégémon Mondial', desc: 'Revendiquez 50 pays différents.' }, streak_20: { title: 'Accro à GeoConquest', desc: 'Connectez-vous 20 jours de suite.' }, area_1m: { title: 'Vastes Territoires', desc: 'Contrôlez plus de 1M km².' }, area_10m: { title: 'Étendue Continentale', desc: 'Contrôlez plus de 10M km².' }, area_100m: { title: 'Maître de la Terre', desc: 'Contrôlez plus de 100M km².' }, conquer_africa: { title: "Souverain d'Afrique", desc: 'Possédez chaque pays du continent africain.' }, conquer_europe: { title: "Empereur d'Europe", desc: "Possédez chaque pays d'Europe." }, conquer_asia: { title: "Sultan d'Asie", desc: "Possédez chaque pays d'Asie." }, conquer_oceania: { title: 'Seigneur du Pacifique', desc: "Possédez chaque pays d'Océanie." }, conquer_americas: { title: 'Commandant des Amériques', desc: 'Possédez chaque pays des Amériques.' }, flag_mastery_30s: { title: 'Détective Express', desc: 'Terminez le Quiz Drapeaux avec >90% de précision en moins de 30s.' }, ground_invasion: { title: 'Invasion Terrestre', desc: 'Terminez le Quiz Capitales avec >90% de précision en moins de 30s.' }, quiz_10: { title: 'Novice des Quiz', desc: "Complétez 10 quiz de n'importe quel type." }, quiz_50: { title: 'Vétéran des Quiz', desc: "Complétez 50 quiz de n'importe quel type." }, excellence_20: { title: 'Érudit du Monde', desc: 'Obtenez 85% ou plus dans 20 quiz différents.' }, trail_blazer_50: { title: 'Défricheur', desc: "Répondez correctement à 30 questions lors d'une seule partie de Quiz du Parcours." }, gauntlet_ascendant: { title: 'Ascendant', desc: 'Atteignez le niveau 100 dans Le Défi.' }, perfect_accuracy_15: { title: 'Précision', desc: 'Atteignez 100% de précision dans 15 quiz différents.' }, daily_champion_5: { title: 'Champion du Jour', desc: 'Terminez en 1ère place au défi quotidien 5 fois.' }, avatar_collector_10: { title: "Chasseur d'Avatars", desc: 'Collectionnez 10 avatars différents.' }, max_tier_avatar: { title: 'Collectionneur Ultime', desc: "Obtenez l'avatar du rang le plus élevé dans n'importe quelle collection." }, complete_the_world: { title: 'Domination Mondiale', desc: 'Possédez les 250 pays du monde.' }, nightmare_complete: { title: 'Cauchemar Survécu', desc: 'Bien joué, conquérant des enfers.' }, true_conqueror: { title: "Il n'en existe qu'un.", desc: 'Maniez le Roi Divin, la Reine Divine et la Marque de la Bête.' }, never_enough: { title: 'Jamais Assez', desc: "Maniez le Roi Divin et l'Armure Cosmique." }, level_150: { title: 'Esprit Ascendant', desc: 'Atteindre le Niveau 150.' }, level_200: { title: "Mythe de l'Atlas", desc: 'Atteindre le Niveau 200.' }, level_250: { title: 'Souverain Éternel', desc: 'Atteindre le Niveau 250.' }, level_300: { title: 'Au-delà du Voile', desc: 'Atteindre le Niveau 300.' } },
  },

  hi: {
    quizzes: { title: 'क्विज़' },
    quiz: {
      millionaire: 'करोड़पति क्विज़',
      flag: 'झंडे',
      shape: 'आकृतियाँ',
      capitals: 'राजधानियाँ',
      borders: 'सीमाएँ',
      trail: 'मार्ग',
      draw: 'मानचित्रकार',
      gauntlet: 'चुनौती',
      nightmare: 'दुःस्वप्न',
    },
    menu: { language: 'भाषा', signOut: 'साइन आउट', deleteAccount: 'खाता हटाएं' },
    tabs: { home: 'होम', quizzes: 'क्विज़', shop: 'दुकान', leaderboard: 'लीडरबोर्ड', quests: 'मिशन' },
    nav: {
      flagQuiz: 'झंडा क्विज़',
      shapeQuiz: 'आकृति क्विज़',
      bordersQuiz: 'सीमा क्विज़',
      capitalsQuiz: 'राजधानी क्विज़',
      trailQuiz: 'मार्ग क्विज़',
      millionaireQuiz: 'करोड़पति क्विज़',
      nightmareMode: 'दुःस्वप्न मोड',
      drawBorder: 'सीमा बनाएं',
      results: 'परिणाम',
      setPassword: 'नया पासवर्ड सेट करें',
      setPasswordMsg: 'अपने खाते के लिए नया पासवर्ड दर्ज करें।',
      newPassword: 'नया पासवर्ड',
      confirmPassword: 'पासवर्ड की पुष्टि करें',
      saving: 'सहेज रहे हैं…',
      savePassword: 'पासवर्ड सहेजें',
      passwordMismatch: 'पासवर्ड मेल नहीं खाते और खाली नहीं हो सकते।',
      passwordShort: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
      passwordSuccess: 'आपका पासवर्ड अपडेट हो गया!',
      passwordFailed: 'पासवर्ड अपडेट करने में विफल।',
    },
    difficulty: { title: 'कठिनाई', easy: 'आसान', medium: 'मध्यम', hard: 'कठिन' },
    quizCommon: { paused: 'रुका हुआ', resume: 'जारी रखें', quit: 'छोड़ें', letsGo: 'चलो!', goBack: 'वापस जाएं', tapToContinue: 'जारी रखने के लिए टैप करें →', noQuestions: 'कोई प्रश्न उपलब्ध नहीं', offline: { title: 'ऑफलाइन', body: 'ऑफलाइन खेलने के लिए कॉन्करर पास अपग्रेड करें।', upgrade: 'अपग्रेड' }, learn: 'जानें' },
    infoModal: { capital: 'राजधानी', region: 'क्षेत्र', population: 'जनसंख्या', area: 'क्षेत्रफल', neighbors: 'पड़ोसी', islandNation: '🏝️ द्वीप राष्ट्र', gotIt: 'समझ गया!', na: 'N/A' },
    flagQuiz: { subtitle: 'झंडों से देशों को पहचानें।', loading: 'झंडे तैयार हो रहे हैं…', whichFlagOf: '%{country} का झंडा कौन सा है?', whichCountry: 'यह झंडा किस देश का है?' },
    shapeQuiz: { subtitle: 'आकृति से देशों को पहचानें।', loading: 'आकृतियां तैयार हो रही हैं…', whichCountry: 'इस आकृति का देश कौन सा है?', whichShapeOf: '%{country} की आकृति कौन सी है?' },
    bordersQuiz: { subtitle: 'सीमा साझा करने वाले देशों को पहचानें।', loading: 'सीमाएं तैयार हो रही हैं…', doesBorder: 'क्या %{a} की सीमा %{b} से मिलती है?', doesNotBorder: 'कौन सा देश %{country} से सीमा साझा नहीं करता?', sharesBorder: '%{country} के साथ सीमा साझा करने वाला देश कौन सा है?', yes: 'हाँ', no: 'नहीं' },
    capitalsQuiz: { subtitle: 'देशों को उनकी राजधानियों से मिलाएं।', loading: 'राजधानियां तैयार हो रही हैं…', capitalOf: '%{country} की राजधानी क्या है?', countryOf: '%{capital} किस देश की राजधानी है?' },
    trailQuiz: { subtitle: 'पड़ोसी देशों की यात्रा करें।', loading: 'मार्ग तैयार हो रहा है…', question: 'मार्ग में अगला देश कौन सा है?', whatCountry: 'यह कौन सा देश है?', whatCapital: 'इस देश की राजधानी क्या है?', whatFlag: 'इस देश का झंडा कौन सा है?' },
    millionaireQuiz: { loading: 'प्रश्न तैयार हो रहे हैं…', lifeline50: '50/50', lifelineSkip: 'बदलें', lifelineAudience: 'दर्शक', walkTitle: 'आप जोश में हैं!', walkBody: '%{amount} सोने के साथ जाएं?', walk: 'जाएं', keepGoing: 'जारी रखें', winTitle: 'जैकपॉट!', winBody: 'आपने %{amount} सोना जीता!', secondChanceTitle: 'दूसरा मौका?', secondChanceBody: 'एक और प्रयास के लिए टिकट उपयोग करें?', useTicket: 'टिकट उपयोग करें', noThanks: 'नहीं धन्यवाद', pushForward: 'आगे बढ़ें!', takeGold: 'मेरा %{amount} सोना लेता हूं', readySubtitle: 'जैकपॉट के लिए 15 प्रश्न, पूरी तरह तैयार रहें', loadingChallenge: 'आपकी चुनौती तैयार हो रही है…', prizeNow: 'अभी', prizeNext: 'अगला', claimGold: 'सोना प्राप्त करें', conquerBody: 'आपने सभी 15 प्रश्न जीत लिए!', walkNoXp: "गोल्ड लेने पर खेल बिना XP के खत्म हो जाता है। XP केवल पूरे 15/15 पर मिलता है।", checkpointBody: 'आप अगले स्तर के बहुत करीब हैं। एक और सही उत्तर सब बदल सकता है।', secondChanceWatchBody: 'इस प्रश्न को बदलने के लिए विज्ञापन देखें और जारी रखें।', watchAd: 'विज्ञापन देखें', loadingAd: 'विज्ञापन लोड हो रहा है…', powerUpLocked: 'पावर-अप बंद है', powerUpLockedBody: 'यह पावर-अप अपग्रेड शॉप से खरीदना होगा।' },
    nightmareQuiz: { penaltyRoll: 'सज़ा के लिए पासा फेंकें', penaltyTaken: 'आपके सोने का %{pct}% कट गया।', loading: 'दुःस्वप्न तैयार हो रहा है…', curseDrawn: 'श्राप मिला', blind: 'अंधा', blindDesc: 'प्रश्न धुंध के पीछे छिपा है, जो धीरे-धीरे छँटती है।', shuffle: 'मिश्रण', shuffleDesc: 'विकल्प हर 3 सेकंड में बदलते हैं।', rush: 'जल्दी', rushDesc: 'इस प्रश्न के लिए समय आधा है।', phantom: 'भूत', phantomDesc: 'एक सही उत्तर छिपा है।', winTitle: 'दानव की छाप आपकी है', winBody: 'आपने दुःस्वप्न जीत लिया।', readySubtitle: 'आप बनाम अंधकार का स्वामी', loadingChallenge: 'दुःस्वप्न जागृत हो रहा है…', blindReveal: 'धुंध के पार...', shuffleReveal: 'ध्यान से क्लिक करें।', rushReveal: '5 सेकंड। घड़ी अभी शुरू होती है।', phantomReveal: 'भूत पर भरोसा रखें।', winKing: 'आप नई दुनिया के राजा हैं', takeOwed: 'जो आपका है वो लें' },
    gauntlet: { inARow: 'लगातार सही', welcomeTo: 'स्वागत है', round: 'राउंड %{n}', bossRound: 'बॉस राउंड  x2', shieldAbsorbed: 'ढाल अवशोषित', shieldAcquired: 'ढाल मिली', whichFlag: 'इस झंडे वाला देश कौन सा है?', whichCapital: '%{country} की राजधानी क्या है?', whichCountryCapital: 'इस राजधानी का देश कौन सा है?', sharesBorder: '%{country} के साथ सीमा साझा करने वाला देश?', whichShape: 'इस आकृति का देश कौन सा है?', t2FlagCapital: 'इस झंडे की राजधानी कौन सी है?', t2FlagBorder: 'इस झंडे के देश से कौन सा देश सीमा साझा करता है?', t2FlagShape: 'इस झंडे की आकृति कौन सी है?', t2ShapeCapital: 'इस आकृति की राजधानी कौन सी है?', t2ShapeBorder: 'इस आकृति के देश से कौन सा देश सीमा साझा करता है?', t2ShapeFlag: 'इस आकृति का झंडा कौन सा है?', t2CapitalFlag: 'इस राजधानी का झंडा कौन सा है?', t2CapitalShape: 'इस राजधानी की आकृति कौन सी है?', t2CapitalBorder: 'इस राजधानी के देश से कौन सा देश सीमा साझा करता है?', tiers: { eternity: 'अनंतकाल', oblivion: 'विस्मृति', inferno: 'नरक', hell: 'नरक', void: 'शून्य', abyss: 'अथाह', peril: 'खतरा', danger: 'खतरा' }, loading: 'गंटलेट में प्रवेश...', title: 'द गंटलेट', finalPhase: 'अंतिम चरण', nextPhase: 'अगला चरण %{progress}/%{step}', correctLeft: 'आगे बढ़ने के लिए %{n} और', readySubtitle: 'आपकी खोज अभी शुरू ही हुई है', keepGoing: 'जारी रखें', tierDescPeril: 'गर्मी बढ़ रही है...', tierDescAbyss: 'अज्ञात गहराई...', tierDescVoid: 'अंतहीन विजय', tierDescHell: 'नरक - पुनर्जन्म', tierDescInferno: 'अधीनता', tierDescOblivion: 'कुछ नहीं बचा', tierDescEternity: 'परे की दुनिया', milestone5: 'शुरुआत', milestone10: 'दो अंक', milestone15: 'केंद्रित', milestone20: 'अथाह में', milestone25: 'पच्चीस', milestone30: 'शून्य खुलता है', milestone40: 'नरक में आपका स्वागत', milestone50: 'आधा रास्ता', milestone60: 'वापसी नहीं', milestone70: 'विस्मृति', milestone75: 'महान', milestone100: 'अजेय' },
    drawQuiz: { submit: 'जमा करें', nextRound: 'अगला राउंड', done: 'हो गया', round: 'राउंड %{current} / %{total}', drawBorderBetween: '%{a} और %{b} के बीच सीमा बनाएं', loading: 'सीमा जोड़े बना रहे हैं…', error: 'पर्याप्त जोड़े नहीं बन सके। बाद में पुनः प्रयास करें।', title: 'मानचित्रकार', subtitle: 'दुनिया की सीमाएँ यथासंभव सटीक बनाएं', borderParts: 'इस सीमा के %{n} हिस्से हैं: हर एक बनाएं', drawPrompt: 'उनके बीच की सीमा बनाएं:', revealPrompt: 'यह है वास्तविक सीमा:', actualBorder: 'वास्तविक सीमा', yourStroke: 'आपका स्ट्रोक', clear: 'मिटाएं', seeResults: 'परिणाम देखें', next: 'अगला →', ratingPerfect: 'परफेक्ट!', ratingGreat: 'बढ़िया!', ratingGood: 'अच्छा', ratingClose: 'करीब', ratingMiss: 'चूक गए', rating: { gold: 'सोना', silver: 'चांदी', bronze: 'कांस्य', miss: 'चूक' } },
    results: { score: 'स्कोर', totalTime: 'कुल समय', xpEarned: 'XP अर्जित', boost: 'बूस्ट', x2Applied: 'x2 लागू', level: 'स्तर %{n}', levelUpBonus: 'लेवल-अप बोनस +%{bonus}', gold: 'सोना', balance: 'बैलेंस', penalty: 'जुर्माना', reward: 'पुरस्कार', playAgain: 'फिर खेलें', backToQuizzes: 'क्विज़ पर वापस', shareResult: 'परिणाम साझा करें', shareText: '%{quiz} में मेरा स्कोर... Geo Conquest डाउनलोड करें!', shareHeadline: "क्विज़ में मेरा स्कोर यह है,\nक्या आप बेहतर कर सकते हैं?", shareDownload: 'Geo Conquest डाउनलोड करें', levelUpTitle: 'लेवल अप — स्तर %{n} (+%{bonus})', remarks: { wellPlayed: 'शाबाश!', almostThere: 'लगभग!', pumpNumbers: 'नंबर सुधारने होंगे', solidEffort: 'अच्छा प्रयास', oof: 'ओह...', wellPlayedGauntlet: 'शाबाश..', payUp: 'चुकाओ और निकलो', flawless: 'शानदार जीत!', notGoodEnough: 'पर्याप्त नहीं', wastedTicket: 'इसके लिए टिकट बर्बाद किया?..' } },
    maps: { outOfMaps: 'मैप खत्म!', readyToConquer: 'जीतने के लिए तैयार!', refillRate: 'मैप हर 60 मिनट में 1 रिफिल होता है।', becomeConqueror: 'विजेता बनें', unlimitedMaps: 'असीमित मैप — कभी न रुकें', watchAd: 'विज्ञापन देखें', comeBackTomorrow: 'कल वापस आएं', getMap: '1 मैप पाएं · आज %{left} बचे', wait: 'प्रतीक्षा करें', noTickets: 'टिकट नहीं', playAgainPrompt: 'फिर खेलें?' },
    achievements: { title: 'मिशन', progress: '%{claimed} / %{total} प्राप्त', conquerorPass: 'कॉन्करर पास — सब अनलॉक करें', locked: '???', claim: 'प्राप्त करें', rewards: 'पुरस्कार', error: 'त्रुटि' },
    home: { empire: 'आपका साम्राज्य', worldProgress: 'विश्व विजय प्रगति', countries: 'देश ▸', invite: 'मित्र को आमंत्रित करें — दोनों को 1,500 सोना मिलेगा', dailyReward: 'दैनिक पुरस्कार', claim: 'प्राप्त करें', streak: '%{n} दिन की लकीर', deleteAccount: 'खाता हटाएं', deleteBody: 'इससे आपका खाता और सभी डेटा स्थायी रूप से हट जाएगा। इसे पूर्ववत नहीं किया जा सकता।', deleteForever: 'हमेशा के लिए हटाएं', earthArea: 'पृथ्वी के भूमि क्षेत्र का %{pct}%', questsDone: 'मिशन पूरे', avatarsOwned: 'अवतार खरीदे', quizzesDone: 'क्विज़ किए', topExplorers: 'शीर्ष खोजकर्ता', loadingRankings: 'रैंकिंग लोड हो रही है...', you: ' (आप)', level: 'स्तर %{n}', becomeConqueror: 'विजेता बनें', manageSubscription: 'सदस्यता प्रबंधित करें', closeGoldShop: '✕ बंद करें', ownedCountries: 'स्वामित्व वाले देश (%{n})', noCountries: 'अभी कोई देश नहीं है। सोना कमाएं और दुकान जाएं!', welcomeTitle: 'स्वागत है, खोजकर्ता!', welcomeSubtitle: 'अपना साम्राज्य बनाने का समय आ गया।', welcomeStep1: 'क्विज़ देकर सोना कमाएं। बेहतर स्कोर से ज्यादा सोना मिलता है।', welcomeStep2: 'दुकान में सोना खर्च कर देश, अवतार और अपग्रेड खरीदें।', welcomeStep3: 'मिशन पूरे करके विशेष पुरस्कार और दुर्लभ अवतार अनलॉक करें।', welcomeStep4: 'दुनिया भर के खोजकर्ताओं के साथ दैनिक चुनौतियों में प्रतिस्पर्धा करें।', letsConquer: 'चलो जीतें!', updateTitle: 'v%{version} उपलब्ध है!', updateBody: 'आप v%{current} पर हैं। नई सुविधाओं और सुधारों के लिए अपडेट करें।', updateNow: 'अभी अपडेट करें', later: 'बाद में' },
    login: { tagline: 'एक क्विज़ में दुनिया जीतें', email: 'ईमेल', password: 'पासवर्ड', signIn: 'साइन इन', forgotPassword: 'पासवर्ड भूल गए?', noAccount: 'खाता नहीं है? साइन अप करें', signingIn: 'साइन इन हो रहे हैं…', resetSent: 'रीसेट ईमेल भेजा गया!', error: 'त्रुटि', or: 'या', continueWithGoogle: 'Google से जारी रखें', connecting: 'कनेक्ट हो रहे हैं…', forgotPasswordTitle: 'पासवर्ड रीसेट करें', forgotPasswordBody: 'अपना ईमेल दर्ज करें और हम आपको रीसेट लिंक भेजेंगे।', emailSentTitle: 'ईमेल भेजा गया', emailSentBody: 'पासवर्ड रीसेट लिंक के लिए अपना इनबॉक्स देखें।', done: 'हो गया', sending: 'भेज रहे हैं…', sendResetLink: 'रीसेट लिंक भेजें', cancel: 'रद्द करें', fillFields: 'कृपया सभी फ़ील्ड भरें', enterEmail: 'कृपया अपना ईमेल पता दर्ज करें।', signInFailed: 'साइन इन विफल', googleFailed: 'Google साइन इन विफल', appleFailed: 'Apple साइन इन विफल' },
    signup: { title: 'अपनी विजय शुरू करें', email: 'ईमेल', password: 'पासवर्ड', signUp: 'साइन अप', haveAccount: 'खाता है? साइन इन करें', signingUp: 'खाता बना रहे हैं…', error: 'त्रुटि', or: 'या', continueWithGoogle: 'Google से जारी रखें', connecting: 'कनेक्ट हो रहे हैं…', passwordMin: 'पासवर्ड (न्यूनतम 6 अक्षर)', fillFields: 'कृपया सभी फ़ील्ड भरें', passwordTooShort: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए', googleFailed: 'Google साइन इन विफल', appleFailed: 'Apple साइन इन विफल' },
    onboarding: { chooseName: 'अपना नाम चुनें', chooseAvatar: 'अपना अवतार चुनें', chooseFlag: 'अपना झंडा चुनें', referral: 'रेफरल कोड है?', usernamePlaceholder: 'उपयोगकर्ता नाम', referralPlaceholder: 'रेफरल कोड (वैकल्पिक)', next: 'अगला →', finish: 'जीतना शुरू करें!', usernameTaken: 'यह उपयोगकर्ता नाम पहले से लिया गया है', usernameShort: 'नाम कम से कम 3 अक्षरों का होना चाहिए', referralAccepted: 'रेफरल स्वीकृत! दोनों को 1,500 सोना मिलेगा', referralInvalid: 'अमान्य रेफरल कोड', error: 'त्रुटि', usernameSubtitle: 'लीडरबोर्ड के लिए एक अनोखा उपयोगकर्ता नाम चुनें', enterUsername: 'अपना उपयोगकर्ता नाम दर्ज करें', usernameHint: '3–20 अक्षर, अक्षर, संख्याएं, अंडरस्कोर', checking: 'जाँच हो रही है…', avatarSubtitle: 'यह खेल में आपका प्रतिनिधित्व करेगा', avatarHint: 'पसंद नहीं? Avatar Shop में 50+ और अनलॉक करें।', back: '← वापस', flagSubtitle: 'अपने देश का झंडा चुनें', searchCountry: 'देश खोजें…', referralSubtitle: 'यदि किसी मित्र ने आमंत्रित किया हो तो उनका उपयोगकर्ता नाम दर्ज करें।', verify: 'सत्यापित करें', creating: 'बना रहे हैं…', imReady: 'मैं तैयार हूं', ownUsername: 'आप अपना खुद का उपयोगकर्ता नाम उपयोग नहीं कर सकते।', referralNotFound: 'रेफरल कोड नहीं मिला। कृपया जाँच करें।' },
    shop: { countries: 'देश', avatars: 'अवतार', flags: 'झंडे', upgrades: 'अपग्रेड', buy: 'खरीदें', owned: 'खरीदा', equipped: 'सुसज्जित', equip: 'लगाएं', notEnoughGold: 'पर्याप्त सोना नहीं', purchaseSuccess: 'खरीदारी सफल!', error: 'त्रुटि', conquererPass: 'कॉन्करर पास — सब अनलॉक करें', needMoreGold: 'और सोना चाहिए?', buyGold: 'सोना खरीदें →', bulkBuy: 'बल्क खरीद', bulkBuyDesc: '%{count} देश %{cost} सोने में जीतें', goldRemaining: '%{n} सोना बचा', buyAll: 'सब खरीदें', loadingCountries: 'देश लोड हो रहे हैं…', searchCountries: 'देश खोजें…', ownedCheck: 'खरीदा ✓', ownedMinus: '- खरीदा', locked: 'लॉक', conquered: 'जीता!', countriesAdded: '%{n} देश आपके साम्राज्य में जोड़े गए।', avatarUnlockedTitle: 'अवतार अनलॉक!', flagUnlockedTitle: 'झंडा अनलॉक!', switchToOwned: 'इसे लगाने के लिए Owned टैब पर जाएं।', avatarEquippedTitle: 'अवतार लगाया!', avatarEquippedBody: 'आपका अवतार लीडरबोर्ड में दिखेगा।', mustOwnFirst: 'पहले %{name} खरीदना होगा।', easterEggTitle: '🎉 Easter Egg मिला!', easterEggBody: 'बधाई! यहाँ 5 मुफ्त टिकट हैं।', ticketPackAddedTitle: 'टिकट पैक जोड़ा', ticketsAddedBody: '5 टिकट आपकी इन्वेंट्री में जोड़े गए।', ticketAddedTitle: 'टिकट जोड़ा', ticketAddedBody: 'आपकी इन्वेंट्री में जोड़ा गया।', thanksForWatchingTitle: 'देखने के लिए धन्यवाद!', ticketWatchBody: '1 टिकट आपकी इन्वेंट्री में जोड़ा गया।', upgradesSubtitle: 'विशाल गुणक पाने के लिए अपने अभियान बढ़ाएं।', capitalsQuizUpgrade: 'राजधानियाँ क्विज़', bordersQuizUpgrade: 'सीमाएँ क्विज़', standardExpedition: 'मानक अभियान (10)', level2Expedition: 'स्तर 2 अभियान', level2Desc: 'प्रति क्विज़ 20 राउंड तक खेलें', level3Expedition: 'स्तर 3 अभियान', level3Desc: 'प्रति क्विज़ 30 राउंड तक खेलें', millionaireSwap: 'करोड़पति स्वैप', millionaireSwapDesc: 'करोड़पति क्विज़ में एक प्रश्न बदलें', darkScroll: 'अंधेरा स्क्रॉल', darkScrollDesc: 'नाइटमेयर क्विज़ अनलॉक करता है', infiniteMaps: 'असीमित मैप', infiniteMapsDesc: 'मैप के लिए कभी प्रतीक्षा न करें', speedDetectiveQuest: 'Speed Detective क्वेस्ट पूरी करें', groundInvasionQuest: 'Ground Invasion क्वेस्ट पूरी करें', acquireTickets: 'करोड़पति टिकट प्राप्त करें', millionaireTicket: 'करोड़पति टिकट', oneTicket: '1 टिकट', ticketPack: 'टिकट पैक', ticketsCount: '5 करोड़पति टिकट', watchAnAd: 'विज्ञापन देखें', oneAdTicket: '1 विज्ञापन = 1 टिकट', bulkBuyTitle: 'बल्क खरीद', purchaseFailed: 'खरीद विफल', purchaseFailedBody: 'कुछ गलत हो गया।', conqueredTitle: 'जीता!', previousTier: 'पिछला स्तर', featuredToday: 'आज का फ़ीचर्ड', todayOff: 'आज %{pct}% छूट', adUnavailable: 'विज्ञापन उपलब्ध नहीं', free: 'मुफ्त', cancel: 'रद्द करें', claim: 'प्राप्त करें!', tapToClose: 'बंद करने के लिए कहीं भी टैप करें' },
    goldShop: { title: 'सोने की दुकान', subtitle: 'अपनी विजय को बढ़ावा दें', mostPopular: 'सर्वाधिक लोकप्रिय', bestValue: 'सर्वोत्तम मूल्य', confirmTitle: 'खरीद की पुष्टि', youReceive: 'आपको मिलता है', price: 'कीमत', buy: 'खरीदें', cancel: 'रद्द करें', goldAdded: '%{amount} सोना जोड़ा!', goldAddedBody: 'आपका सोने का बैलेंस अपडेट हो गया।', pending: 'खरीद लंबित', pendingBody: 'आपकी खरीद प्रोसेस हो रही है।', error: 'त्रुटि', devWarning: 'Dev मोड — कोई असली खरीद नहीं', purchaseSuccessTitle: 'खरीद सफल!', goldAddedTitle: '%{amount} सोना जोड़ा', goldAddedSubtitle: 'आपका बैलेंस अपडेट हो गया।', purchaseFailedTitle: 'खरीद विफल', purchaseFailed: 'कृपया फिर से प्रयास करें।', iapTitle: 'इन-ऐप खरीदारी', tempUnavailableTitle: 'अस्थायी रूप से अनुपलब्ध', tempUnavailableBody: 'यह गोल्ड पैक अभी उपलब्ध नहीं है। थोड़ी देर बाद पुनः प्रयास करें।', gold: 'सोना', devModeWarning: '⚠️ डेवलपमेंट मोड। असली खरीद के लिए EAS से बनाएं।', previewMode: 'पूर्वावलोकन — खरीदने के लिए EAS से बनाएं', pendingDelivery: 'भुगतान मिला, लेकिन सोना अभी पुष्टि नहीं हो सका। Gold Shop दोबारा खोलें।' },
    crateShop: { title: 'रहस्य बक्से', legendary: 'महान बक्सा', legendaryDesc: 'SVG अवतार और faction झंडे। Legendary ड्रॉप का मौका!', dropRates: 'ड्रॉप दर', common: 'सामान्य', rare: 'दुर्लभ', epic: 'महाकाव्य', legendaryRarity: 'महान', notEnoughGold: 'यह बक्सा खोलने के लिए पर्याप्त सोना नहीं।', open: 'बक्सा खोलें', error: 'त्रुटि' },
    premium: { heroTitle: 'विश्व विजेता बनें', heroSubtitle: 'दुनिया खुद नहीं जीती जाएगी।', heroSub: 'भूगोल में महारत हासिल करें। लीडरबोर्ड पर राज करें।\nबिना किसी सीमा के दुनिया जीतें।', joinExplorers: '1,200 Premium Explorers', hookHighlight: 'Conquerors के पास 3× अधिक क्षेत्र हैं', hookSuffix: 'और मुफ्त खिलाड़ियों से 5× तेजी से लीडरबोर्ड पर चढ़ते हैं।', sectionEverything: 'Conqueror में सब कुछ', sectionFreeVsPro: 'Free vs Conqueror', featureHeader: 'सुविधा', freeHeader: 'मुफ्त', sectionChoosePlan: 'अपना प्लान चुनें', once: 'एक बार', lifetimeBreakdown: 'एकल भुगतान · आजीवन एक्सेस', monthlyPer: '/माह', cancelAnytime: 'कभी भी रद्द करें', securePayment: 'App Store / Google Play के माध्यम से सुरक्षित रूप से संसाधित', trustSecure: 'सुरक्षित भुगतान', trustLifetime: 'आजीवन एक्सेस', trustInstant: 'तत्काल एक्सेस', sectionTestimonials: 'Conquerors क्या कहते हैं', ratingLabel: '2,000+ कमांडरों द्वारा 4.9/5', urgencyBanner: 'मासिक प्लान — पहले महीने 50% छूट — समाप्त होता है ', mostPopular: 'सर्वाधिक लोकप्रिय', flagOnly: 'केवल झंडा', allQuizzes: 'सभी क्विज़', feature1Title: 'बोनस दैनिक संदूक', feature1Desc: 'रोज़ का Conqueror मिशन पूरा करें और हर दिन दूसरा ख़ज़ाना संदूक पाएं।', feature2Title: '2× क्विज़ पुरस्कार', feature2Desc: 'हर पूर्ण क्विज़ से दोगुना सोना और XP।', feature3Title: 'ऑफलाइन खेलें', feature3Desc: 'Capitals, Borders और Shapes क्विज़ बिना नेट के काम करते हैं।', feature4Title: 'अनोखे अवतार', feature4Desc: 'एक्सक्लूसिव Conqueror अवतार जो कहीं और उपलब्ध नहीं।', feature5Title: 'अनोखी क्वेस्ट', feature5Desc: 'एक्सक्लूसिव Conqueror-only सामग्री तक पहुंच।', feature6Title: 'Conqueror बैज', feature6Desc: 'वैश्विक लीडरबोर्ड में एक्सक्लूसिव क्राउन बैज।', compare1: 'दैनिक सोना गुणक', compare2: 'दैनिक टिकट गुणक', compare3: 'लीडरबोर्ड बैज', compare4: 'अनोखे अवतार', compare5: 'अनोखी क्वेस्ट', compare6: 'क्विज़ सोना और XP', compare7: 'अर्ली एक्सेस', compare8: 'ऑफलाइन खेलें', faq1q: 'Lifetime प्लान कैसे काम करता है?', faq1a: 'यह एकल भुगतान है — कोई सदस्यता नहीं। आपको स्थायी एक्सेस के साथ 10 टिकट और 3 Mythic Chests मिलते हैं।', faq2q: 'क्या मैं अपनी सदस्यता रद्द कर सकता हूं?', faq2a: 'हां। App Store / Google Play सेटिंग से एक क्लिक में रद्द करें।', faq3q: 'रद्द करने पर क्या मेरी वस्तुएं रहती हैं?', faq3a: 'हां! प्रत्येक खरीदा गया देश, अवतार और झंडा हमेशा के लिए आपका है।', faq4q: 'कौन से भुगतान स्वीकार किए जाते हैं?', faq4a: 'सभी भुगतान App Store या Google Play Billing के माध्यम से संसाधित होते हैं।', lifetime: 'जीवन भर', monthly: 'मासिक', bestDeal: 'सर्वोत्तम सौदा', getLifetime: 'जीवन भर का एक्सेस', getMonthly: 'मासिक शुरू करें', restore: 'खरीद पुनर्स्थापित करें', restoring: 'पुनर्स्थापित हो रहा है…', terms: 'नियम', privacy: 'गोपनीयता', faq: 'FAQ', welcomeTitle: 'स्वागत है, विजेता!', welcomeBody: 'आपके पास अब असीमित एक्सेस है। चलो!', failedTitle: 'खरीद विफल', failedBody: 'कुछ गलत हुआ। कृपया पुनः प्रयास करें।', restoredTitle: 'पुनर्स्थापित!', restoredBody: 'आपकी खरीद पुनर्स्थापित हो गई।', nothingTitle: 'पुनर्स्थापित करने के लिए कुछ नहीं', nothingBody: 'कोई पिछली खरीद नहीं मिली।', ok: 'ठीक है' },
    leaderboard: { title: 'लीडरबोर्ड', mostXP: 'सर्वाधिक XP अर्जित', mostQuizzes: 'सर्वाधिक क्विज़', mostGold: 'सबसे अधिक सोना कमाया', mostCorrect: 'सबसे अधिक सही उत्तर', highestAccuracy: 'सर्वोच्च सटीकता', loading: 'लोड हो रहा है…', error: 'त्रुटि', rank: '#%{n}', daily: 'दैनिक', allTime: 'सर्वकालिक', searchPlayers: 'खिलाड़ी खोजें…', explorers: '%{n} खोजकर्ता', competingToday: 'आज %{n} प्रतिस्पर्धा कर रहे हैं', resetsIn: 'रीसेट होगा', updatesIn: 'अपडेट होगा', todaysChallenge: 'आज की चुनौती:', rewards: 'पुरस्कार', noPlayersFound: '"%{query}" के लिए कोई खिलाड़ी नहीं मिला', noExplorers: 'अभी कोई खोजकर्ता नहीं। पहले बनें!', levelShort: 'स्तर %{n}', you: ' (आप)', awesome: 'शानदार!', dailyChallengeRewards: 'दैनिक चुनौती पुरस्कार', explorerProfile: 'खोजकर्ता प्रोफ़ाइल', loadingProfile: 'प्रोफ़ाइल लोड हो रही है…', memberSince: '%{date} से सदस्य', worldDomination: 'विश्व विजय', conquestLabel: 'पृथ्वी की भूमि का %{pct}% · %{area}M km²', empireMap: 'साम्राज्य का नक्शा', questsCount: 'मिशन (%{claimed} / %{total})', inventory: 'सूची', avatarsCount: 'अवतार (%{n})', flagsCount: 'झंडे (%{n})', tapToClose: 'बंद करने के लिए कहीं भी टैप करें', paidOut: 'काउंटडाउन शून्य होने पर दिया जाता है · आज की चुनौती में शीर्ष 3', metricXP: 'XP', metricQuizzes: 'क्विज़', metricGold: 'सोना', metricCorrect: 'सही', metricAccuracy: 'सटीकता', catXP: 'XP', catLand: 'भूमि', catQuizzes: 'क्विज़', catAvatars: 'अवतार' },
    worldMap: { title: 'विश्व मानचित्र', subtitle: '%{n} देश जीतने हैं', loading: 'देश लोड हो रहे हैं…', purchaseTitle: '%{country} खरीदें?', purchaseBody: '%{cost} सोने में %{country} जीतें?', confirm: 'पुष्टि करें', cancel: 'रद्द करें', success: '%{country} जीत लिया!', successTitle: 'जीत लिया!', notEnoughGold: 'पर्याप्त सोना नहीं', notEnoughGoldBody: '%{country} खरीदने के लिए आपको %{cost} सोने की जरूरत है।', alreadyOwned: 'आप पहले से इस देश के मालिक हैं', error: 'त्रुटि' },
    quizMenu: { howItWorks: 'यह कैसे काम करता है', mapsLeft: '%{n} मैप बचे', trailLocked: 'मार्ग बंद है', trailLockedBody: 'मार्ग अनलॉक करने के लिए और क्विज़ पूरे करें।', gauntletLocked: 'चुनौती बंद है', gauntletLockedBody: 'अनलॉक के लिए उच्च स्तर तक पहुंचें।', acquireTickets: 'टिकट प्राप्त करें', acquireTicketsBody: 'मिशन पूरे करके टिकट जीतें।', tickets: '%{n} टिकट', goldSuffix: 'सोना', quizLocked: 'क्विज़ बंद है', unlockCapitals: 'शॉप में कैपिटल्स क्विज़ अनलॉक करें।', unlockBorders: 'शॉप में बॉर्डर्स क्विज़ अनलॉक करें।', displayInShop: 'शॉप में दिखाएं', gotIt: 'ठीक है', noTicketsBody: 'मिलियनेयर क्विज़ खेलने के लिए कम से कम 1 टिकट चाहिए।\n\nदैनिक पुरस्कारों से टिकट जीतें या शॉप → आइटम में खरीदें।', watch: 'देखें', nextMap: 'अगला मैप %{min}m में', mapsRemaining: '%{n} / %{max} मैप बचे। प्रति क्विज़ 1।' },
    common: { error: 'त्रुटि', cancel: 'रद्द करें', ok: 'ठीक है', loading: 'लोड हो रहा है…', retry: 'पुनः प्रयास' },
    questData: { level_10: { title: 'पहला उत्थान', desc: 'स्तर 10 तक पहुँचें।' }, level_25: { title: 'अनुभवी खोजकर्ता', desc: 'स्तर 25 तक पहुँचें।' }, level_30: { title: 'अनुभवी रणनीतिकार', desc: 'स्तर 30 तक पहुँचें।' }, level_50: { title: 'कुलीन विजेता', desc: 'स्तर 50 तक पहुँचें।' }, level_80: { title: 'महान सेनापति', desc: 'स्तर 80 तक पहुँचें।' }, level_100: { title: 'भूगोल के देवता', desc: 'स्तर 100 तक पहुँचें।' }, first_blood: { title: 'पहली विजय', desc: 'मानचित्र पर अपना पहला देश प्राप्त करें।' }, empire_5: { title: 'बढ़ता साम्राज्य', desc: '5 अलग देश प्राप्त करें।' }, empire_10: { title: 'साम्राज्यिक महत्वाकांक्षाएं', desc: '10 अलग देश प्राप्त करें।' }, empire_25: { title: 'विश्व शक्ति', desc: '25 अलग देश प्राप्त करें।' }, empire_50: { title: 'वैश्विक आधिपत्य', desc: '50 अलग देश प्राप्त करें।' }, streak_20: { title: 'GeoConquest का दीवाना', desc: 'लगातार 20 दिन लॉग इन करें।' }, area_1m: { title: 'विशाल क्षेत्र', desc: '1M वर्ग किमी पर नियंत्रण करें।' }, area_10m: { title: 'महाद्वीपीय विस्तार', desc: '10M वर्ग किमी पर नियंत्रण करें।' }, area_100m: { title: 'पृथ्वी के स्वामी', desc: '100M वर्ग किमी पर नियंत्रण करें।' }, conquer_africa: { title: 'अफ्रीका का सम्राट', desc: 'अफ्रीकी महाद्वीप के प्रत्येक देश को प्राप्त करें।' }, conquer_europe: { title: 'यूरोप का सम्राट', desc: 'यूरोप के प्रत्येक देश को प्राप्त करें।' }, conquer_asia: { title: 'एशिया का सुलतान', desc: 'एशिया के प्रत्येक देश को प्राप्त करें।' }, conquer_oceania: { title: 'प्रशांत का अधिपति', desc: 'ओशिनिया के प्रत्येक देश को प्राप्त करें।' }, conquer_americas: { title: 'अमेरिका का सेनापति', desc: 'अमेरिका के प्रत्येक देश को प्राप्त करें।' }, flag_mastery_30s: { title: 'गति जासूस', desc: '30 सेकंड में >90% सटीकता के साथ झंडा क्विज़ पूरी करें।' }, ground_invasion: { title: 'भूमि आक्रमण', desc: '30 सेकंड में >90% सटीकता के साथ राजधानी क्विज़ पूरी करें।' }, quiz_10: { title: 'क्विज़ नवसिखिया', desc: 'किसी भी प्रकार के 10 क्विज़ पूरे करें।' }, quiz_50: { title: 'क्विज़ दिग्गज', desc: 'किसी भी प्रकार के 50 क्विज़ पूरे करें।' }, excellence_20: { title: 'विश्व का विद्वान', desc: '20 अलग क्विज़ में 85% या अधिक अंक प्राप्त करें।' }, trail_blazer_50: { title: 'मार्ग प्रशस्तक', desc: 'एक मार्ग क्विज़ में 30 प्रश्न सही उत्तर दें।' }, gauntlet_ascendant: { title: 'उत्थानशील', desc: 'चुनौती में स्तर 100 तक पहुँचें।' }, perfect_accuracy_15: { title: 'सटीकता', desc: '15 अलग क्विज़ में 100% सटीकता प्राप्त करें।' }, daily_champion_5: { title: 'दिन का चैंपियन', desc: 'दैनिक चुनौती में 5 बार 1st स्थान पर समाप्त करें।' }, avatar_collector_10: { title: 'अवतार शिकारी', desc: '10 अलग अवतार एकत्र करें।' }, max_tier_avatar: { title: 'शीर्ष संग्रहकर्ता', desc: 'किसी भी संग्रह में उच्चतम स्तर का अवतार प्राप्त करें।' }, complete_the_world: { title: 'विश्व विजय', desc: 'दुनिया के सभी 250 देश प्राप्त करें।' }, nightmare_complete: { title: 'दुःस्वप्न से बचे', desc: 'शाबाश, अधोलोक के विजेता।' }, true_conqueror: { title: 'बस एक ही है।', desc: 'दिव्य महाराजा, दिव्य महारानी और पशुचिह्न धारण करें।' }, never_enough: { title: 'कभी पर्याप्त नहीं', desc: 'दिव्य महाराजा और ब्रह्मांडीय कवच धारण करें।' }, level_150: { title: 'उत्थित मन', desc: 'स्तर 150 तक पहुँचें।' }, level_200: { title: 'एटलस का मिथक', desc: 'स्तर 200 तक पहुँचें।' }, level_250: { title: 'शाश्वत सम्राट', desc: 'स्तर 250 तक पहुँचें।' }, level_300: { title: 'परदे से परे', desc: 'स्तर 300 तक पहुँचें।' } },
  },

  'zh-Hans': {
    quizzes: { title: '测验' },
    quiz: {
      millionaire: '百万富翁测验',
      flag: '国旗',
      shape: '轮廓',
      capitals: '首都',
      borders: '边界',
      trail: '路线',
      draw: '制图师',
      gauntlet: '挑战关',
      nightmare: '噩梦',
    },
    menu: { language: '语言', signOut: '登出', deleteAccount: '删除账户' },
    tabs: { home: '主页', quizzes: '测验', shop: '商店', leaderboard: '排行榜', quests: '任务' },
    nav: {
      flagQuiz: '国旗测验',
      shapeQuiz: '轮廓测验',
      bordersQuiz: '边界测验',
      capitalsQuiz: '首都测验',
      trailQuiz: '路线测验',
      millionaireQuiz: '百万富翁测验',
      nightmareMode: '噩梦模式',
      drawBorder: '描绘边界',
      results: '结果',
      setPassword: '设置新密码',
      setPasswordMsg: '为您的账户输入新密码。',
      newPassword: '新密码',
      confirmPassword: '确认新密码',
      saving: '保存中…',
      savePassword: '保存密码',
      passwordMismatch: '密码不匹配且不能为空。',
      passwordShort: '密码至少需要6个字符。',
      passwordSuccess: '密码已更新！',
      passwordFailed: '更新密码失败。',
    },
    difficulty: { title: '难度', easy: '简单', medium: '中等', hard: '困难' },
    quizCommon: { paused: '已暂停', resume: '继续', quit: '退出', letsGo: '开始！', goBack: '返回', tapToContinue: '点击任意处继续 →', noQuestions: '没有可用问题', offline: { title: '离线', body: '升级到征服者通行证可离线游玩。', upgrade: '升级' }, learn: '了解' },
    infoModal: { capital: '首都', region: '地区', population: '人口', area: '面积', neighbors: '邻国', islandNation: '🏝️ 岛国', gotIt: '知道了！', na: '不适用' },
    flagQuiz: { subtitle: '通过国旗识别国家。', loading: '准备国旗中…', whichFlagOf: '%{country}的国旗是哪个？', whichCountry: '这面国旗属于哪个国家？' },
    shapeQuiz: { subtitle: '通过轮廓识别国家。', loading: '准备轮廓中…', whichCountry: '这个轮廓是哪个国家？', whichShapeOf: '%{country}的轮廓是哪个？' },
    bordersQuiz: { subtitle: '识别相邻国家。', loading: '准备边界中…', doesBorder: '%{a}与%{b}接壤吗？', doesNotBorder: '哪个国家与%{country}不接壤？', sharesBorder: '哪个国家与%{country}接壤？', yes: '是', no: '否' },
    capitalsQuiz: { subtitle: '将国家与首都配对。', loading: '准备首都中…', capitalOf: '%{country}的首都是什么？', countryOf: '%{capital}是哪个国家的首都？' },
    trailQuiz: { subtitle: '穿越相邻国家的路线。', loading: '准备路线中…', question: '路线中下一个国家是哪个？', whatCountry: '这是哪个国家？', whatCapital: '这个国家的首都是什么？', whatFlag: '这个国家的国旗是哪个？' },
    millionaireQuiz: { loading: '准备题目中…', lifeline50: '50/50', lifelineSkip: '换题', lifelineAudience: '观众', walkTitle: '你势不可挡！', walkBody: '带着%{amount}金币离开？', walk: '离开', keepGoing: '继续', winTitle: '大奖！', winBody: '你赢得了%{amount}金币！', secondChanceTitle: '第二次机会？', secondChanceBody: '用一张票再试一次？', useTicket: '使用票', noThanks: '不了', pushForward: '继续前进！', takeGold: '拿走我的%{amount}金币', readySubtitle: '15道题赢取大奖，请做好准备', loadingChallenge: '正在准备您的挑战…', prizeNow: '现在', prizeNext: '下一步', claimGold: '领取金币', conquerBody: '您征服了全部15道题！', walkNoXp: "拿走金币将结束本局且不获得经验值。只有 15/15 全对才能获得经验值。", checkpointBody: '您离下一个层级非常接近。再答对一题可能改变一切。', secondChanceWatchBody: '观看广告替换此题并继续。', watchAd: '看广告', loadingAd: '广告加载中…', powerUpLocked: '道具已锁定', powerUpLockedBody: '此道具需要在升级商店购买。' },
    nightmareQuiz: { penaltyRoll: '掷骰决定惩罚', penaltyTaken: '扣除你 %{pct}% 的金币。', loading: '准备噩梦中…', curseDrawn: '诅咒降临', blind: '失明', blindDesc: '问题藏在迷雾之后，迷雾会慢慢散去。', shuffle: '混乱', shuffleDesc: '选项每3秒随机排列。', rush: '急速', rushDesc: '本题时间减半。', phantom: '幽灵', phantomDesc: '一个正确答案被隐藏。', winTitle: '兽印属于你', winBody: '你征服了噩梦。', readySubtitle: '你对阵黑暗之王', loadingChallenge: '唤醒噩梦…', blindReveal: '穿过迷雾……', shuffleReveal: '小心点击位置。', rushReveal: '5秒。计时现在开始。', phantomReveal: '信任幽灵。', winKing: '你是冥界新王', takeOwed: '取走属于你的' },
    gauntlet: { inARow: '连续答对', welcomeTo: '欢迎来到', round: '第%{n}轮', bossRound: 'BOSS轮  x2', shieldAbsorbed: '护盾已吸收', shieldAcquired: '获得护盾', whichFlag: '哪个国家有这面国旗？', whichCapital: '%{country}的首都是什么？', whichCountryCapital: '哪个国家有这个首都？', sharesBorder: '哪个国家与%{country}接壤？', whichShape: '哪个国家有这个轮廓？', t2FlagCapital: '这面国旗的首都是什么？', t2FlagBorder: '哪个国家与这面国旗的国家接壤？', t2FlagShape: '这面国旗的轮廓是什么？', t2ShapeCapital: '这个轮廓的首都是什么？', t2ShapeBorder: '哪个国家与这个轮廓的国家接壤？', t2ShapeFlag: '这个轮廓的国旗是什么？', t2CapitalFlag: '这个首都的国旗是什么？', t2CapitalShape: '这个首都的轮廓是什么？', t2CapitalBorder: '哪个国家与这个首都的国家接壤？', tiers: { eternity: '永恒', oblivion: '遗忘', inferno: '炼狱', hell: '地狱', void: '虚空', abyss: '深渊', peril: '危险', danger: '危险' }, loading: '进入挑战...', title: '挑战赛', finalPhase: '最终阶段', nextPhase: '下一阶段 %{progress}/%{step}', correctLeft: '再答对%{n}题晋级', readySubtitle: '你的征途才刚刚开始', keepGoing: '继续', tierDescPeril: '热度在上升...', tierDescAbyss: '深邃的未知...', tierDescVoid: '无尽征服', tierDescHell: '地狱 - 重生', tierDescInferno: '征服', tierDescOblivion: '什么都不剩', tierDescEternity: '超越', milestone5: '刚刚开始', milestone10: '两位数', milestone15: '专注中', milestone20: '深入深渊', milestone25: '四分之一', milestone30: '虚空降临', milestone40: '欢迎来到地狱', milestone50: '已到一半', milestone60: '无路可退', milestone70: '遗忘已至', milestone75: '传奇', milestone100: '无法阻挡' },
    drawQuiz: { submit: '提交', nextRound: '下一轮', done: '完成', round: '第%{current}轮 / 共%{total}轮', drawBorderBetween: '画出%{a}和%{b}之间的边界', loading: '正在构建边界对…', error: '无法构建足够的题目对，请稍后再试。', title: '制图师', subtitle: '尽可能准确地画出地球上的边界', borderParts: '这条边界有%{n}段：请逐段画出', drawPrompt: '画出它们之间的边界：', revealPrompt: '这是实际边界：', actualBorder: '实际边界', yourStroke: '你的笔划', clear: '清除', seeResults: '查看结果', next: '下一个 →', ratingPerfect: '完美！', ratingGreat: '很好！', ratingGood: '不错', ratingClose: '接近', ratingMiss: '偏差太大', rating: { gold: '金牌', silver: '银牌', bronze: '铜牌', miss: '未中' } },
    results: { score: '分数', totalTime: '总时间', xpEarned: '获得XP', boost: '加成', x2Applied: 'x2已应用', level: '等级%{n}', levelUpBonus: '升级奖励 +%{bonus}', gold: '金币', balance: '余额', penalty: '扣分', reward: '奖励', playAgain: '再玩一次', backToQuizzes: '返回测验', shareResult: '分享结果', shareText: '我在%{quiz}的得分是……下载Geo Conquest！', shareHeadline: "这是我在测验中的得分，\n你能做得更好吗？", shareDownload: '下载Geo Conquest', levelUpTitle: '升级 — 等级%{n} (+%{bonus})', remarks: { wellPlayed: '打得好！', almostThere: '差一点！', pumpNumbers: '需要提高成绩', solidEffort: '努力不错', oof: '哎...', wellPlayedGauntlet: '打得好..', payUp: '付钱走人', flawless: '完美胜利！', notGoodEnough: '还不够好', wastedTicket: '不会真的为这个浪费了票吧...' } },
    maps: { outOfMaps: '地图用完了！', readyToConquer: '准备征服！', refillRate: '地图每60分钟补充1张。', becomeConqueror: '成为征服者', unlimitedMaps: '无限地图 — 永不等待', watchAd: '看广告', comeBackTomorrow: '明天再来', getMap: '获得1张地图 · 今天还剩%{left}张', wait: '等待', noTickets: '没有票', playAgainPrompt: '再玩一次？' },
    achievements: { title: '任务', progress: '%{claimed} / %{total} 已领取', conquerorPass: '征服者通行证 — 解锁全部', locked: '???', claim: '领取', rewards: '奖励', error: '错误' },
    home: { empire: '你的帝国', worldProgress: '世界征服进度', countries: '国家 ▸', invite: '邀请朋友 — 双方各得1,500金币', dailyReward: '每日奖励', claim: '领取', streak: '%{n}天连续', deleteAccount: '删除账户', deleteBody: '这将永久删除你的账户和所有数据，无法撤销。', deleteForever: '永久删除', earthArea: '占地球陆地面积的%{pct}%', questsDone: '已完成任务', avatarsOwned: '已拥有头像', quizzesDone: '已完成测验', topExplorers: '顶级探险家', loadingRankings: '加载排名中...', you: '（你）', level: '等级%{n}', becomeConqueror: '成为征服者', manageSubscription: '管理订阅', closeGoldShop: '✕ 关闭', ownedCountries: '已拥有国家（%{n}）', noCountries: '还没有国家。赚取金币并前往商店！', welcomeTitle: '欢迎，探险家！', welcomeSubtitle: '是时候建立你的帝国了。', welcomeStep1: '通过测验赚取金币，分数越高，金币越多。', welcomeStep2: '在商店花费金币购买国家、头像和游戏升级。', welcomeStep3: '完成任务以解锁独家奖励和稀有头像。', welcomeStep4: '在每日挑战中与全球探险家竞争。', letsConquer: '去征服吧！', updateTitle: 'v%{version}已发布！', updateBody: '你当前版本为v%{current}，更新以获取最新功能和修复。', updateNow: '立即更新', later: '稍后' },
    login: { tagline: '征服世界，一次一个测验', email: '邮箱', password: '密码', signIn: '登录', forgotPassword: '忘记密码？', noAccount: '没有账户？注册', signingIn: '登录中…', resetSent: '重置邮件已发送！', error: '错误', or: '或', continueWithGoogle: '使用Google继续', connecting: '连接中…', forgotPasswordTitle: '重置密码', forgotPasswordBody: '输入您的邮箱，我们将发送重置链接。', emailSentTitle: '邮件已发送', emailSentBody: '请查看收件箱中的密码重置链接。', done: '完成', sending: '发送中…', sendResetLink: '发送重置链接', cancel: '取消', fillFields: '请填写所有字段', enterEmail: '请输入您的邮箱地址。', signInFailed: '登录失败', googleFailed: 'Google登录失败', appleFailed: 'Apple登录失败' },
    signup: { title: '开始你的征服', email: '邮箱', password: '密码', signUp: '注册', haveAccount: '已有账户？登录', signingUp: '创建账户中…', error: '错误', or: '或', continueWithGoogle: '使用Google继续', connecting: '连接中…', passwordMin: '密码（最少6位）', fillFields: '请填写所有字段', passwordTooShort: '密码至少需要6个字符', googleFailed: 'Google登录失败', appleFailed: 'Apple登录失败' },
    onboarding: { chooseName: '选择你的名字', chooseAvatar: '选择你的头像', chooseFlag: '选择你的旗帜', referral: '有推荐码？', usernamePlaceholder: '用户名', referralPlaceholder: '推荐码（可选）', next: '下一步 →', finish: '开始征服！', usernameTaken: '该用户名已被使用', usernameShort: '用户名至少需要3个字符', referralAccepted: '推荐码已接受！双方各得1,500金币', referralInvalid: '无效推荐码', error: '错误', usernameSubtitle: '为排行榜选择唯一用户名', enterUsername: '输入您的用户名', usernameHint: '3–20个字符，字母、数字、下划线', checking: '检查中…', avatarSubtitle: '这将代表您在游戏中', avatarHint: '不满意？随时在Avatar Shop解锁50+角色。', back: '← 返回', flagSubtitle: '选择您国家的旗帜', searchCountry: '搜索国家…', referralSubtitle: '如果朋友邀请您，请在下方输入他们的用户名。', verify: '验证', creating: '创建中…', imReady: '我准备好了', ownUsername: '您不能使用自己的用户名作为推荐码。', referralNotFound: '未找到推荐码。请检查后重试。' },
    shop: { countries: '国家', avatars: '头像', flags: '旗帜', upgrades: '升级', buy: '购买', owned: '已拥有', equipped: '已装备', equip: '装备', notEnoughGold: '金币不足', purchaseSuccess: '购买成功！', error: '错误', conquererPass: '征服者通行证 — 解锁全部', needMoreGold: '需要更多金币？', buyGold: '购买金币 →', bulkBuy: '批量购买', bulkBuyDesc: '以%{cost}金币征服%{count}个国家', goldRemaining: '剩余%{n}金币', buyAll: '全部购买', loadingCountries: '加载国家中…', searchCountries: '搜索国家…', ownedCheck: '已拥有 ✓', ownedMinus: '- 已拥有', locked: '已锁定', conquered: '已征服！', countriesAdded: '%{n}个国家已添加到您的帝国。', avatarUnlockedTitle: '头像已解锁！', flagUnlockedTitle: '旗帜已解锁！', switchToOwned: '前往"已拥有"标签页装备它。', avatarEquippedTitle: '头像已装备！', avatarEquippedBody: '您的头像将显示在排行榜中。', mustOwnFirst: '您必须先拥有%{name}。', easterEggTitle: '🎉 发现彩蛋！', easterEggBody: '恭喜！这里有5张免费票。', ticketPackAddedTitle: '票包已添加', ticketsAddedBody: '5张票已添加到您的库存。', ticketAddedTitle: '票已添加', ticketAddedBody: '已添加到您的库存。', thanksForWatchingTitle: '感谢观看！', ticketWatchBody: '1张票已添加到您的库存。', upgradesSubtitle: '扩展您的远征以获得巨大倍数。', capitalsQuizUpgrade: '首都测验', bordersQuizUpgrade: '边界测验', standardExpedition: '标准远征（10）', level2Expedition: '2级远征', level2Desc: '每次测验最多玩20轮', level3Expedition: '3级远征', level3Desc: '每次测验最多玩30轮', millionaireSwap: '百万富翁交换', millionaireSwapDesc: '在百万富翁测验中交换一个问题', darkScroll: '暗卷轴', darkScrollDesc: '解锁噩梦测验', infiniteMaps: '无限地图', infiniteMapsDesc: '永不等待地图', speedDetectiveQuest: '完成Speed Detective任务', groundInvasionQuest: '完成Ground Invasion任务', acquireTickets: '获取百万富翁票', millionaireTicket: '百万富翁票', oneTicket: '1张票', ticketPack: '票包', ticketsCount: '5张百万富翁票', watchAnAd: '看广告', oneAdTicket: '1个广告换1张票', bulkBuyTitle: '批量购买', purchaseFailed: '购买失败', purchaseFailedBody: '出错了。', conqueredTitle: '已征服！', previousTier: '上一级', featuredToday: '今日推荐', todayOff: '今日立减 %{pct}%', adUnavailable: '广告不可用', free: '免费', cancel: '取消', claim: '领取！', tapToClose: '点击任意处关闭' },
    goldShop: { title: '金币商店', subtitle: '加速你的征服', mostPopular: '最受欢迎', bestValue: '最超值', confirmTitle: '确认购买', youReceive: '你将获得', price: '价格', buy: '购买', cancel: '取消', goldAdded: '已添加%{amount}金币！', goldAddedBody: '你的金币余额已更新。', pending: '购买待处理', pendingBody: '你的购买正在处理中。', error: '错误', devWarning: 'Dev模式 — 无真实购买', purchaseSuccessTitle: '购买成功！', goldAddedTitle: '已添加%{amount}金币', goldAddedSubtitle: '您的余额已更新。', purchaseFailedTitle: '购买失败', purchaseFailed: '请重试。', iapTitle: '应用内购买', tempUnavailableTitle: '暂时不可用', tempUnavailableBody: '此金币包目前不可用。请稍后重试。', gold: '金币', devModeWarning: '⚠️ 开发模式。使用EAS构建以进行真实购买。', previewMode: '预览 — 使用EAS构建以购买', pendingDelivery: '检测到付款，但金币暂未确认。请重新打开金币商店。' },
    crateShop: { title: '神秘箱子', legendary: '传奇箱子', legendaryDesc: 'SVG头像和派系旗帜。有机会获得传奇掉落！', dropRates: '掉落概率', common: '普通', rare: '稀有', epic: '史诗', legendaryRarity: '传奇', notEnoughGold: '没有足够金币开箱。', open: '开箱', error: '错误' },
    premium: { heroTitle: '成为\n世界征服者', heroSubtitle: '世界不会自己被征服。', heroSub: '掌握地理知识。主宰排行榜。\n无限制地征服世界。', joinExplorers: '1,200名高级探索者', hookHighlight: '征服者拥有3倍以上领土', hookSuffix: '并且比免费玩家在排行榜上攀升快5倍。', sectionEverything: '征服者的全部内容', sectionFreeVsPro: '免费 vs 征服者', featureHeader: '功能', freeHeader: '免费', sectionChoosePlan: '选择您的计划', once: '一次', lifetimeBreakdown: '单次付款 · 终身访问', monthlyPer: '/月', cancelAnytime: '随时取消', securePayment: '通过App Store / Google Play安全处理', trustSecure: '安全支付', trustLifetime: '终身访问', trustInstant: '即时访问', sectionTestimonials: '征服者怎么说', ratingLabel: '2,000+指挥官的4.9/5评分', urgencyBanner: '月度计划 — 首月5折优惠 — 到期 ', mostPopular: '最受欢迎', flagOnly: '仅旗帜', allQuizzes: '所有测验', feature1Title: '额外每日宝箱', feature1Desc: '完成每日征服者任务，每天多得一个宝箱。', feature2Title: '2倍测验奖励', feature2Desc: '每次完成测验获得双倍金币和XP。', feature3Title: '离线游戏', feature3Desc: '首都、边界和形状测验无需网络即可运行。', feature4Title: '独特头像', feature4Desc: '其他地方没有的专属征服者头像。', feature5Title: '独特任务', feature5Desc: '访问仅限征服者的专属内容。', feature6Title: '征服者徽章', feature6Desc: '全球排行榜中的专属王冠徽章。', compare1: '每日金币倍增', compare2: '每日票倍增', compare3: '排行榜徽章', compare4: '独特头像', compare5: '独特任务', compare6: '测验金币和XP', compare7: '抢先体验', compare8: '离线游戏', faq1q: '终身计划如何运作？', faq1a: '这是单次付款 — 无订阅。您将获得永久访问权限以及10张票和3个神话宝箱。', faq2q: '我可以取消订阅吗？', faq2a: '是的。从App Store / Google Play设置一键取消。', faq3q: '取消后我的物品还在吗？', faq3a: '是的！每个购买的国家、头像和旗帜永远属于您。', faq4q: '接受哪些付款方式？', faq4a: '所有付款通过App Store或Google Play Billing处理。', lifetime: '终身', monthly: '月度', bestDeal: '最佳优惠', getLifetime: '获得终身访问', getMonthly: '开始月度订阅', restore: '恢复购买', restoring: '恢复中…', terms: '条款', privacy: '隐私', faq: '常见问题', welcomeTitle: '欢迎，征服者！', welcomeBody: '您现在拥有无限访问权限。出发吧！', failedTitle: '购买失败', failedBody: '出错了。请重试。', restoredTitle: '已恢复！', restoredBody: '您的购买已恢复。', nothingTitle: '无可恢复', nothingBody: '未找到之前的购买记录。', ok: '确定' },
    leaderboard: { title: '排行榜', mostXP: '最多XP', mostQuizzes: '最多测验', mostGold: '最多金币', mostCorrect: '最多正确答案', highestAccuracy: '最高准确率', loading: '加载中…', error: '错误', rank: '第%{n}名', daily: '每日', allTime: '历史', searchPlayers: '搜索玩家…', explorers: '%{n}名探险家', competingToday: '今日%{n}名参赛', resetsIn: '重置于', updatesIn: '更新于', todaysChallenge: '今日挑战：', rewards: '奖励', noPlayersFound: '未找到"%{query}"的玩家', noExplorers: '还没有探险家，快成为第一个！', levelShort: 'Lv%{n}', you: '（你）', awesome: '太棒了！', dailyChallengeRewards: '每日挑战奖励', explorerProfile: '探险家档案', loadingProfile: '加载档案中…', memberSince: '%{date}加入', worldDomination: '世界征服', conquestLabel: '占地球陆地%{pct}% · %{area}M km²', empireMap: '帝国版图', questsCount: '任务（%{claimed} / %{total}）', inventory: '物品栏', avatarsCount: '头像（%{n}）', flagsCount: '旗帜（%{n}）', tapToClose: '点击任意处关闭', paidOut: '倒计时归零时发放 · 今日挑战前3名', metricXP: 'XP', metricQuizzes: '测验', metricGold: '金币', metricCorrect: '正确', metricAccuracy: '准确率', catXP: 'XP', catLand: '土地', catQuizzes: '测验', catAvatars: '头像' },
    worldMap: { title: '世界地图', subtitle: '还有%{n}个国家待征服', loading: '加载国家中…', purchaseTitle: '购买%{country}？', purchaseBody: '花费%{cost}金币征服%{country}？', confirm: '确认', cancel: '取消', success: '%{country}已征服！', successTitle: '征服成功！', notEnoughGold: '金币不足', notEnoughGoldBody: '你需要%{cost}金币来购买%{country}。', alreadyOwned: '你已经拥有这个国家了', error: '错误' },
    quizMenu: { howItWorks: '如何运作', mapsLeft: '剩余%{n}张地图', trailLocked: '路线锁定', trailLockedBody: '完成更多测验以解锁路线。', gauntletLocked: '挑战关锁定', gauntletLockedBody: '达到更高等级以解锁。', acquireTickets: '获取票', acquireTicketsBody: '通过完成任务赢得票。', tickets: '%{n}张票', goldSuffix: '金币', quizLocked: '测验已锁定', unlockCapitals: '在商店中解锁首都测验。', unlockBorders: '在商店中解锁边界测验。', displayInShop: '在商店查看', gotIt: '好的', noTicketsBody: '您需要至少1张票才能参加百万富翁测验。\n\n通过每日奖励赢取票，或在商店→道具中购买。', watch: '观看', nextMap: '%{min}分钟后下一张地图', mapsRemaining: '剩余%{n} / %{max}张地图。每次测验消耗1张。' },
    common: { error: '错误', cancel: '取消', ok: '确定', loading: '加载中…', retry: '重试' },
    questData: { level_10: { title: '初次晋升', desc: '达到等级10。' }, level_25: { title: '老练探索者', desc: '达到等级25。' }, level_30: { title: '资深战略家', desc: '达到等级30。' }, level_50: { title: '精英征服者', desc: '达到等级50。' }, level_80: { title: '传奇指挥官', desc: '达到等级80。' }, level_100: { title: '地理之神', desc: '达到等级100。' }, first_blood: { title: '首次征服', desc: '在地图上占领第一个国家。' }, empire_5: { title: '帝国崛起', desc: '占领5个不同的国家。' }, empire_10: { title: '帝国野心', desc: '占领10个不同的国家。' }, empire_25: { title: '世界强国', desc: '占领25个不同的国家。' }, empire_50: { title: '全球霸主', desc: '占领50个不同的国家。' }, streak_20: { title: 'GeoConquest成瘾者', desc: '连续登录20天。' }, area_1m: { title: '广袤领土', desc: '控制超过100万平方公里。' }, area_10m: { title: '大陆扩张', desc: '控制超过1000万平方公里。' }, area_100m: { title: '地球主宰', desc: '控制超过1亿平方公里。' }, conquer_africa: { title: '非洲霸主', desc: '占领非洲大陆所有国家。' }, conquer_europe: { title: '欧洲皇帝', desc: '占领欧洲所有国家。' }, conquer_asia: { title: '亚洲苏丹', desc: '占领亚洲所有国家。' }, conquer_oceania: { title: '太平洋霸主', desc: '占领大洋洲所有国家。' }, conquer_americas: { title: '美洲指挥官', desc: '占领美洲所有国家。' }, flag_mastery_30s: { title: '速度侦探', desc: '在30秒内以超过90%的准确率完成旗帜测验。' }, ground_invasion: { title: '地面入侵', desc: '在30秒内以超过90%的准确率完成首都测验。' }, quiz_10: { title: '测验新手', desc: '完成任意类型的10个测验。' }, quiz_50: { title: '测验老手', desc: '完成任意类型的50个测验。' }, excellence_20: { title: '世界学者', desc: '在20个不同的测验中获得85%或更高分数。' }, trail_blazer_50: { title: '拓荒者', desc: '在单次路线测验中正确回答30个问题。' }, gauntlet_ascendant: { title: '超凡入圣', desc: '在挑战中达到100级。' }, perfect_accuracy_15: { title: '精确', desc: '在15个不同的测验中达到100%准确率。' }, daily_champion_5: { title: '今日冠军', desc: '在每日挑战中5次获得第1名。' }, avatar_collector_10: { title: '头像猎人', desc: '收集10个不同的头像。' }, max_tier_avatar: { title: '顶级收藏家', desc: '获得任意系列中最高等级的头像。' }, complete_the_world: { title: '世界征服', desc: '占领世界上所有250个国家。' }, nightmare_complete: { title: '噩梦幸存者', desc: '干得好，地下世界的征服者。' }, true_conqueror: { title: '唯一。', desc: '手持神圣高王、神圣高后和兽之印记。' }, never_enough: { title: '永不满足', desc: '手持神圣高王和宇宙盔甲。' }, level_150: { title: '觉醒之心', desc: '达到等级150。' }, level_200: { title: '阿特拉斯神话', desc: '达到等级200。' }, level_250: { title: '永恒君主', desc: '达到等级250。' }, level_300: { title: '超越面纱', desc: '达到等级300。' } },
  },

  he: {
    quizzes: { title: 'חידונים' },
    quiz: {
      millionaire: 'חידון המיליונר',
      flag: 'דגלים',
      shape: 'צורות',
      capitals: 'בירות',
      borders: 'גבולות',
      trail: 'מסלול',
      draw: 'יוצר מפות',
      gauntlet: 'האתגר',
      nightmare: 'הסיוט',
    },
    menu: { language: 'שפה', signOut: 'התנתקות', deleteAccount: 'מחיקת חשבון' },
    tabs: { home: 'בית', quizzes: 'חידונים', shop: 'חנות', leaderboard: 'טבלת מובילים', quests: 'משימות' },
    nav: {
      flagQuiz: 'חידון דגלים',
      shapeQuiz: 'חידון צורות',
      bordersQuiz: 'חידון גבולות',
      capitalsQuiz: 'חידון בירות',
      trailQuiz: 'חידון מסלול',
      millionaireQuiz: 'חידון המיליונר',
      nightmareMode: 'מצב סיוט',
      drawBorder: 'צייר את הגבול',
      results: 'תוצאות',
      setPassword: 'הגדר סיסמה חדשה',
      setPasswordMsg: 'הזן סיסמה חדשה לחשבונך.',
      newPassword: 'סיסמה חדשה',
      confirmPassword: 'אשר סיסמה חדשה',
      saving: 'שומר…',
      savePassword: 'שמור סיסמה',
      passwordMismatch: 'הסיסמאות חייבות להתאים ולא יכולות להיות ריקות.',
      passwordShort: 'הסיסמה חייבת להכיל לפחות 6 תווים.',
      passwordSuccess: 'הסיסמה עודכנה!',
      passwordFailed: 'עדכון הסיסמה נכשל.',
    },
    difficulty: { title: 'רמת קושי', easy: 'קל', medium: 'בינוני', hard: 'קשה' },
    quizCommon: { paused: 'מושהה', resume: 'המשך', quit: 'יציאה', letsGo: 'בואו נתחיל!', goBack: 'חזור', tapToContinue: 'הקש להמשך ←', noQuestions: 'אין שאלות זמינות', offline: { title: 'אין חיבור', body: 'שדרג לכרטיס הכובש כדי לשחק ללא חיבור.', upgrade: 'שדרג' }, learn: 'למד' },
    infoModal: { capital: 'בירה', region: 'אזור', population: 'אוכלוסייה', area: 'שטח', neighbors: 'שכנים', islandNation: '🏝️ מדינת אי', gotIt: 'הבנתי!', na: 'לא זמין' },
    flagQuiz: { subtitle: 'זהה מדינות לפי הדגלים שלהן.', loading: 'מכין דגלים…', whichFlagOf: 'איזה דגל שייך ל%{country}?', whichCountry: 'לאיזו מדינה שייך הדגל הזה?' },
    shapeQuiz: { subtitle: 'זהה מדינות לפי הצורה שלהן.', loading: 'מכין צורות…', whichCountry: 'לאיזו מדינה שייכת הצורה הזו?', whichShapeOf: 'איזו צורה שייכת ל%{country}?' },
    bordersQuiz: { subtitle: 'זהה מדינות שגובלות זו בזו.', loading: 'מכין גבולות…', doesBorder: 'האם %{a} גובלת ב%{b}?', doesNotBorder: 'איזו מדינה אינה גובלת ב%{country}?', sharesBorder: 'איזו מדינה חולקת גבול עם %{country}?', yes: 'כן', no: 'לא' },
    capitalsQuiz: { subtitle: 'התאם מדינות לבירות שלהן.', loading: 'מכין בירות…', capitalOf: 'מהי הבירה של %{country}?', countryOf: 'באיזו מדינה %{capital} היא הבירה?' },
    trailQuiz: { subtitle: 'נווט דרך מדינות שכנות.', loading: 'מכין מסלול…', question: 'איזו מדינה באה הבאה במסלול?', whatCountry: 'איזו מדינה זו?', whatCapital: 'מהי הבירה של מדינה זו?', whatFlag: 'מהו הדגל של מדינה זו?' },
    millionaireQuiz: { loading: 'מכין שאלות…', lifeline50: '50/50', lifelineSkip: 'החלף', lifelineAudience: 'קהל', walkTitle: 'אתה בוער!', walkBody: 'לצאת עם %{amount} זהב?', walk: 'צא', keepGoing: 'המשך', winTitle: 'ג\'קפוט!', winBody: 'זכית ב%{amount} זהב!', secondChanceTitle: 'הזדמנות שנייה?', secondChanceBody: 'להשתמש בכרטיס לניסיון נוסף?', useTicket: 'השתמש בכרטיס', noThanks: 'לא תודה', pushForward: 'קדימה!', takeGold: 'קח את ה%{amount} זהב שלי', readySubtitle: '15 שאלות לג\'קפוט, ודא שאתה מוכן', loadingChallenge: 'מכין את האתגר שלך…', prizeNow: 'עכשיו', prizeNext: 'הבא', claimGold: 'קבל את הזהב', conquerBody: 'כבשת את כל 15 השאלות!', walkNoXp: "לקיחת הזהב מסיימת את הריצה בלי XP. XP ניתן רק על 15/15 מושלם.", checkpointBody: 'אתה קרוב מאוד לרמה הבאה. עוד תשובה נכונה אחת יכולה לשנות הכל.', secondChanceWatchBody: 'צפה בפרסומת כדי להחליף שאלה זו ולהמשיך.', watchAd: 'צפה בפרסומת', loadingAd: 'טוען פרסומת…', powerUpLocked: 'שיפור נעול', powerUpLockedBody: 'יש לרכוש שיפור זה בחנות השיפורים.' },
    nightmareQuiz: { penaltyRoll: 'הטל קובייה לעונש', penaltyTaken: '%{pct}% מהזהב שלך נלקחו.', loading: 'מכין סיוט…', curseDrawn: 'קללה הופעלה', blind: 'עיוור', blindDesc: 'השאלה מוסתרת מאחורי ערפל שמתפוגג לאט.', shuffle: 'ערבוב', shuffleDesc: 'האפשרויות מתערבבות כל 3 שניות.', rush: 'מהירות', rushDesc: 'הזמן לשאלה זו מחצי.', phantom: 'רוח', phantomDesc: 'תשובה נכונה אחת מוסתרת.', winTitle: 'חותם החיה שלך', winBody: 'כבשת את הסיוט.', readySubtitle: 'אתה נגד אדון האופל', loadingChallenge: 'מעורר את הסיוט…', blindReveal: 'דרך הערפל...', shuffleReveal: 'שים לב היכן אתה לוחץ.', rushReveal: '5 שניות. השעון מתחיל עכשיו.', phantomReveal: 'סמוך על הרוח.', winKing: 'אתה המלך החדש של העולם התחתון', takeOwed: 'קח את המגיע לך' },
    gauntlet: { inARow: 'תשובות נכונות ברצף', welcomeTo: 'ברוכים הבאים ל', round: 'סיבוב %{n}', bossRound: 'סיבוב בוס  x2', shieldAbsorbed: 'מגן נבלע', shieldAcquired: 'מגן התקבל', whichFlag: 'לאיזו מדינה שייך הדגל הזה?', whichCapital: 'מהי הבירה של %{country}?', whichCountryCapital: 'לאיזו מדינה שייכת הבירה הזו?', sharesBorder: 'איזו מדינה חולקת גבול עם %{country}?', whichShape: 'לאיזו מדינה שייכת הצורה הזו?', t2FlagCapital: 'מהי הבירה של דגל זה?', t2FlagBorder: 'איזו מדינה גובלת במדינה של דגל זה?', t2FlagShape: 'איזו צורה שייכת לדגל זה?', t2ShapeCapital: 'מהי הבירה של צורה זו?', t2ShapeBorder: 'איזו מדינה גובלת במדינה של צורה זו?', t2ShapeFlag: 'איזה דגל שייך לצורה זו?', t2CapitalFlag: 'איזה דגל שייך לבירה זו?', t2CapitalShape: 'איזו צורה שייכת לבירה זו?', t2CapitalBorder: 'איזו מדינה גובלת במדינה של בירה זו?', tiers: { eternity: 'נצח', oblivion: 'שכחה', inferno: 'גיהינום', hell: 'גיהינום', void: 'ריק', abyss: 'תהום', peril: 'סכנה', danger: 'סכנה' }, loading: 'כניסה לאתגר...', title: 'האתגר', finalPhase: 'שלב סופי', nextPhase: 'שלב הבא %{progress}/%{step}', correctLeft: 'עוד %{n} להתקדמות', readySubtitle: 'המסע שלך רק מתחיל', keepGoing: 'המשך', tierDescPeril: 'החום עולה...', tierDescAbyss: 'הלא נודע העמוק...', tierDescVoid: 'כיבוש אינסופי', tierDescHell: 'גיהינום - נולד מחדש', tierDescInferno: 'כניעה', tierDescOblivion: 'לא נשאר כלום', tierDescEternity: 'מעבר לכל', milestone5: 'רק מתחילים', milestone10: 'שתי ספרות', milestone15: 'ממוקד', milestone20: 'לתהום', milestone25: 'רבע מאה', milestone30: 'הריק נפתח', milestone40: 'ברוך הבא לגיהינום', milestone50: 'באמצע הדרך', milestone60: 'אין חזרה', milestone70: 'הגעת לשכחה', milestone75: 'אגדי', milestone100: 'בלתי ניתן לעצירה' },
    drawQuiz: { submit: 'שלח', nextRound: 'סיבוב הבא', done: 'סיים', round: 'סיבוב %{current} / %{total}', drawBorderBetween: 'צייר את הגבול בין %{a} ל%{b}', loading: 'בונה זוגות גבולות…', error: 'לא ניתן לבנות מספיק זוגות. נסה שוב מאוחר יותר.', title: 'יוצר מפות', subtitle: 'צייר את גבולות העולם בצורה מדויקת ככל האפשר', borderParts: 'לגבול הזה יש %{n} חלקים: צייר את כולם', drawPrompt: 'צייר את הגבול ביניהן:', revealPrompt: 'הנה הגבול האמיתי:', actualBorder: 'גבול אמיתי', yourStroke: 'הקו שלך', clear: 'נקה', seeResults: 'ראה תוצאות', next: 'הבא ←', ratingPerfect: 'מושלם!', ratingGreat: 'מצוין!', ratingGood: 'טוב', ratingClose: 'קרוב', ratingMiss: 'החטאה', rating: { gold: 'זהב', silver: 'כסף', bronze: 'ארד', miss: 'החטאה' } },
    results: { score: 'ניקוד', totalTime: 'זמן כולל', xpEarned: 'XP שנצבר', boost: 'הגברה', x2Applied: 'x2 הופעל', level: 'רמה %{n}', levelUpBonus: 'בונוס עלייה ברמה +%{bonus}', gold: 'זהב', balance: 'יתרה', penalty: 'קנס', reward: 'פרס', playAgain: 'שחק שוב', backToQuizzes: 'חזרה לחידונים', shareResult: 'שתף תוצאה', shareText: 'זה הניקוד שלי ב%{quiz}... הורד את Geo Conquest!', shareHeadline: "זה הניקוד שלי בחידון,\nחושב שתוכל לעשות טוב יותר?", shareDownload: 'הורד את Geo Conquest', levelUpTitle: 'עלייה ברמה — רמה %{n} (+%{bonus})', remarks: { wellPlayed: 'שיחק יפה!', almostThere: 'כמעט!', pumpNumbers: 'צריך לשפר את המספרים', solidEffort: 'מאמץ טוב', oof: 'אוף...', wellPlayedGauntlet: 'שיחק יפה..', payUp: 'שלם וצא', flawless: 'ניצחון מושלם!', notGoodEnough: 'לא מספיק טוב', wastedTicket: 'אין מצב שבזבזת כרטיס על זה...' } },
    maps: { outOfMaps: 'אין מפות!', readyToConquer: 'מוכן לכבוש!', refillRate: 'מפות מתמלאות ב-1 כל 60 דקות.', becomeConqueror: 'הפוך לכובש', unlimitedMaps: 'מפות ללא הגבלה — ללא המתנה', watchAd: 'צפה בפרסומת', comeBackTomorrow: 'חזור מחר', getMap: 'קבל מפה 1 · %{left} נותרו היום', wait: 'המתן', noTickets: 'אין כרטיסים', playAgainPrompt: 'לשחק שוב?' },
    achievements: { title: 'משימות', progress: '%{claimed} / %{total} נדרשו', conquerorPass: 'כרטיס הכובש — פתח הכל', locked: '???', claim: 'קבל', rewards: 'פרסים', error: 'שגיאה' },
    home: { empire: 'האימפריה שלך', worldProgress: 'התקדמות לשליטה עולמית', countries: 'מדינות ▸', invite: 'הזמן חבר — שניכם מקבלים 1,500 זהב', dailyReward: 'פרס יומי', claim: 'קבל', streak: 'רצף של %{n} ימים', deleteAccount: 'מחק חשבון', deleteBody: 'פעולה זו תמחק את חשבונך ואת כל הנתונים שלך לצמיתות. לא ניתן לבטל פעולה זו.', deleteForever: 'מחק לצמיתות', earthArea: '%{pct}% משטח היבשה של כדור הארץ', questsDone: 'משימות שהושלמו', avatarsOwned: 'דמויות שנרכשו', quizzesDone: 'חידונים שנעשו', topExplorers: 'גולשים מובילים', loadingRankings: 'טוען דירוגים...', you: ' (אתה)', level: 'רמה %{n}', becomeConqueror: 'הפוך לכובש', manageSubscription: 'נהל מנוי', closeGoldShop: '✕ סגור', ownedCountries: 'מדינות בבעלותך (%{n})', noCountries: 'אין מדינות עדיין. הרוויח זהב ובקר בחנות!', welcomeTitle: 'ברוך הבא, חוקר!', welcomeSubtitle: 'הגיע הזמן לבנות את האימפריה שלך.', welcomeStep1: 'הרוויח זהב בפתרון חידונים. ככל שתציין טוב יותר, כך תרוויח יותר.', welcomeStep2: 'השתמש בזהב בחנות לקנות מדינות, דמויות ושדרוגים.', welcomeStep3: 'השלם משימות כדי לפתוח פרסים בלעדיים ודמויות נדירות.', welcomeStep4: 'התחרה בגולשים מכל העולם באתגרים יומיים.', letsConquer: 'בואו לכבוש!', updateTitle: 'v%{version} זמין!', updateBody: 'אתה בגרסה v%{current}. עדכן לקבל את התכונות והתיקונים האחרונים.', updateNow: 'עדכן עכשיו', later: 'מאוחר יותר' },
    login: { tagline: 'כבוש את העולם, חידון אחד בכל פעם', email: 'אימייל', password: 'סיסמה', signIn: 'התחבר', forgotPassword: 'שכחת סיסמה?', noAccount: 'אין לך חשבון? הירשם', signingIn: 'מתחבר…', resetSent: 'אימייל לאיפוס נשלח!', error: 'שגיאה', or: 'או', continueWithGoogle: 'המשך עם Google', connecting: 'מתחבר…', forgotPasswordTitle: 'איפוס סיסמה', forgotPasswordBody: 'הכנס את האימייל שלך ונשלח לך קישור לאיפוס.', emailSentTitle: 'אימייל נשלח', emailSentBody: 'בדוק את תיבת הדואר שלך לקישור לאיפוס סיסמה.', done: 'סיום', sending: 'שולח…', sendResetLink: 'שלח קישור לאיפוס', cancel: 'בטל', fillFields: 'אנא מלא את כל השדות', enterEmail: 'אנא הכנס את כתובת האימייל שלך.', signInFailed: 'הכניסה נכשלה', googleFailed: 'כניסה עם Google נכשלה', appleFailed: 'כניסה עם Apple נכשלה' },
    signup: { title: 'התחל את הכיבוש שלך', email: 'אימייל', password: 'סיסמה', signUp: 'הירשם', haveAccount: 'יש לך חשבון? התחבר', signingUp: 'יוצר חשבון…', error: 'שגיאה', or: 'או', continueWithGoogle: 'המשך עם Google', connecting: 'מתחבר…', passwordMin: 'סיסמה (לפחות 6 תווים)', fillFields: 'אנא מלא את כל השדות', passwordTooShort: 'הסיסמה חייבת להכיל לפחות 6 תווים', googleFailed: 'כניסה עם Google נכשלה', appleFailed: 'כניסה עם Apple נכשלה' },
    onboarding: { chooseName: 'בחר את שמך', chooseAvatar: 'בחר את האווטאר שלך', chooseFlag: 'בחר את הדגל שלך', referral: 'יש לך קוד הפניה?', usernamePlaceholder: 'שם משתמש', referralPlaceholder: 'קוד הפניה (אופציונלי)', next: 'הבא ←', finish: 'התחל לכבוש!', usernameTaken: 'שם המשתמש הזה כבר נלקח', usernameShort: 'שם המשתמש חייב להכיל לפחות 3 תווים', referralAccepted: 'הפניה התקבלה! שניכם מקבלים 1,500 זהב', referralInvalid: 'קוד הפניה לא תקין', error: 'שגיאה', usernameSubtitle: 'בחר שם משתמש ייחודי עבור טבלת הדירוג', enterUsername: 'הכנס את שם המשתמש שלך', usernameHint: '3–20 תווים, אותיות, מספרים, קווים תחתיים', checking: 'בודק…', avatarSubtitle: 'זה יייצג אותך במשחק', avatarHint: 'לא מרוצה? פתח 50+ דמויות נוספות בחנות האווטאר בכל עת.', back: '→ חזרה', flagSubtitle: 'בחר את דגל המדינה שלך', searchCountry: 'חפש מדינה…', referralSubtitle: 'אם חבר הזמין אותך, הכנס את שם המשתמש שלו למטה.', verify: 'אמת', creating: 'יוצר…', imReady: 'אני מוכן', ownUsername: 'אינך יכול להשתמש בשם המשתמש שלך כקוד הפניה.', referralNotFound: 'קוד הפניה לא נמצא. אנא בדוק ונסה שוב.' },
    shop: { countries: 'מדינות', avatars: 'אווטאר', flags: 'דגלים', upgrades: 'שדרוגים', buy: 'קנה', owned: 'נרכש', equipped: 'מצויד', equip: 'צייד', notEnoughGold: 'אין מספיק זהב', purchaseSuccess: 'הרכישה הצליחה!', error: 'שגיאה', conquererPass: 'כרטיס הכובש — פתח הכל', needMoreGold: 'צריך עוד זהב?', buyGold: 'קנה זהב ←', bulkBuy: 'רכישה בכמות', bulkBuyDesc: 'כבוש %{count} מדינות ב-%{cost} זהב', goldRemaining: '%{n} זהב נותר', buyAll: 'קנה הכל', loadingCountries: 'טוען מדינות…', searchCountries: 'חפש מדינות…', ownedCheck: 'נרכש ✓', ownedMinus: '- נרכש', locked: 'נעול', conquered: 'נכבש!', countriesAdded: '%{n} מדינות נוספו לאימפריה שלך.', avatarUnlockedTitle: 'אווטאר נפתח!', flagUnlockedTitle: 'דגל נפתח!', switchToOwned: 'עבור לכרטיסיית נרכש כדי לצייד אותו.', avatarEquippedTitle: 'אווטאר צויד!', avatarEquippedBody: 'האווטאר שלך יופיע בטבלת הדירוג.', mustOwnFirst: 'עליך לרכוש את %{name} תחילה.', easterEggTitle: '🎉 נמצא ביצת פסחא!', easterEggBody: 'כל הכבוד! הנה 5 כרטיסים חינם.', ticketPackAddedTitle: 'חבילת כרטיסים נוספה', ticketsAddedBody: '5 כרטיסים נוספו למלאי שלך.', ticketAddedTitle: 'כרטיס נוסף', ticketAddedBody: 'נוסף למלאי שלך.', thanksForWatchingTitle: 'תודה שצפית!', ticketWatchBody: 'כרטיס 1 נוסף למלאי שלך.', upgradesSubtitle: 'הרחב את המשלחות שלך כדי להרוויח מכפילים עצומים.', capitalsQuizUpgrade: 'חידון בירות', bordersQuizUpgrade: 'חידון גבולות', level2Expedition: 'משלחת רמה 2', level2Desc: 'שחק עד 20 סיבובים לכל חידון', level3Expedition: 'משלחת רמה 3', level3Desc: 'שחק עד 30 סיבובים לכל חידון', millionaireSwap: 'החלפת מיליונר', millionaireSwapDesc: 'החלף שאלה בחידון המיליונר', darkScroll: 'מגילה חשוכה', darkScrollDesc: 'פותחת את חידון הסיוט', infiniteMaps: 'מפות ללא הגבלה', infiniteMapsDesc: 'אל תחכה לעולם למפות', speedDetectiveQuest: 'השלם את משימת בלש המהיר', groundInvasionQuest: 'השלם את משימת פלישה יבשתית', acquireTickets: 'קבל כרטיסי מיליונר', millionaireTicket: 'כרטיס מיליונר', oneTicket: 'כרטיס 1', ticketPack: 'חבילת כרטיסים', ticketsCount: '5 כרטיסי מיליונר', watchAnAd: 'צפה בפרסומת', oneAdTicket: 'פרסומת 1 = כרטיס 1', bulkBuyTitle: 'רכישה בכמות', purchaseFailed: 'הרכישה נכשלה', purchaseFailedBody: 'משהו השתבש.', conqueredTitle: 'נכבש!', previousTier: 'רמה קודמת', featuredToday: 'מוצג היום', todayOff: '%{pct}% הנחה היום', adUnavailable: 'פרסומת לא זמינה', free: 'חינם', cancel: 'ביטול', claim: 'קבל!', tapToClose: 'הקש בכל מקום לסגירה' },
    goldShop: { title: 'חנות זהב', subtitle: 'הגבר את הכיבוש שלך', mostPopular: 'הכי פופולרי', bestValue: 'הכי משתלם', confirmTitle: 'אשר רכישה', youReceive: 'אתה מקבל', price: 'מחיר', buy: 'קנה', cancel: 'בטל', goldAdded: '%{amount} זהב נוסף!', goldAddedBody: 'יתרת הזהב שלך עודכנה.', pending: 'רכישה ממתינה', pendingBody: 'הרכישה שלך מעובדת.', error: 'שגיאה', devWarning: 'מצב פיתוח — ללא רכישה אמיתית', purchaseSuccessTitle: 'רכישה הצליחה!', goldAddedTitle: '%{amount} זהב נוסף', goldAddedSubtitle: 'יתרתך עודכנה.', purchaseFailedTitle: 'הרכישה נכשלה', purchaseFailed: 'אנא נסה שוב.', iapTitle: 'רכישות מתוך האפליקציה', tempUnavailableTitle: 'לא זמין זמנית', tempUnavailableBody: 'חבילת הזהב הזו אינה זמינה כרגע. אנא נסה שוב מאוחר יותר.', gold: 'זהב', devModeWarning: '⚠️ מצב פיתוח. בנה עם EAS לרכישות אמיתיות.', previewMode: 'תצוגה מקדימה — בנה עם EAS לרכישה', pendingDelivery: 'תשלום התגלה אך הזהב לא אושר עדיין. פתח מחדש את חנות הזהב.' },
    crateShop: { title: 'ארגזים מסתוריים', legendary: 'ארגז אגדי', legendaryDesc: 'אווטאר SVG ודגלי סיעה. סיכוי להשיג פריטים אגדיים!', dropRates: 'שיעורי נפילה', common: 'רגיל', rare: 'נדיר', epic: 'אפי', legendaryRarity: 'אגדי', notEnoughGold: 'אין מספיק זהב לפתיחת הארגז הזה.', open: 'פתח ארגז', error: 'שגיאה' },
    premium: { heroTitle: 'הפוך ל\nכובש עולמי', heroSubtitle: 'העולם לא יכבוש את עצמו.', heroSub: 'שלוט בגאוגרפיה. שלוט בדירוג.\nכבוש את העולם ללא מגבלות.', joinExplorers: '1,200 חוקרים פרמיום', hookHighlight: 'לכובשים יש פי 3 יותר שטחים', hookSuffix: 'ועולים בדירוג פי 5 יותר מהר מחברים חינמיים.', sectionEverything: 'הכל בכובש', sectionFreeVsPro: 'חינם לעומת כובש', featureHeader: 'תכונה', freeHeader: 'חינם', sectionChoosePlan: 'בחר את התוכנית שלך', once: 'פעם אחת', lifetimeBreakdown: 'תשלום חד פעמי · גישה לכל החיים', monthlyPer: '/חודש', cancelAnytime: 'ביטול בכל עת', securePayment: 'מעובד בבטחה דרך App Store / Google Play', trustSecure: 'תשלום מאובטח', trustLifetime: 'גישה לכל החיים', trustInstant: 'גישה מיידית', sectionTestimonials: 'מה הכובשים אומרים', ratingLabel: '4.9/5 מ-2,000+ מפקדים', urgencyBanner: 'תוכנית חודשית — 50% הנחה לחודש הראשון — פג בעוד ', mostPopular: 'הכי פופולרי', flagOnly: 'דגל בלבד', allQuizzes: 'כל החידונים', feature1Title: 'תיבה יומית נוספת', feature1Desc: 'השלם את משימת הכובש היומית וקבל תיבת אוצר שנייה בכל יום.', feature2Title: 'פרסי חידון כפולים', feature2Desc: 'כפל זהב ו-XP מכל חידון שהושלם.', feature3Title: 'שחק לא מקוון', feature3Desc: 'חידוני בירות, גבולות וצורות עובדים ללא חיבור.', feature4Title: 'אווטאר ייחודי', feature4Desc: 'אווטאר כובש בלעדי שאינו זמין בשום מקום אחר.', feature5Title: 'משימות ייחודיות', feature5Desc: 'גישה לתוכן בלעדי לכובשים בלבד.', feature6Title: 'תג כובש', feature6Desc: 'תג כתר בלעדי בטבלת הדירוג העולמית.', compare1: 'מכפיל זהב יומי', compare2: 'מכפיל כרטיסים יומי', compare3: 'תג דירוג', compare4: 'אווטאר ייחודי', compare5: 'משימות ייחודיות', compare6: 'זהב ו-XP בחידון', compare7: 'גישה מוקדמת', compare8: 'שחק לא מקוון', faq1q: 'איך עובדת תוכנית לכל החיים?', faq1a: 'זהו תשלום חד פעמי — ללא מנוי. אתה מקבל גישה קבועה בנוסף ל-10 כרטיסים ו-3 תיבות מית׳יק.', faq2q: 'האם אני יכול לבטל את המנוי?', faq2a: 'כן. בטל בלחיצה אחת מהגדרות App Store / Google Play.', faq3q: 'האם הפריטים שלי נשארים אם אני מבטל?', faq3a: 'כן! כל מדינה, אווטאר ודגל שנרכשו הם שלך לצמיתות.', faq4q: 'אילו אמצעי תשלום מתקבלים?', faq4a: 'כל התשלומים מעובדים דרך App Store או Google Play Billing.', lifetime: 'לכל החיים', monthly: 'חודשי', bestDeal: 'עסקה הכי טובה', getLifetime: 'גישה לכל החיים', getMonthly: 'התחל חודשי', restore: 'שחזר רכישה', restoring: 'משחזר…', terms: 'תנאים', privacy: 'פרטיות', faq: 'שאלות נפוצות', welcomeTitle: 'ברוך הבא, כובש!', welcomeBody: 'יש לך עכשיו גישה ללא הגבלה. בואו נלך!', failedTitle: 'הרכישה נכשלה', failedBody: 'משהו השתבש. אנא נסה שוב.', restoredTitle: 'שוחזר!', restoredBody: 'הרכישה שלך שוחזרה.', nothingTitle: 'אין מה לשחזר', nothingBody: 'לא נמצאה רכישה קודמת.', ok: 'אישור' },
    leaderboard: { title: 'טבלת מובילים', mostXP: 'הכי הרבה XP', mostQuizzes: 'הכי הרבה חידונים', mostGold: 'הכי הרבה זהב', mostCorrect: 'הכי הרבה תשובות נכונות', highestAccuracy: 'דיוק גבוה ביותר', loading: 'טוען…', error: 'שגיאה', rank: '#%{n}', daily: 'יומי', allTime: 'כל הזמנים', searchPlayers: 'חפש שחקנים…', explorers: '%{n} חוקרים', competingToday: '%{n} מתחרים היום', resetsIn: 'מתאפס בעוד', updatesIn: 'מתעדכן בעוד', todaysChallenge: 'האתגר היומי:', rewards: 'פרסים', noPlayersFound: 'לא נמצאו שחקנים עבור "%{query}"', noExplorers: 'אין חוקרים עדיין. היה הראשון!', levelShort: 'רמה %{n}', you: ' (אתה)', awesome: 'מדהים!', dailyChallengeRewards: 'פרסי האתגר היומי', explorerProfile: 'פרופיל חוקר', loadingProfile: 'טוען פרופיל…', memberSince: 'חבר מאז %{date}', worldDomination: 'שליטה עולמית', conquestLabel: '%{pct}% מהיבשה · %{area}M km²', empireMap: 'מפת האימפריה', questsCount: 'משימות (%{claimed} / %{total})', inventory: 'מלאי', avatarsCount: 'דמויות (%{n})', flagsCount: 'דגלים (%{n})', tapToClose: 'הקש בכל מקום לסגירה', paidOut: 'ישולם כאשר הספירה מגיעה לאפס · 3 המובילים באתגר היומי', metricXP: 'XP', metricQuizzes: 'חידונים', metricGold: 'זהב', metricCorrect: 'נכונות', metricAccuracy: 'דיוק', catXP: 'XP', catLand: 'יבשה', catQuizzes: 'חידונים', catAvatars: 'דמויות' },
    worldMap: { title: 'מפת עולם', subtitle: '%{n} מדינות לכיבוש', loading: 'טוען מדינות…', purchaseTitle: 'לרכוש את %{country}?', purchaseBody: 'לכבוש את %{country} ב%{cost} זהב?', confirm: 'אשר', cancel: 'בטל', success: '%{country} נכבשה!', successTitle: 'כובש!', notEnoughGold: 'אין מספיק זהב', notEnoughGoldBody: 'אתה צריך %{cost} זהב כדי לקנות את %{country}.', alreadyOwned: 'כבר יש לך את המדינה הזו', error: 'שגיאה' },
    quizMenu: { howItWorks: 'איך זה עובד', mapsLeft: '%{n} מפות נותרו', trailLocked: 'המסלול נעול', trailLockedBody: 'השלם עוד חידונים כדי לפתוח את המסלול.', gauntletLocked: 'האתגר נעול', gauntletLockedBody: 'הגע לרמה גבוהה יותר כדי לפתוח.', acquireTickets: 'השג כרטיסים', acquireTicketsBody: 'זכה בכרטיסים על ידי השלמת משימות.', tickets: '%{n} כרטיסים', goldSuffix: 'זהב', quizLocked: 'חידון נעול', unlockCapitals: 'פתח את חידון הבירות בחנות.', unlockBorders: 'פתח את חידון הגבולות בחנות.', displayInShop: 'הצג בחנות', gotIt: 'הבנתי', noTicketsBody: 'אתה צריך לפחות כרטיס 1 כדי לשחק בחידון המיליונר.\n\nזכה בכרטיסים מפרסים יומיים או קנה אותם בחנות ← פריטים.', watch: 'צפה', nextMap: 'מפה הבאה בעוד %{min}ד', mapsRemaining: '%{n} / %{max} מפות נותרו. 1 לחידון.' },
    common: { error: 'שגיאה', cancel: 'בטל', ok: 'אישור', loading: 'טוען…', retry: 'נסה שוב' },
    questData: { level_10: { title: 'עלייה ראשונה', desc: 'הגע לרמה 10.' }, level_25: { title: 'חוקר מנוסה', desc: 'הגע לרמה 25.' }, level_30: { title: 'טקטיקן ותיק', desc: 'הגע לרמה 30.' }, level_50: { title: 'כובש עילי', desc: 'הגע לרמה 50.' }, level_80: { title: 'מפקד אגדי', desc: 'הגע לרמה 80.' }, level_100: { title: 'אל הגאוגרפיה', desc: 'הגע לרמה 100.' }, first_blood: { title: 'הכיבוש הראשון', desc: 'תבע את המדינה הראשונה שלך במפה.' }, empire_5: { title: 'אימפריה צומחת', desc: 'תבע 5 מדינות שונות.' }, empire_10: { title: 'שאיפות אימפריאליות', desc: 'תבע 10 מדינות שונות.' }, empire_25: { title: 'מעצמה עולמית', desc: 'תבע 25 מדינות שונות.' }, empire_50: { title: 'הגמון גלובלי', desc: 'תבע 50 מדינות שונות.' }, streak_20: { title: 'מכור ל-GeoConquest', desc: 'התחבר 20 ימים ברצף.' }, area_1m: { title: 'שטחים עצומים', desc: 'שלוט על מעל 1M קמ"ר.' }, area_10m: { title: 'פריסה יבשתית', desc: 'שלוט על מעל 10M קמ"ר.' }, area_100m: { title: 'שליט כדור הארץ', desc: 'שלוט על מעל 100M קמ"ר.' }, conquer_africa: { title: 'ריבון אפריקה', desc: 'בעל כל מדינה ביבשת אפריקה.' }, conquer_europe: { title: 'קיסר אירופה', desc: 'בעל כל מדינה באירופה.' }, conquer_asia: { title: 'סולטאן אסיה', desc: 'בעל כל מדינה באסיה.' }, conquer_oceania: { title: 'אדון הפסיפיק', desc: 'בעל כל מדינה באוקיאניה.' }, conquer_americas: { title: 'מפקד האמריקות', desc: 'בעל כל מדינה באמריקות.' }, flag_mastery_30s: { title: 'בלש מהיר', desc: 'סיים את חידון הדגלים עם דיוק >90% תוך 30 שניות.' }, ground_invasion: { title: 'פלישה קרקעית', desc: 'סיים את חידון הבירות עם דיוק >90% תוך 30 שניות.' }, quiz_10: { title: 'טירון חידונים', desc: 'השלם 10 חידונים מכל סוג.' }, quiz_50: { title: 'ותיק חידונים', desc: 'השלם 50 חידונים מכל סוג.' }, excellence_20: { title: 'חוקר העולם', desc: 'קבל 85% ומעלה ב-20 חידונים שונים.' }, trail_blazer_50: { title: 'פורץ דרך', desc: 'ענה נכון על 30 שאלות בריצה אחת של חידון המסלול.' }, gauntlet_ascendant: { title: 'עולה', desc: 'הגע לרמה 100 בגאונטלט.' }, perfect_accuracy_15: { title: 'דיוק', desc: 'השג 100% דיוק ב-15 חידונים שונים.' }, daily_champion_5: { title: 'אלוף היום', desc: 'סיים במקום הראשון באתגר היומי 5 פעמים.' }, avatar_collector_10: { title: 'ציד אווטארים', desc: 'אסוף 10 אווטארים שונים.' }, max_tier_avatar: { title: 'אוסף שיא', desc: 'קבל את האווטאר ברמה הגבוהה ביותר בכל אוסף.' }, complete_the_world: { title: 'שליטה עולמית', desc: 'בעל את כל 250 המדינות בעולם.' }, nightmare_complete: { title: 'שרדת את הסיוט', desc: 'כל הכבוד, כובש העולם התחתון.' }, true_conqueror: { title: 'יש רק אחד.', desc: 'הפעל את המלך האלוהי, המלכה האלוהית וסימן החיה.' }, never_enough: { title: 'אף פעם לא מספיק', desc: 'הפעל את המלך האלוהי ושריון הקוסמוס.' }, level_150: { title: 'מוח מועלה', desc: 'הגע לרמה 150.' }, level_200: { title: 'מיתוס האטלס', desc: 'הגע לרמה 200.' }, level_250: { title: 'ריבון נצחי', desc: 'הגע לרמה 250.' }, level_300: { title: 'מעבר לפרגוד', desc: 'הגע לרמה 300.' } },
  },

  ar: {
    quizzes: { title: 'اختبارات' },
    quiz: { millionaire: 'اختبار المليونير', flag: 'الأعلام', shape: 'الأشكال', capitals: 'العواصم', borders: 'الحدود', trail: 'المسار', draw: 'صانع الخرائط', gauntlet: 'الاختبار الكبير', nightmare: 'الكابوس' },
    menu: { language: 'اللغة', signOut: 'تسجيل الخروج', deleteAccount: 'حذف الحساب' },
    tabs: { home: 'الرئيسية', quizzes: 'اختبارات', shop: 'المتجر', leaderboard: 'المتصدرون', quests: 'المهام' },
    nav: { flagQuiz: 'اختبار الأعلام', shapeQuiz: 'اختبار الأشكال', bordersQuiz: 'اختبار الحدود', capitalsQuiz: 'اختبار العواصم', trailQuiz: 'اختبار المسار', millionaireQuiz: 'اختبار المليونير', nightmareMode: 'وضع الكابوس', drawBorder: 'ارسم الحدود', results: 'النتائج', setPassword: 'تعيين كلمة مرور جديدة', setPasswordMsg: 'أدخل كلمة مرور جديدة لحسابك.', newPassword: 'كلمة المرور الجديدة', confirmPassword: 'تأكيد كلمة المرور الجديدة', saving: 'جارٍ الحفظ…', savePassword: 'حفظ كلمة المرور', passwordMismatch: 'يجب أن تتطابق كلمتا المرور ولا تكونا فارغتين.', passwordShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.', passwordSuccess: 'تم تحديث كلمة مرورك!', passwordFailed: 'فشل تحديث كلمة المرور.' },
    difficulty: { title: 'الصعوبة', easy: 'سهل', medium: 'متوسط', hard: 'صعب' },
    quizCommon: { paused: 'متوقف', resume: 'استئناف', quit: 'إنهاء', letsGo: 'هيا نبدأ', goBack: 'رجوع', tapToContinue: 'انقر في أي مكان للمتابعة ←', noQuestions: 'لا توجد أسئلة متاحة', offline: { title: 'أنت غير متصل', body: 'قم بالترقية إلى تصريح الفاتح للعب دون اتصال.', upgrade: 'ترقية' }, learn: 'تعلّم' },
    infoModal: { capital: 'العاصمة', region: 'المنطقة', population: 'عدد السكان', area: 'المساحة', neighbors: 'الدول المجاورة', islandNation: '🏝️ دولة جزيرة', gotIt: 'حسناً!', na: 'غير متاح' },
    flagQuiz: { subtitle: 'حدد الدول من خلال أعلامها.', loading: 'جارٍ تحضير الأعلام…', whichFlagOf: 'أي علم ينتمي إلى %{country}؟', whichCountry: 'لأي دولة ينتمي هذا العلم؟' },
    shapeQuiz: { subtitle: 'حدد الدول من خلال أشكالها.', loading: 'جارٍ تحضير الأشكال…', whichCountry: 'أي دولة لها هذا الشكل؟', whichShapeOf: 'أي شكل ينتمي إلى %{country}؟' },
    bordersQuiz: { subtitle: 'حدد الدول التي تتشارك الحدود.', loading: 'جارٍ تحضير الحدود…', doesBorder: 'هل تتشارك %{a} الحدود مع %{b}؟', doesNotBorder: 'أي دولة لا تتشارك الحدود مع %{country}؟', sharesBorder: 'أي دولة تتشارك الحدود مع %{country}؟', yes: 'نعم', no: 'لا' },
    capitalsQuiz: { subtitle: 'طابق الدول مع عواصمها.', loading: 'جارٍ تحضير العواصم…', capitalOf: 'ما عاصمة %{country}؟', countryOf: 'أي دولة عاصمتها %{capital}؟' },
    trailQuiz: { subtitle: 'تنقّل عبر مسار من الدول المتجاورة.', loading: 'جارٍ تحضير المسار…', question: 'أي دولة تأتي بعد ذلك في المسار؟', whatCountry: 'ما هذه الدولة؟', whatCapital: 'ما عاصمة هذه الدولة؟', whatFlag: 'ما علم هذه الدولة؟' },
    millionaireQuiz: { loading: 'جارٍ تحضير الأسئلة…', lifeline50: '50/50', lifelineSkip: 'استبدال', lifelineAudience: 'مساعدة الجمهور', walkTitle: 'رائع!', walkBody: 'هل تأخذ %{amount} ذهب وتمضي؟', walk: 'اخرج بالجائزة', keepGoing: 'تابع', winTitle: 'الجائزة الكبرى!', winBody: 'ربحت %{amount} ذهب!', secondChanceTitle: 'فرصة ثانية؟', secondChanceBody: 'استخدم تذكرة لمحاولة أخرى؟', useTicket: 'استخدم تذكرة', noThanks: 'لا شكراً', pushForward: 'تقدم!', takeGold: 'خذ %{amount} ذهباً', readySubtitle: '15 سؤالاً للفوز بالجائزة الكبرى، تأكد من جاهزيتك', loadingChallenge: 'جارٍ تحضير التحدي…', prizeNow: 'الآن', prizeNext: 'التالي', claimGold: 'احصل على ذهبك', conquerBody: 'لقد أجبت على جميع الأسئلة الـ15!', walkNoXp: "أخذ الذهب ينهي الجولة دون خبرة. تُمنح الخبرة فقط عند الإجابة الصحيحة على 15/15.", checkpointBody: 'أنت قريب جداً من المستوى التالي. إجابة صحيحة واحدة قد تغير كل شيء.', secondChanceWatchBody: 'شاهد إعلاناً لاستبدال هذا السؤال والمتابعة.', watchAd: 'شاهد إعلاناً', loadingAd: 'جارٍ تحميل الإعلان…', powerUpLocked: 'القوة مقفلة', powerUpLockedBody: 'يجب شراء هذه القوة من متجر الترقيات.' },
    nightmareQuiz: { penaltyRoll: 'ارمِ النرد لعقوبتك', penaltyTaken: 'تم أخذ %{pct}% من ذهبك.', loading: 'جارٍ تحضير الكابوس…', curseDrawn: 'اللعنة سُحبت', blind: 'أعمى', blindDesc: 'السؤال مخفي خلف ضباب يتلاشى ببطء.', shuffle: 'خلط', shuffleDesc: 'تُخلط خيارات الإجابة كل 3 ثوانٍ.', rush: 'سريع', rushDesc: 'المؤقت مُقسَّم إلى النصف لهذا السؤال.', phantom: 'الشبح', phantomDesc: 'إجابة صحيحة واحدة مخفية.', winTitle: 'علامة الوحش لك', winBody: 'لقد تغلبت على الكابوس.', readySubtitle: 'أنت ضد سيّد الظلام', loadingChallenge: 'إيقاظ الكابوس…', blindReveal: 'عبر الضباب...', shuffleReveal: 'انتبه أين تنقر.', rushReveal: '5 ثوانٍ. الساعة تبدأ الآن.', phantomReveal: 'ثق بالشبح.', winKing: 'أنت الملك الجديد للعالم السفلي', takeOwed: 'خذ ما هو لك' },
    gauntlet: { inARow: 'إجابات صحيحة متتالية', welcomeTo: 'مرحباً بك في', round: 'الجولة %{n}', bossRound: 'جولة الرئيس ×2', shieldAbsorbed: 'الدرع امتصّ الضربة', shieldAcquired: 'تم الحصول على الدرع', whichFlag: 'أي دولة لها هذا العلم؟', whichCapital: 'ما عاصمة %{country}؟', whichCountryCapital: 'أي دولة عاصمتها هذه؟', sharesBorder: 'أي دولة تتشارك الحدود مع %{country}؟', whichShape: 'أي دولة لها هذا الشكل؟', t2FlagCapital: 'أي عاصمة تنتمي لهذا العلم؟', t2FlagBorder: 'أي دولة تحد دولة هذا العلم؟', t2FlagShape: 'أي شكل ينتمي لهذا العلم؟', t2ShapeCapital: 'أي عاصمة تنتمي لهذا الشكل؟', t2ShapeBorder: 'أي دولة تحد دولة هذا الشكل؟', t2ShapeFlag: 'أي علم ينتمي لهذا الشكل؟', t2CapitalFlag: 'أي علم ينتمي لهذه العاصمة؟', t2CapitalShape: 'أي شكل ينتمي لهذه العاصمة؟', t2CapitalBorder: 'أي دولة تحد دولة هذه العاصمة؟', tiers: { eternity: 'الأبدية', oblivion: 'الفناء', inferno: 'الجحيم الملتهب', hell: 'الجحيم', void: 'الفراغ', abyss: 'الهاوية', peril: 'الخطر', danger: 'التهديد' }, loading: 'الدخول إلى الاختبار الكبير...', title: 'الاختبار الكبير', finalPhase: 'المرحلة الأخيرة', nextPhase: 'المرحلة التالية %{progress}/%{step}', correctLeft: '%{n} أخرى للتقدم', readySubtitle: 'رحلتك لم تبدأ بعد', keepGoing: 'استمر', tierDescPeril: 'الحرارة ترتفع...', tierDescAbyss: 'المجهول العميق...', tierDescVoid: 'فتح لا نهاية له', tierDescHell: 'الجحيم - ولادة جديدة', tierDescInferno: 'الإخضاع', tierDescOblivion: 'لا شيء يبقى', tierDescEternity: 'ما وراء الحدود', milestone5: 'بداية فقط', milestone10: 'رقمان', milestone15: 'مقيّد', milestone20: 'في أعماق الهاوية', milestone25: 'ربع قرن', milestone30: 'الفراغ يفتح', milestone40: 'مرحباً في الجحيم', milestone50: 'في منتصف الطريق إلى الجحيم الملتهب', milestone60: 'لا عودة', milestone70: 'الفناء وصل', milestone75: 'أسطوري', milestone100: 'لا يُوقف' },
    drawQuiz: { submit: 'إرسال', nextRound: 'الجولة التالية', done: 'تم', round: 'الجولة %{current} / %{total}', drawBorderBetween: 'ارسم الحدود بين %{a} و%{b}', loading: 'بناء أزواج الحدود…', error: 'تعذّر بناء أزواج كافية. حاول لاحقاً.', title: 'صانع الخرائط', subtitle: 'ارسم حدود العالم بأكبر قدر ممكن من الدقة', borderParts: 'لهذه الحدود %{n} أجزاء: ارسم كل جزء', drawPrompt: 'ارسم الحدود بينهما:', revealPrompt: 'هذه هي الحدود الفعلية:', actualBorder: 'الحدود الفعلية', yourStroke: 'رسمك', clear: 'مسح', seeResults: 'عرض النتائج', next: 'التالي ←', ratingPerfect: 'مثالي!', ratingGreat: 'رائع!', ratingGood: 'جيد', ratingClose: 'قريب', ratingMiss: 'فاته', rating: { gold: 'ذهب', silver: 'فضة', bronze: 'برونز', miss: 'فشل' } },
    results: { score: 'النتيجة', totalTime: 'الوقت الكلي', xpEarned: 'XP مكتسب', boost: 'تعزيز', x2Applied: 'تطبيق ×2', level: 'المستوى %{n}', levelUpBonus: 'مكافأة ترقية المستوى +%{bonus}', gold: 'ذهب', balance: 'الرصيد', penalty: 'غرامة', reward: 'مكافأة', playAgain: 'العب مجدداً', backToQuizzes: 'العودة للاختبارات', shareResult: 'مشاركة النتيجة', shareText: 'هذه نتيجتي في %{quiz}... حمّل Geo Conquest!', shareHeadline: 'هذه نتيجتي في الاختبار،\nهل تعتقد أنك ستتفوق عليها؟', shareDownload: 'حمّل Geo Conquest', levelUpTitle: 'ارتفاع المستوى — المستوى %{n} (+%{bonus})', remarks: { wellPlayed: 'أحسنت!', almostThere: 'كدت تصل!', pumpNumbers: 'ارفع مستواك', solidEffort: 'مجهود جيد', oof: 'أوف...', wellPlayedGauntlet: 'أحسنت..', payUp: 'ادفع واخرج', flawless: 'انتصار مثالي!', notGoodEnough: 'ليس بالمستوى المطلوب', wastedTicket: 'لا يُصدَّق أنك أضعت تذكرة لهذا..' } },
    maps: { outOfMaps: 'نفدت الخرائط!', readyToConquer: 'مستعد للفتح!', refillRate: 'تُعبَّأ الخرائط بمعدل 1 كل 60 دقيقة.', becomeConqueror: 'كن فاتحاً', unlimitedMaps: 'خرائط غير محدودة — لا انتظار بعد الآن', watchAd: 'شاهد إعلاناً', comeBackTomorrow: 'عد غداً', getMap: 'احصل على خريطة · تبقى %{left} اليوم', wait: 'انتظر', noTickets: 'لا توجد تذاكر', playAgainPrompt: 'العب مجدداً؟' },
    achievements: { title: 'المهام', progress: 'تم المطالبة بـ %{claimed} / %{total}', conquerorPass: 'تصريح الفاتح — افتح كل شيء', locked: '???', claim: 'اطلب', rewards: 'المكافآت', error: 'خطأ' },
    home: { empire: 'إمبراطوريتك', worldProgress: 'تقدم الهيمنة العالمية', countries: 'الدول ▸', invite: 'ادعُ صديقاً — كلاكما يحصل على 1500 ذهب', dailyReward: 'المكافأة اليومية', claim: 'اطلب', streak: 'سلسلة %{n} يوم', deleteAccount: 'حذف الحساب', deleteBody: 'سيؤدي هذا إلى حذف حسابك وجميع بياناتك نهائياً. لا يمكن التراجع عن هذا.', deleteForever: 'حذف نهائي', earthArea: '%{pct}٪ من مساحة الأرض', questsDone: 'المهام المنجزة', avatarsOwned: 'الصور الرمزية المملوكة', quizzesDone: 'الاختبارات المنجزة', topExplorers: 'أفضل المستكشفين', loadingRankings: 'جارٍ تحميل الترتيب...', you: ' (أنت)', level: 'المستوى %{n}', becomeConqueror: 'كن فاتحاً', manageSubscription: 'إدارة الاشتراك', closeGoldShop: '✕ إغلاق', ownedCountries: 'الدول المملوكة (%{n})', noCountries: 'لا دول مملوكة بعد. اكسب ذهباً وزر المتجر!', welcomeTitle: 'مرحباً، مستكشف!', welcomeSubtitle: 'حان وقت بناء إمبراطوريتك.', welcomeStep1: 'اكسب ذهباً عبر الاختبارات. كلما أحسنت، زادت أرباحك.', welcomeStep2: 'أنفق الذهب في المتجر لشراء الدول والصور الرمزية وترقيات اللعب.', welcomeStep3: 'أنجز المهام للحصول على مكافآت حصرية وصور رمزية نادرة.', welcomeStep4: 'تنافس في تحديات يومية مع المستكشفين من حول العالم.', letsConquer: 'هيا نفتح!', updateTitle: 'الإصدار %{version} متاح!', updateBody: 'أنت على %{current}. حدّث للحصول على آخر الميزات والإصلاحات.', updateNow: 'حدّث الآن', later: 'لاحقاً' },
    login: { tagline: 'افتح العالم، اختباراً في كل مرة', email: 'البريد الإلكتروني', password: 'كلمة المرور', signIn: 'تسجيل الدخول', forgotPassword: 'نسيت كلمة المرور؟', noAccount: 'ليس لديك حساب؟ سجّل الآن', signingIn: 'جارٍ تسجيل الدخول…', resetSent: 'تم إرسال رسالة إعادة تعيين كلمة المرور!', error: 'خطأ', or: 'أو', continueWithGoogle: 'المتابعة مع Google', connecting: 'جارٍ الاتصال…', forgotPasswordTitle: 'إعادة تعيين كلمة المرور', forgotPasswordBody: 'أدخل بريدك الإلكتروني وسنرسل لك رابط الإعادة.', emailSentTitle: 'تم إرسال البريد', emailSentBody: 'تحقق من بريدك للحصول على رابط إعادة التعيين.', done: 'تم', sending: 'جارٍ الإرسال…', sendResetLink: 'إرسال رابط الإعادة', cancel: 'إلغاء', fillFields: 'يرجى تعبئة جميع الحقول', enterEmail: 'يرجى إدخال عنوان بريدك الإلكتروني.', signInFailed: 'فشل تسجيل الدخول', googleFailed: 'فشل تسجيل الدخول بـ Google', appleFailed: 'فشل تسجيل الدخول بـ Apple' },
    signup: { title: 'ابدأ فتحك', email: 'البريد الإلكتروني', password: 'كلمة المرور', signUp: 'إنشاء حساب', haveAccount: 'لديك حساب بالفعل؟ سجّل الدخول', signingUp: 'جارٍ إنشاء الحساب…', error: 'خطأ', or: 'أو', continueWithGoogle: 'المتابعة مع Google', connecting: 'جارٍ الاتصال…', passwordMin: 'كلمة المرور (6 أحرف كحد أدنى)', fillFields: 'يرجى تعبئة جميع الحقول', passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل', googleFailed: 'فشل تسجيل الدخول بـ Google', appleFailed: 'فشل تسجيل الدخول بـ Apple' },
    onboarding: { chooseName: 'اختر اسمك', chooseAvatar: 'اختر صورتك الرمزية', chooseFlag: 'اختر علمك', referral: 'لديك رمز إحالة؟', usernamePlaceholder: 'اسم المستخدم', referralPlaceholder: 'رمز الإحالة (اختياري)', next: 'التالي ←', finish: 'ابدأ الفتح!', usernameTaken: 'اسم المستخدم هذا محجوز بالفعل', usernameShort: 'يجب أن يتكون اسم المستخدم من 3 أحرف على الأقل', referralAccepted: 'تم قبول الإحالة! كلاكما يحصل على 1500 ذهب', referralInvalid: 'رمز الإحالة غير صالح', error: 'خطأ', usernameSubtitle: 'اختر اسم مستخدم فريداً للمتصدرين', enterUsername: 'أدخل اسم المستخدم', usernameHint: '3-20 حرفاً، حروف وأرقام وشرطات سفلية', checking: 'جارٍ التحقق…', avatarSubtitle: 'ستمثلك هذه الصورة في اللعبة', avatarHint: 'لا تعجبك؟ افتح أكثر من 50 شخصية في متجر الصور الرمزية في أي وقت.', back: '→ رجوع', flagSubtitle: 'اختر علم بلدك ليرفرف بجانب صورتك الرمزية', searchCountry: 'ابحث عن دولة…', referralSubtitle: 'إذا دعاك صديق إلى الفتح، أدخل اسم مستخدمه أدناه.', verify: 'تحقق', creating: 'جارٍ الإنشاء…', imReady: 'أنا مستعد', ownUsername: 'لا يمكنك استخدام اسم مستخدمك الخاص كرمز إحالة.', referralNotFound: 'رمز الإحالة غير موجود. يرجى التحقق والمحاولة مجدداً.' },
    goldShop: { title: 'متجر الذهب', subtitle: 'عزّز فتحك', mostPopular: 'الأكثر شعبية', bestValue: 'أفضل قيمة', confirmTitle: 'تأكيد الشراء', youReceive: 'ستحصل على', price: 'السعر', buy: 'شراء', cancel: 'إلغاء', goldAdded: 'تمت إضافة %{amount} ذهب!', goldAddedBody: 'تم تحديث رصيد الذهب الخاص بك.', pending: 'الشراء معلّق', pendingBody: 'جارٍ معالجة عملية الشراء.', error: 'خطأ', devWarning: 'وضع التطوير — لا شراء حقيقي', purchaseSuccessTitle: 'تمت عملية الشراء بنجاح', goldAddedTitle: 'تمت إضافة %{amount} ذهب', goldAddedSubtitle: 'تم تحديث رصيدك.', purchaseFailedTitle: 'فشلت عملية الشراء', purchaseFailed: 'يرجى المحاولة مجدداً.', iapTitle: 'المشتريات داخل التطبيق', tempUnavailableTitle: 'غير متاح مؤقتاً', tempUnavailableBody: 'هذا الحزمة من الذهب غير متاحة من المتجر الآن. حاول مجدداً بعد قليل.', gold: 'ذهب', devModeWarning: '⚠️ يعمل في وضع التطوير. ابنِ باستخدام EAS لعمليات شراء حقيقية.', previewMode: 'معاينة — ابنِ باستخدام EAS للشراء', pendingDelivery: 'تم رصد دفعتك، لكن لم يمكن تأكيد الذهب بعد. أعد فتح متجر الذهب وسنعيد المحاولة.' },
    crateShop: { title: 'الصناديق الغامضة', legendary: 'الصندوق الأسطوري', legendaryDesc: 'صور رمزية SVG وأعلام فصائل. فرصة للحصول على مقتنيات أسطورية!', dropRates: 'نسب السقوط', common: 'شائع', rare: 'نادر', epic: 'ملحمي', legendaryRarity: 'أسطوري', notEnoughGold: 'لا يوجد ذهب كافٍ لفتح هذا الصندوق.', open: 'فتح الصندوق', error: 'خطأ' },
    shop: { countries: 'الدول', avatars: 'الصور الرمزية', flags: 'الأعلام', upgrades: 'الترقيات', buy: 'شراء', owned: 'مملوك', equipped: 'مجهّز', equip: 'تجهيز', notEnoughGold: 'لا يوجد ذهب كافٍ', purchaseSuccess: 'تمت عملية الشراء بنجاح!', error: 'خطأ', conquererPass: 'تصريح الفاتح — افتح كل شيء', needMoreGold: 'تحتاج مزيداً من الذهب؟', buyGold: 'اشترِ ذهباً ←', bulkBuy: 'شراء بالجملة', bulkBuyDesc: 'افتح %{count} دولة مقابل %{cost} ذهب', goldRemaining: 'تبقى %{n} ذهب', buyAll: 'شراء الكل', loadingCountries: 'جارٍ تحميل الدول…', searchCountries: 'ابحث عن الدول…', ownedCheck: 'مملوك ✓', ownedMinus: '- مملوك', locked: 'مقفل', conquered: 'مفتوح!', countriesAdded: 'تمت إضافة %{n} دولة إلى إمبراطوريتك.', avatarUnlockedTitle: 'تم فتح الصورة الرمزية!', flagUnlockedTitle: 'تم فتح العلم!', switchToOwned: 'انتقل إلى تبويب المملوكة لتجهيزه.', avatarEquippedTitle: 'تم تجهيز الصورة الرمزية!', avatarEquippedBody: 'صورتك الرمزية مرئية للجميع على لوحة المتصدرين.', mustOwnFirst: 'يجب امتلاك %{name} أولاً.', easterEggTitle: '🎉 تم اكتشاف بيضة عيد الفصح!', easterEggBody: 'أحسنت على اكتشاف بيضة عيد الفصح! هنا 5 تذاكر مجانية.', ticketPackAddedTitle: 'تمت إضافة حزمة التذاكر', ticketsAddedBody: 'تمت إضافة 5 تذاكر إلى مخزونك.', ticketAddedTitle: 'تمت إضافة تذكرة', ticketAddedBody: 'تمت الإضافة إلى مخزونك.', thanksForWatchingTitle: 'شكراً على المشاهدة!', ticketWatchBody: 'تمت إضافة تذكرة واحدة إلى مخزونك.', upgradesSubtitle: 'وسّع رحلاتك على الخريطة لكسب مضاعفات سلسلة ضخمة.', capitalsQuizUpgrade: 'اختبار العواصم', bordersQuizUpgrade: 'اختبار الحدود', level2Expedition: 'رحلة المستوى 2', level2Desc: 'العب حتى 20 دوراً لكل اختبار', level3Expedition: 'رحلة المستوى 3', level3Desc: 'العب حتى 30 دوراً لكل اختبار', millionaireSwap: 'تبديل المليونير', millionaireSwapDesc: 'استبدل سؤالاً في اختبار المليونير', darkScroll: 'طومار الظلام', darkScrollDesc: 'يفتح اختبار الكابوس', infiniteMaps: 'خرائط لا نهائية', infiniteMapsDesc: 'لا انتظار للخرائط مجدداً', speedDetectiveQuest: 'تسليم مهمة المحقق السريع', groundInvasionQuest: 'تسليم مهمة الغزو البري', acquireTickets: 'احصل على تذاكر المليونير', millionaireTicket: 'تذكرة المليونير', oneTicket: 'تذكرة واحدة', ticketPack: 'حزمة التذاكر', ticketsCount: '5 تذاكر مليونير', watchAnAd: 'شاهد إعلاناً', oneAdTicket: 'تذكرة واحدة مقابل إعلان', bulkBuyTitle: 'شراء بالجملة', purchaseFailed: 'فشلت عملية الشراء', purchaseFailedBody: 'حدث خطأ ما.', conqueredTitle: 'مفتوح!', previousTier: 'المستوى السابق', featuredToday: 'مميز اليوم', todayOff: 'خصم %{pct}% اليوم فقط', adUnavailable: 'الإعلان غير متاح', free: 'مجاني', cancel: 'إلغاء', claim: 'احصل!', tapToClose: 'انقر في أي مكان للإغلاق' },
    premium: { heroTitle: 'كن\nفاتح العالم', heroSubtitle: 'العالم لن يفتح نفسه.', heroSub: 'أتقن الجغرافيا. سيطر على المتصدرين.\nافتح العالم بلا حدود.', joinExplorers: 'انضم إلى 1200 مستكشف مميز', hookHighlight: 'يمتلك المستكشفون من مستوى الفاتح أراضي أكثر بـ3×', hookSuffix: 'ويتصاعدون في المتصدرين 5× أسرع من اللاعبين المجانيين.', sectionEverything: 'كل شيء في الفاتح', sectionFreeVsPro: 'مجاني مقابل الفاتح', featureHeader: 'الميزة', freeHeader: 'مجاني', sectionChoosePlan: 'اختر خطتك', once: 'مرة واحدة', lifetimeBreakdown: 'دفعة واحدة · وصول مدى الحياة', monthlyPer: '/شهر', cancelAnytime: 'إلغاء في أي وقت', securePayment: 'تتم المعالجة بشكل آمن عبر App Store / Google Play', trustSecure: 'دفع آمن', trustLifetime: 'وصول مدى الحياة', trustInstant: 'وصول فوري', sectionTestimonials: 'ماذا يقول الفاتحون', ratingLabel: '4.9 / 5 من أكثر من 2000 قائد', urgencyBanner: 'الخطة الشهرية — الشهر الأول بخصم 50% — تنتهي في ', mostPopular: 'الأكثر شعبية', flagOnly: 'العلم فقط', allQuizzes: 'جميع الاختبارات', feature1Title: 'صندوق يومي إضافي', feature1Desc: 'أكمل مهمة الفاتح اليومية لتحصل على صندوق كنز ثانٍ كل يوم.', feature2Title: 'مكافآت اختبار 2×', feature2Desc: 'ضاعف الذهب وXP من كل اختبار تكمله.', feature3Title: 'العب دون اتصال', feature3Desc: 'اختبارات العواصم والحدود والأشكال تعمل بدون إنترنت.', feature4Title: 'صور رمزية فريدة', feature4Desc: 'صور رمزية حصرية للفاتحين غير متاحة في أي مكان آخر.', feature5Title: 'مهام فريدة', feature5Desc: 'الوصول إلى محتوى مهام حصري ومكافآت للفاتحين فقط.', feature6Title: 'شارة الفاتح', feature6Desc: 'شارة تاج حصرية تُعرض على لوحة المتصدرين العالمية.', compare1: 'مضاعف ذهب تسجيل الدخول اليومي', compare2: 'مضاعف تذاكر تسجيل الدخول اليومي', compare3: 'شارة المتصدرين', compare4: 'صور رمزية فريدة', compare5: 'مهام فريدة', compare6: 'ذهب وXP الاختبار', compare7: 'الوصول المبكر للميزات', compare8: 'العب دون اتصال', faq1q: 'كيف تعمل خطة مدى الحياة؟', faq1a: 'إنها دفعة واحدة — لا اشتراك، لا تجديدات. تحصل على وصول دائم للفاتح بالإضافة إلى 100000 ذهب و30 تذكرة تُضاف فوراً.', faq2q: 'هل يمكنني إلغاء اشتراكي؟', faq2a: 'نعم. ألغِ بنقرة واحدة من إعدادات اشتراك App Store / Google Play في أي وقت. تحتفظ بالوصول للفاتح حتى نهاية دورة الفوترة.', faq3q: 'هل أحتفظ بعناصري إذا ألغيت؟', faq3a: 'نعم! كل دولة وصورة رمزية وعلم اشتريتهم يبقى لك بشكل دائم بغض النظر عن حالة الاشتراك.', faq4q: 'ما طرق الدفع المقبولة؟', faq4a: 'تُعالج جميع المدفوعات بشكل آمن عبر App Store أو Google Play Billing — لا نحتفظ أبداً بتفاصيل البطاقة مباشرة.', lifetime: 'مدى الحياة', monthly: 'شهري', bestDeal: 'أفضل صفقة', getLifetime: 'احصل على وصول مدى الحياة', getMonthly: 'ابدأ الخطة الشهرية', restore: 'استعادة الشراء', restoring: 'جارٍ الاستعادة…', terms: 'الشروط', privacy: 'الخصوصية', faq: 'الأسئلة الشائعة', welcomeTitle: 'مرحباً، فاتح!', welcomeBody: 'لديك الآن وصول غير محدود. هيا!', failedTitle: 'فشلت عملية الشراء', failedBody: 'حدث خطأ ما. يرجى المحاولة مجدداً.', restoredTitle: 'تمت الاستعادة!', restoredBody: 'تمت استعادة عملية الشراء.', nothingTitle: 'لا شيء للاستعادة', nothingBody: 'لم يُعثر على شراء سابق.', ok: 'حسناً' },
    leaderboard: { title: 'المتصدرون', mostXP: 'أعلى XP مكتسب', mostQuizzes: 'أكثر الاختبارات إنجازاً', mostGold: 'أكثر ذهب مكتسب', mostCorrect: 'أكثر إجابات صحيحة', highestAccuracy: 'أعلى دقة', loading: 'جارٍ التحميل…', error: 'خطأ', rank: '#%{n}', daily: 'يومي', weekly: 'أسبوعي', allTime: 'كل الأوقات', searchPlayers: 'ابحث عن لاعبين…', explorers: '%{n} مستكشف', competingToday: '%{n} يتنافسون اليوم', competingThisWeek: '%{n} يتنافسون هذا الأسبوع', thisWeeksChallenge: 'تحدي هذا الأسبوع:', weeklyChallengeRewards: 'مكافآت التحدي الأسبوعي', resetsIn: 'تُعاد في', updatesIn: 'تُحدَّث في', todaysChallenge: 'تحدي اليوم:', rewards: 'المكافآت', noPlayersFound: 'لم يُعثر على لاعبين لـ"%{query}"', noExplorers: 'لا مستكشفين بعد. كن الأول!', levelShort: 'م %{n}', you: ' (أنت)', awesome: 'رائع!', dailyChallengeRewards: 'مكافآت التحدي اليومي', explorerProfile: 'ملف المستكشف', loadingProfile: 'جارٍ تحميل الملف…', memberSince: 'عضو منذ %{date}', worldDomination: 'الهيمنة العالمية', conquestLabel: '%{pct}% من أراضي الأرض · %{area}M كم²', empireMap: 'خريطة الإمبراطورية', questsCount: 'المهام (%{claimed} / %{total})', inventory: 'المخزون', avatarsCount: 'الصور الرمزية (%{n})', flagsCount: 'الأعلام (%{n})', tapToClose: 'انقر في أي مكان للإغلاق', paidOut: 'تُدفع عندما يصل العد التنازلي إلى الصفر · أفضل 3 بتحدي اليوم', metricXP: 'XP', metricQuizzes: 'اختبارات', metricGold: 'ذهب', metricCorrect: 'صحيح', metricAccuracy: 'دقة', catXP: 'XP', catLand: 'أراضٍ', catQuizzes: 'اختبارات', catAvatars: 'صور رمزية' },
    mythicChest: { header: 'الصندوق الأسطوري', eyebrow: 'أعلى مستوى من الكنوز', title: 'مكافأة جديرة بالأساطير', subtitle: 'كل فتح يمنحك غبار أسطورياً. عشر غبارات تتيح لك اختيار أي مكافأة.', rewardUnlocked: 'تم فتح مكافأة أسطورية', rewardAppliedXp: 'مطبّق فوراً · دون مكافأة ترقية المستوى', rewardPotionStored: '+200% لـ10 اختبارات · مخزون في جرعاتك', rewardAdded: 'تمت الإضافة إلى حسابك فوراً', dustAward: '+1 غبار أسطوري', chestsAvailable: 'الصناديق المتاحة', monthlyOpened: 'صناديق الفاتح الشهرية المفتوحة', dust: 'الغبار الأسطوري', opening: 'جارٍ الفتح…', rewardClaimed: 'تم المطالبة بالمكافأة', openAnother: 'افتح آخر', openChest: 'فتح الصندوق الأسطوري', noChests: 'لا صناديق متاحة', openGuaranteed: '✦ فتح اختيار مضمون', hideRates: 'إخفاء نسب السقوط', viewRates: 'عرض نسب السقوط', dropRatesTitle: 'نسب سقوط الأسطوري', dustGuaranteed: '+1 غبار أسطوري مضمون مع كل صندوق', devPreview: 'معاينة المطور · لا توجد مكافآت ممنوحة', chooseReward: 'اختر أي مكافأة أسطورية', consumeDust: 'سيُستهلك 10 غبار أسطوري.', uniqueAvatars: 'صور رمزية فريدة', accessibility: { rewardReceived: 'تم استلام %{reward}.' }, rewards: { gold: '%{amount} ذهب', xp: '%{amount} XP', xpPotion: 'جرعة XP أسطورية', goldPotion: 'جرعة ذهب أسطورية', avatar: 'صورة رمزية أسطورية' }, dropRates: { gold_25000: '25,000 ذهب', gold_75000: '75,000 ذهب', gold_150000: '150,000 ذهب', xp: '20,000 XP', xp_potion: 'جرعة XP أسطورية · 10 اختبارات', gold_potion: 'جرعة ذهب أسطورية · 10 اختبارات', avatar: 'صورة رمزية أسطورية فريدة' }, avatars: { png_worldbreaker_empress: 'إمبراطورة كسر العالم', png_storm_navigator: 'مبحر العاصفة', png_mapless_heroine: 'البطلة بلا خريطة', png_mapless_hero: 'البطل بلا خريطة', png_longitude_ronin: 'رونين خط الطول', png_meridian_oracle: 'عراف خط الزوال', png_border_phantom: 'شبح الحدود', png_cosmic_pigeon: 'الحمامة الكونية', png_globe_eater: 'آكل الكرة الأرضية', png_conquest_frog: 'ضفدع الفتح' } },
    worldMap: { title: 'خريطة العالم', subtitle: '%{n} دولة لفتحها', loading: 'جارٍ تحميل الدول…', purchaseTitle: 'شراء %{country}؟', purchaseBody: 'افتح %{country} مقابل %{cost} ذهب؟', confirm: 'تأكيد', cancel: 'إلغاء', success: 'تم فتح %{country}!', successTitle: 'مفتوح!', notEnoughGold: 'لا يوجد ذهب كافٍ', notEnoughGoldBody: 'تحتاج %{cost} ذهب لشراء %{country}.', alreadyOwned: 'أنت تمتلك هذه الدولة بالفعل!', error: 'خطأ' },
    quizMenu: { howItWorks: 'كيف يعمل', mapsLeft: 'تبقى %{n} خرائط', trailLocked: 'اختبار المسار مقفل', trailLockedBody: 'أكمل مزيداً من الاختبارات لفتح اختبار المسار.', gauntletLocked: 'الاختبار الكبير مقفل', gauntletLockedBody: 'ارتقِ لمستوى أعلى لفتح الاختبار الكبير.', acquireTickets: 'احصل على تذاكر المليونير', acquireTicketsBody: 'اكسب تذاكر عبر إنجاز المهام.', tickets: '%{n} تذاكر', goldSuffix: 'ذهب', quizLocked: 'الاختبار مقفل', unlockCapitals: 'افتح اختبار العواصم في المتجر.', unlockBorders: 'افتح اختبار الحدود في المتجر.', displayInShop: 'عرض في المتجر', gotIt: 'حسناً', noTicketsBody: 'تحتاج تذكرة واحدة على الأقل للعب اختبار المليونير.\n\nاكسب تذاكر من المكافآت اليومية أو اشترِها من المتجر ← العناصر.', watch: 'شاهد', nextMap: 'الخريطة التالية في %{min} دقيقة', mapsRemaining: 'تبقى %{n} / %{max} خرائط. 1 لكل اختبار.' },
    common: { error: 'خطأ', cancel: 'إلغاء', ok: 'حسناً', loading: 'جارٍ التحميل…', retry: 'إعادة المحاولة' },
    questData: { level_10: { title: 'الصعود الأول', desc: 'ابلغ المستوى 10.' }, level_25: { title: 'مستكشف محنّك', desc: 'ابلغ المستوى 25.' }, level_30: { title: 'تكتيكي متمرس', desc: 'ابلغ المستوى 30.' }, level_50: { title: 'فاتح نخبة', desc: 'ابلغ المستوى 50.' }, level_80: { title: 'قائد أسطوري', desc: 'ابلغ المستوى 80.' }, level_100: { title: 'إله الجغرافيا', desc: 'ابلغ المستوى 100.' }, first_blood: { title: 'أول فتح', desc: 'أضف أول دولة على الخريطة.' }, empire_5: { title: 'إمبراطورية ناشئة', desc: 'أضف 5 دول مختلفة.' }, empire_10: { title: 'طموحات إمبراطورية', desc: 'أضف 10 دول مختلفة.' }, empire_25: { title: 'قوة عالمية', desc: 'أضف 25 دولة مختلفة.' }, empire_50: { title: 'مهيمن عالمي', desc: 'أضف 50 دولة مختلفة.' }, streak_20: { title: 'مدمن GeoConquest', desc: 'سجّل الدخول 20 يوماً متتالياً.' }, area_1m: { title: 'أراضٍ واسعة', desc: 'تحكّم في أكثر من 1M كم مربع.' }, area_10m: { title: 'امتداد قاري', desc: 'تحكّم في أكثر من 10M كم مربع.' }, area_100m: { title: 'سيد الأرض', desc: 'تحكّم في أكثر من 100M كم مربع.' }, conquer_africa: { title: 'سيد إفريقيا', desc: 'امتلك كل دولة في القارة الإفريقية.' }, conquer_europe: { title: 'إمبراطور أوروبا', desc: 'امتلك كل دولة في أوروبا.' }, conquer_asia: { title: 'سلطان آسيا', desc: 'امتلك كل دولة في آسيا.' }, conquer_oceania: { title: 'سيد المحيط الهادئ', desc: 'امتلك كل دولة في أوقيانوسيا.' }, conquer_americas: { title: 'قائد الأمريكتين', desc: 'امتلك كل دولة في الأمريكتين.' }, flag_mastery_30s: { title: 'المحقق السريع', desc: 'أنجز اختبار الأعلام بدقة تجاوز 90% خلال أقل من 30 ثانية.' }, ground_invasion: { title: 'الغزو البري', desc: 'أنجز اختبار العواصم بدقة تجاوز 90% خلال أقل من 30 ثانية.' }, quiz_10: { title: 'مبتدئ الاختبارات', desc: 'أكمل 10 اختبارات من أي نوع.' }, quiz_50: { title: 'محترف الاختبارات', desc: 'أكمل 50 اختباراً من أي نوع.' }, excellence_20: { title: 'عالم العالم', desc: 'احصل على 85% أو أكثر في 20 اختباراً مختلفاً.' }, trail_blazer_50: { title: 'رائد المسار', desc: 'أجب على 30 سؤالاً صحيحاً في جولة واحدة من اختبار المسار.' }, gauntlet_ascendant: { title: 'الصاعد', desc: 'ابلغ المستوى 100 في الاختبار الكبير.' }, perfect_accuracy_15: { title: 'دقة مثالية', desc: 'حقق دقة 100% في 15 اختباراً مختلفاً.' }, game_master: { title: 'سيد اللعبة', desc: 'أكمل اختبار المليونير بشكل مثالي دون استخدام 50/50 أو مساعدة الجمهور أو الاستبدال.' }, daily_champion_5: { title: 'بطل اليوم', desc: 'احتل المركز الأول في التحدي اليومي 5 مرات.' }, avatar_collector_10: { title: 'صائد الصور الرمزية', desc: 'اجمع 10 صور رمزية مختلفة.' }, max_tier_avatar: { title: 'جامع القمة', desc: 'احصل على أعلى مستوى صورة رمزية في أي مجموعة.' }, complete_the_world: { title: 'الهيمنة العالمية', desc: 'امتلك جميع الدول الـ250 في العالم.' }, nightmare_complete: { title: 'نجا من الكابوس', desc: 'أحسنت، فاتح العالم السفلي.' }, true_conqueror: { title: 'لا يوجد سواه.', desc: 'احمل الملك الإلهي الأعلى والملكة الإلهية العليا وعلامة الوحش.' }, never_enough: { title: 'لا يكفي أبداً', desc: 'احمل الملك الإلهي الأعلى والدرع الكوني.' }, level_150: { title: 'العقل الصاعد', desc: 'ابلغ المستوى 150.' }, level_200: { title: 'أسطورة الأطلس', desc: 'ابلغ المستوى 200.' }, level_250: { title: 'السيد الأبدي', desc: 'ابلغ المستوى 250.' }, level_300: { title: 'ما وراء الحجاب', desc: 'ابلغ المستوى 300.' } },
  },
};

// Keep the weekly leaderboard labels localized for every supported language.
Object.assign((translations.es as any).leaderboard, { weekly: 'Semanal', competingThisWeek: '%{n} compitiendo esta semana', thisWeeksChallenge: 'Desafío de esta semana:', weeklyChallengeRewards: 'Recompensas del desafío semanal' });
Object.assign((translations.fr as any).leaderboard, { weekly: 'Hebdomadaire', competingThisWeek: '%{n} en compétition cette semaine', thisWeeksChallenge: 'Défi de cette semaine :', weeklyChallengeRewards: 'Récompenses du défi hebdomadaire' });
Object.assign((translations.hi as any).leaderboard, { weekly: 'साप्ताहिक', competingThisWeek: 'इस सप्ताह %{n} प्रतिस्पर्धी', thisWeeksChallenge: 'इस सप्ताह की चुनौती:', weeklyChallengeRewards: 'साप्ताहिक चुनौती पुरस्कार' });
Object.assign((translations['zh-Hans'] as any).leaderboard, { weekly: '每周', competingThisWeek: '本周有 %{n} 名参赛者', thisWeeksChallenge: '本周挑战：', weeklyChallengeRewards: '每周挑战奖励' });
Object.assign((translations.he as any).leaderboard, { weekly: 'שבועי', competingThisWeek: '%{n} מתחרים השבוע', thisWeeksChallenge: 'אתגר השבוע:', weeklyChallengeRewards: 'פרסי האתגר השבועי' });
Object.assign((translations.ar as any).leaderboard, { weekly: 'أسبوعي', competingThisWeek: '%{n} يتنافسون هذا الأسبوع', thisWeeksChallenge: 'تحدي هذا الأسبوع:', weeklyChallengeRewards: 'مكافآت التحدي الأسبوعي' });

// Mythic Chest copy is supplied for every supported locale; nested reward/avatar
// labels fall back to English when a locale does not provide a specific name.
const ensureLocaleSection = (locale: string, section: string) => {
  const catalog = translations[locale] as any;
  catalog[section] = catalog[section] ?? {};
  return catalog[section];
};

ensureLocaleSection('es', 'mythicChest');
ensureLocaleSection('fr', 'mythicChest');
ensureLocaleSection('hi', 'mythicChest');
ensureLocaleSection('zh-Hans', 'mythicChest');
ensureLocaleSection('he', 'mythicChest');
ensureLocaleSection('ar', 'mythicChest');

Object.assign((translations.es as any).mythicChest, { header: 'COFRE MÍTICO', eyebrow: 'EL NIVEL MÁS ALTO DEL TESORO', title: 'Una recompensa digna de leyendas', subtitle: 'Cada apertura otorga Polvo Mítico. Con diez puedes elegir cualquier recompensa.', rewardUnlocked: 'RECOMPENSA MÍTICA DESBLOQUEADA', chestsAvailable: 'COFRES DISPONIBLES', monthlyOpened: 'Cofres mensuales de Conquistador abiertos', dust: 'POLVO MÍTICO', opening: 'ABRIENDO…', rewardClaimed: 'RECOMPENSA OBTENIDA', openAnother: 'Abrir otro', openChest: 'ABRIR COFRE MÍTICO', noChests: 'NO HAY COFRES DISPONIBLES', dropRatesTitle: 'PROBABILIDADES DEL COFRE MÍTICO', chooseReward: 'Elige cualquier recompensa mítica', consumeDust: 'Se consumirán 10 Polvos Míticos.', uniqueAvatars: 'AVATARES ÚNICOS' });
Object.assign((translations.fr as any).mythicChest, { header: 'COFFRE MYTHIQUE', eyebrow: 'LE PLUS HAUT NIVEAU DU TRÉSOR', title: 'Une récompense digne des légendes', subtitle: "Chaque ouverture offre de la Poussière Mythique. Dix permettent de choisir une récompense.", rewardUnlocked: 'RÉCOMPENSE MYTHIQUE DÉBLOQUÉE', chestsAvailable: 'COFFRES DISPONIBLES', monthlyOpened: 'Coffres mensuels de Conquérant ouverts', dust: 'POUSSIÈRE MYTHIQUE', opening: 'OUVERTURE…', rewardClaimed: 'RÉCOMPENSE OBTENUE', openAnother: 'En ouvrir un autre', openChest: 'OUVRIR LE COFFRE MYTHIQUE', noChests: 'AUCUN COFFRE DISPONIBLE', dropRatesTitle: 'TAUX DU COFFRE MYTHIQUE', chooseReward: 'Choisissez une récompense mythique', consumeDust: '10 poussières mythiques seront consommées.', uniqueAvatars: 'AVATARS UNIQUES' });
Object.assign((translations.hi as any).mythicChest, { header: 'मिथिक चेस्ट', eyebrow: 'खजाने का सर्वोच्च स्तर', title: 'किंवदंतियों के योग्य इनाम', subtitle: 'हर बार खोलने पर मिथिक डस्ट मिलती है। दस डस्ट से कोई भी इनाम चुनें।', rewardUnlocked: 'मिथिक इनाम अनलॉक हुआ', chestsAvailable: 'उपलब्ध चेस्ट', monthlyOpened: 'खोले गए मासिक कॉन्करर चेस्ट', dust: 'मिथिक डस्ट', opening: 'खोला जा रहा है…', rewardClaimed: 'इनाम प्राप्त', openAnother: 'एक और खोलें', openChest: 'मिथिक चेस्ट खोलें', noChests: 'कोई चेस्ट उपलब्ध नहीं', dropRatesTitle: 'मिथिक ड्रॉप रेट', chooseReward: 'कोई भी मिथिक इनाम चुनें', consumeDust: '10 मिथिक डस्ट खर्च होगी।', uniqueAvatars: 'विशिष्ट अवतार' });
Object.assign((translations['zh-Hans'] as any).mythicChest, { header: '神话宝箱', eyebrow: '宝藏的最高等级', title: '配得上传说的奖励', subtitle: '每次开启都会获得神话尘埃。集齐十个即可任选奖励。', rewardUnlocked: '神话奖励已解锁', chestsAvailable: '可用宝箱', monthlyOpened: '已开启的征服者月度宝箱', dust: '神话尘埃', opening: '开启中…', rewardClaimed: '奖励已领取', openAnother: '再开一个', openChest: '开启神话宝箱', noChests: '暂无宝箱', dropRatesTitle: '神话宝箱掉落率', chooseReward: '选择任意神话奖励', consumeDust: '将消耗10个神话尘埃。', uniqueAvatars: '独特头像' });
Object.assign((translations.he as any).mythicChest, {
  header: 'תיבת מית׳יק',
  eyebrow: 'דרגת האוצר הגבוהה ביותר',
  title: 'פרס הראוי לאגדות',
  subtitle: 'כל פתיחה מעניקה אבקת מית׳יק. עם עשר אבקות אפשר לבחור כל פרס.',
  rewardUnlocked: 'פרס מית׳יק נפתח',
  rewardAppliedXp: 'מתווסף מיידית · ללא בונוס זהב מעליית רמה',
  rewardPotionStored: '+200% ל-10 חידונים · נשמר בשיקויים שלך',
  rewardAdded: 'נוסף לחשבונך מיידית',
  dustAward: '+1 אבקת מית׳יק',
  chestsAvailable: 'תיבות זמינות',
  monthlyOpened: 'תיבות כובש חודשיות שנפתחו',
  dust: 'אבקת מית׳יק',
  opening: 'נפתח…',
  rewardClaimed: 'הפרס התקבל',
  openAnother: 'פתח עוד אחד', openChest: 'פתח תיבת מית׳יק',
  noChests: 'אין תיבות זמינות',
  openGuaranteed: '✦ פתח בחירה מובטחת',
  hideRates: 'הסתר סיכויי זכייה',
  viewRates: 'הצג סיכויי זכייה',
  dropRatesTitle: 'סיכויי זכייה מתיבת מית׳יק',
  dustGuaranteed: '+1 אבקת מית׳יק מובטחת בכל תיבה',
  devPreview: 'תצוגת מפתח לתיבה · לא ניתנים פרסים',
  previewRewards: 'תצוגת פרסים',
  hidePreview: 'הסתר תצוגת מפתח',
  chooseReward: 'בחר כל פרס מית׳יק',
  consumeDust: '10 אבקות מית׳יק ייצרכו.',
  uniqueAvatars: 'אווטארים ייחודיים',
  errors: { open: 'לא ניתן לפתוח את תיבת המית׳יק. נסה שוב.', choice: 'לא ניתן לבחור את פרס המית׳יק. נסה שוב.' },
  accessibility: { rewardReceived: '%{reward} התקבל.' },
  rewards: { gold: '%{amount} זהב', xp: '%{amount} XP', xpPotion: 'שיקוי XP מית׳יק', goldPotion: 'שיקוי זהב מית׳יק', avatar: 'אווטאר מית׳יק' },
  dropRates: {
    gold_25000: '25,000 זהב',
    gold_75000: '75,000 זהב',
    gold_150000: '150,000 זהב',
    xp: '20,000 XP',
    xp_potion: 'שיקוי XP מית׳יק · 10 חידונים',
    gold_potion: 'שיקוי זהב מית׳יק · 10 חידונים',
    avatar: 'אווטאר מית׳יק ייחודי',
  },
});
Object.assign((translations.es as any).questData, { game_master: { title: 'Maestro del Juego', desc: 'Completa un Cuestionario Millonario a la perfección sin usar 50/50, Público ni Cambiar.' } });
Object.assign((translations.fr as any).questData, { game_master: { title: 'Maître du jeu', desc: 'Terminez parfaitement un Quiz Millionnaire sans utiliser 50/50, Public ou Changer.' } });
Object.assign((translations.hi as any).questData, { game_master: { title: 'गेम मास्टर', desc: '50/50, दर्शक या बदलें का उपयोग किए बिना करोड़पति क्विज़ पूरा करें।' } });
Object.assign((translations['zh-Hans'] as any).questData, { game_master: { title: '游戏大师', desc: '不使用50/50、观众或换题，完美完成百万富翁测验。' } });
Object.assign((translations.he as any).questData, { game_master: { title: 'מאסטר המשחק', desc: 'השלם חידון מיליונר בצורה מושלמת בלי להשתמש ב־50/50, קהל או החלפה.' } });
// quizCommon extras for all non-English locales
Object.assign((translations.es as any).quizCommon, { stay: 'Quedarse', leaveQuiz: '¿Salir del quiz?', progressLost: 'Se perderá tu progreso.' });
Object.assign((translations.fr as any).quizCommon, { stay: 'Rester', leaveQuiz: 'Quitter le quiz ?', progressLost: 'Votre progression sera perdue.' });
Object.assign((translations.hi as any).quizCommon, { stay: 'रुकें', leaveQuiz: 'क्विज़ छोड़ें?', progressLost: 'आपकी प्रगति खो जाएगी।' });
Object.assign((translations['zh-Hans'] as any).quizCommon, { stay: '留下', leaveQuiz: '退出测验？', progressLost: '你的进度将会丢失。' });
Object.assign((translations.he as any).quizCommon, { stay: 'הישאר', leaveQuiz: 'עזוב את החידון?', progressLost: 'ההתקדמות שלך תאבד.' });
Object.assign((translations.ar as any).quizCommon, { stay: 'ابقَ', leaveQuiz: 'مغادرة الاختبار؟', progressLost: 'ستُفقد تقدمك.' });

// gauntlet.leaveTitle and nightmareQuiz.leaveTitle for all locales
Object.assign((translations.es as any).gauntlet, { leaveTitle: '¿Salir del Desafío?' });
Object.assign((translations.fr as any).gauntlet, { leaveTitle: 'Quitter le Défi ?' });
Object.assign((translations.hi as any).gauntlet, { leaveTitle: 'गॉन्टलेट छोड़ें?' });
Object.assign((translations['zh-Hans'] as any).gauntlet, { leaveTitle: '退出决斗？' });
Object.assign((translations.he as any).gauntlet, { leaveTitle: 'לעזוב את הגאונטלט?' });
Object.assign((translations.ar as any).gauntlet, { leaveTitle: 'مغادرة الاختبار الكبير؟' });
Object.assign((translations.es as any).nightmareQuiz, { leaveTitle: '¿Salir de Pesadilla?' });
Object.assign((translations.fr as any).nightmareQuiz, { leaveTitle: 'Quitter le Cauchemar ?' });
Object.assign((translations.hi as any).nightmareQuiz, { leaveTitle: 'नाइटमेयर छोड़ें?' });
Object.assign((translations['zh-Hans'] as any).nightmareQuiz, { leaveTitle: '退出噩梦？' });
Object.assign((translations.he as any).nightmareQuiz, { leaveTitle: 'לעזוב את הסיוט?' });
Object.assign((translations.ar as any).nightmareQuiz, { leaveTitle: 'مغادرة الكابوس؟' });

// shop extras
Object.assign((translations.es as any).shop, { premiumTreasure: 'TESORO PREMIUM', mythicChestSubtitle: 'Avatares únicos y recompensas raras', mythicAvatarSubtitle: 'Avatares únicos con bonificaciones ocultas', mythicAvatarEmpty: 'Abre Cofres Míticos para descubrir avatares con bonificaciones únicas.' });
Object.assign((translations.fr as any).shop, { premiumTreasure: 'TRÉSOR PREMIUM', mythicChestSubtitle: 'Avatars uniques et récompenses rares', mythicAvatarSubtitle: 'Avatars uniques avec bonus cachés', mythicAvatarEmpty: 'Ouvrez des Coffres Mythiques pour découvrir des avatars avec des bonus uniques.' });
Object.assign((translations.hi as any).shop, { premiumTreasure: 'प्रीमियम खजाना', mythicChestSubtitle: 'अनोखे अवतार और दुर्लभ पुरस्कार', mythicAvatarSubtitle: 'छुपे बोनस वाले अनोखे अवतार', mythicAvatarEmpty: 'अनोखे बोनस वाले अवतार खोजने के लिए मिथिक चेस्ट खोलें।' });
Object.assign((translations['zh-Hans'] as any).shop, { premiumTreasure: '顶级宝藏', mythicChestSubtitle: '独特头像与稀有奖励', mythicAvatarSubtitle: '带有隐藏加成的独特头像', mythicAvatarEmpty: '开启神话宝箱以发现具有独特加成的头像。' });
Object.assign((translations.he as any).shop, { premiumTreasure: 'אוצר פרמיום', mythicChestSubtitle: 'אווטארים ייחודיים ופרסים נדירים', mythicAvatarTitle: '✦ אווטארים מית׳יק', mythicAvatarSubtitle: 'אווטארים ייחודיים עם בונוסים מוסתרים', mythicAvatarEmpty: 'פתח תיבות מית׳יק כדי לגלות אווטארים עם בונוסים ייחודיים.', mythicAvatarBonusHint: '? בונוס', mythicAvatarBonusBadge: '✦ בונוס מית׳יק ייחודי', mythicBonusGold: '+10% זהב שנצבר', mythicBonusXp: '+10% XP שנצבר' });
Object.assign((translations.ar as any).shop, { premiumTreasure: 'كنز بريميوم', mythicChestSubtitle: 'صور رمزية فريدة ومكافآت نادرة', mythicAvatarSubtitle: 'صور رمزية فريدة مع مزايا خفية', mythicAvatarEmpty: 'افتح صناديق أسطورية لاكتشاف صور رمزية مع مزايا فريدة.' });

// results extras
Object.assign((translations.es as any).results, { doubleRewardsTitle: '¿Doble recompensa próximo quiz?', doubleRewardsBody: 'Mira un anuncio para obtener x2 Oro + x2 XP en tu próximo quiz.', watchAdBtn: 'Ver anuncio', notNow: 'Ahora no', boostReady: 'Potenciador listo', boostReadyMsg: 'Las recompensas de tu próximo quiz serán dobles.', adUnavailableTitle: 'Anuncio no disponible', noTicketsPlayMsg: 'Necesitas al menos 1 ticket para volver a jugar.\n\nGana tickets con recompensas diarias o cómpralos en Tienda → Objetos.', ticketCostMsg: 'Costará 1 ticket. Tienes %{n} ticket%{s}.', play: 'Jugar', cancelBtn: 'Cancelar', go: 'Ir', watch: 'Ver' });
Object.assign((translations.fr as any).results, { doubleRewardsTitle: 'Double récompense au prochain quiz ?', doubleRewardsBody: 'Regardez une pub pour x2 Or + x2 XP à votre prochain quiz.', watchAdBtn: 'Voir la pub', notNow: 'Pas maintenant', boostReady: 'Bonus prêt', boostReadyMsg: 'Les récompenses de votre prochain quiz seront doublées.', adUnavailableTitle: 'Pub non disponible', noTicketsPlayMsg: 'Vous avez besoin d\'au moins 1 ticket pour rejouer.\n\nGagnez des tickets via les récompenses quotidiennes ou achetez-les en Boutique → Objets.', ticketCostMsg: 'Coûtera 1 ticket. Vous avez %{n} ticket%{s}.', play: 'Jouer', cancelBtn: 'Annuler', go: 'Aller', watch: 'Regarder' });
Object.assign((translations.hi as any).results, { doubleRewardsTitle: 'अगले क्विज़ में दोगुनी पुरस्कार?', doubleRewardsBody: 'अगले क्विज़ में x2 गोल्ड + x2 XP के लिए एक विज्ञापन देखें।', watchAdBtn: 'विज्ञापन देखें', notNow: 'अभी नहीं', boostReady: 'बूस्ट तैयार', boostReadyMsg: 'आपके अगले क्विज़ की पुरस्कारें दोगुनी होंगी।', adUnavailableTitle: 'विज्ञापन उपलब्ध नहीं', noTicketsPlayMsg: 'दोबारा खेलने के लिए कम से कम 1 टिकट चाहिए।\n\nदैनिक पुरस्कारों से टिकट कमाएं या Shop → Items से खरीदें।', ticketCostMsg: '1 टिकट लगेगा। आपके पास %{n} टिकट%{s} हैं।', play: 'खेलें', cancelBtn: 'रद्द करें', go: 'जाएं', watch: 'देखें' });
Object.assign((translations['zh-Hans'] as any).results, { doubleRewardsTitle: '下一题测验双倍奖励？', doubleRewardsBody: '观看广告，下次测验获得 x2 金币 + x2 XP。', watchAdBtn: '看广告', notNow: '暂不', boostReady: '加速已就绪', boostReadyMsg: '你的下次测验奖励将翻倍。', adUnavailableTitle: '广告不可用', noTicketsPlayMsg: '再次游玩至少需要 1 张券。\n\n从每日奖励获取券或在商店 → 物品中购买。', ticketCostMsg: '将花费 1 张券。你有 %{n} 张券。', play: '游玩', cancelBtn: '取消', go: '前往', watch: '观看' });
Object.assign((translations.he as any).results, { doubleRewardsTitle: 'פרסים כפולים בחידון הבא?', doubleRewardsBody: 'צפה במודעה עכשיו לקבלת x2 זהב + x2 XP בחידון הבא.', watchAdBtn: 'צפה במודעה', notNow: 'לא עכשיו', boostReady: 'בוסט מוכן', boostReadyMsg: 'פרסי החידון הבא שלך יוכפלו.', adUnavailableTitle: 'מודעה לא זמינה', noTicketsPlayMsg: 'אתה צריך לפחות כרטיס 1 כדי לשחק שוב.\n\nהרווח כרטיסים מפרסים יומיים או קנה בחנות ← פריטים.', ticketCostMsg: 'עלות: 1 כרטיס. יש לך %{n} כרטיס%{s}.', play: 'שחק', cancelBtn: 'ביטול', go: 'לך', watch: 'צפה' });
Object.assign((translations.ar as any).results, { doubleRewardsTitle: 'مكافآت مضاعفة في الاختبار التالي؟', doubleRewardsBody: 'شاهد إعلاناً الآن للحصول على x2 ذهب + x2 XP في اختبارك التالي.', watchAdBtn: 'شاهد الإعلان', notNow: 'ليس الآن', boostReady: 'التعزيز جاهز', boostReadyMsg: 'ستُضاعف مكافآت اختبارك التالي.', adUnavailableTitle: 'الإعلان غير متاح', noTicketsPlayMsg: 'تحتاج تذكرة واحدة على الأقل للعب مجدداً.\n\nاكسب تذاكر من المكافآت اليومية أو اشترِها من المتجر ← العناصر.', ticketCostMsg: 'سيُكلّف تذكرة واحدة. لديك %{n} تذكرة%{s}.', play: 'العب', cancelBtn: 'إلغاء', go: 'اذهب', watch: 'شاهد' });

// leaderboard rank strings
Object.assign((translations.es as any).leaderboard, { toppedYesterday: '¡Encabezaste el marcador de ayer!', finishedYesterday: '¡Terminaste #%{rank} en el marcador de ayer!', rankPlace: '¡Puesto #%{rank}!' });
Object.assign((translations.fr as any).leaderboard, { toppedYesterday: 'Vous avez dominé le classement d\'hier !', finishedYesterday: 'Vous avez terminé #%{rank} au classement d\'hier !', rankPlace: 'Place #%{rank} !' });
Object.assign((translations.hi as any).leaderboard, { toppedYesterday: 'आपने कल का लीडरबोर्ड टॉप किया!', finishedYesterday: 'आप कल के लीडरबोर्ड पर #%{rank} रहे!', rankPlace: '#%{rank} स्थान!' });
Object.assign((translations['zh-Hans'] as any).leaderboard, { toppedYesterday: '你昨天登顶排行榜！', finishedYesterday: '你昨天在排行榜上排名第 #%{rank}！', rankPlace: '第 #%{rank} 名！' });
Object.assign((translations.he as any).leaderboard, { toppedYesterday: 'הובלת את הלוח של אתמול!', finishedYesterday: 'סיימת במקום #%{rank} בלוח של אתמול!', rankPlace: 'מקום #%{rank}!' });
Object.assign((translations.ar as any).leaderboard, { toppedYesterday: 'تصدّرت لوحة المتصدرين الأمس!', finishedYesterday: 'أنهيت في المرتبة #%{rank} على لوحة المتصدرين الأمس!', rankPlace: 'المرتبة #%{rank}!' });

// quizMenu extras
Object.assign((translations.es as any).quizMenu, { endgame: 'FIN DEL JUEGO', acquireTicketsModalTitle: 'Conseguir Tickets de Millonario', oneTicketLabel: '1 Ticket', fiveTicketsLabel: '5 Tickets', adTicketLabel: '1 Anuncio = 1 Ticket', watchBtn: 'Ver', cancelBtn: 'Cancelar', byAccuracy: 'según precisión' });
Object.assign((translations.fr as any).quizMenu, { endgame: 'FIN DE JEU', acquireTicketsModalTitle: 'Acquérir des Tickets Millionnaire', oneTicketLabel: '1 Ticket', fiveTicketsLabel: '5 Tickets', adTicketLabel: '1 Pub = 1 Ticket', watchBtn: 'Regarder', cancelBtn: 'Annuler', byAccuracy: 'selon précision' });
Object.assign((translations.hi as any).quizMenu, { endgame: 'एंडगेम', acquireTicketsModalTitle: 'मिलियनेयर टिकट प्राप्त करें', oneTicketLabel: '1 टिकट', fiveTicketsLabel: '5 टिकट', adTicketLabel: '1 विज्ञापन = 1 टिकट', watchBtn: 'देखें', cancelBtn: 'रद्द करें', byAccuracy: 'सटीकता के अनुसार' });
Object.assign((translations['zh-Hans'] as any).quizMenu, { endgame: '终局', acquireTicketsModalTitle: '获取百万富翁券', oneTicketLabel: '1 张券', fiveTicketsLabel: '5 张券', adTicketLabel: '1 广告 = 1 张券', watchBtn: '观看', cancelBtn: '取消', byAccuracy: '按准确度' });
Object.assign((translations.he as any).quizMenu, { endgame: 'סיום המשחק', acquireTicketsModalTitle: 'רכישת כרטיסי מיליונר', oneTicketLabel: 'כרטיס 1', fiveTicketsLabel: '5 כרטיסים', adTicketLabel: 'מודעה 1 = כרטיס 1', watchBtn: 'צפה', cancelBtn: 'ביטול', perCorrect: 'על כל תשובה נכונה', byAccuracy: 'לפי דיוק', maxPrize: 'הפרס הגדול', repeatReward: 'פרס חוזר', oneTimeReward: 'פרס חד פעמי' });
Object.assign((translations.ar as any).quizMenu, { endgame: 'نهاية اللعبة', acquireTicketsModalTitle: 'الحصول على تذاكر المليونير', oneTicketLabel: 'تذكرة واحدة', fiveTicketsLabel: '5 تذاكر', adTicketLabel: 'إعلان 1 = تذكرة 1', watchBtn: 'شاهد', cancelBtn: 'إلغاء', byAccuracy: 'حسب الدقة' });

// dailyChest section for all locales
const _dcEs = { hubTitle: 'Cofre diario', tapToRetry: 'Reintentar', loading: 'Cargando…', readyToOpen: 'Listo para abrir', claimedToday: 'Reclamado hoy', potions: 'Pociones', active: 'ACTIVO', eyebrow: 'TESORO DIARIO', yoursToKeep: 'Tuyo para siempre.', chestUpgraded: 'COFRE MEJORADO', maxTier: 'Nivel máximo alcanzado', daysToUpgrade: '%{n} día%{day} más para %{tier}', rules: 'Falta un día: baja un nivel. Reinicio: 00:00 UTC.', letsPlay: '¡A jugar!', opening: 'Abriendo…', openChest: 'Abrir cofre', comeBackTomorrow: 'Vuelve mañana', retry: 'Reintentar', viewOdds: 'Recompensas y probabilidades', hideOdds: 'Ocultar recompensas', oneRewardPerChest: 'Exactamente una recompensa por cofre', randomAvatar: 'Avatar aleatorio', goldAmount: '%{n} oro', ticketsAmount: '%{n} billetes', potionWithDuration: '1 %{name} · %{n} quizzes', conquerorNote: 'Conquistador ×3 incluido en cantidades de oro y billetes.', potionNote: 'Las pociones añaden 50% de ganancias base. Actívalas desde Pociones.', avatarCollectionTitle: 'Colección de avatares · %{n} restantes', avatarUnlockNote: 'Avatares sin poseer tienen igual probabilidad. Si todos están obtenidos, recibes %{n} oro.', yourPotions: 'TUS POCIONES', pickYourBoost: 'Elige tu impulso.', potionStackNote: 'Activa una poción antes de jugar. Cada quiz completado usa una carga.', emptyPotions: 'Aún no tienes pociones.', use: 'Usar', activateLabel: 'Activo', potionActiveStatus: '%{name} activo · +%{boost}% · %{n} quizzes restantes', rewardPotion: '+%{boost}% por %{n} quizzes. Guardado en Pociones.', rewardAvatar: '¡Desbloqueado! Equípalo en Tienda → Poseídos.', rewardDuplicate: 'Colección completa — oro entregado.', rewardBalance: 'Añadido a tu balance.' };
const _dcFr = { hubTitle: 'Coffre quotidien', tapToRetry: 'Appuyer pour réessayer', loading: 'Chargement…', readyToOpen: 'Prêt à ouvrir', claimedToday: 'Réclamé aujourd\'hui', potions: 'Potions', active: 'ACTIF', eyebrow: 'TRÉSOR QUOTIDIEN', yoursToKeep: 'À vous pour toujours.', chestUpgraded: 'COFFRE AMÉLIORÉ', maxTier: 'Niveau maximal atteint', daysToUpgrade: '%{n} jour%{day} de plus pour %{tier}', rules: 'Manquer un jour : perdre un niveau. Réinitialisation : 00:00 UTC.', letsPlay: 'Jouons !', opening: 'Ouverture…', openChest: 'Ouvrir le coffre', comeBackTomorrow: 'Revenez demain', retry: 'Réessayer', viewOdds: 'Récompenses et taux de drop', hideOdds: 'Masquer les récompenses', oneRewardPerChest: 'Exactement une récompense par coffre', randomAvatar: 'Avatar aléatoire', goldAmount: '%{n} or', ticketsAmount: '%{n} billets', potionWithDuration: '1 %{name} · %{n} quiz', conquerorNote: 'Conquérant ×3 inclus dans les montants d\'or et de billets.', potionNote: 'Les potions ajoutent 50% des gains de base. Activez-les depuis Potions.', avatarCollectionTitle: 'Collection d\'avatars · %{n} restants', avatarUnlockNote: 'Avatars non possédés ont des chances égales. Si tous possédés, recevez %{n} or.', yourPotions: 'VOS POTIONS', pickYourBoost: 'Choisissez votre bonus.', potionStackNote: 'Activez une potion avant un quiz. Chaque quiz terminé utilise une charge.', emptyPotions: 'Aucune potion pour le moment.', use: 'Utiliser', activateLabel: 'Actif', potionActiveStatus: '%{name} actif · +%{boost}% · %{n} quiz restants', rewardPotion: '+%{boost}% pour %{n} quiz. Enregistré dans Potions.', rewardAvatar: 'Débloqué ! Équipez-le dans Boutique → Possédés.', rewardDuplicate: 'Collection complète — or attribué.', rewardBalance: 'Ajouté à votre solde.' };
const _dcHi = { hubTitle: 'दैनिक संदूक', tapToRetry: 'पुनः प्रयास करें', loading: 'लोड हो रहा है…', readyToOpen: 'खोलने के लिए तैयार', claimedToday: 'आज लिया गया', potions: 'पोशन', active: 'सक्रिय', eyebrow: 'दैनिक खजाना', yoursToKeep: 'आपका है।', chestUpgraded: 'संदूक अपग्रेड', maxTier: 'अधिकतम स्तर पर पहुंचे', daysToUpgrade: '%{n} और दिन %{tier} के लिए', rules: 'एक दिन चूके: एक स्तर नीचे। रीसेट: 00:00 UTC।', letsPlay: 'खेलते हैं!', opening: 'खुल रहा है…', openChest: 'संदूक खोलें', comeBackTomorrow: 'कल वापस आएं', retry: 'पुनः प्रयास', viewOdds: 'पुरस्कार और दरें', hideOdds: 'पुरस्कार छुपाएं', oneRewardPerChest: 'प्रति संदूक एक पुरस्कार', randomAvatar: 'यादृच्छिक अवतार', goldAmount: '%{n} सोना', ticketsAmount: '%{n} टिकट', potionWithDuration: '1 %{name} · %{n} क्विज़', conquerorNote: 'कॉन्करर ×3 सोने और टिकटों में शामिल है।', potionNote: 'पोशन आधार कमाई में 50% जोड़ते हैं। पोशन से सक्रिय करें।', avatarCollectionTitle: 'अवतार संग्रह · %{n} बचे', avatarUnlockNote: 'बिना प्राप्त अवतारों को समान मौका। सभी प्राप्त होने पर %{n} सोना मिलेगा।', yourPotions: 'आपके पोशन', pickYourBoost: 'अपना बूस्ट चुनें।', potionStackNote: 'क्विज़ से पहले पोशन सक्रिय करें। हर पूरा क्विज़ एक चार्ज इस्तेमाल करता है।', emptyPotions: 'अभी कोई पोशन नहीं।', use: 'उपयोग', activateLabel: 'सक्रिय', potionActiveStatus: '%{name} सक्रिय · +%{boost}% · %{n} क्विज़ बचे', rewardPotion: '+%{boost}% %{n} क्विज़ के लिए। पोशन में सहेजा।', rewardAvatar: 'अनलॉक! Shop → Owned में लगाएं।', rewardDuplicate: 'संग्रह पूर्ण — सोना दिया गया।', rewardBalance: 'आपके बैलेंस में जोड़ा गया।' };
const _dcZh = { hubTitle: '每日宝箱', tapToRetry: '点击重试', loading: '加载中…', readyToOpen: '可以开启', claimedToday: '今日已领取', potions: '药水', active: '激活中', eyebrow: '每日宝藏', yoursToKeep: '归你所有。', chestUpgraded: '宝箱已升级', maxTier: '已达到最高宝箱等级', daysToUpgrade: '再 %{n} 天到 %{tier}', rules: '缺席一天：降一级。重置时间：00:00 UTC。', letsPlay: '开始游戏！', opening: '开启中…', openChest: '开启宝箱', comeBackTomorrow: '明天再来', retry: '重试', viewOdds: '奖励与掉落率', hideOdds: '隐藏奖励与掉落率', oneRewardPerChest: '每个宝箱恰好一个奖励', randomAvatar: '随机头像', goldAmount: '%{n} 金币', ticketsAmount: '%{n} 券', potionWithDuration: '1 %{name} · %{n} 次测验', conquerorNote: '征服者 ×3 已含在金币和券数量中。', potionNote: '药水增加基础收益50%。从药水处激活。', avatarCollectionTitle: '头像收集 · 剩余 %{n}', avatarUnlockNote: '未拥有的头像机会均等。全部拥有后获得 %{n} 金币。', yourPotions: '我的药水', pickYourBoost: '选择你的加成。', potionStackNote: '测验前激活药水。每完成一次测验消耗一次。', emptyPotions: '暂无药水。', use: '使用', activateLabel: '使用中', potionActiveStatus: '%{name} 激活中 · +%{boost}% · 剩余 %{n} 次测验', rewardPotion: '+%{boost}% 共 %{n} 次测验。已存入药水。', rewardAvatar: '已解锁！在商店→已拥有中装备。', rewardDuplicate: '头像收集完成 — 改为赠送金币。', rewardBalance: '已添加到你的余额。' };
const _dcHe = { hubTitle: 'תיבה יומית', tapToRetry: 'לחץ לניסיון חוזר', loading: 'טוען…', readyToOpen: 'מוכנה לפתיחה', claimedToday: 'נתבעה היום', potions: 'שיקויים', active: 'פעיל', eyebrow: 'אוצר יומי', yoursToKeep: 'שלך לתמיד.', revealedSubtitle: 'תיבה אחת. פרס חדש אחד.', previewSubtitle: 'תצוגת מפתח · לא ניתנים פרסים.', availableSubtitle: 'אוצר קטן להרפתקה של היום.', nextSubtitle: 'האוצר הבא שלך יגיע ב-00:00 UTC.', chestUpgraded: 'תיבה שודרגה', maxTier: 'הגעת לדרגת התיבה המקסימלית', daysToUpgrade: 'עוד %{n} ימים ל%{tier}', rules: 'פספסת יום: דרגה אחת למטה. איפוס: 00:00 UTC.', letsPlay: 'בואו נשחק!', opening: 'נפתח…', openChest: 'פתח תיבה', comeBackTomorrow: 'חזור מחר', retry: 'נסה שוב', viewOdds: 'הצג פרסים ואחוזים', hideOdds: 'הסתר פרסים ואחוזים', oneRewardPerChest: 'פרס אחד בדיוק לתיבה', randomAvatar: 'אווטאר אקראי', goldAmount: '%{n} זהב', ticketsAmount: '%{n} כרטיסים', potionWithDuration: '1 %{name} · %{n} חידונים', conquerorNote: 'כובש ×3 כלול בכמויות הזהב והכרטיסים.', potionNote: 'שיקויים מוסיפים 50% מרווחי הבסיס. הפעל אותם מתוך השיקויים.', avatarCollectionTitle: 'אוסף אווטארים · נותרו %{n}', avatarUnlockNote: 'לאווטארים שאינם ברשותך יש סיכויים שווים. כאשר כולם ברשותך, מקבלים %{n} זהב.', yourPotions: 'השיקויים שלך', pickYourBoost: 'בחר את הבוסט שלך.', potionStackNote: 'הפעל שיקוי לפני חידון. כל חידון שהושלם משתמש בטעינה אחת.', emptyPotions: 'אין עדיין שיקויים.', use: 'השתמש', activateLabel: 'פעיל', potionActiveStatus: '%{name} פעיל · +%{boost}% · נותרו %{n} חידונים', rewardPotion: '+%{boost}% ל%{n} חידונים. נשמר בשיקויים.', rewardAvatar: 'נפתח! צייד בחנות ← ברשותי.', rewardDuplicate: 'האוסף הושלם — ניתן זהב במקום.', rewardBalance: 'נוסף לחשבונך.', chestLabel: 'תיבת %{tier}', previewChest: 'תצוגת תיבה', quizCount: '%{n} חידונים', tiers: { Wooden: 'עץ', Bronze: 'ברונזה', Silver: 'כסף', Gold: 'זהב', Royal: 'מלכותית', Legendary: 'אגדית' }, rewardNames: { gold: 'זהב', tickets: 'כרטיסים', xp_potion: 'שיקוי XP', gold_potion: 'שיקוי זהב', avatar: 'אווטאר חדש' } };
const _dcAr = { hubTitle: 'الصندوق اليومي', tapToRetry: 'انقر لإعادة المحاولة', loading: 'جارٍ التحميل…', readyToOpen: 'جاهز للفتح', claimedToday: 'تم المطالبة اليوم', potions: 'الجرعات', active: 'نشطة', eyebrow: 'الكنز اليومي', yoursToKeep: 'لك إلى الأبد.', chestUpgraded: 'تمت ترقية الصندوق', maxTier: 'وصلت إلى الحد الأقصى', daysToUpgrade: '%{n} يوم%{day} أخرى إلى %{tier}', rules: 'فاتك يوم: انخفض مستوى. الإعادة: 00:00 UTC.', letsPlay: 'هيا نلعب!', opening: 'جارٍ الفتح…', openChest: 'افتح الصندوق', comeBackTomorrow: 'عد غداً', retry: 'أعد المحاولة', viewOdds: 'المكافآت ونسب السقوط', hideOdds: 'إخفاء المكافآت والنسب', oneRewardPerChest: 'مكافأة واحدة بالضبط لكل صندوق', randomAvatar: 'صورة رمزية عشوائية', goldAmount: '%{n} ذهب', ticketsAmount: '%{n} تذاكر', potionWithDuration: '1 %{name} · %{n} اختبارات', conquerorNote: 'الفاتح ×3 مدرج في كميات الذهب والتذاكر.', potionNote: 'الجرعات تضيف 50% من الأرباح الأساسية. فعّلها من الجرعات.', avatarCollectionTitle: 'مجموعة الصور الرمزية · %{n} متبقية', avatarUnlockNote: 'الصور الرمزية غير المملوكة لها فرص متساوية. عند امتلاك الجميع، تحصل على %{n} ذهب.', yourPotions: 'جرعاتك', pickYourBoost: 'اختر تعزيزك.', potionStackNote: 'فعّل جرعة قبل الاختبار. كل اختبار مكتمل يستخدم شحنة واحدة.', emptyPotions: 'لا توجد جرعات بعد.', use: 'استخدم', activateLabel: 'نشطة', potionActiveStatus: '%{name} نشطة · +%{boost}% · %{n} اختبارات متبقية', rewardPotion: '+%{boost}% لـ%{n} اختبار مكتمل. محفوظ في الجرعات.', rewardAvatar: 'تم الفتح! جهّزه من المتجر ← المملوكة.', rewardDuplicate: 'المجموعة مكتملة — تم منح ذهب عوضاً.', rewardBalance: 'تمت الإضافة إلى رصيدك.' };
const _ensureSection = (locale: string, section: string, data: object) => { const c = translations[locale] as any; c[section] = c[section] ?? {}; Object.assign(c[section], data); };
_ensureSection('es', 'dailyChest', _dcEs);
_ensureSection('fr', 'dailyChest', _dcFr);
_ensureSection('hi', 'dailyChest', _dcHi);
_ensureSection('zh-Hans', 'dailyChest', _dcZh);
_ensureSection('he', 'dailyChest', _dcHe);
_ensureSection('ar', 'dailyChest', _dcAr);

Object.assign((translations.ar as any).mythicChest, { header: 'الصندوق الأسطوري', eyebrow: 'أعلى مستوى من الكنوز', title: 'مكافأة جديرة بالأساطير', subtitle: 'كل فتح يمنحك غبار أسطورياً. عشر غبارات تتيح لك اختيار أي مكافأة.', rewardUnlocked: 'تم فتح مكافأة أسطورية', chestsAvailable: 'الصناديق المتاحة', monthlyOpened: 'صناديق الفاتح الشهرية المفتوحة', dust: 'الغبار الأسطوري', opening: 'جارٍ الفتح…', rewardClaimed: 'تم المطالبة بالمكافأة', openAnother: 'افتح آخر', openChest: 'فتح الصندوق الأسطوري', noChests: 'لا صناديق متاحة', dropRatesTitle: 'نسب سقوط الأسطوري', chooseReward: 'اختر أي مكافأة أسطورية', consumeDust: 'سيُستهلك 10 غبار أسطوري.', uniqueAvatars: 'صور رمزية فريدة' });

Object.assign((translations.es as any).nav, { nightmareQuiz: 'La Pesadilla' });
Object.assign((translations.fr as any).nav, { nightmareQuiz: 'Le Cauchemar' });
Object.assign((translations.hi as any).nav, { nightmareQuiz: 'दुःस्वप्न' });
Object.assign((translations['zh-Hans'] as any).nav, { nightmareQuiz: '噩梦' });
Object.assign((translations.he as any).nav, { nightmareQuiz: 'הסיוט' });
Object.assign((translations.ar as any).nav, { nightmareQuiz: 'الكابوس' });

Object.assign((translations.es as any).mythicChest, { hidePreview: 'Ocultar vista previa de desarrollador', previewRewards: 'Vista previa de recompensas', errors: { open: 'No se pudo abrir el cofre mítico. Inténtalo de nuevo.', choice: 'No se pudo elegir la recompensa mítica. Inténtalo de nuevo.' } });
Object.assign((translations.fr as any).mythicChest, { hidePreview: 'Masquer l’aperçu développeur', previewRewards: 'Aperçu des récompenses', errors: { open: 'Impossible d’ouvrir le coffre mythique. Veuillez réessayer.', choice: 'Impossible de choisir la récompense mythique. Veuillez réessayer.' } });
Object.assign((translations.hi as any).mythicChest, { hidePreview: 'डेवलपर पूर्वावलोकन छिपाएँ', previewRewards: 'इनाम पूर्वावलोकन', errors: { open: 'मिथिक चेस्ट नहीं खुल सका। कृपया फिर कोशिश करें।', choice: 'मिथिक इनाम नहीं चुना जा सका। कृपया फिर कोशिश करें।' } });
Object.assign((translations['zh-Hans'] as any).mythicChest, { hidePreview: '隐藏开发者预览', previewRewards: '预览奖励', errors: { open: '无法开启神话宝箱。请重试。', choice: '无法选择神话奖励。请重试。' } });
Object.assign((translations.ar as any).mythicChest, { hidePreview: 'إخفاء معاينة المطور', previewRewards: 'معاينة المكافآت', errors: { open: 'تعذر فتح الصندوق الأسطوري. حاول مرة أخرى.', choice: 'تعذر اختيار المكافأة الأسطورية. حاول مرة أخرى.' } });

Object.assign((translations.es as any).dailyChest, { revealedSubtitle: 'Un cofre. Una recompensa nueva.', previewSubtitle: 'Vista de desarrollador · no se otorgan recompensas.', availableSubtitle: 'Un pequeño tesoro para la aventura de hoy.', nextSubtitle: 'Tu próximo tesoro llega a las 00:00 UTC.', chestLabel: 'Cofre %{tier}', previewChest: 'Vista previa del cofre', quizCount: '%{n} cuestionarios', tiers: { Wooden: 'Madera', Bronze: 'Bronce', Silver: 'Plata', Gold: 'Oro', Royal: 'Real', Legendary: 'Legendario' }, rewardNames: { gold: 'Oro', tickets: 'Boletos', xp_potion: 'Poción de XP', gold_potion: 'Poción de oro', avatar: 'Avatar nuevo' } });
Object.assign((translations.fr as any).dailyChest, { revealedSubtitle: 'Un coffre. Une nouvelle récompense.', previewSubtitle: 'Aperçu développeur · aucune récompense accordée.', availableSubtitle: 'Un petit trésor pour l’aventure du jour.', nextSubtitle: 'Votre prochain trésor arrive à 00:00 UTC.', chestLabel: 'Coffre %{tier}', previewChest: 'Aperçu du coffre', quizCount: '%{n} quiz', tiers: { Wooden: 'Bois', Bronze: 'Bronze', Silver: 'Argent', Gold: 'Or', Royal: 'Royal', Legendary: 'Légendaire' }, rewardNames: { gold: 'Or', tickets: 'Tickets', xp_potion: 'Potion XP', gold_potion: 'Potion d’or', avatar: 'Nouvel avatar' } });
Object.assign((translations.hi as any).dailyChest, { revealedSubtitle: 'एक संदूक। एक नया इनाम।', previewSubtitle: 'डेवलपर पूर्वावलोकन · कोई इनाम नहीं दिया जाएगा।', availableSubtitle: 'आज की यात्रा के लिए छोटा खजाना।', nextSubtitle: 'आपका अगला खजाना 00:00 UTC पर आएगा।', chestLabel: '%{tier} संदूक', previewChest: 'संदूक पूर्वावलोकन', quizCount: '%{n} क्विज़', tiers: { Wooden: 'लकड़ी', Bronze: 'कांस्य', Silver: 'चांदी', Gold: 'सोना', Royal: 'रॉयल', Legendary: 'लेजेंडरी' }, rewardNames: { gold: 'सोना', tickets: 'टिकट', xp_potion: 'XP पोशन', gold_potion: 'गोल्ड पोशन', avatar: 'नया अवतार' } });
Object.assign((translations['zh-Hans'] as any).dailyChest, { revealedSubtitle: '一个宝箱。一个新奖励。', previewSubtitle: '开发者预览 · 不会发放奖励。', availableSubtitle: '今日冒险的小宝藏。', nextSubtitle: '你的下一个宝藏将在 00:00 UTC 到来。', chestLabel: '%{tier}宝箱', previewChest: '宝箱预览', quizCount: '%{n} 次测验', tiers: { Wooden: '木质', Bronze: '青铜', Silver: '白银', Gold: '黄金', Royal: '皇家', Legendary: '传奇' }, rewardNames: { gold: '金币', tickets: '票券', xp_potion: 'XP 药水', gold_potion: '金币药水', avatar: '新头像' } });
Object.assign((translations.ar as any).dailyChest, { revealedSubtitle: 'صندوق واحد. مكافأة جديدة واحدة.', previewSubtitle: 'معاينة المطور · لا تُمنح مكافآت.', availableSubtitle: 'كنز صغير لمغامرة اليوم.', nextSubtitle: 'سيصل كنزك التالي في 00:00 UTC.', chestLabel: 'صندوق %{tier}', previewChest: 'معاينة الصندوق', quizCount: '%{n} اختبارات', tiers: { Wooden: 'خشبي', Bronze: 'برونزي', Silver: 'فضي', Gold: 'ذهبي', Royal: 'ملكي', Legendary: 'أسطوري' }, rewardNames: { gold: 'ذهب', tickets: 'تذاكر', xp_potion: 'جرعة XP', gold_potion: 'جرعة ذهب', avatar: 'صورة رمزية جديدة' } });

Object.assign((translations.es as any).quizMenu, { perCorrect: 'por acierto', maxPrize: 'premio máximo', repeatReward: 'recompensa repetible', oneTimeReward: 'recompensa única' });
Object.assign((translations.fr as any).quizMenu, { perCorrect: 'par bonne réponse', maxPrize: 'prix maximum', repeatReward: 'récompense répétable', oneTimeReward: 'récompense unique' });
Object.assign((translations.hi as any).quizMenu, { perCorrect: 'प्रति सही उत्तर', maxPrize: 'अधिकतम इनाम', repeatReward: 'दोहराया इनाम', oneTimeReward: 'एक बार का इनाम' });
Object.assign((translations['zh-Hans'] as any).quizMenu, { perCorrect: '每答对一题', maxPrize: '最高奖励', repeatReward: '重复奖励', oneTimeReward: '一次性奖励' });
Object.assign((translations.ar as any).quizMenu, { perCorrect: 'لكل إجابة صحيحة', maxPrize: 'الجائزة الكبرى', repeatReward: 'مكافأة متكررة', oneTimeReward: 'مكافأة لمرة واحدة' });

Object.assign((translations.es as any).shop, { mythicAvatarTitle: 'Avatares míticos', mythicAvatarBonusHint: 'Los avatares míticos tienen bonificaciones únicas.', mythicAvatarBonusBadge: 'Bonificación mítica', mythicBonusGold: '+5% de oro en cuestionarios', mythicBonusXp: '+5% de XP en cuestionarios' });
Object.assign((translations.fr as any).shop, { mythicAvatarTitle: 'Avatars mythiques', mythicAvatarBonusHint: 'Les avatars mythiques ont des bonus uniques.', mythicAvatarBonusBadge: 'Bonus mythique', mythicBonusGold: '+5% d’or dans les quiz', mythicBonusXp: '+5% d’XP dans les quiz' });
Object.assign((translations.hi as any).shop, { mythicAvatarTitle: 'मिथिक अवतार', mythicAvatarBonusHint: 'मिथिक अवतारों में खास बोनस होते हैं।', mythicAvatarBonusBadge: 'मिथिक बोनस', mythicBonusGold: 'क्विज़ में +5% सोना', mythicBonusXp: 'क्विज़ में +5% XP' });
Object.assign((translations['zh-Hans'] as any).shop, { mythicAvatarTitle: '神话头像', mythicAvatarBonusHint: '神话头像拥有独特加成。', mythicAvatarBonusBadge: '神话加成', mythicBonusGold: '测验金币 +5%', mythicBonusXp: '测验 XP +5%' });
Object.assign((translations.ar as any).shop, { mythicAvatarTitle: 'صور رمزية أسطورية', mythicAvatarBonusHint: 'للصور الرمزية الأسطورية مكافآت فريدة.', mythicAvatarBonusBadge: 'مكافأة أسطورية', mythicBonusGold: '+5% ذهب في الاختبارات', mythicBonusXp: '+5% XP في الاختبارات' });

const _mythicEs = { rewardAppliedXp: 'Aplicado al instante · sin bonificación de oro por subir de nivel', rewardPotionStored: '+200% durante 10 cuestionarios · guardado en tus Pociones', rewardAdded: 'Añadido a tu cuenta al instante', dustAward: '+1 Polvo mítico', openGuaranteed: '✦ ABRIR ELECCIÓN GARANTIZADA', hideRates: 'OCULTAR TASAS', viewRates: 'VER TASAS', dustGuaranteed: '+1 Polvo mítico garantizado con cada cofre', devPreview: 'Vista de desarrollador del cofre · no se otorgan recompensas', accessibility: { rewardReceived: '%{reward} recibido.' }, rewards: { gold: '%{amount} oro', xp: '%{amount} XP', xpPotion: 'Poción de XP mítica', goldPotion: 'Poción de oro mítica', avatar: 'Avatar mítico' }, dropRates: { gold_25000: '25,000 oro', gold_75000: '75,000 oro', gold_150000: '150,000 oro', xp: '20,000 XP', xp_potion: 'Poción de XP mítica · 10 cuestionarios', gold_potion: 'Poción de oro mítica · 10 cuestionarios', avatar: 'Avatar mítico único' }, avatars: { png_worldbreaker_empress: 'Emperatriz rompe-mundos', png_storm_navigator: 'Navegante de tormentas', png_mapless_heroine: 'Heroína sin mapa', png_mapless_hero: 'Héroe sin mapa', png_longitude_ronin: 'Ronin de longitud', png_meridian_oracle: 'Oráculo del meridiano', png_border_phantom: 'Fantasma de fronteras', png_cosmic_pigeon: 'Paloma cósmica', png_globe_eater: 'Devorador de mundos', png_conquest_frog: 'Rana conquistadora' } };
const _mythicFr = { rewardAppliedXp: 'Appliqué instantanément · aucun bonus d’or de niveau', rewardPotionStored: '+200% pour 10 quiz · stocké dans vos Potions', rewardAdded: 'Ajouté instantanément à votre compte', dustAward: '+1 Poussière mythique', openGuaranteed: '✦ OUVRIR UN CHOIX GARANTI', hideRates: 'MASQUER LES TAUX', viewRates: 'VOIR LES TAUX', dustGuaranteed: '+1 Poussière mythique garantie avec chaque coffre', devPreview: 'Aperçu développeur du coffre · aucune récompense accordée', accessibility: { rewardReceived: '%{reward} reçu.' }, rewards: { gold: '%{amount} or', xp: '%{amount} XP', xpPotion: 'Potion XP mythique', goldPotion: 'Potion d’or mythique', avatar: 'Avatar mythique' }, dropRates: { gold_25000: '25,000 or', gold_75000: '75,000 or', gold_150000: '150,000 or', xp: '20,000 XP', xp_potion: 'Potion XP mythique · 10 quiz', gold_potion: 'Potion d’or mythique · 10 quiz', avatar: 'Avatar mythique unique' }, avatars: { png_worldbreaker_empress: 'Impératrice brise-monde', png_storm_navigator: 'Navigateur des tempêtes', png_mapless_heroine: 'Héroïne sans carte', png_mapless_hero: 'Héros sans carte', png_longitude_ronin: 'Ronin de longitude', png_meridian_oracle: 'Oracle du méridien', png_border_phantom: 'Fantôme des frontières', png_cosmic_pigeon: 'Pigeon cosmique', png_globe_eater: 'Dévoreur de globe', png_conquest_frog: 'Grenouille conquérante' } };
const _mythicHi = { rewardAppliedXp: 'तुरंत लागू · लेवल-अप गोल्ड बोनस नहीं', rewardPotionStored: '+200% 10 क्विज़ के लिए · आपके पोशन में सहेजा', rewardAdded: 'तुरंत आपके खाते में जोड़ा गया', dustAward: '+1 मिथिक डस्ट', openGuaranteed: '✦ गारंटीड चयन खोलें', hideRates: 'ड्रॉप रेट छिपाएँ', viewRates: 'ड्रॉप रेट देखें', dustGuaranteed: 'हर चेस्ट में +1 मिथिक डस्ट गारंटीड है', devPreview: 'डेवलपर चेस्ट पूर्वावलोकन · कोई इनाम नहीं दिया जाएगा', accessibility: { rewardReceived: '%{reward} मिला।' }, rewards: { gold: '%{amount} सोना', xp: '%{amount} XP', xpPotion: 'मिथिक XP पोशन', goldPotion: 'मिथिक गोल्ड पोशन', avatar: 'मिथिक अवतार' }, dropRates: { gold_25000: '25,000 सोना', gold_75000: '75,000 सोना', gold_150000: '150,000 सोना', xp: '20,000 XP', xp_potion: 'मिथिक XP पोशन · 10 क्विज़', gold_potion: 'मिथिक गोल्ड पोशन · 10 क्विज़', avatar: 'विशिष्ट मिथिक अवतार' }, avatars: { png_worldbreaker_empress: 'विश्वभंजक सम्राज्ञी', png_storm_navigator: 'तूफ़ान नाविक', png_mapless_heroine: 'नक्शाविहीन नायिका', png_mapless_hero: 'नक्शाविहीन नायक', png_longitude_ronin: 'देशांतर रोनिन', png_meridian_oracle: 'मेरिडियन ओरेकल', png_border_phantom: 'सीमा प्रेत', png_cosmic_pigeon: 'ब्रह्मांडीय कबूतर', png_globe_eater: 'ग्लोब भक्षक', png_conquest_frog: 'विजय मेंढक' } };
const _mythicZh = { rewardAppliedXp: '立即生效 · 不触发升级金币奖励', rewardPotionStored: '+200%，持续 10 次测验 · 已存入药水', rewardAdded: '已立即添加到你的账户', dustAward: '+1 神话尘埃', openGuaranteed: '✦ 开启保底选择', hideRates: '隐藏掉落率', viewRates: '查看掉落率', dustGuaranteed: '每个宝箱保证 +1 神话尘埃', devPreview: '开发者宝箱预览 · 不会发放奖励', accessibility: { rewardReceived: '已获得 %{reward}。' }, rewards: { gold: '%{amount} 金币', xp: '%{amount} XP', xpPotion: '神话 XP 药水', goldPotion: '神话金币药水', avatar: '神话头像' }, dropRates: { gold_25000: '25,000 金币', gold_75000: '75,000 金币', gold_150000: '150,000 金币', xp: '20,000 XP', xp_potion: '神话 XP 药水 · 10 次测验', gold_potion: '神话金币药水 · 10 次测验', avatar: '独特神话头像' }, avatars: { png_worldbreaker_empress: '破界女帝', png_storm_navigator: '风暴航海家', png_mapless_heroine: '无图女英雄', png_mapless_hero: '无图英雄', png_longitude_ronin: '经度浪人', png_meridian_oracle: '子午线神谕', png_border_phantom: '边境幽影', png_cosmic_pigeon: '宇宙鸽', png_globe_eater: '吞球者', png_conquest_frog: '征服青蛙' } };
const _mythicHeAvatars = { avatars: { png_worldbreaker_empress: 'קיסרית שוברת עולמות', png_storm_navigator: 'נווט הסערה', png_mapless_heroine: 'גיבורה ללא מפה', png_mapless_hero: 'גיבור ללא מפה', png_longitude_ronin: 'רונין קו האורך', png_meridian_oracle: 'אורקל קו האורך', png_border_phantom: 'פנטום הגבולות', png_cosmic_pigeon: 'היונה הקוסמית', png_globe_eater: 'אוכל הגלובוס', png_conquest_frog: 'צפרדע הכיבוש' } };
Object.assign((translations.es as any).mythicChest, _mythicEs);
Object.assign((translations.fr as any).mythicChest, _mythicFr);
Object.assign((translations.hi as any).mythicChest, _mythicHi);
Object.assign((translations['zh-Hans'] as any).mythicChest, _mythicZh);
Object.assign((translations.he as any).mythicChest, _mythicHeAvatars);

Object.assign((translations.en as any).dailyChest, { developerPreview: 'Developer chest preview', devPreviewNoRewards: 'DEV PREVIEW · NO REWARDS GRANTED', previewTier: 'Chest tier', previewProgress: 'Streak progress', previewOutcome: 'Reward outcome', previewState: 'Chest state', activePotions: 'Active', activePotionsBody: '', noActivePotions: 'None active.', storedPotions: 'Stored', buyRegularPotions: 'Buy potions', mythic: 'Mythic', regular: 'Regular', potionUsesLeft: '+%{boost}% · %{n} uses left', accessibility: { openDailyChest: 'Daily chest', openPreview: 'Open developer chest preview', closeDailyChest: 'Close daily chest', hiddenAvatar: 'Hidden avatar', closePotions: 'Close potions', activatePotion: 'Activate %{name} for %{n} quizzes' } });
Object.assign((translations.es as any).dailyChest, { developerPreview: 'Vista previa del cofre', devPreviewNoRewards: 'VISTA DEV · SIN RECOMPENSAS', previewTier: 'Nivel del cofre', previewProgress: 'Progreso de racha', previewOutcome: 'Resultado de recompensa', previewState: 'Estado del cofre', activePotions: 'Activas', activePotionsBody: '', noActivePotions: 'Ninguna activa.', storedPotions: 'Guardadas', buyRegularPotions: 'Comprar pociones', mythic: 'Mítica', regular: 'Normal', potionUsesLeft: '+%{boost}% · quedan %{n} usos', accessibility: { openDailyChest: 'Cofre diario', openPreview: 'Abrir vista previa de desarrollador', closeDailyChest: 'Cerrar cofre diario', hiddenAvatar: 'Avatar oculto', closePotions: 'Cerrar pociones', activatePotion: 'Activar %{name} durante %{n} cuestionarios' } });
Object.assign((translations.fr as any).dailyChest, { developerPreview: 'Aperçu du coffre développeur', devPreviewNoRewards: 'APERÇU DEV · AUCUNE RÉCOMPENSE', previewTier: 'Niveau du coffre', previewProgress: 'Progression de série', previewOutcome: 'Résultat de récompense', previewState: 'État du coffre', activePotions: 'Actives', activePotionsBody: '', noActivePotions: 'Aucune active.', storedPotions: 'Stockées', buyRegularPotions: 'Acheter des potions', mythic: 'Mythique', regular: 'Normal', potionUsesLeft: '+%{boost}% · %{n} utilisations restantes', accessibility: { openDailyChest: 'Coffre quotidien', openPreview: 'Ouvrir l’aperçu développeur', closeDailyChest: 'Fermer le coffre quotidien', hiddenAvatar: 'Avatar caché', closePotions: 'Fermer les potions', activatePotion: 'Activer %{name} pour %{n} quiz' } });
Object.assign((translations.hi as any).dailyChest, { developerPreview: 'डेवलपर चेस्ट पूर्वावलोकन', devPreviewNoRewards: 'DEV पूर्वावलोकन · कोई इनाम नहीं', previewTier: 'चेस्ट स्तर', previewProgress: 'स्ट्रीक प्रगति', previewOutcome: 'इनाम परिणाम', previewState: 'चेस्ट स्थिति', activePotions: 'सक्रिय', activePotionsBody: '', noActivePotions: 'कोई सक्रिय नहीं।', storedPotions: 'सहेजे गए', buyRegularPotions: 'पोशन खरीदें', mythic: 'मिथिक', regular: 'नियमित', potionUsesLeft: '+%{boost}% · %{n} उपयोग बचे', accessibility: { openDailyChest: 'दैनिक चेस्ट', openPreview: 'डेवलपर पूर्वावलोकन खोलें', closeDailyChest: 'दैनिक चेस्ट बंद करें', hiddenAvatar: 'छिपा अवतार', closePotions: 'पोशन बंद करें', activatePotion: '%{name} को %{n} क्विज़ के लिए सक्रिय करें' } });
Object.assign((translations['zh-Hans'] as any).dailyChest, { developerPreview: '开发者宝箱预览', devPreviewNoRewards: '开发者预览 · 不发放奖励', previewTier: '宝箱等级', previewProgress: '连续进度', previewOutcome: '奖励结果', previewState: '宝箱状态', activePotions: '已激活', activePotionsBody: '', noActivePotions: '暂无激活。', storedPotions: '储存', buyRegularPotions: '购买药水', mythic: '神话', regular: '普通', potionUsesLeft: '+%{boost}% · 剩余 %{n} 次使用', accessibility: { openDailyChest: '每日宝箱', openPreview: '打开开发者预览', closeDailyChest: '关闭每日宝箱', hiddenAvatar: '隐藏头像', closePotions: '关闭药水', activatePotion: '激活 %{name}，持续 %{n} 次测验' } });
Object.assign((translations.he as any).dailyChest, { developerPreview: 'תצוגת מפתח לתיבה', devPreviewNoRewards: 'תצוגת מפתח · לא ניתנים פרסים', previewTier: 'דרגת תיבה', previewProgress: 'התקדמות רצף', previewOutcome: 'תוצאת פרס', previewState: 'מצב תיבה', activePotions: 'פעילים', activePotionsBody: '', noActivePotions: 'אין פעילים.', storedPotions: 'שמורים', buyRegularPotions: 'קנה שיקויים', mythic: 'מית׳יק', regular: 'רגיל', potionUsesLeft: '+%{boost}% · נותרו %{n} שימושים', accessibility: { openDailyChest: 'תיבה יומית', openPreview: 'פתח תצוגת מפתח', closeDailyChest: 'סגור תיבה יומית', hiddenAvatar: 'אווטאר מוסתר', closePotions: 'סגור שיקויים', activatePotion: 'הפעל %{name} ל-%{n} חידונים' } });
Object.assign((translations.ar as any).dailyChest, { developerPreview: 'معاينة صندوق المطور', devPreviewNoRewards: 'معاينة المطور · لا مكافآت', previewTier: 'مستوى الصندوق', previewProgress: 'تقدم السلسلة', previewOutcome: 'نتيجة المكافأة', previewState: 'حالة الصندوق', activePotions: 'نشطة', activePotionsBody: '', noActivePotions: 'لا شيء نشط.', storedPotions: 'مخزنة', buyRegularPotions: 'شراء جرعات', mythic: 'أسطورية', regular: 'عادية', potionUsesLeft: '+%{boost}% · %{n} استخدامات متبقية', accessibility: { openDailyChest: 'الصندوق اليومي', openPreview: 'فتح معاينة المطور', closeDailyChest: 'إغلاق الصندوق اليومي', hiddenAvatar: 'صورة رمزية مخفية', closePotions: 'إغلاق الجرعات', activatePotion: 'تفعيل %{name} لمدة %{n} اختبارات' } });

Object.assign((translations.en as any).mythicChest, { benefitsLabel: 'Mythic Chest benefits', benefitAvatars: 'EXCLUSIVE\nAVATARS', benefitDust: '+1 DUST\nEVERY CHEST', benefitChoice: '10 DUST =\nYOUR CHOICE', purchaseAccessibility: 'Buy one Mythic Chest for %{price}', purchasePreviewTitle: 'Purchase Preview', purchaseUnavailableTitle: 'Purchases Unavailable', purchasePreviewBody: '1 Mythic Chest · $1.99. This is a preview; no payment will be taken.', purchaseUnavailableBody: 'Mythic Chest purchases are not available yet. Please check back soon.', purchaseEyebrow: 'PREMIUM TREASURE', purchaseTitle: 'One reveal. One exclusive reward.', purchaseSub: 'Always includes +1 Mythic Dust.', oneTime: 'one-time', purchaseCta: 'Get a Mythic Chest', purchaseProcessing: 'Processing…', purchaseSuccessTitle: 'Mythic Chest Added', purchaseSuccessBody: '1 Mythic Chest was added to your account.', purchaseFailed: 'Purchase failed. Please try again.', purchaseGrantFailed: 'Purchase completed, but the chest could not be added. Please contact support.', purchaseMissingTransaction: 'Purchase transaction was missing. Please try again.', aboutDust: 'About Mythic Dust' });
Object.assign((translations.es as any).mythicChest, { benefitsLabel: 'Beneficios del cofre mítico', benefitAvatars: 'AVATARES\nEXCLUSIVOS', benefitDust: '+1 POLVO\nCADA COFRE', benefitChoice: '10 POLVOS =\nTU ELECCIÓN', purchaseAccessibility: 'Comprar un cofre mítico por %{price}', purchasePreviewTitle: 'Vista previa de compra', purchaseUnavailableTitle: 'Compras no disponibles', purchasePreviewBody: '1 cofre mítico · $1.99. Es una vista previa; no se cobrará nada.', purchaseUnavailableBody: 'Las compras de cofres míticos aún no están disponibles. Vuelve pronto.', purchaseEyebrow: 'TESORO PREMIUM', purchaseTitle: 'Una revelación. Una recompensa exclusiva.', purchaseSub: 'Siempre incluye +1 polvo mítico.', oneTime: 'una vez', purchaseCta: 'Obtener un cofre mítico', aboutDust: 'Acerca del polvo mítico' });
Object.assign((translations.fr as any).mythicChest, { benefitsLabel: 'Avantages du coffre mythique', benefitAvatars: 'AVATARS\nEXCLUSIFS', benefitDust: '+1 POUSSIÈRE\nCHAQUE COFFRE', benefitChoice: '10 POUSSIÈRES =\nVOTRE CHOIX', purchaseAccessibility: 'Acheter un coffre mythique pour %{price}', purchasePreviewTitle: 'Aperçu d’achat', purchaseUnavailableTitle: 'Achats indisponibles', purchasePreviewBody: '1 coffre mythique · 1,99 $. Ceci est un aperçu ; aucun paiement ne sera effectué.', purchaseUnavailableBody: 'Les achats de coffres mythiques ne sont pas encore disponibles. Revenez bientôt.', purchaseEyebrow: 'TRÉSOR PREMIUM', purchaseTitle: 'Une révélation. Une récompense exclusive.', purchaseSub: 'Inclut toujours +1 poussière mythique.', oneTime: 'unique', purchaseCta: 'Obtenir un coffre mythique', aboutDust: 'À propos de la poussière mythique' });
Object.assign((translations.hi as any).mythicChest, { benefitsLabel: 'मिथिक चेस्ट लाभ', benefitAvatars: 'विशिष्ट\nअवतार', benefitDust: '+1 डस्ट\nहर चेस्ट', benefitChoice: '10 डस्ट =\nआपकी पसंद', purchaseAccessibility: '%{price} में एक मिथिक चेस्ट खरीदें', purchasePreviewTitle: 'खरीद पूर्वावलोकन', purchaseUnavailableTitle: 'खरीद उपलब्ध नहीं', purchasePreviewBody: '1 मिथिक चेस्ट · $1.99। यह पूर्वावलोकन है; कोई भुगतान नहीं होगा।', purchaseUnavailableBody: 'मिथिक चेस्ट खरीद अभी उपलब्ध नहीं है। कृपया बाद में देखें।', purchaseEyebrow: 'प्रीमियम खजाना', purchaseTitle: 'एक खुलासा। एक विशिष्ट इनाम।', purchaseSub: 'हमेशा +1 मिथिक डस्ट शामिल।', oneTime: 'एक बार', purchaseCta: 'मिथिक चेस्ट पाएं', aboutDust: 'मिथिक डस्ट के बारे में' });
Object.assign((translations['zh-Hans'] as any).mythicChest, { benefitsLabel: '神话宝箱权益', benefitAvatars: '专属\n头像', benefitDust: '每个宝箱\n+1 尘埃', benefitChoice: '10 尘埃 =\n任选奖励', purchaseAccessibility: '以 %{price} 购买一个神话宝箱', purchasePreviewTitle: '购买预览', purchaseUnavailableTitle: '购买不可用', purchasePreviewBody: '1 个神话宝箱 · $1.99。这只是预览，不会扣款。', purchaseUnavailableBody: '神话宝箱购买尚不可用。请稍后再来。', purchaseEyebrow: '高级宝藏', purchaseTitle: '一次揭晓。一份专属奖励。', purchaseSub: '始终包含 +1 神话尘埃。', oneTime: '一次性', purchaseCta: '获得神话宝箱', aboutDust: '关于神话尘埃' });
Object.assign((translations.he as any).mythicChest, { benefitsLabel: 'יתרונות תיבת מית׳יק', benefitAvatars: 'אווטארים\nבלעדיים', benefitDust: '+1 אבקה\nבכל תיבה', benefitChoice: '10 אבקות =\nבחירה שלך', purchaseAccessibility: 'קנה תיבת מית׳יק אחת ב-%{price}', purchasePreviewTitle: 'תצוגת רכישה', purchaseUnavailableTitle: 'רכישות לא זמינות', purchasePreviewBody: 'תיבת מית׳יק אחת · $1.99. זו תצוגה בלבד; לא יתבצע תשלום.', purchaseUnavailableBody: 'רכישת תיבות מית׳יק עדיין לא זמינה. חזור בקרוב.', purchaseEyebrow: 'אוצר פרימיום', purchaseTitle: 'חשיפה אחת. פרס בלעדי אחד.', purchaseSub: 'תמיד כולל +1 אבקת מית׳יק.', oneTime: 'חד פעמי', purchaseCta: 'קבל תיבת מית׳יק', aboutDust: 'על אבקת מית׳יק' });
Object.assign((translations.ar as any).mythicChest, { benefitsLabel: 'مزايا الصندوق الأسطوري', benefitAvatars: 'صور رمزية\nحصرية', benefitDust: '+1 غبار\nكل صندوق', benefitChoice: '10 غبار =\nاختيارك', purchaseAccessibility: 'شراء صندوق أسطوري واحد مقابل %{price}', purchasePreviewTitle: 'معاينة الشراء', purchaseUnavailableTitle: 'الشراء غير متاح', purchasePreviewBody: 'صندوق أسطوري واحد · $1.99. هذه معاينة؛ لن يتم الدفع.', purchaseUnavailableBody: 'شراء الصندوق الأسطوري غير متاح بعد. تحقق لاحقاً.', purchaseEyebrow: 'كنز مميز', purchaseTitle: 'كشف واحد. مكافأة حصرية واحدة.', purchaseSub: 'يتضمن دائماً +1 غبار أسطوري.', oneTime: 'مرة واحدة', purchaseCta: 'احصل على صندوق أسطوري', aboutDust: 'حول الغبار الأسطوري' });

for (const [loc, data] of Object.entries({
  en: { forceUpdate: { title: 'Update Required', body: 'Please update GeoConquest to continue playing.', button: 'Update on %{store}' }, questToast: { complete: 'Quest Complete!' }, alerts: { notEnoughGold: 'Not Enough Gold', notEnoughGoldGeneric: "You don't have enough gold to purchase this item.", notEnoughGoldNamed: "You don't have enough gold to purchase %{item}.", buyGold: 'Buy Gold' }, quizMenu: { ticketAdded: 'Ticket Added', ticketAddedBody: '1 ticket added to your inventory.', ticketPackAdded: 'Ticket Pack Added', ticketPackAddedBody: '5 tickets added to your inventory.', dailyLimitReached: 'Daily Limit Reached', adTicketLimitBody: 'You have claimed all 3 ad tickets today. Come back after midnight UTC.', adUnavailable: 'Ad Unavailable', adUnavailableBody: 'Could not load a rewarded ad right now. Please try again.', thanksForWatching: 'Thanks for Watching!', mapsAdded: 'Maps Added!', mapsAddedBody: '2 maps restored, up to your 5-map capacity.', howItWorks: 'How It Works', infoMapCost: 'Each quiz costs 1 map. Get 100% correct for a 30% chance to get your map back.', infoMillionaireTicket: 'The Millionaire Quiz costs 1 ticket instead of a map.', infoGold: 'Earn gold from quizzes, then spend it in the Shop to buy countries and expand your empire.', conquerorBanner: "Conqueror's Pass — Unlock Everything", goBig: 'Go Big or Go Home', regularQuizzes: 'The Basics', uniqueQuizzes: 'Advanced', legendaryQuizzes: 'Legendary Quizzes', drawLockedBody: 'Purchase the Draw the Border upgrade for 50,000 gold in Shop → Upgrades to unlock this quiz permanently.', reachLevelBody: 'Reach Level %{level} to unlock %{quiz}.\n\nCurrent level: %{current}', openPotions: 'Open potions', previewLocks: 'Preview all quiz locks' }, results: { referralReward: 'Referral Reward!', referralRewardBody: 'You and your friend both received %{gold} gold.', questUnlocked: 'Quest Unlocked!', claimQuestBody: '%{quest} — claim your reward in Quests!', mapReturned: 'Map Returned!', mapReturnedBody: 'Perfect score — your map was refunded!', potionBoostApplied: 'Potion boost applied', syncUnavailable: 'Quiz sync unavailable', syncMissingSchema: 'Quiz rewards need a database update. This quiz’s potion bonuses could not be confirmed.', syncFailed: 'Could not sync this quiz. Potion bonuses have not been confirmed.', boostUsed: 'x2 Boost Used', boostUsedBody: 'Gold and XP were doubled for this quiz.', potionsUsed: 'Potions used this quiz' }, shop: { adTicketLimitBody: 'You have claimed all 3 ad tickets today. Come back after midnight UTC.', drawUnlockedTitle: 'Draw the Border Unlocked', drawUnlockedBody: 'The quiz is now available in Play.', potionAddedPreview: 'Preview potion added', potionPurchased: 'Potion purchased', potionPurchaseBody: 'Activate it from the Potions pill in Quizzes.', potionShopBody: 'Adds 50% of base quiz earnings for 3 completed quizzes. Stored until activated; buy again to stack more uses. Price scales with your level. Current price: %{price} gold.', buyGoldPrice: 'Buy · %{price} gold', goldPotion: 'Gold Potion', xpPotion: 'XP Potion', potionCardDesc: '+50% · 3 quizzes · consumable', borderDrawOwnedBody: 'You own this upgrade. Draw country borders in the Draw the Border quiz.', borderDrawBuyBody: 'Permanently unlock the Draw the Border quiz for 50,000 gold. Trace country borders and earn rewards for accurate drawings.', borderDrawUnlockButton: 'Unlock · 50,000 gold', permanentQuizUnlock: 'Permanent quiz unlock' } },
  es: { forceUpdate: { title: 'Actualización requerida', body: 'Actualiza GeoConquest para seguir jugando.', button: 'Actualizar en %{store}' }, questToast: { complete: '¡Misión completada!' }, alerts: { notEnoughGold: 'Oro insuficiente', notEnoughGoldGeneric: 'No tienes suficiente oro para comprar este objeto.', notEnoughGoldNamed: 'No tienes suficiente oro para comprar %{item}.', buyGold: 'Comprar oro' } },
  fr: { forceUpdate: { title: 'Mise à jour requise', body: 'Veuillez mettre GeoConquest à jour pour continuer à jouer.', button: 'Mettre à jour sur %{store}' }, questToast: { complete: 'Quête terminée !' }, alerts: { notEnoughGold: 'Or insuffisant', notEnoughGoldGeneric: 'Vous n’avez pas assez d’or pour acheter cet objet.', notEnoughGoldNamed: 'Vous n’avez pas assez d’or pour acheter %{item}.', buyGold: 'Acheter de l’or' } },
  hi: { forceUpdate: { title: 'अपडेट आवश्यक', body: 'खेलना जारी रखने के लिए GeoConquest अपडेट करें।', button: '%{store} पर अपडेट करें' }, questToast: { complete: 'क्वेस्ट पूर्ण!' }, alerts: { notEnoughGold: 'पर्याप्त सोना नहीं', notEnoughGoldGeneric: 'इस आइटम को खरीदने के लिए आपके पास पर्याप्त सोना नहीं है।', notEnoughGoldNamed: '%{item} खरीदने के लिए आपके पास पर्याप्त सोना नहीं है।', buyGold: 'सोना खरीदें' } },
  'zh-Hans': { forceUpdate: { title: '需要更新', body: '请更新 GeoConquest 以继续游玩。', button: '在 %{store} 更新' }, questToast: { complete: '任务完成！' }, alerts: { notEnoughGold: '金币不足', notEnoughGoldGeneric: '你的金币不足，无法购买此物品。', notEnoughGoldNamed: '你的金币不足，无法购买 %{item}。', buyGold: '购买金币' } },
  he: { forceUpdate: { title: 'נדרש עדכון', body: 'עדכן את GeoConquest כדי להמשיך לשחק.', button: 'עדכן ב-%{store}' }, questToast: { complete: 'המשימה הושלמה!' }, alerts: { notEnoughGold: 'אין מספיק זהב', notEnoughGoldGeneric: 'אין לך מספיק זהב כדי לקנות פריט זה.', notEnoughGoldNamed: 'אין לך מספיק זהב כדי לקנות %{item}.', buyGold: 'קנה זהב' } },
  ar: { forceUpdate: { title: 'التحديث مطلوب', body: 'يرجى تحديث GeoConquest لمتابعة اللعب.', button: 'التحديث عبر %{store}' }, questToast: { complete: 'اكتملت المهمة!' }, alerts: { notEnoughGold: 'الذهب غير كافٍ', notEnoughGoldGeneric: 'ليس لديك ذهب كافٍ لشراء هذا العنصر.', notEnoughGoldNamed: 'ليس لديك ذهب كافٍ لشراء %{item}.', buyGold: 'شراء ذهب' } },
})) {
  const target = (translations as any)[loc];
  for (const [section, value] of Object.entries(data)) {
    if (value && typeof value === 'object' && !Array.isArray(value) && target[section] && typeof target[section] === 'object') {
      Object.assign(target[section], value);
    } else {
      target[section] = value;
    }
  }
}

const _fillMissing = (target: any, source: any) => {
  for (const [key, value] of Object.entries(source)) {
    if (target[key] === undefined) target[key] = value;
  }
};
Object.assign((translations.es as any).dailyChest, { nextChestTomorrow: 'Nuevo cofre %{tier} mañana' });
Object.assign((translations.fr as any).dailyChest, { nextChestTomorrow: 'Nouveau coffre %{tier} demain' });
Object.assign((translations.hi as any).dailyChest, { nextChestTomorrow: 'कल नया %{tier} संदूक' });
Object.assign((translations['zh-Hans'] as any).dailyChest, { nextChestTomorrow: '明天有新的%{tier}宝箱' });
Object.assign((translations.he as any).dailyChest, { nextChestTomorrow: 'תיבת %{tier} חדשה מחר' });
Object.assign((translations.ar as any).dailyChest, { nextChestTomorrow: 'صندوق %{tier} جديد غداً' });
for (const loc of ['es', 'fr', 'hi', 'zh-Hans', 'he', 'ar']) {
  _fillMissing((translations as any)[loc].mythicChest, (translations as any).en.mythicChest);
  _fillMissing((translations as any)[loc].quizMenu, (translations as any).en.quizMenu);
  _fillMissing((translations as any)[loc].results, (translations as any).en.results);
  _fillMissing((translations as any)[loc].shop, (translations as any).en.shop);
}

Object.assign((translations.en as any), {
  miscUi: {
    owned: 'Owned ✓',
    accuracy: 'accuracy',
  },
  crateShop: {
    ...((translations.en as any).crateShop ?? {}),
    subtitle: 'Open a crate for a random avatar or flag. Duplicates refund gold.',
    duplicateRefund: 'Already owned — refunded %{gold} gold',
    newItemUnlocked: 'New item unlocked!',
  },
  username: {
    title: 'Choose Your Name',
    subtitle: 'Pick a username that other explorers will see on the leaderboard',
    placeholder: 'Enter your username',
    hint: '3–20 characters, no spaces',
    setup: 'Setting up…',
    start: 'Start Exploring →',
    enter: 'Please enter a username',
    tooShort: 'Username must be at least 3 characters',
    tooLong: 'Username must be 20 characters or fewer',
    failed: 'Failed to set username',
  },
  goldShop: {
    ...((translations.en as any).goldShop ?? {}),
    iapUnavailableBody: 'In-app purchases are only available in production builds.\n\nTo test:\n1. Build with EAS: npx eas build\n2. Configure products in %{store}\n\nPackage: %{package}\nGold: %{gold}\nPrice: %{price}',
  },
  premium: {
    ...((translations.en as any).premium ?? {}),
    chestBenefitsTitle: 'Chest Benefits',
    chestBenefitsDesc: '1 Mythic Chest monthly, plus 3 with Lifetime. Daily chests level up every 2 days instead of 4.',
    dailyChestLevelUp: 'Daily chest level-up',
    permanentConquerorBody: 'You are now a permanent conqueror - the world is at your feet! Also you got:',
    monthlyActiveBody: 'Your monthly Conqueror subscription is active!',
    plansLoading: 'Plans Loading',
    plansLoadingBody: 'Subscription plans are not available right now. Please try again shortly.',
    purchaseIssue: 'Purchase Issue',
    purchaseIssueBody: 'Purchase completed but entitlement not found. Please restore purchases.',
    finalTitle: 'Ready to conquer the world?',
    finalSub: 'Join 1,200 Conquerors and claim your spot on the global leaderboard.',
    monthlyIntroOffer: 'First month 50% off, then regular monthly price.',
  },
});
for (const loc of ['es', 'fr', 'hi', 'zh-Hans', 'he', 'ar']) {
  for (const section of ['miscUi', 'username']) {
    (translations as any)[loc][section] = (translations as any)[loc][section] ?? {};
    _fillMissing((translations as any)[loc][section], (translations.en as any)[section]);
  }
  for (const section of ['crateShop', 'goldShop', 'premium']) {
    (translations as any)[loc][section] = (translations as any)[loc][section] ?? {};
    _fillMissing((translations as any)[loc][section], (translations.en as any)[section]);
  }
}

Object.assign((translations['es'] as any).quizMenu, { regularQuizzes: 'Lo básico', uniqueQuizzes: 'Avanzado' });
Object.assign((translations['fr'] as any).quizMenu, { regularQuizzes: 'Les bases', uniqueQuizzes: 'Avancé' });
Object.assign((translations['hi'] as any).quizMenu, { regularQuizzes: 'बुनियादी', uniqueQuizzes: 'एडवांस्ड' });
Object.assign((translations['zh-Hans'] as any).quizMenu, { regularQuizzes: '基础', uniqueQuizzes: '进阶' });
Object.assign((translations['he'] as any).quizMenu, { regularQuizzes: 'הבסיס', uniqueQuizzes: 'מתקדם' });
Object.assign((translations['ar'] as any).quizMenu, { regularQuizzes: 'الأساسيات', uniqueQuizzes: 'متقدم' });

Object.assign((translations['es'] as any).quizCommon, { sixOptions: '6 OPCIONES' });
Object.assign((translations['fr'] as any).quizCommon, { sixOptions: '6 CHOIX' });
Object.assign((translations['hi'] as any).quizCommon, { sixOptions: '6 विकल्प' });
Object.assign((translations['zh-Hans'] as any).quizCommon, { sixOptions: '6个选项' });
Object.assign((translations['he'] as any).quizCommon, { sixOptions: '6 אפשרויות' });
Object.assign((translations['ar'] as any).quizCommon, { sixOptions: '6 خيارات' });
Object.assign((translations['en'] as any).flagQuiz, { whichFlagOfShort: 'Which flag belongs to…' });
Object.assign((translations['en'] as any).shapeQuiz, { whichShapeOfShort: 'Which shape belongs to…' });
Object.assign((translations['es'] as any).flagQuiz, { whichFlagOfShort: '¿Qué bandera pertenece a…?' });
Object.assign((translations['es'] as any).shapeQuiz, { whichShapeOfShort: '¿Qué forma pertenece a…?' });
Object.assign((translations['fr'] as any).flagQuiz, { whichFlagOfShort: 'Quel drapeau appartient à…' });
Object.assign((translations['fr'] as any).shapeQuiz, { whichShapeOfShort: 'Quelle forme appartient à…' });
Object.assign((translations['hi'] as any).flagQuiz, { whichFlagOfShort: 'कौन सा झंडा इस देश का है…' });
Object.assign((translations['hi'] as any).shapeQuiz, { whichShapeOfShort: 'कौन सी आकृति इस देश की है…' });
Object.assign((translations['zh-Hans'] as any).flagQuiz, { whichFlagOfShort: '哪面国旗属于…' });
Object.assign((translations['zh-Hans'] as any).shapeQuiz, { whichShapeOfShort: '哪个轮廓属于…' });
Object.assign((translations['he'] as any).flagQuiz, { whichFlagOfShort: 'איזה דגל שייך ל…' });
Object.assign((translations['he'] as any).shapeQuiz, { whichShapeOfShort: 'איזו צורה שייכת ל…' });
Object.assign((translations['ar'] as any).flagQuiz, { whichFlagOfShort: 'أي علم يخص…' });
Object.assign((translations['ar'] as any).shapeQuiz, { whichShapeOfShort: 'أي شكل يخص…' });
// Compass Quiz
_ensureSection('en', 'compass', {"tile":"Compass","title":"Compass Quiz","subtitle":"Point the arrow toward the target country. The closer you aim, the bigger the reward (per round).","loading":"Preparing the map…","prompt":"Which way is %{target}?","fromLine":"Starting from %{from}","confirm":"Confirm","hint":"Drag on the dial to aim","offBy":"You were off by %{deg}°","bullseye":"Bullseye!","perfect":"Great shot!","close":"Close!","miss":"Too far off","noAnswer":"Time is up","next":"Next","finish":"Finish","lockedTitle":"Compass Quiz Locked","dirs":"N,E,S,W","tierBullseye":"Bullseye","tierGood":"Good","tierClose":"Close","tierMiss":"Off target"});
_ensureSection('es', 'compass', {"tile":"Brújula","title":"Quiz de Brújula","subtitle":"Apunta la flecha hacia el país objetivo. Cuanto más preciso, mayor la recompensa (por ronda).","loading":"Preparando el mapa…","prompt":"¿Hacia dónde está %{target}?","fromLine":"Desde %{from}","confirm":"Confirmar","hint":"Arrastra por el dial para apuntar","offBy":"Te desviaste %{deg}°","bullseye":"¡Diana!","perfect":"¡Gran tiro!","close":"¡Cerca!","miss":"Demasiado lejos","noAnswer":"Se acabó el tiempo","next":"Siguiente","finish":"Terminar","lockedTitle":"Quiz de Brújula bloqueado","dirs":"N,E,S,O","tierBullseye":"Diana","tierGood":"Bien","tierClose":"Cerca","tierMiss":"Fallo"});
_ensureSection('fr', 'compass', {"tile":"Boussole","title":"Quiz Boussole","subtitle":"Pointez la flèche vers le pays cible. Plus vous visez juste, plus la récompense est grande (par manche).","loading":"Préparation de la carte…","prompt":"Dans quelle direction se trouve %{target} ?","fromLine":"Depuis %{from}","confirm":"Valider","hint":"Faites glisser sur le cadran pour viser","offBy":"Écart de %{deg}°","bullseye":"En plein dans le mille !","perfect":"Beau tir !","close":"Proche !","miss":"Trop loin","noAnswer":"Temps écoulé","next":"Suivant","finish":"Terminer","lockedTitle":"Quiz Boussole verrouillé","dirs":"N,E,S,O","tierBullseye":"Mille","tierGood":"Bien","tierClose":"Proche","tierMiss":"Raté"});
_ensureSection('hi', 'compass', {"tile":"कम्पास","title":"कम्पास क्विज़","subtitle":"तीर को लक्ष्य देश की ओर घुमाएं। जितना सटीक निशाना, उतना बड़ा इनाम (हर राउंड)।","loading":"नक्शा तैयार हो रहा है…","prompt":"%{target} किस दिशा में है?","fromLine":"%{from} से","confirm":"पुष्टि करें","hint":"निशाना लगाने के लिए डायल पर खींचें","offBy":"आप %{deg}° दूर थे","bullseye":"बुल्सआई!","perfect":"शानदार निशाना!","close":"करीब!","miss":"बहुत दूर","noAnswer":"समय समाप्त","next":"अगला","finish":"समाप्त","lockedTitle":"कम्पास क्विज़ बंद है","dirs":"उ,पू,द,प","tierBullseye":"बुल्सआई","tierGood":"अच्छा","tierClose":"करीब","tierMiss":"चूक"});
_ensureSection('zh-Hans', 'compass', {"tile":"指南针","title":"指南针测验","subtitle":"将箭头指向目标国家。瞄得越准，每轮奖励越高。","loading":"正在准备地图…","prompt":"%{target}在哪个方向？","fromLine":"从%{from}出发","confirm":"确认","hint":"在表盘上拖动来瞄准","offBy":"你偏差了%{deg}°","bullseye":"正中靶心！","perfect":"好球！","close":"很接近！","miss":"偏差太大","noAnswer":"时间到","next":"下一题","finish":"完成","lockedTitle":"指南针测验已锁定","dirs":"北,东,南,西","tierBullseye":"靶心","tierGood":"不错","tierClose":"接近","tierMiss":"偏离"});
_ensureSection('he', 'compass', {"tile":"מצפן","title":"חידון מצפן","subtitle":"כוון את החץ אל המדינה המבוקשת. ככל שתכוון מדויק יותר, הפרס בכל סיבוב גדול יותר.","loading":"מכין את המפה…","prompt":"באיזה כיוון נמצאת %{target}?","fromLine":"נקודת המוצא: %{from}","confirm":"אישור","hint":"גרור על המצפן כדי לכוון","offBy":"טעית ב-%{deg}°","bullseye":"בול!","perfect":"כל הכבוד!","close":"קרוב!","miss":"רחוק מדי","noAnswer":"הזמן נגמר","next":"הבא","finish":"סיום","lockedTitle":"חידון המצפן נעול","dirs":"צ,מז,ד,מע","tierBullseye":"בול","tierGood":"טוב","tierClose":"קרוב","tierMiss":"החטאה"});
_ensureSection('ar', 'compass', {"tile":"البوصلة","title":"اختبار البوصلة","subtitle":"وجّه السهم نحو الدولة المطلوبة. كلما كان التصويب أدق زادت المكافأة في كل جولة.","loading":"جارٍ تجهيز الخريطة…","prompt":"في أي اتجاه تقع %{target}؟","fromLine":"من %{from}","confirm":"تأكيد","hint":"اسحب على القرص للتصويب","offBy":"انحرفت بمقدار %{deg}°","bullseye":"إصابة في المركز!","perfect":"تصويبة رائعة!","close":"قريب!","miss":"بعيد جداً","noAnswer":"انتهى الوقت","next":"التالي","finish":"إنهاء","lockedTitle":"اختبار البوصلة مقفل","dirs":"ش,ق,ج,غ","tierBullseye":"المركز","tierGood":"جيد","tierClose":"قريب","tierMiss":"خطأ"});

// Feature 4: Passport
{
  const P: Record<string, [string, string, string, string, string, string, string]> = {
    // passport tab, main, stamps, quests, collection, wonders, comingSoon
    en: ['Passport', 'Main', 'Stamps', 'Quests', 'Collection', 'Wonders', 'Coming soon'],
    es: ['Pasaporte', 'Principal', 'Sellos', 'Misiones', 'Colección', 'Maravillas', 'Próximamente'],
    fr: ['Passeport', 'Principal', 'Tampons', 'Quêtes', 'Collection', 'Merveilles', 'Bientôt disponible'],
    hi: ['पासपोर्ट', 'मुख्य', 'स्टैम्प', 'क्वेस्ट', 'संग्रह', 'अजूबे', 'जल्द आ रहा है'],
    'zh-Hans': ['护照', '主页', '印章', '任务', '收藏', '奇观', '即将推出'],
    he: ['דרכון', 'ראשי', 'חותמות', 'משימות', 'אוסף', 'פלאים', 'בקרוב'],
    ar: ['جواز السفر', 'الرئيسية', 'الأختام', 'المهام', 'المجموعة', 'العجائب', 'قريباً'],
  };
  for (const [loc, [tab, main, stamps, quests, collection, wonders, comingSoon]] of Object.entries(P)) {
    const tr = translations[loc] as any;
    tr.tabs.passport = tab;
    tr.passport = { main, stamps, quests, collection, wonders, comingSoon };
  }
}

// Feature 4: Passport stamps
{
  // stampCounter, stampFound, Africa, Americas, Asia, Europe, Oceania
  const S: Record<string, [string, string, string, string, string, string, string]> = {
    en: ['%{n} / %{total} · %{region} %{a} / %{b}', 'Stamp found!', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'],
    es: ['%{n} / %{total} · %{region} %{a} / %{b}', '¡Sello encontrado!', 'África', 'América', 'Asia', 'Europa', 'Oceanía'],
    fr: ['%{n} / %{total} · %{region} %{a} / %{b}', 'Tampon trouvé !', 'Afrique', 'Amériques', 'Asie', 'Europe', 'Océanie'],
    hi: ['%{n} / %{total} · %{region} %{a} / %{b}', 'स्टैम्प मिला!', 'अफ्रीका', 'अमेरिका', 'एशिया', 'यूरोप', 'ओशिनिया'],
    'zh-Hans': ['%{n} / %{total} · %{region} %{a} / %{b}', '找到印章！', '非洲', '美洲', '亚洲', '欧洲', '大洋洲'],
    he: ['%{n} / %{total} · %{region} %{a} / %{b}', 'נמצאה חותמת!', 'אפריקה', 'אמריקה', 'אסיה', 'אירופה', 'אוקיאניה'],
    ar: ['%{n} / %{total} · %{region} %{a} / %{b}', 'تم العثور على ختم!', 'أفريقيا', 'الأمريكتان', 'آسيا', 'أوروبا', 'أوقيانوسيا'],
  };
  for (const [loc, [stampCounter, stampFound, Africa, Americas, Asia, Europe, Oceania]] of Object.entries(S)) {
    Object.assign((translations[loc] as any).passport, { stampCounter, stampFound, region: { Africa, Americas, Asia, Europe, Oceania } });
  }
}

// Feature 4: stamp drop overlay
{
  const D: Record<string, [string, string]> = {
    en: ['NEW STAMP COLLECTED', 'Tap anywhere to continue'],
    es: ['NUEVO SELLO CONSEGUIDO', 'Toca en cualquier lugar para continuar'],
    fr: ['NOUVEAU TAMPON OBTENU', "Appuyez n'importe où pour continuer"],
    hi: ['नया स्टैम्प मिला', 'जारी रखने के लिए कहीं भी टैप करें'],
    'zh-Hans': ['获得新印章', '点击任意处继续'],
    he: ['חותמת חדשה נאספה', 'הקש בכל מקום להמשך'],
    ar: ['تم جمع ختم جديد', 'انقر في أي مكان للمتابعة'],
  };
  for (const [loc, [newStamp, tapToContinue]] of Object.entries(D)) Object.assign((translations[loc] as any).passport, { newStamp, tapToContinue });
}

// Feature 12: Wonders
{
  const W: Record<string, Record<string, string>> = {"en":{"title":"Wonders","explainer":"Paint the wonders of the world. Buy pigments with gold and tickets, apply them, and a random colour of the picture appears. Finish all 10 colours to complete the wonder.","levelProgress":"Level %{a} / %{b}","countriesProgress":"Countries %{a} / %{b}","colors":"%{n}/10 colours","apply":"Apply pigment (%{n})","buy":"Buy pigment","cost":"%{gold} gold · %{tickets} tickets","complete":"Wonder complete!","completeBody":"You finished %{name}.","finished":"Finished wonders","upcoming":"Coming up","all":"Wonders","error":"Something went wrong"},"es":{"title":"Maravillas","explainer":"Pinta las maravillas del mundo. Compra pigmentos con oro y boletos, aplícalos y aparece un color aleatorio de la imagen. Completa los 10 colores para terminar la maravilla.","levelProgress":"Nivel %{a} / %{b}","countriesProgress":"Países %{a} / %{b}","colors":"%{n}/10 colores","apply":"Aplicar pigmento (%{n})","buy":"Comprar pigmento","cost":"%{gold} de oro · %{tickets} boletos","complete":"¡Maravilla completada!","completeBody":"Terminaste %{name}.","finished":"Maravillas terminadas","upcoming":"Próximamente","all":"Maravillas","error":"Algo salió mal"},"fr":{"title":"Merveilles","explainer":"Peignez les merveilles du monde. Achetez des pigments avec de l'or et des tickets, appliquez-les et une couleur aléatoire du tableau apparaît. Complétez les 10 couleurs pour terminer la merveille.","levelProgress":"Niveau %{a} / %{b}","countriesProgress":"Pays %{a} / %{b}","colors":"%{n}/10 couleurs","apply":"Appliquer un pigment (%{n})","buy":"Acheter un pigment","cost":"%{gold} or · %{tickets} tickets","complete":"Merveille terminée !","completeBody":"Vous avez terminé %{name}.","finished":"Merveilles terminées","upcoming":"À venir","all":"Merveilles","error":"Une erreur s'est produite"},"hi":{"title":"अजूबे","explainer":"दुनिया के अजूबे रंगें। सोने और टिकट से रंग खरीदें, उन्हें लगाएँ और तस्वीर का एक यादृच्छिक रंग दिखेगा। सभी 10 रंग पूरे करने पर अजूबा पूरा होता है।","levelProgress":"स्तर %{a} / %{b}","countriesProgress":"देश %{a} / %{b}","colors":"%{n}/10 रंग","apply":"रंग लगाएँ (%{n})","buy":"रंग खरीदें","cost":"%{gold} सोना · %{tickets} टिकट","complete":"अजूबा पूरा!","completeBody":"आपने %{name} पूरा किया।","finished":"पूरे किए अजूबे","upcoming":"आने वाले","all":"अजूबे","error":"कुछ गलत हो गया"},"zh-Hans":{"title":"奇迹","explainer":"为世界奇迹上色。用金币和门票购买颜料并使用，画面中会随机出现一种颜色。集齐全部10种颜色即可完成奇迹。","levelProgress":"等级 %{a} / %{b}","countriesProgress":"国家 %{a} / %{b}","colors":"%{n}/10 种颜色","apply":"使用颜料（%{n}）","buy":"购买颜料","cost":"%{gold} 金币 · %{tickets} 门票","complete":"奇迹完成！","completeBody":"你完成了%{name}。","finished":"已完成的奇迹","upcoming":"即将开放","all":"奇迹","error":"出错了"},"he":{"title":"פלאים","explainer":"צבעו את פלאי העולם. קנו פיגמנטים בזהב ובכרטיסים, החילו אותם וצבע אקראי מהציור יופיע. השלימו את כל 10 הצבעים כדי לסיים את הפלא.","levelProgress":"רמה %{a} / %{b}","countriesProgress":"מדינות %{a} / %{b}","colors":"%{n}/10 צבעים","apply":"החל פיגמנט (%{n})","buy":"קנה פיגמנט","cost":"%{gold} זהב · %{tickets} כרטיסים","complete":"הפלא הושלם!","completeBody":"סיימת את %{name}.","finished":"פלאים שהושלמו","upcoming":"בקרוב","all":"פלאים","error":"משהו השתבש"},"ar":{"title":"العجائب","explainer":"لوّن عجائب العالم. اشترِ الأصباغ بالذهب والتذاكر وطبّقها ليظهر لون عشوائي من اللوحة. أكمل الألوان العشرة لإنهاء العجيبة.","levelProgress":"المستوى %{a} / %{b}","countriesProgress":"الدول %{a} / %{b}","colors":"%{n}/10 ألوان","apply":"تطبيق صبغة (%{n})","buy":"شراء صبغة","cost":"%{gold} ذهب · %{tickets} تذاكر","complete":"اكتملت العجيبة!","completeBody":"لقد أنهيت %{name}.","finished":"العجائب المكتملة","upcoming":"قريباً","all":"العجائب","error":"حدث خطأ ما"}};
  for (const [loc, w] of Object.entries(W)) Object.assign(translations[loc] as any, { wonders: w });
}

// Feature 12: Pigment Hunt
{
  const H: Record<string, Record<string, string>> = {"en":{"getPigments":"Get pigments","free":"Free (test mode)","huntTitle":"Pigment Hunt","huntBlurb":"%{n} hard questions, one mistake ends it · %{tickets} tickets","huntIntro":"%{n} hard questions on every topic: flags, capitals, shapes, colours, zoom and neighbours.","huntRules":"You get %{s} seconds per question. One wrong answer or a timeout ends the hunt. Only a perfect run earns a pigment.","huntCost":"%{n} tickets per try","huntEnter":"Enter the Hunt","huntQ":"Question %{n} / %{total}","askFlag":"Which country does this flag belong to?","askCapital":"Which country has %{capital} as its capital?","askShape":"Which country has this shape?","huntWon":"Pigment earned!","huntWonBody":"A pigment was added. Apply it in the Wonders tab.","huntLost":"The hunt is over","huntLostBody":"You answered %{a} of %{b} correctly. Try again when you are ready.","huntBack":"Back to Wonders"},"es":{"getPigments":"Consigue pigmentos","free":"Gratis (modo de prueba)","huntTitle":"Caza de pigmentos","huntBlurb":"%{n} preguntas difíciles, un error y se acaba · %{tickets} boletos","huntIntro":"%{n} preguntas difíciles de todos los temas: banderas, capitales, formas, colores, zoom y vecinos.","huntRules":"Tienes %{s} segundos por pregunta. Una respuesta incorrecta o quedarte sin tiempo termina la caza. Solo una partida perfecta da un pigmento.","huntCost":"%{n} boletos por intento","huntEnter":"Entrar a la caza","huntQ":"Pregunta %{n} / %{total}","askFlag":"¿A qué país pertenece esta bandera?","askCapital":"¿Qué país tiene %{capital} como capital?","askShape":"¿Qué país tiene esta forma?","huntWon":"¡Pigmento conseguido!","huntWonBody":"Se añadió un pigmento. Aplícalo en la pestaña Maravillas.","huntLost":"La caza terminó","huntLostBody":"Acertaste %{a} de %{b}. Inténtalo de nuevo cuando quieras.","huntBack":"Volver a Maravillas"},"fr":{"getPigments":"Obtenir des pigments","free":"Gratuit (mode test)","huntTitle":"Chasse aux pigments","huntBlurb":"%{n} questions difficiles, une erreur et c'est fini · %{tickets} tickets","huntIntro":"%{n} questions difficiles sur tous les thèmes : drapeaux, capitales, formes, couleurs, zoom et voisins.","huntRules":"Vous avez %{s} secondes par question. Une mauvaise réponse ou un temps écoulé met fin à la chasse. Seul un sans-faute rapporte un pigment.","huntCost":"%{n} tickets par essai","huntEnter":"Entrer dans la chasse","huntQ":"Question %{n} / %{total}","askFlag":"À quel pays appartient ce drapeau ?","askCapital":"Quel pays a %{capital} pour capitale ?","askShape":"Quel pays a cette forme ?","huntWon":"Pigment obtenu !","huntWonBody":"Un pigment a été ajouté. Appliquez-le dans l'onglet Merveilles.","huntLost":"La chasse est terminée","huntLostBody":"Vous avez répondu juste à %{a} sur %{b}. Réessayez quand vous voulez.","huntBack":"Retour aux Merveilles"},"hi":{"getPigments":"रंग पाएँ","free":"मुफ़्त (टेस्ट मोड)","huntTitle":"रंग की खोज","huntBlurb":"%{n} कठिन प्रश्न, एक गलती पर खत्म · %{tickets} टिकट","huntIntro":"हर विषय पर %{n} कठिन प्रश्न: झंडे, राजधानियाँ, आकार, रंग, ज़ूम और पड़ोसी।","huntRules":"हर प्रश्न के लिए %{s} सेकंड। एक गलत उत्तर या समय खत्म होने पर खोज समाप्त। केवल पूरी तरह सही दौर पर एक रंग मिलता है।","huntCost":"हर प्रयास के %{n} टिकट","huntEnter":"खोज शुरू करें","huntQ":"प्रश्न %{n} / %{total}","askFlag":"यह झंडा किस देश का है?","askCapital":"किस देश की राजधानी %{capital} है?","askShape":"यह आकार किस देश का है?","huntWon":"रंग मिल गया!","huntWonBody":"एक रंग जुड़ गया। इसे अजूबे टैब में लगाएँ।","huntLost":"खोज समाप्त","huntLostBody":"आपने %{b} में से %{a} सही दिए। तैयार होने पर फिर कोशिश करें।","huntBack":"अजूबों पर लौटें"},"zh-Hans":{"getPigments":"获取颜料","free":"免费（测试模式）","huntTitle":"颜料大搜寻","huntBlurb":"%{n} 道难题，答错一题即结束 · %{tickets} 门票","huntIntro":"%{n} 道各类难题：国旗、首都、形状、颜色、放大和邻国。","huntRules":"每题 %{s} 秒。答错或超时即结束。只有全对才能获得一份颜料。","huntCost":"每次 %{n} 门票","huntEnter":"开始搜寻","huntQ":"第 %{n} / %{total} 题","askFlag":"这面国旗属于哪个国家？","askCapital":"哪个国家的首都是%{capital}？","askShape":"哪个国家是这个形状？","huntWon":"获得颜料！","huntWonBody":"已添加一份颜料，请到“奇迹”标签中使用。","huntLost":"搜寻结束","huntLostBody":"你答对了 %{b} 题中的 %{a} 题。准备好后再试一次。","huntBack":"返回奇迹"},"he":{"getPigments":"קבלת פיגמנטים","free":"חינם (מצב בדיקה)","huntTitle":"ציד פיגמנטים","huntBlurb":"%{n} שאלות קשות, טעות אחת וזה נגמר · %{tickets} כרטיסים","huntIntro":"%{n} שאלות קשות בכל הנושאים: דגלים, בירות, צורות, צבעים, זום ושכנות.","huntRules":"יש לך %{s} שניות לכל שאלה. תשובה שגויה או פקיעת זמן מסיימות את הציד. רק ריצה מושלמת מרוויחה פיגמנט.","huntCost":"%{n} כרטיסים לניסיון","huntEnter":"כניסה לציד","huntQ":"שאלה %{n} / %{total}","askFlag":"לאיזו מדינה שייך הדגל הזה?","askCapital":"לאיזו מדינה %{capital} היא הבירה?","askShape":"לאיזו מדינה יש את הצורה הזו?","huntWon":"הרווחת פיגמנט!","huntWonBody":"נוסף פיגמנט. החל אותו בלשונית הפלאים.","huntLost":"הציד נגמר","huntLostBody":"ענית נכון על %{a} מתוך %{b}. נסה שוב כשתהיה מוכן.","huntBack":"חזרה לפלאים"},"ar":{"getPigments":"احصل على الأصباغ","free":"مجاني (وضع الاختبار)","huntTitle":"صيد الأصباغ","huntBlurb":"%{n} سؤالاً صعباً، خطأ واحد ينهي المحاولة · %{tickets} تذاكر","huntIntro":"%{n} سؤالاً صعباً في كل المواضيع: الأعلام والعواصم والأشكال والألوان والتكبير والجيران.","huntRules":"لديك %{s} ثانية لكل سؤال. إجابة خاطئة أو انتهاء الوقت ينهي الصيد. فقط الجولة المثالية تمنحك صبغة.","huntCost":"%{n} تذاكر لكل محاولة","huntEnter":"ادخل الصيد","huntQ":"السؤال %{n} / %{total}","askFlag":"لأي دولة ينتمي هذا العلم؟","askCapital":"أي دولة عاصمتها %{capital}؟","askShape":"أي دولة لها هذا الشكل؟","huntWon":"حصلت على صبغة!","huntWonBody":"تمت إضافة صبغة. طبّقها في تبويب العجائب.","huntLost":"انتهى الصيد","huntLostBody":"أجبت بشكل صحيح على %{a} من %{b}. حاول مجدداً عندما تكون جاهزاً.","huntBack":"العودة إلى العجائب"}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}
{
  const H: Record<string, Record<string, string>> = {"en":{"huntLeave":"Leave the hunt?","huntLeaveBody":"If you leave now, this question counts as a miss and the hunt is over.","huntLeaveBtn":"Leave"},"es":{"huntLeave":"¿Salir de la caza?","huntLeaveBody":"Si sales ahora, esta pregunta cuenta como fallo y la caza termina.","huntLeaveBtn":"Salir"},"fr":{"huntLeave":"Quitter la chasse ?","huntLeaveBody":"Si vous partez maintenant, cette question compte comme ratée et la chasse est terminée.","huntLeaveBtn":"Quitter"},"hi":{"huntLeave":"खोज छोड़ें?","huntLeaveBody":"अभी छोड़ने पर यह प्रश्न गलत गिना जाएगा और खोज समाप्त हो जाएगी।","huntLeaveBtn":"छोड़ें"},"zh-Hans":{"huntLeave":"离开搜寻？","huntLeaveBody":"现在离开会算作答错，搜寻将结束。","huntLeaveBtn":"离开"},"he":{"huntLeave":"לעזוב את הציד?","huntLeaveBody":"אם תעזוב עכשיו, השאלה תיחשב כפספוס והציד יסתיים.","huntLeaveBtn":"עזוב"},"ar":{"huntLeave":"مغادرة الصيد؟","huntLeaveBody":"إذا غادرت الآن ستُحتسب هذه الإجابة خاطئة وينتهي الصيد.","huntLeaveBtn":"مغادرة"}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}
{
  const H: Record<string, Record<string, string>> = {"en":{"ticketsN":"%{n} tickets","huntLockedBody":"The Pigment Hunt unlocks with Wonders: reach level %{level} and own %{countries} countries."},"es":{"ticketsN":"%{n} boletos","huntLockedBody":"La Caza de pigmentos se desbloquea con las Maravillas: llega al nivel %{level} y posee %{countries} países."},"fr":{"ticketsN":"%{n} tickets","huntLockedBody":"La Chasse aux pigments se débloque avec les Merveilles : atteignez le niveau %{level} et possédez %{countries} pays."},"hi":{"ticketsN":"%{n} टिकट","huntLockedBody":"रंग की खोज अजूबों के साथ खुलती है: स्तर %{level} तक पहुँचें और %{countries} देशों के मालिक बनें।"},"zh-Hans":{"ticketsN":"%{n} 门票","huntLockedBody":"颜料大搜寻随奇迹一同解锁：达到 %{level} 级并拥有 %{countries} 个国家。"},"he":{"ticketsN":"%{n} כרטיסים","huntLockedBody":"ציד הפיגמנטים נפתח עם הפלאים: הגע לרמה %{level} והחזק ב-%{countries} מדינות."},"ar":{"ticketsN":"%{n} تذاكر","huntLockedBody":"يُفتح صيد الأصباغ مع العجائب: بلغ المستوى %{level} وامتلك %{countries} دولة."}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}
{
  const H: Record<string, Record<string, string>> = {"en":{"huntKicker":"EXPEDITION","huntTagline":"Cross the world. Bring home the gem.","stage0":"Jungle","stage1":"Desert","stage2":"Peaks","stage3":"Seas","stage4":"Crystal Cave","huntChipQ":"%{n} questions","huntChipT":"%{s}s each","huntChipLife":"One mistake ends it"},"es":{"huntKicker":"EXPEDICIÓN","huntTagline":"Cruza el mundo. Trae la gema a casa.","stage0":"Selva","stage1":"Desierto","stage2":"Cumbres","stage3":"Mares","stage4":"Cueva de cristal","huntChipQ":"%{n} preguntas","huntChipT":"%{s} s cada una","huntChipLife":"Un error y se acaba"},"fr":{"huntKicker":"EXPÉDITION","huntTagline":"Traversez le monde. Rapportez la gemme.","stage0":"Jungle","stage1":"Désert","stage2":"Sommets","stage3":"Mers","stage4":"Grotte de cristal","huntChipQ":"%{n} questions","huntChipT":"%{s} s chacune","huntChipLife":"Une erreur et c'est fini"},"hi":{"huntKicker":"अभियान","huntTagline":"दुनिया पार करें। रत्न घर लाएँ।","stage0":"जंगल","stage1":"रेगिस्तान","stage2":"शिखर","stage3":"सागर","stage4":"क्रिस्टल गुफा","huntChipQ":"%{n} प्रश्न","huntChipT":"हर एक %{s} सेकंड","huntChipLife":"एक गलती और खत्म"},"zh-Hans":{"huntKicker":"远征","huntTagline":"横跨世界，带回宝石。","stage0":"丛林","stage1":"沙漠","stage2":"山峰","stage3":"海洋","stage4":"水晶洞","huntChipQ":"%{n} 道题","huntChipT":"每题 %{s} 秒","huntChipLife":"错一题即结束"},"he":{"huntKicker":"מסע","huntTagline":"חצו את העולם. הביאו הביתה את האבן.","stage0":"ג'ונגל","stage1":"מדבר","stage2":"פסגות","stage3":"ימים","stage4":"מערת קריסטל","huntChipQ":"%{n} שאלות","huntChipT":"%{s} שניות לכל אחת","huntChipLife":"טעות אחת וזה נגמר"},"ar":{"huntKicker":"رحلة استكشاف","huntTagline":"اعبر العالم. وعُد بالجوهرة.","stage0":"الغابة","stage1":"الصحراء","stage2":"القمم","stage3":"البحار","stage4":"كهف البلور","huntChipQ":"%{n} سؤالاً","huntChipT":"%{s} ثانية لكل سؤال","huntChipLife":"خطأ واحد ينهي الرحلة"}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}
// "pigment" is now called "gem" in the UI
{
  const H: Record<string, Record<string, string>> = {"en":{"explainer":"Paint the wonders of the world. Buy gems with gold and tickets, apply them, and a random colour of the picture appears. Finish all 10 colours to complete the wonder.","apply":"Apply gem (%{n})","buy":"Buy gem","getPigments":"Get gems","huntTitle":"Gem Hunt","huntRules":"You get %{s} seconds per question. One wrong answer or a timeout ends the hunt. Only a perfect run earns a gem.","huntWon":"Gem found!","huntWonBody":"A gem was added. Apply it in the Wonders tab.","huntLockedBody":"The Gem Hunt unlocks with Wonders: reach level %{level} and own %{countries} countries.","huntFinalTitle":"The final stretch","huntFinalBody":"You have crossed the world. The last 3 questions are the hardest: colours, zoom and neighbours, answered from memory.","huntFinalGo":"I'm ready"},"es":{"explainer":"Pinta las maravillas del mundo. Compra gemas con oro y boletos, aplícalas y aparece un color aleatorio de la imagen. Completa los 10 colores para terminar la maravilla.","apply":"Aplicar gema (%{n})","buy":"Comprar gema","getPigments":"Consigue gemas","huntTitle":"Caza de gemas","huntRules":"Tienes %{s} segundos por pregunta. Una respuesta incorrecta o quedarte sin tiempo termina la caza. Solo una partida perfecta da una gema.","huntWon":"¡Gema encontrada!","huntWonBody":"Se añadió una gema. Aplícala en la pestaña Maravillas.","huntLockedBody":"La Caza de gemas se desbloquea con las Maravillas: llega al nivel %{level} y posee %{countries} países.","huntFinalTitle":"El tramo final","huntFinalBody":"Has cruzado el mundo. Las últimas 3 preguntas son las más difíciles: colores, zoom y vecinos, respondidas de memoria.","huntFinalGo":"Estoy listo"},"fr":{"explainer":"Peignez les merveilles du monde. Achetez des gemmes avec de l'or et des tickets, appliquez-les et une couleur aléatoire du tableau apparaît. Complétez les 10 couleurs pour terminer la merveille.","apply":"Appliquer une gemme (%{n})","buy":"Acheter une gemme","getPigments":"Obtenir des gemmes","huntTitle":"Chasse aux gemmes","huntRules":"Vous avez %{s} secondes par question. Une mauvaise réponse ou un temps écoulé met fin à la chasse. Seul un sans-faute rapporte une gemme.","huntWon":"Gemme trouvée !","huntWonBody":"Une gemme a été ajoutée. Appliquez-la dans l'onglet Merveilles.","huntLockedBody":"La Chasse aux gemmes se débloque avec les Merveilles : atteignez le niveau %{level} et possédez %{countries} pays.","huntFinalTitle":"La dernière ligne droite","huntFinalBody":"Vous avez traversé le monde. Les 3 dernières questions sont les plus dures : couleurs, zoom et voisins, à répondre de mémoire.","huntFinalGo":"Je suis prêt"},"hi":{"explainer":"दुनिया के अजूबे रंगें। सोने और टिकट से रत्न खरीदें, उन्हें लगाएँ और तस्वीर का एक यादृच्छिक रंग दिखेगा। सभी 10 रंग पूरे करने पर अजूबा पूरा होता है।","apply":"रत्न लगाएँ (%{n})","buy":"रत्न खरीदें","getPigments":"रत्न पाएँ","huntTitle":"रत्न की खोज","huntRules":"हर प्रश्न के लिए %{s} सेकंड। एक गलत उत्तर या समय खत्म होने पर खोज समाप्त। केवल पूरी तरह सही दौर पर एक रत्न मिलता है।","huntWon":"रत्न मिल गया!","huntWonBody":"एक रत्न जुड़ गया। इसे अजूबे टैब में लगाएँ।","huntLockedBody":"रत्न की खोज अजूबों के साथ खुलती है: स्तर %{level} तक पहुँचें और %{countries} देशों के मालिक बनें।","huntFinalTitle":"अंतिम पड़ाव","huntFinalBody":"आपने दुनिया पार कर ली। आखिरी 3 प्रश्न सबसे कठिन हैं: रंग, ज़ूम और पड़ोसी, याददाश्त से।","huntFinalGo":"मैं तैयार हूँ"},"zh-Hans":{"explainer":"为世界奇迹上色。用金币和门票购买宝石并使用，画面中会随机出现一种颜色。集齐全部10种颜色即可完成奇迹。","apply":"使用宝石（%{n}）","buy":"购买宝石","getPigments":"获取宝石","huntTitle":"宝石大搜寻","huntRules":"每题 %{s} 秒。答错或超时即结束。只有全对才能获得一颗宝石。","huntWon":"找到宝石！","huntWonBody":"已添加一颗宝石，请到“奇迹”标签中使用。","huntLockedBody":"宝石大搜寻随奇迹一同解锁：达到 %{level} 级并拥有 %{countries} 个国家。","huntFinalTitle":"最后冲刺","huntFinalBody":"你已横跨世界。最后 3 题最难：颜色、放大和邻国，凭记忆作答。","huntFinalGo":"我准备好了"},"he":{"explainer":"צבעו את פלאי העולם. קנו אבני חן בזהב ובכרטיסים, החילו אותן וצבע אקראי מהציור יופיע. השלימו את כל 10 הצבעים כדי לסיים את הפלא.","apply":"החל אבן חן (%{n})","buy":"קנה אבן חן","getPigments":"קבלת אבני חן","huntTitle":"ציד אבני חן","huntRules":"יש לך %{s} שניות לכל שאלה. תשובה שגויה או פקיעת זמן מסיימות את הציד. רק ריצה מושלמת מרוויחה אבן חן.","huntWon":"נמצאה אבן חן!","huntWonBody":"נוספה אבן חן. החל אותה בלשונית הפלאים.","huntLockedBody":"ציד אבני החן נפתח עם הפלאים: הגע לרמה %{level} והחזק ב-%{countries} מדינות.","huntFinalTitle":"הקו האחרון","huntFinalBody":"חצית את העולם. 3 השאלות האחרונות הן הקשות ביותר: צבעים, זום ושכנות, מהזיכרון.","huntFinalGo":"אני מוכן"},"ar":{"explainer":"لوّن عجائب العالم. اشترِ الجواهر بالذهب والتذاكر وطبّقها ليظهر لون عشوائي من اللوحة. أكمل الألوان العشرة لإنهاء العجيبة.","apply":"تطبيق جوهرة (%{n})","buy":"شراء جوهرة","getPigments":"احصل على الجواهر","huntTitle":"صيد الجواهر","huntRules":"لديك %{s} ثانية لكل سؤال. إجابة خاطئة أو انتهاء الوقت ينهي الصيد. فقط الجولة المثالية تمنحك جوهرة.","huntWon":"عثرت على جوهرة!","huntWonBody":"تمت إضافة جوهرة. طبّقها في تبويب العجائب.","huntLockedBody":"يُفتح صيد الجواهر مع العجائب: بلغ المستوى %{level} وامتلك %{countries} دولة.","huntFinalTitle":"المرحلة الأخيرة","huntFinalBody":"لقد عبرت العالم. آخر 3 أسئلة هي الأصعب: الألوان والتكبير والجيران، من الذاكرة.","huntFinalGo":"أنا جاهز"}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}
{
  const H: Record<string, Record<string, string>> = {"en":{"apply":"Use gems (%{n})","huntUse":"Use your gem","huntBackQuizzes":"Back to quizzes","huntTryAgain":"Try again","huntWon":"GEM FOUND!","huntWonBody":"You crossed the world without a single mistake. Your gem is waiting on your wonder."},"es":{"apply":"Usar gemas (%{n})","huntUse":"Usar tu gema","huntBackQuizzes":"Volver a los cuestionarios","huntTryAgain":"Intentar de nuevo","huntWon":"¡GEMA ENCONTRADA!","huntWonBody":"Cruzaste el mundo sin un solo error. Tu gema te espera en tu maravilla."},"fr":{"apply":"Utiliser les gemmes (%{n})","huntUse":"Utiliser votre gemme","huntBackQuizzes":"Retour aux quiz","huntTryAgain":"Réessayer","huntWon":"GEMME TROUVÉE !","huntWonBody":"Vous avez traversé le monde sans la moindre erreur. Votre gemme vous attend sur votre merveille."},"hi":{"apply":"रत्न इस्तेमाल करें (%{n})","huntUse":"अपना रत्न इस्तेमाल करें","huntBackQuizzes":"क्विज़ पर लौटें","huntTryAgain":"फिर कोशिश करें","huntWon":"रत्न मिल गया!","huntWonBody":"आपने बिना एक भी गलती के दुनिया पार कर ली। आपका रत्न आपके अजूबे पर इंतज़ार कर रहा है।"},"zh-Hans":{"apply":"使用宝石（%{n}）","huntUse":"使用你的宝石","huntBackQuizzes":"返回测验","huntTryAgain":"再试一次","huntWon":"找到宝石！","huntWonBody":"你一题未错地横跨了世界。你的宝石正在奇迹中等你。"},"he":{"apply":"השתמש באבני חן (%{n})","huntUse":"השתמש באבן החן שלך","huntBackQuizzes":"חזרה לחידונים","huntTryAgain":"נסה שוב","huntWon":"נמצאה אבן חן!","huntWonBody":"חצית את העולם בלי טעות אחת. אבן החן שלך מחכה בפלא שלך."},"ar":{"apply":"استخدم الجواهر (%{n})","huntUse":"استخدم جوهرتك","huntBackQuizzes":"العودة إلى الاختبارات","huntTryAgain":"حاول مجدداً","huntWon":"عثرت على جوهرة!","huntWonBody":"عبرت العالم دون أي خطأ. جوهرتك بانتظارك في عجيبتك."}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}

{
  const H: Record<string, Record<string, string>> = {"en":{"huntAgainTitle":"Dive back in?","huntAgainBody":"Another hunt costs %{n} tickets. Only a perfect run earns a gem.","huntAgainGo":"Pay %{n} tickets","huntAgainNo":"Not now"},"es":{"huntAgainTitle":"¿Volver a intentarlo?","huntAgainBody":"Otra caza cuesta %{n} boletos. Solo una partida perfecta da una gema.","huntAgainGo":"Pagar %{n} boletos","huntAgainNo":"Ahora no"},"fr":{"huntAgainTitle":"Replonger ?","huntAgainBody":"Une nouvelle chasse coûte %{n} tickets. Seul un sans-faute rapporte une gemme.","huntAgainGo":"Payer %{n} tickets","huntAgainNo":"Pas maintenant"},"hi":{"huntAgainTitle":"फिर से उतरें?","huntAgainBody":"एक और खोज की कीमत %{n} टिकट है। केवल पूरी तरह सही दौर पर रत्न मिलता है।","huntAgainGo":"%{n} टिकट दें","huntAgainNo":"अभी नहीं"},"zh-Hans":{"huntAgainTitle":"再来一次？","huntAgainBody":"再搜寻一次需要 %{n} 张门票。只有全对才能获得宝石。","huntAgainGo":"支付 %{n} 张门票","huntAgainNo":"以后再说"},"he":{"huntAgainTitle":"לצלול שוב?","huntAgainBody":"ציד נוסף עולה %{n} כרטיסים. רק ריצה מושלמת מרוויחה אבן חן.","huntAgainGo":"שלם %{n} כרטיסים","huntAgainNo":"לא עכשיו"},"ar":{"huntAgainTitle":"هل تعود للصيد؟","huntAgainBody":"جولة صيد أخرى تكلف %{n} تذكرة. فقط الجولة المثالية تمنحك جوهرة.","huntAgainGo":"ادفع %{n} تذكرة","huntAgainNo":"ليس الآن"}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}

{
  const H: Record<string, Record<string, string>> = {"en":{"huntWonTitle":"Gem Found","huntLostTitle":"Hunt Failed","huntWonSub":"Hunt successful, use the gem to advance your wonders.","huntLostSub":"Unfortunately, it wasn't enough."},"es":{"huntWonTitle":"Gema encontrada","huntLostTitle":"Caza fallida","huntWonSub":"Caza completada: usa la gema para avanzar tus maravillas.","huntLostSub":"Por desgracia, no fue suficiente."},"fr":{"huntWonTitle":"Gemme trouvée","huntLostTitle":"Chasse ratée","huntWonSub":"Chasse réussie : utilisez la gemme pour faire avancer vos merveilles.","huntLostSub":"Malheureusement, ce n'était pas suffisant."},"hi":{"huntWonTitle":"रत्न मिल गया","huntLostTitle":"खोज विफल","huntWonSub":"खोज सफल रही, अपने अजूबों को आगे बढ़ाने के लिए रत्न का इस्तेमाल करें।","huntLostSub":"दुर्भाग्य से, यह काफ़ी नहीं था।"},"zh-Hans":{"huntWonTitle":"找到宝石","huntLostTitle":"搜寻失败","huntWonSub":"搜寻成功，使用宝石推进你的奇迹。","huntLostSub":"很遗憾，还差一点。"},"he":{"huntWonTitle":"נמצאה אבן חן","huntLostTitle":"הציד נכשל","huntWonSub":"הציד הצליח, השתמש באבן החן כדי לקדם את הפלאים שלך.","huntLostSub":"לצערנו, זה לא הספיק."},"ar":{"huntWonTitle":"تم العثور على جوهرة","huntLostTitle":"فشل الصيد","huntWonSub":"نجح الصيد، استخدم الجوهرة لتتقدم في عجائبك.","huntLostSub":"للأسف، لم يكن ذلك كافياً."}};
  for (const [loc, h] of Object.entries(H)) Object.assign((translations[loc] as any).wonders, h);
}
// Feature 10: Events (double rewards + shop sales)
{
  const E: Record<string, any> = {"en":{"doubleTag":"2x EVENT","saleTag":"SALE","endsIn":"ends in %{time}","doubleBanner":"%{quiz} pays %{mult}x gold and XP","saleBanner":"-%{pct}% on %{what}","saleBonus":"+bonus gold on gold packs","eventRow":"Event bonus","saleTarget":{"avatars":"avatars","avatar":"an avatar","tickets":"tickets","upgrades":"upgrades","potions":"potions"}},"es":{"doubleTag":"EVENTO x2","saleTag":"OFERTA","endsIn":"termina en %{time}","doubleBanner":"%{quiz} da %{mult}x de oro y XP","saleBanner":"-%{pct}% en %{what}","saleBonus":"+oro extra en paquetes de oro","eventRow":"Bono de evento","saleTarget":{"avatars":"avatares","avatar":"un avatar","tickets":"boletos","upgrades":"mejoras","potions":"pociones"}},"fr":{"doubleTag":"ÉVÉNEMENT x2","saleTag":"SOLDES","endsIn":"se termine dans %{time}","doubleBanner":"%{quiz} rapporte %{mult}x d'or et d'XP","saleBanner":"-%{pct}% sur %{what}","saleBonus":"+or bonus sur les packs d'or","eventRow":"Bonus d'événement","saleTarget":{"avatars":"les avatars","avatar":"un avatar","tickets":"les tickets","upgrades":"les améliorations","potions":"les potions"}},"hi":{"doubleTag":"2x इवेंट","saleTag":"सेल","endsIn":"%{time} में खत्म","doubleBanner":"%{quiz} में %{mult}x सोना और XP","saleBanner":"%{what} पर -%{pct}%","saleBonus":"+गोल्ड पैक पर बोनस सोना","eventRow":"इवेंट बोनस","saleTarget":{"avatars":"अवतार","avatar":"एक अवतार","tickets":"टिकट","upgrades":"अपग्रेड","potions":"पोशन"}},"zh-Hans":{"doubleTag":"双倍活动","saleTag":"促销","endsIn":"%{time}后结束","doubleBanner":"%{quiz} 奖励 %{mult} 倍金币和 XP","saleBanner":"%{what} -%{pct}%","saleBonus":"金币包额外赠送金币","eventRow":"活动奖励","saleTarget":{"avatars":"头像","avatar":"一个头像","tickets":"门票","upgrades":"升级","potions":"药水"}},"he":{"doubleTag":"אירוע x2","saleTag":"מבצע","endsIn":"מסתיים בעוד %{time}","doubleBanner":"%{quiz} מעניק %{mult}x זהב ו-XP","saleBanner":"-%{pct}% על %{what}","saleBonus":"+זהב בונוס בחבילות זהב","eventRow":"בונוס אירוע","saleTarget":{"avatars":"אווטארים","avatar":"אווטאר","tickets":"כרטיסים","upgrades":"שדרוגים","potions":"שיקויים"}},"ar":{"doubleTag":"حدث x2","saleTag":"تخفيض","endsIn":"ينتهي خلال %{time}","doubleBanner":"%{quiz} يمنح %{mult}x من الذهب وXP","saleBanner":"-%{pct}% على %{what}","saleBonus":"+ذهب إضافي في حزم الذهب","eventRow":"مكافأة الحدث","saleTarget":{"avatars":"الصور الرمزية","avatar":"صورة رمزية","tickets":"التذاكر","upgrades":"الترقيات","potions":"الجرعات"}}};
  for (const [loc, e] of Object.entries(E)) (translations[loc] as any).events = e;
}
// Feature 10: daily item sale banner
{
  const D: Record<string, string> = {"en":"Daily sale: -%{pct}% on %{n} items, shown first","es":"Oferta diaria: -%{pct}% en %{n} artículos, mostrados primero","fr":"Soldes du jour : -%{pct}% sur %{n} articles, affichés en premier","hi":"आज की सेल: %{n} आइटम पर -%{pct}%, सबसे ऊपर","zh-Hans":"每日特卖：%{n} 件商品 -%{pct}%，置顶显示","he":"מבצע יומי: -%{pct}% על %{n} פריטים, מוצגים ראשונים","ar":"تخفيض اليوم: -%{pct}% على %{n} عناصر، تظهر أولاً"};
  for (const [loc, d] of Object.entries(D)) (translations[loc] as any).events.dailySale = d;
}
{
  const C: Record<string, Record<string, string>> = {"en":{"title":"Backgrounds","none":"No background","equipped":"Equipped","lockedWonder":"Finish this wonder to unlock","lockedConqueror":"Included with Conqueror","lockedOther":"Earn it from milestones and events","equipFailed":"Couldn't change the background","preview":"Preview"},"es":{"title":"Fondos","none":"Sin fondo","equipped":"Equipado","lockedWonder":"Completa esta maravilla para desbloquearlo","lockedConqueror":"Incluido con Conqueror","lockedOther":"Consíguelo con hitos y eventos","equipFailed":"No se pudo cambiar el fondo","preview":"Vista previa"},"fr":{"title":"Arrière-plans","none":"Aucun arrière-plan","equipped":"Équipé","lockedWonder":"Termine cette merveille pour le débloquer","lockedConqueror":"Inclus avec Conqueror","lockedOther":"À gagner via les paliers et événements","equipFailed":"Impossible de changer l'arrière-plan","preview":"Aperçu"},"hi":{"title":"बैकग्राउंड","none":"कोई बैकग्राउंड नहीं","equipped":"लगाया हुआ","lockedWonder":"अनलॉक करने के लिए यह अजूबा पूरा करें","lockedConqueror":"Conqueror के साथ शामिल","lockedOther":"माइलस्टोन और इवेंट से पाएँ","equipFailed":"बैकग्राउंड नहीं बदल सका","preview":"पूर्वावलोकन"},"zh-Hans":{"title":"背景","none":"无背景","equipped":"已装备","lockedWonder":"完成此奇迹即可解锁","lockedConqueror":"Conqueror 专属","lockedOther":"通过里程碑和活动获得","equipFailed":"无法更改背景","preview":"预览"},"he":{"title":"רקעים","none":"ללא רקע","equipped":"מצויד","lockedWonder":"סיימו את הפלא הזה כדי לפתוח","lockedConqueror":"כלול ב-Conqueror","lockedOther":"מרוויחים בהישגים ובאירועים","equipFailed":"לא ניתן לשנות את הרקע","preview":"תצוגה מקדימה"},"ar":{"title":"الخلفيات","none":"بدون خلفية","equipped":"مجهّز","lockedWonder":"أكمل هذه العجيبة لفتحها","lockedConqueror":"مضمّنة مع Conqueror","lockedOther":"احصل عليها من المراحل والأحداث","equipFailed":"تعذر تغيير الخلفية","preview":"معاينة"}};
  for (const [loc, c] of Object.entries(C)) (translations[loc] as any).collection = Object.assign((translations[loc] as any).collection ?? {}, c);
}
{
  const C: Record<string, Record<string, string>> = {"en":{"avatars":"Avatars","useBg":"Use as background","removeBg":"Remove background","owned":"Owned"},"es":{"avatars":"Avatares","useBg":"Usar como fondo","removeBg":"Quitar fondo","owned":"Tuyos"},"fr":{"avatars":"Avatars","useBg":"Utiliser comme arrière-plan","removeBg":"Retirer l'arrière-plan","owned":"Possédés"},"hi":{"avatars":"अवतार","useBg":"बैकग्राउंड बनाएँ","removeBg":"बैकग्राउंड हटाएँ","owned":"आपके पास"},"zh-Hans":{"avatars":"头像","useBg":"设为背景","removeBg":"移除背景","owned":"已拥有"},"he":{"avatars":"אווטארים","useBg":"השתמש כרקע","removeBg":"הסר רקע","owned":"ברשותך"},"ar":{"avatars":"الصور الرمزية","useBg":"استخدم كخلفية","removeBg":"إزالة الخلفية","owned":"تملكها"}};
  for (const [loc, c] of Object.entries(C)) Object.assign((translations[loc] as any).collection, c);
}
{
  const C: Record<string, Record<string, string>> = {"en":{"flags":"Flags","standard":"Standard avatars","equip":"Equip","countries":"Countries","symbols":"Symbols & fun"},"es":{"flags":"Banderas","standard":"Avatares estándar","equip":"Equipar","countries":"Países","symbols":"Símbolos y diversión"},"fr":{"flags":"Drapeaux","standard":"Avatars standard","equip":"Équiper","countries":"Pays","symbols":"Symboles et fun"},"hi":{"flags":"झंडे","standard":"सामान्य अवतार","equip":"लगाएँ","countries":"देश","symbols":"प्रतीक और मज़ेदार"},"zh-Hans":{"flags":"旗帜","standard":"普通头像","equip":"装备","countries":"国家","symbols":"符号与趣味"},"he":{"flags":"דגלים","standard":"אווטארים רגילים","equip":"צייד","countries":"מדינות","symbols":"סמלים ומהנה"},"ar":{"flags":"الأعلام","standard":"الصور الرمزية العادية","equip":"تجهيز","countries":"الدول","symbols":"رموز وطرائف"}};
  for (const [loc, c] of Object.entries(C)) Object.assign((translations[loc] as any).collection, c);
}
{
  const C: Record<string, any> = {"en":{"home":{"accomplishments":"Accomplishments"},"quizMenu":{"dailyQuests":"Daily Missions"}},"es":{"home":{"accomplishments":"Logros"},"quizMenu":{"dailyQuests":"Misiones diarias"}},"fr":{"home":{"accomplishments":"Accomplissements"},"quizMenu":{"dailyQuests":"Missions quotidiennes"}},"hi":{"home":{"accomplishments":"उपलब्धियाँ"},"quizMenu":{"dailyQuests":"दैनिक मिशन"}},"zh-Hans":{"home":{"accomplishments":"成就"},"quizMenu":{"dailyQuests":"每日任务"}},"he":{"home":{"accomplishments":"הישגים"},"quizMenu":{"dailyQuests":"משימות יומיות"}},"ar":{"home":{"accomplishments":"الإنجازات"},"quizMenu":{"dailyQuests":"المهام اليومية"}}};
  for (const [loc, c] of Object.entries(C)) { Object.assign((translations[loc] as any).home, c.home); Object.assign((translations[loc] as any).quizMenu, c.quizMenu); }
}
{
  const C: Record<string, string> = {"en":"Collections","es":"Colecciones","fr":"Collections","hi":"संग्रह","zh-Hans":"收藏","he":"אוספים","ar":"المجموعات"};
  for (const [loc, v] of Object.entries(C)) (translations[loc] as any).home.collections = v;
}
{
  const K: Record<string, Record<string, string>> = {"compass.dead":{"en":"DEAD CENTRE!","es":"¡EN EL CENTRO EXACTO!","fr":"PILE AU CENTRE !","hi":"ठीक निशाने पर!","zh-Hans":"正中靶心！","he":"בול בול!","ar":"في المنتصف تمامًا!"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"dailyChest.lockedBtn":{"en":"Locked","es":"Bloqueado","fr":"Verrouillé","hi":"लॉक है","zh-Hans":"已锁定","he":"נעול","ar":"مقفل"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"questionText.whichFlag":{"en":"Which country does this flag belong to?","es":"¿A qué país pertenece esta bandera?","fr":"À quel pays appartient ce drapeau ?","hi":"यह झंडा किस देश का है?","zh-Hans":"这面旗帜属于哪个国家？","he":"לאיזו מדינה שייך הדגל הזה?","ar":"لأي دولة ينتمي هذا العلم؟"},"questionText.whichCapital":{"en":"Which country has %{capital} as its capital?","es":"¿Qué país tiene a %{capital} como capital?","fr":"Quel pays a %{capital} pour capitale ?","hi":"किस देश की राजधानी %{capital} है?","zh-Hans":"哪个国家的首都是%{capital}？","he":"איזו מדינה בירתה %{capital}?","ar":"أي دولة عاصمتها %{capital}؟"},"questionText.sharesBorder":{"en":"Which of these countries shares a border with %{name}?","es":"¿Cuál de estos países tiene frontera con %{name}?","fr":"Lequel de ces pays partage une frontière avec %{name} ?","hi":"इनमें से कौन सा देश %{name} के साथ सीमा साझा करता है?","zh-Hans":"以下哪个国家与%{name}接壤？","he":"איזו מהמדינות האלה חולקת גבול עם %{name}?","ar":"أي من هذه الدول تشترك في حدود مع %{name}؟"},"questionText.notSharesBorder":{"en":"Which of these countries does NOT share a border with %{name}?","es":"¿Cuál de estos países NO tiene frontera con %{name}?","fr":"Lequel de ces pays NE partage PAS de frontière avec %{name} ?","hi":"इनमें से कौन सा देश %{name} के साथ सीमा साझा नहीं करता?","zh-Hans":"以下哪个国家与%{name}不接壤？","he":"איזו מהמדינות האלה לא חולקת גבול עם %{name}?","ar":"أي من هذه الدول لا تشترك في حدود مع %{name}؟"},"questionText.largestArea":{"en":"Which of these countries has the LARGEST area?","es":"¿Cuál de estos países tiene la MAYOR superficie?","fr":"Lequel de ces pays a la PLUS GRANDE superficie ?","hi":"इनमें से किस देश का क्षेत्रफल सबसे बड़ा है?","zh-Hans":"以下哪个国家的面积最大？","he":"לאיזו מהמדינות האלה יש את השטח הגדול ביותר?","ar":"أي من هذه الدول لها أكبر مساحة؟"},"questionText.capitalOf":{"en":"What is the capital of %{name}?","es":"¿Cuál es la capital de %{name}?","fr":"Quelle est la capitale de %{name} ?","hi":"%{name} की राजधानी क्या है?","zh-Hans":"%{name}的首都是哪里？","he":"מהי בירת %{name}?","ar":"ما هي عاصمة %{name}؟"},"questionText.flagOf":{"en":"Which of these is the flag of %{name}?","es":"¿Cuál de estas es la bandera de %{name}?","fr":"Lequel de ces drapeaux est celui de %{name} ?","hi":"इनमें से कौन सा %{name} का झंडा है?","zh-Hans":"以下哪面是%{name}的旗帜？","he":"איזה מאלה הוא הדגל של %{name}?","ar":"أي من هذه هو علم %{name}؟"},"questionText.shapeOf":{"en":"Which of these is the shape of %{name}?","es":"¿Cuál de estas es la silueta de %{name}?","fr":"Laquelle de ces formes est celle de %{name} ?","hi":"इनमें से कौन सा %{name} का आकार है?","zh-Hans":"以下哪个是%{name}的轮廓？","he":"איזו מאלה היא הצורה של %{name}?","ar":"أي من هذه هو شكل %{name}؟"},"questionText.whichShape":{"en":"Which country has this shape?","es":"¿Qué país tiene esta forma?","fr":"Quel pays a cette forme ?","hi":"किस देश का यह आकार है?","zh-Hans":"哪个国家的轮廓是这样的？","he":"לאיזו מדינה יש את הצורה הזו?","ar":"أي دولة لها هذا الشكل؟"},"questionText.pop":{"en":"Pop: %{n}","es":"Pobl.: %{n}","fr":"Pop. : %{n}","hi":"जनसंख्या: %{n}","zh-Hans":"人口：%{n}","he":"אוכלוסייה: %{n}","ar":"السكان: %{n}"},"questionText.area":{"en":"Area: %{n} km²","es":"Área: %{n} km²","fr":"Superficie : %{n} km²","hi":"क्षेत्रफल: %{n} km²","zh-Hans":"面积：%{n} km²","he":"שטח: %{n} קמ״ר","ar":"المساحة: %{n} كم²"},"millionaireQuiz.displayInShop":{"en":"Display in Shop","es":"Ver en la tienda","fr":"Voir dans la boutique","hi":"शॉप में देखें","zh-Hans":"在商店中查看","he":"הצג בחנות","ar":"عرض في المتجر"},"millionaireQuiz.gotIt":{"en":"Got it","es":"Entendido","fr":"Compris","hi":"समझ गया","zh-Hans":"知道了","he":"הבנתי","ar":"حسنًا"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"premium.weekly":{"en":"Weekly","es":"Semanal","fr":"Hebdomadaire","hi":"साप्ताहिक","zh-Hans":"每周","he":"שבועי","ar":"أسبوعي"},"premium.yearly":{"en":"Yearly","es":"Anual","fr":"Annuel","hi":"वार्षिक","zh-Hans":"每年","he":"שנתי","ar":"سنوي"},"premium.weeklyPer":{"en":"/week","es":"/semana","fr":"/semaine","hi":"/सप्ताह","zh-Hans":"/周","he":"/שבוע","ar":"/أسبوع"},"premium.yearlyPer":{"en":"/year","es":"/año","fr":"/an","hi":"/वर्ष","zh-Hans":"/年","he":"/שנה","ar":"/سنة"},"premium.getWeekly":{"en":"Start Weekly","es":"Comenzar Semanal","fr":"Commencer Hebdomadaire","hi":"साप्ताहिक शुरू करें","zh-Hans":"开始每周订阅","he":"התחל שבועי","ar":"ابدأ الخطة الأسبوعية"},"premium.getYearly":{"en":"Start Yearly","es":"Comenzar Anual","fr":"Commencer Annuel","hi":"वार्षिक शुरू करें","zh-Hans":"开始每年订阅","he":"התחל שנתי","ar":"ابدأ الخطة السنوية"},"premium.urgencyBanner":{"en":"Weekly or yearly plan — cancel anytime — ","es":"Plan semanal o anual — cancela cuando quieras — ","fr":"Plan hebdomadaire ou annuel — annulez à tout moment — ","hi":"साप्ताहिक या वार्षिक प्लान — कभी भी रद्द करें — ","zh-Hans":"每周或每年计划 — 随时取消 — ","he":"תוכנית שבועית או שנתית — ביטול בכל עת — ","ar":"خطة أسبوعية أو سنوية — إلغاء في أي وقت — "},"premium.faq1q":{"en":"Which plans are available?","es":"¿Qué planes hay?","fr":"Quels plans sont disponibles ?","hi":"कौन से प्लान उपलब्ध हैं?","zh-Hans":"有哪些计划？","he":"אילו תוכניות זמינות?","ar":"ما الخطط المتاحة؟"},"premium.faq1a":{"en":"Weekly and yearly subscriptions. Both include every Conqueror perk, and the yearly plan costs less per week.","es":"Suscripciones semanal y anual. Ambas incluyen todas las ventajas de Conquistador; la anual sale más barata por semana.","fr":"Abonnements hebdomadaire et annuel. Les deux incluent tous les avantages Conquérant ; l'annuel coûte moins cher par semaine.","hi":"साप्ताहिक और वार्षिक सदस्यता। दोनों में सभी Conqueror लाभ शामिल हैं, और वार्षिक प्लान प्रति सप्ताह सस्ता है।","zh-Hans":"每周和每年订阅。两者都包含所有征服者特权，年度计划每周更划算。","he":"מנוי שבועי ושנתי. שניהם כוללים את כל ההטבות של כובש, והשנתי זול יותר לשבוע.","ar":"اشتراك أسبوعي وسنوي. كلاهما يشمل كل مزايا الفاتح، والسنوي أرخص لكل أسبوع."},"premium.faq2q":{"en":"Can I cancel anytime?","es":"¿Puedo cancelar cuando quiera?","fr":"Puis-je annuler à tout moment ?","hi":"क्या मैं कभी भी रद्द कर सकता हूं?","zh-Hans":"我可以随时取消吗？","he":"האם אפשר לבטל בכל עת?","ar":"هل يمكنني الإلغاء في أي وقت؟"},"premium.faq2a":{"en":"Yes. Cancel in one tap from your App Store / Google Play subscription settings. You keep Conqueror until the end of the paid period.","es":"Sí. Cancela con un toque desde los ajustes de suscripción de App Store / Google Play. Conservas Conquistador hasta el final del periodo pagado.","fr":"Oui. Annulez en un clic depuis les réglages d'abonnement App Store / Google Play. Vous gardez Conquérant jusqu'à la fin de la période payée.","hi":"हां। App Store / Google Play सदस्यता सेटिंग से एक टैप में रद्द करें। भुगतान की अवधि तक Conqueror बना रहता है।","zh-Hans":"可以。在 App Store / Google Play 订阅设置中一键取消，付费期结束前仍享有征服者权益。","he":"כן. בטל בלחיצה אחת מהגדרות המנוי ב-App Store / Google Play. כובש נשאר פעיל עד סוף התקופה ששולמה.","ar":"نعم. ألغِ بنقرة واحدة من إعدادات الاشتراك في App Store / Google Play. تبقى مزايا الفاتح حتى نهاية الفترة المدفوعة."},"store.title":{"en":"Store","es":"Tienda","fr":"Boutique","hi":"स्टोर","zh-Hans":"商店","he":"חנות","ar":"المتجر"},"store.sectionGold":{"en":"Gold","es":"Oro","fr":"Or","hi":"सोना","zh-Hans":"金币","he":"זהב","ar":"الذهب"},"store.sectionTickets":{"en":"Tickets","es":"Tickets","fr":"Tickets","hi":"टिकट","zh-Hans":"门票","he":"כרטיסים","ar":"التذاكر"},"store.sectionMaps":{"en":"Unlimited Maps","es":"Mapas ilimitados","fr":"Cartes illimitées","hi":"असीमित मैप","zh-Hans":"无限地图","he":"מפות ללא הגבלה","ar":"خرائط غير محدودة"},"store.sectionSpecial":{"en":"More","es":"Más","fr":"Plus","hi":"और","zh-Hans":"更多","he":"עוד","ar":"المزيد"},"store.ticketsTitle":{"en":"%{n} Tickets","es":"%{n} tickets","fr":"%{n} tickets","hi":"%{n} टिकट","zh-Hans":"%{n} 张门票","he":"%{n} כרטיסים","ar":"%{n} تذكرة"},"store.ticketsSub":{"en":"Play Millionaire and more","es":"Juega Millonario y más","fr":"Jouez à Millionnaire et plus","hi":"Millionaire और बहुत कुछ खेलें","zh-Hans":"畅玩百万富翁等模式","he":"שחק מיליונר ועוד","ar":"العب المليونير والمزيد"},"store.ticketsAmount":{"en":"+%{n} Tickets","es":"+%{n} tickets","fr":"+%{n} tickets","hi":"+%{n} टिकट","zh-Hans":"+%{n} 张门票","he":"+%{n} כרטיסים","ar":"+%{n} تذكرة"},"store.ticketsAdded":{"en":"+%{n} Tickets added","es":"+%{n} tickets añadidos","fr":"+%{n} tickets ajoutés","hi":"+%{n} टिकट जोड़े गए","zh-Hans":"已添加 %{n} 张门票","he":"נוספו %{n} כרטיסים","ar":"تمت إضافة %{n} تذكرة"},"store.unlimitedMapsTitle":{"en":"Unlimited Maps","es":"Mapas ilimitados","fr":"Cartes illimitées","hi":"असीमित मैप","zh-Hans":"无限地图","he":"מפות ללא הגבלה","ar":"خرائط غير محدودة"},"store.unlimitedMapsSub":{"en":"One-time purchase. Play map quizzes with no limit, forever.","es":"Pago único. Juega cuestionarios de mapas sin límite, para siempre.","fr":"Achat unique. Jouez aux quiz de cartes sans limite, pour toujours.","hi":"एक बार का भुगतान। मैप क्विज़ बिना सीमा के, हमेशा के लिए।","zh-Hans":"一次性购买。永久无限畅玩地图测验。","he":"רכישה חד פעמית. שחק חידוני מפות ללא הגבלה, לתמיד.","ar":"دفعة واحدة. العب اختبارات الخرائط بلا حدود، للأبد."},"store.mapsAmount":{"en":"Unlimited, forever","es":"Ilimitado, para siempre","fr":"Illimité, pour toujours","hi":"असीमित, हमेशा","zh-Hans":"永久无限","he":"ללא הגבלה, לתמיד","ar":"غير محدود، للأبد"},"store.mapsUnlocked":{"en":"Unlimited Maps unlocked!","es":"¡Mapas ilimitados desbloqueados!","fr":"Cartes illimitées débloquées !","hi":"असीमित मैप अनलॉक हो गए!","zh-Hans":"已解锁无限地图！","he":"מפות ללא הגבלה נפתחו!","ar":"تم فتح الخرائط غير المحدودة!"},"store.owned":{"en":"Owned","es":"Adquirido","fr":"Possédé","hi":"आपके पास है","zh-Hans":"已拥有","he":"ברשותך","ar":"مملوك"},"store.mythicTitle":{"en":"Mythic Chest","es":"Cofre Mítico","fr":"Coffre Mythique","hi":"Mythic चेस्ट","zh-Hans":"神话宝箱","he":"תיבת מית׳יק","ar":"صندوق أسطوري"},"store.mythicSub":{"en":"Open for rare rewards and avatars","es":"Ábrelo para recompensas y avatares raros","fr":"Ouvrez pour des récompenses et avatars rares","hi":"दुर्लभ इनाम और अवतार पाएं","zh-Hans":"开启获得稀有奖励和头像","he":"פתח לפרסים ואווטארים נדירים","ar":"افتحه لمكافآت وصور رمزية نادرة"},"store.conquerorTitle":{"en":"Conqueror","es":"Conquistador","fr":"Conquérant","hi":"Conqueror","zh-Hans":"征服者","he":"כובש","ar":"الفاتح"},"store.conquerorSub":{"en":"Weekly or yearly — 2x rewards, unlimited maps","es":"Semanal o anual — 2x recompensas, mapas ilimitados","fr":"Hebdo ou annuel — 2x récompenses, cartes illimitées","hi":"साप्ताहिक या वार्षिक — 2x इनाम, असीमित मैप","zh-Hans":"每周或每年 — 双倍奖励、无限地图","he":"שבועי או שנתי — פי 2 פרסים, מפות ללא הגבלה","ar":"أسبوعي أو سنوي — مكافآت 2x، خرائط غير محدودة"},"store.conquerorActive":{"en":"Your Conqueror is active","es":"Tu Conquistador está activo","fr":"Votre Conquérant est actif","hi":"आपका Conqueror सक्रिय है","zh-Hans":"你的征服者已激活","he":"הכובש שלך פעיל","ar":"الفاتح لديك نشط"},"store.view":{"en":"View","es":"Ver","fr":"Voir","hi":"देखें","zh-Hans":"查看","he":"הצג","ar":"عرض"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"nightmareQuiz.winRepeatTitle":{"en":"Whatever..","es":"Lo que sea..","fr":"Ouais, ouais..","hi":"जो भी..","zh-Hans":"随便啦..","he":"בסדר, בסדר..","ar":"أيًّا كان.."},"nightmareQuiz.winRepeatBody":{"en":"Yeah yeah, we get it. You won. Again.","es":"Sí, sí, ya entendimos. Ganaste. Otra vez.","fr":"Oui oui, on a compris. Tu as gagné. Encore.","hi":"हाँ हाँ, समझ गए। तुम जीत गए। फिर से।","zh-Hans":"行行行，知道了，你又赢了。","he":"כן כן, הבנו. ניצחת. שוב.","ar":"نعم نعم، فهمنا. لقد فزت. مرة أخرى."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"store.restore":{"en":"Restore Purchases","es":"Restaurar compras","fr":"Restaurer les achats","hi":"खरीद पुनर्स्थापित करें","zh-Hans":"恢复购买","he":"שחזר רכישות","ar":"استعادة المشتريات"},"store.restored":{"en":"Purchases restored","es":"Compras restauradas","fr":"Achats restaurés","hi":"खरीद पुनर्स्थापित हो गई","zh-Hans":"购买已恢复","he":"הרכישות שוחזרו","ar":"تمت استعادة المشتريات"},"premium.renewalNote":{"en":"Subscriptions auto-renew weekly or yearly until cancelled in your App Store / Google Play account settings.","es":"Las suscripciones se renuevan automáticamente cada semana o año hasta que las canceles en los ajustes de App Store / Google Play.","fr":"Les abonnements se renouvellent automatiquement chaque semaine ou année jusqu’à annulation dans les réglages App Store / Google Play.","hi":"सदस्यताएं App Store / Google Play सेटिंग में रद्द करने तक साप्ताहिक या वार्षिक रूप से अपने-आप नवीनीकृत होती हैं।","zh-Hans":"订阅将按周或按年自动续订，直至你在 App Store / Google Play 账户设置中取消。","he":"המנויים מתחדשים אוטומטית מדי שבוע או שנה עד לביטול בהגדרות החשבון ב-App Store / Google Play.","ar":"تتجدد الاشتراكات تلقائيًا أسبوعيًا أو سنويًا حتى تلغيها من إعدادات حسابك في App Store / Google Play."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"alerts.getTickets":{"en":"Get Tickets","es":"Conseguir tickets","fr":"Obtenir des tickets","hi":"टिकट पाएं","zh-Hans":"获取门票","he":"קבל כרטיסים","ar":"احصل على تذاكر"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"store.noWaiting":{"en":"NO MORE WAITING","es":"SIN MÁS ESPERAS","fr":"FINI L'ATTENTE","hi":"अब इंतज़ार नहीं","zh-Hans":"不再等待","he":"בלי להמתין יותר","ar":"لا مزيد من الانتظار"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"tickets.pack40Title":{"en":"40 Tickets","es":"40 tickets","fr":"40 tickets","hi":"40 टिकट","zh-Hans":"40 张门票","he":"40 כרטיסים","ar":"40 تذكرة"},"tickets.pack40Sub":{"en":"Best value — save 30%","es":"Mejor valor — ahorra 30 %","fr":"Meilleur prix — économisez 30 %","hi":"सबसे बढ़िया — 30% बचाएं","zh-Hans":"超值 — 省30%","he":"הכי משתלם — חסוך 30%","ar":"أفضل قيمة — وفّر 30%"},"results.boostBtn":{"en":"Watch ad: 2x rewards next quiz","es":"Ver anuncio: 2x recompensas en el próximo quiz","fr":"Voir une pub : 2x récompenses au prochain quiz","hi":"विज्ञापन देखें: अगले क्विज़ में 2x इनाम","zh-Hans":"看广告：下次测验双倍奖励","he":"צפה בפרסומת: פי 2 פרסים בחידון הבא","ar":"شاهد إعلانًا: مكافآت 2x في الاختبار التالي"},"results.boostBtnLeft":{"en":"%{left} of %{max} left today","es":"Quedan %{left} de %{max} hoy","fr":"Il en reste %{left} sur %{max} aujourd’hui","hi":"आज %{max} में से %{left} बचे","zh-Hans":"今天还剩 %{left}/%{max} 次","he":"נותרו %{left} מתוך %{max} היום","ar":"تبقى %{left} من %{max} اليوم"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"premium.compareDc":{"en":"Daily Challenge","es":"Desafío diario","fr":"Défi quotidien","hi":"दैनिक चुनौती","zh-Hans":"每日挑战","he":"אתגר יומי","ar":"التحدي اليومي"},"premium.oncePerWeek":{"en":"1/week","es":"1/semana","fr":"1/sem.","hi":"1/हफ़्ता","zh-Hans":"每周 1 次","he":"1/שבוע","ar":"1/أسبوع"},"premium.everyDay":{"en":"Every day","es":"Cada día","fr":"Chaque jour","hi":"हर दिन","zh-Hans":"每天","he":"כל יום","ar":"كل يوم"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"quiz.remix":{"en":"Remix","es":"Remix","fr":"Remix","hi":"रीमिक्स","zh-Hans":"混搭","he":"רמיקס","ar":"ريمكس"},"remix.badge":{"en":"Conqueror","es":"Conquistador","fr":"Conquérant","hi":"कॉन्कर्र","zh-Hans":"征服者","he":"כובש","ar":"الفاتح"},"remix.subtitle":{"en":"Build your own quiz: mix any quiz types and continents.","es":"Crea tu propio quiz: mezcla tipos de quiz y continentes.","fr":"Crée ton propre quiz : mélange les types de quiz et les continents.","hi":"अपना क्विज़ बनाएँ: कोई भी क्विज़ प्रकार और महाद्वीप मिलाएँ।","zh-Hans":"打造你的专属测验：任意混搭测验类型和大洲。","he":"בנה חידון משלך: שלב סוגי חידונים ויבשות כרצונך.","ar":"اصنع اختبارك الخاص: امزج أي أنواع اختبارات وقارات."},"remix.pickTypes":{"en":"Quiz types","es":"Tipos de quiz","fr":"Types de quiz","hi":"क्विज़ प्रकार","zh-Hans":"测验类型","he":"סוגי חידונים","ar":"أنواع الاختبارات"},"remix.pickRegions":{"en":"Continents","es":"Continentes","fr":"Continents","hi":"महाद्वीप","zh-Hans":"大洲","he":"יבשות","ar":"القارات"},"remix.start":{"en":"Start Remix","es":"Empezar Remix","fr":"Lancer le Remix","hi":"रीमिक्स शुरू करें","zh-Hans":"开始混搭","he":"התחל רמיקס","ar":"ابدأ الريمكس"},"remix.noQuestions":{"en":"Not enough questions for this mix. Add a type or a continent.","es":"No hay suficientes preguntas para esta mezcla. Añade un tipo o un continente.","fr":"Pas assez de questions pour ce mélange. Ajoute un type ou un continent.","hi":"इस मिश्रण के लिए पर्याप्त प्रश्न नहीं हैं। कोई प्रकार या महाद्वीप जोड़ें।","zh-Hans":"这个组合的题目不够。请再添加一个类型或大洲。","he":"אין מספיק שאלות לשילוב הזה. הוסף סוג או יבשת.","ar":"لا توجد أسئلة كافية لهذا المزيج. أضف نوعًا أو قارة."},"remix.lockedTitle":{"en":"Remix is for Conquerors","es":"Remix es para Conquistadores","fr":"Le Remix est réservé aux Conquérants","hi":"रीमिक्स कॉन्कर्र के लिए है","zh-Hans":"混搭仅限征服者","he":"רמיקס מיועד לכובשים","ar":"الريمكس للفاتحين فقط"},"remix.lockedBody":{"en":"Build your own quiz from Flags, Shapes, Capitals and Borders, for just the continents you choose.","es":"Crea tu propio quiz con Banderas, Formas, Capitales y Fronteras, solo de los continentes que elijas.","fr":"Crée ton propre quiz avec Drapeaux, Formes, Capitales et Frontières, sur les continents de ton choix.","hi":"झंडे, आकार, राजधानियाँ और सीमाएँ मिलाकर अपना क्विज़ बनाएँ, सिर्फ़ आपके चुने महाद्वीपों से।","zh-Hans":"用国旗、形状、首都和边界打造你的专属测验，只考你选的大洲。","he":"בנה חידון משלך מדגלים, צורות, בירות וגבולות, רק מהיבשות שתבחר.","ar":"اصنع اختبارك من الأعلام والأشكال والعواصم والحدود، من القارات التي تختارها فقط."},"remix.goConqueror":{"en":"Unlock with Conqueror","es":"Desbloquear con Conquistador","fr":"Débloquer avec Conquérant","hi":"कॉन्कर्र से अनलॉक करें","zh-Hans":"成为征服者解锁","he":"פתח עם כובש","ar":"افتحه مع الفاتح"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"remix.pickDirs":{"en":"Question style","es":"Estilo de pregunta","fr":"Style de question","hi":"प्रश्न शैली","zh-Hans":"题目方式","he":"סגנון שאלה","ar":"نمط السؤال"},"remix.dir_regular":{"en":"Regular","es":"Normal","fr":"Normal","hi":"सामान्य","zh-Hans":"正向","he":"רגיל","ar":"عادي"},"remix.dir_reverse":{"en":"Reverse","es":"Inverso","fr":"Inversé","hi":"उल्टा","zh-Hans":"反向","he":"הפוך","ar":"معكوس"},"remix.pickHint":{"en":"Pick at least one quiz type, question style and continent.","es":"Elige al menos un tipo de quiz, un estilo de pregunta y un continente.","fr":"Choisis au moins un type de quiz, un style de question et un continent.","hi":"कम से कम एक क्विज़ प्रकार, प्रश्न शैली और महाद्वीप चुनें।","zh-Hans":"请至少选择一个测验类型、题目方式和大洲。","he":"בחר לפחות סוג חידון אחד, סגנון שאלה אחד ויבשת אחת.","ar":"اختر نوع اختبار ونمط سؤال وقارة واحدة على الأقل."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"quizCommon.questionsPerRun":{"en":"Questions","es":"Preguntas","fr":"Questions","hi":"प्रश्न","zh-Hans":"题目数","he":"שאלות","ar":"الأسئلة"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"gauntlet.stagesTitle":{"en":"STAGES","es":"ETAPAS","fr":"ÉTAPES","hi":"चरण","zh-Hans":"阶段","he":"שלבים","ar":"المراحل"},"gauntlet.stagesHint":{"en":"Every 10 correct answers takes you one stage deeper, with a +%{bonus} gold bonus per stage.","es":"Cada 10 respuestas correctas bajas una etapa, con +%{bonus} de oro extra por etapa.","fr":"Toutes les 10 bonnes réponses, tu descends d'une étape, avec un bonus de +%{bonus} or par étape.","hi":"हर 10 सही जवाब आपको एक चरण और गहराई में ले जाते हैं, हर चरण पर +%{bonus} सोने का बोनस।","zh-Hans":"每答对 10 题深入一个阶段，每个阶段额外奖励 +%{bonus} 金币。","he":"כל 10 תשובות נכונות מורידות אותך שלב אחד עמוק יותר, עם בונוס של +%{bonus} זהב לכל שלב.","ar":"كل 10 إجابات صحيحة تنقلك مرحلة أعمق، مع مكافأة +%{bonus} ذهب لكل مرحلة."},"gauntlet.ruleOneLife":{"en":"One wrong answer or running out of time ends the run.","es":"Una respuesta incorrecta o quedarte sin tiempo termina la partida.","fr":"Une mauvaise réponse ou le temps écoulé met fin à la partie.","hi":"एक गलत जवाब या समय खत्म होने पर रन खत्म हो जाता है।","zh-Hans":"答错一题或超时，本局即结束。","he":"תשובה שגויה אחת או סיום הזמן מסיימים את הריצה.","ar":"إجابة خاطئة واحدة أو انتهاء الوقت ينهي الجولة."},"gauntlet.ruleTimer":{"en":"%{s} seconds per question, and the clock gets faster as you go.","es":"%{s} segundos por pregunta, y el reloj se acelera a medida que avanzas.","fr":"%{s} secondes par question, et le chrono accélère au fil de la partie.","hi":"हर प्रश्न के लिए %{s} सेकंड, और आगे बढ़ने पर घड़ी तेज़ होती जाती है।","zh-Hans":"每题 %{s} 秒，越往后时间越短。","he":"%{s} שניות לכל שאלה, והשעון מאיץ ככל שמתקדמים.","ar":"%{s} ثوانٍ لكل سؤال، ويتسارع الوقت كلما تقدمت."},"gauntlet.ruleShield":{"en":"Every %{n} correct answers earns a shield that saves you from one mistake (up to %{max}).","es":"Cada %{n} respuestas correctas ganas un escudo que te salva de un error (hasta %{max}).","fr":"Toutes les %{n} bonnes réponses, tu gagnes un bouclier qui te sauve d'une erreur (jusqu'à %{max}).","hi":"हर %{n} सही जवाब पर एक ढाल मिलती है जो एक गलती से बचाती है (अधिकतम %{max})।","zh-Hans":"每答对 %{n} 题获得一个护盾，可抵消一次失误（最多 %{max} 个）。","he":"כל %{n} תשובות נכונות מעניקות מגן שמציל אותך מטעות אחת (עד %{max}).","ar":"كل %{n} إجابات صحيحة تمنحك درعًا يحميك من خطأ واحد (حتى %{max})."},"gauntlet.ruleBoss":{"en":"Every %{n}th question is a boss round: any country in the world, and less time.","es":"Cada %{n}.ª pregunta es una ronda jefe: cualquier país del mundo y menos tiempo.","fr":"Une question sur %{n} est un round de boss : n'importe quel pays du monde, et moins de temps.","hi":"हर %{n}वाँ प्रश्न बॉस राउंड है: दुनिया का कोई भी देश, और कम समय।","zh-Hans":"每第 %{n} 题是首领回合：题目可能是世界上任何国家，且时间更短。","he":"כל שאלה %{n} היא סיבוב בוס: כל מדינה בעולם, ופחות זמן.","ar":"كل سؤال رقم %{n} هو جولة زعيم: أي دولة في العالم، ووقت أقل."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"quizMenu.unlockByQuest":{"en":"Complete the \"%{quest}\" quest in your Passport to unlock this quiz.","es":"Completa la misión \"%{quest}\" en tu Pasaporte para desbloquear este quiz.","fr":"Termine la quête « %{quest} » dans ton Passeport pour débloquer ce quiz.","hi":"इस क्विज़ को अनलॉक करने के लिए अपने पासपोर्ट में \"%{quest}\" क्वेस्ट पूरा करें।","zh-Hans":"在护照中完成「%{quest}」任务即可解锁此测验。","he":"השלם את המשימה \"%{quest}\" בדרכון שלך כדי לפתוח את החידון.","ar":"أكمل مهمة \"%{quest}\" في جوازك لفتح هذا الاختبار."},"quizMenu.goToQuest":{"en":"Go to quest","es":"Ir a la misión","fr":"Voir la quête","hi":"क्वेस्ट पर जाएँ","zh-Hans":"前往任务","he":"למשימה","ar":"اذهب إلى المهمة"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"millionaireQuiz.ruleClimb":{"en":"%{n} questions, more gold each step, %{jackpot} jackpot","es":"%{n} preguntas, más oro en cada paso, bote de %{jackpot}","fr":"%{n} questions, plus d'or à chaque étape, jackpot de %{jackpot}","hi":"%{n} सवाल, हर कदम पर ज़्यादा सोना, %{jackpot} जैकपॉट","zh-Hans":"%{n} 道题，步步金币更多，大奖 %{jackpot}","he":"%{n} שאלות, יותר זהב בכל שלב, קופה של %{jackpot}","ar":"%{n} سؤالًا، ذهب أكثر في كل خطوة، جائزة كبرى %{jackpot}"},"millionaireQuiz.ruleTimer":{"en":"%{s} seconds per question","es":"%{s} segundos por pregunta","fr":"%{s} secondes par question","hi":"हर सवाल के लिए %{s} सेकंड","zh-Hans":"每题 %{s} 秒","he":"%{s} שניות לכל שאלה","ar":"%{s} ثانية لكل سؤال"},"millionaireQuiz.ruleOneMistake":{"en":"One wrong answer or timeout: no gold","es":"Un fallo o se acaba el tiempo: sin oro","fr":"Une erreur ou temps écoulé : pas d'or","hi":"एक गलती या समय खत्म: कोई सोना नहीं","zh-Hans":"答错或超时：没有金币","he":"טעות אחת או שנגמר הזמן: אין זהב","ar":"خطأ واحد أو نفاد الوقت: بلا ذهب"},"millionaireQuiz.ruleLifelines":{"en":"50/50 and Audience: once each","es":"50/50 y Público: una vez cada uno","fr":"50/50 et Public : une fois chacun","hi":"50/50 और दर्शक: एक-एक बार","zh-Hans":"50/50 和观众求助：各一次","he":"50/50 וקהל: פעם אחת כל אחד","ar":"50/50 والجمهور: مرة لكل منهما"},"millionaireQuiz.ruleExits":{"en":"Exit points: take your gold or risk it all","es":"Puntos de salida: llévate el oro o arriésgalo todo","fr":"Sorties : prenez votre or ou risquez tout","hi":"निकास बिंदु: सोना लें या सब दांव पर लगाएं","zh-Hans":"退出点：带走金币或孤注一掷","he":"נקודות יציאה: קחו את הזהב או סכנו הכול","ar":"نقاط الخروج: خذ ذهبك أو خاطر بكل شيء"},"millionaireQuiz.exitQ":{"en":"Q%{n}","es":"P%{n}","fr":"Q%{n}","hi":"प्र%{n}","zh-Hans":"第%{n}题","he":"ש%{n}","ar":"س%{n}"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"millionaireQuiz.bringSwap":{"en":"Bring a Swap","es":"Llevar un Cambio","fr":"Prendre un Échange","hi":"स्वैप साथ लें","zh-Hans":"携带换题","he":"קחו החלפה","ar":"خذ تبديلًا"},"millionaireQuiz.swapFailed":{"en":"Couldn't buy the Swap","es":"No se pudo comprar el Cambio","fr":"Impossible d'acheter l'Échange","hi":"स्वैप नहीं खरीदा जा सका","zh-Hans":"无法购买换题","he":"לא ניתן לקנות החלפה","ar":"تعذّر شراء التبديل"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"nav.darkScroll":{"en":"The Dark Scroll","es":"El Pergamino Oscuro","fr":"Le Parchemin Sombre","hi":"अंधेरा स्क्रॉल","zh-Hans":"暗卷轴","he":"המגילה החשוכה","ar":"طومار الظلام"},"scroll.subtitle":{"en":"Six torn fragments lie scattered across the realm. Gather them all.","es":"Seis fragmentos rotos yacen dispersos por el reino. Reúnelos todos.","fr":"Six fragments déchirés sont éparpillés à travers le royaume. Rassemblez-les.","hi":"छह फटे टुकड़े पूरे राज्य में बिखरे हैं। सबको जमा करो।","zh-Hans":"六块残片散落在王国各处。集齐它们。","he":"שישה שברים קרועים פזורים ברחבי הממלכה. אסוף את כולם.","ar":"ست قطع ممزقة متناثرة في أرجاء المملكة. اجمعها كلها."},"scroll.progress":{"en":"%{n}/6 fragments","es":"%{n}/6 fragmentos","fr":"%{n}/6 fragments","hi":"%{n}/6 टुकड़े","zh-Hans":"%{n}/6 残片","he":"%{n}/6 שברים","ar":"%{n}/6 قطع"},"scroll.level.title":{"en":"Fragment of Might","es":"Fragmento del Poder","fr":"Fragment de Puissance","hi":"शक्ति का टुकड़ा","zh-Hans":"力量残片","he":"שבר העוצמה","ar":"قطعة القوة"},"scroll.level.hint":{"en":"Granted to those who reach level %{n}.","es":"Se concede a quien alcance el nivel %{n}.","fr":"Accordé à ceux qui atteignent le niveau %{n}.","hi":"स्तर %{n} तक पहुँचने वालों को मिलता है।","zh-Hans":"达到 %{n} 级的人可获得。","he":"ניתן למי שמגיע לרמה %{n}.","ar":"يُمنح لمن يبلغ المستوى %{n}."},"scroll.gold.title":{"en":"Fragment of Greed","es":"Fragmento de la Codicia","fr":"Fragment de Cupidité","hi":"लालच का टुकड़ा","zh-Hans":"贪婪残片","he":"שבר החמדנות","ar":"قطعة الجشع"},"scroll.gold.hint":{"en":"A shadow broker wants %{n} gold for it.","es":"Un corredor de las sombras pide %{n} de oro.","fr":"Un courtier de l'ombre en veut %{n} d'or.","hi":"एक छाया-दलाल इसके लिए %{n} सोना माँगता है।","zh-Hans":"暗影商人索要 %{n} 金币。","he":"סוחר צללים דורש עבורו %{n} זהב.","ar":"سمسار الظلال يطلب %{n} ذهب مقابلها."},"scroll.tickets.title":{"en":"Fragment of Fortune","es":"Fragmento de la Fortuna","fr":"Fragment de Fortune","hi":"भाग्य का टुकड़ा","zh-Hans":"命运残片","he":"שבר המזל","ar":"قطعة الحظ"},"scroll.tickets.hint":{"en":"Trade %{n} tickets for it.","es":"Cámbialo por %{n} tickets.","fr":"Échangez-le contre %{n} tickets.","hi":"इसके बदले %{n} टिकट दें।","zh-Hans":"用 %{n} 张票交换。","he":"החלף עבורו %{n} כרטיסים.","ar":"استبدلها بـ %{n} تذكرة."},"scroll.drop.title":{"en":"Fragment of Chance","es":"Fragmento del Azar","fr":"Fragment du Hasard","hi":"संयोग का टुकड़ा","zh-Hans":"机缘残片","he":"שבר המקרה","ar":"قطعة الصدفة"},"scroll.drop.hint":{"en":"A Hard Shapes quiz may shake it loose. Rarely.","es":"Un cuestionario de Formas difícil puede soltarlo. Muy rara vez.","fr":"Un quiz Formes difficile peut le faire tomber. Très rarement.","hi":"कठिन आकार क्विज़ इसे गिरा सकता है। बहुत कम।","zh-Hans":"困难难度的形状测验可能掉落。极为罕见。","he":"חידון צורות קשה עשוי לשחרר אותו. לעיתים רחוקות.","ar":"قد يسقطها اختبار الأشكال الصعب. نادراً جداً."},"scroll.hidden.title":{"en":"Fragment of Secrets","es":"Fragmento de los Secretos","fr":"Fragment des Secrets","hi":"रहस्यों का टुकड़ा","zh-Hans":"秘密残片","he":"שבר הסודות","ar":"قطعة الأسرار"},"scroll.hidden.hint":{"en":"It hides behind the card with no name. Hold it.","es":"Se esconde tras la carta sin nombre. Mantenla pulsada.","fr":"Il se cache derrière la carte sans nom. Maintenez-la.","hi":"यह बिना नाम वाले कार्ड के पीछे छिपा है। उसे दबाए रखो।","zh-Hans":"它藏在无名的卡片后面。长按它。","he":"הוא מסתתר מאחורי הכרטיס חסר השם. לחץ והחזק.","ar":"إنها مخبأة خلف البطاقة بلا اسم. اضغط عليها مطولاً."},"scroll.quest.title":{"en":"Fragment of Precision","es":"Fragmento de la Precisión","fr":"Fragment de Précision","hi":"सटीकता का टुकड़ा","zh-Hans":"精准残片","he":"שבר הדיוק","ar":"قطعة الدقة"},"scroll.quest.hint":{"en":"Earned by the Sharpshooter quest.","es":"Se obtiene con la misión Francotirador.","fr":"Obtenu avec la quête Tireur d'élite.","hi":"शार्पशूटर क्वेस्ट से मिलता है।","zh-Hans":"通过“神射手”任务获得。","he":"מתקבל ממשימת הצלף.","ar":"يُكتسب من مهمة القناص."},"scroll.claim":{"en":"Claim","es":"Reclamar","fr":"Réclamer","hi":"प्राप्त करें","zh-Hans":"领取","he":"קבל","ar":"احصل"},"scroll.found":{"en":"Found","es":"Encontrado","fr":"Trouvé","hi":"मिला","zh-Hans":"已获得","he":"נמצא","ar":"تم"},"scroll.goQuest":{"en":"View quest","es":"Ver misión","fr":"Voir la quête","hi":"क्वेस्ट देखें","zh-Hans":"查看任务","he":"הצג משימה","ar":"عرض المهمة"},"scroll.assemble":{"en":"Assemble the Scroll","es":"Ensamblar el Pergamino","fr":"Assembler le Parchemin","hi":"स्क्रॉल जोड़ें","zh-Hans":"拼合卷轴","he":"הרכב את המגילה","ar":"اجمع الطومار"},"scroll.ritual":{"en":"The fragments burn together…","es":"Los fragmentos arden juntos…","fr":"Les fragments brûlent ensemble…","hi":"टुकड़े साथ जल रहे हैं…","zh-Hans":"残片熔合在一起……","he":"השברים בוערים יחד…","ar":"القطع تحترق معاً…"},"scroll.doneTitle":{"en":"The Scroll is whole","es":"El Pergamino está completo","fr":"Le Parchemin est complet","hi":"स्क्रॉल पूरा हुआ","zh-Hans":"卷轴已完整","he":"המגילה שלמה","ar":"اكتمل الطومار"},"scroll.doneBody":{"en":"The Nightmare Quiz is open to you.","es":"El Cuestionario Pesadilla está abierto para ti.","fr":"Le Quiz Cauchemar vous est ouvert.","hi":"नाइटमेयर क्विज़ आपके लिए खुल गया।","zh-Hans":"噩梦测验已向你开启。","he":"חידון הסיוט נפתח בפניך.","ar":"اختبار الكابوس مفتوح أمامك."},"scroll.hiddenFound":{"en":"A fragment was hiding here!","es":"¡Había un fragmento escondido aquí!","fr":"Un fragment se cachait ici !","hi":"यहाँ एक टुकड़ा छिपा था!","zh-Hans":"这里藏着一块残片！","he":"שבר הסתתר כאן!","ar":"كانت هناك قطعة مخبأة هنا!"},"scroll.dropFound":{"en":"A Dark Scroll fragment dropped!","es":"¡Cayó un fragmento del Pergamino Oscuro!","fr":"Un fragment du Parchemin Sombre est tombé !","hi":"अंधेरे स्क्रॉल का एक टुकड़ा गिरा!","zh-Hans":"掉落了一块暗卷轴残片！","he":"שבר מהמגילה החשוכה נפל!","ar":"سقطت قطعة من طومار الظلام!"},"scroll.levelLow":{"en":"Reach level %{n} first.","es":"Alcanza primero el nivel %{n}.","fr":"Atteignez d'abord le niveau %{n}.","hi":"पहले स्तर %{n} तक पहुँचें।","zh-Hans":"请先达到 %{n} 级。","he":"הגע קודם לרמה %{n}.","ar":"بلّغ المستوى %{n} أولاً."},"scroll.unavailable":{"en":"Not available yet. Try again later.","es":"Aún no disponible. Inténtalo más tarde.","fr":"Pas encore disponible. Réessayez plus tard.","hi":"अभी उपलब्ध नहीं। बाद में कोशिश करें।","zh-Hans":"暂不可用，请稍后再试。","he":"עדיין לא זמין. נסה שוב מאוחר יותר.","ar":"غير متاح بعد. حاول لاحقاً."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"scroll.subtitle":{"en":"Six torn fragments lie scattered across the realm. Gather them all to unlock the underworld.","es":"Seis fragmentos rotos yacen dispersos por el reino. Reúnelos todos para abrir el inframundo.","fr":"Six fragments déchirés sont éparpillés à travers le royaume. Rassemblez-les pour accéder aux enfers.","hi":"छह फटे टुकड़े पूरे राज्य में बिखरे हैं। पाताल लोक खोलने के लिए सबको जमा करो।","zh-Hans":"六块残片散落在王国各处。集齐它们，开启冥界之门。","he":"שישה שברים קרועים פזורים ברחבי הממלכה. אסוף את כולם כדי לפתוח את השאול.","ar":"ست قطع ممزقة متناثرة في أرجاء المملكة. اجمعها كلها لتفتح العالم السفلي."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"scroll.foundOmen":{"en":"Something stirs beneath the mark… A torn piece of the Scroll crawls into your palm. It is warm. It remembers you.","es":"Algo se agita bajo la marca… Un trozo rasgado del Pergamino se arrastra hasta tu palma. Está tibio. Te recuerda.","fr":"Quelque chose s'agite sous la marque… Un morceau déchiré du Parchemin rampe dans votre paume. Il est tiède. Il se souvient de vous.","hi":"निशान के नीचे कुछ हलचल हुई… स्क्रॉल का एक फटा टुकड़ा आपकी हथेली पर रेंग आया। वह गर्म है। उसे आप याद हैं।","zh-Hans":"印记之下有东西在蠕动……一片撕裂的卷轴爬进了你的掌心。它是温热的。它记得你。","he":"משהו מתעורר מתחת לסימן… פיסה קרועה מהמגילה זוחלת אל כף ידך. היא חמה. היא זוכרת אותך.","ar":"شيء ما يتحرك تحت العلامة… قطعة ممزقة من الطومار تزحف إلى كفك. إنها دافئة. إنها تتذكرك."},"scroll.foundTake":{"en":"Take it","es":"Tómalo","fr":"Prenez-le","hi":"ले लो","zh-Hans":"收下","he":"קח","ar":"خذها"},"scroll.foundLeave":{"en":"Leave","es":"Irse","fr":"Partir","hi":"जाओ","zh-Hans":"离开","he":"עזוב","ar":"ارحل"},"scroll.foundAlreadyTitle":{"en":"Nothing Left","es":"Nada Queda","fr":"Plus Rien","hi":"कुछ नहीं बचा","zh-Hans":"一无所有","he":"לא נותר דבר","ar":"لم يتبقَّ شيء"},"scroll.foundAlready":{"en":"You already took what hid here. The dark has nothing more to give… for now.","es":"Ya tomaste lo que se escondía aquí. La oscuridad no tiene más que dar… por ahora.","fr":"Vous avez déjà pris ce qui se cachait ici. Les ténèbres n'ont plus rien à offrir… pour l'instant.","hi":"जो यहाँ छिपा था, आप पहले ही ले चुके हैं। अंधेरे के पास देने को और कुछ नहीं… अभी के लिए।","zh-Hans":"这里藏着的东西你已经取走了。黑暗已无可再给……暂时如此。","he":"כבר לקחת את מה שהסתתר כאן. לחושך אין עוד מה לתת… בינתיים.","ar":"لقد أخذت ما كان مخبأً هنا. الظلام لا يملك المزيد ليمنحه… الآن."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"scroll.ritual1":{"en":"The fragments hunger for one another…","es":"Los fragmentos anhelan unirse…","fr":"Les fragments ont faim les uns des autres…","hi":"टुकड़े एक-दूसरे के लिए तरस रहे हैं…","zh-Hans":"残片渴望彼此……","he":"השברים משתוקקים זה לזה…","ar":"القطع تتوق إلى بعضها…"},"scroll.ritual":{"en":"They burn together…","es":"Arden juntos…","fr":"Ils brûlent ensemble…","hi":"वे साथ जल रहे हैं…","zh-Hans":"它们一同燃烧……","he":"הם בוערים יחד…","ar":"إنها تحترق معاً…"},"scroll.ritual3":{"en":"Something below begins to wake.","es":"Algo allá abajo empieza a despertar.","fr":"Quelque chose, en bas, commence à s'éveiller.","hi":"नीचे कुछ जागने लगा है।","zh-Hans":"下方有什么东西开始苏醒。","he":"משהו למטה מתחיל להתעורר.","ar":"شيء في الأسفل بدأ يستيقظ."},"scroll.doneBody":{"en":"Below, something has opened its eyes. The Nightmare Quiz is yours.","es":"Abajo, algo ha abierto los ojos. El Cuestionario Pesadilla es tuyo.","fr":"En bas, quelque chose a ouvert les yeux. Le Quiz Cauchemar est à vous.","hi":"नीचे, किसी ने अपनी आँखें खोल दी हैं। नाइटमेयर क्विज़ अब आपका है।","zh-Hans":"下方，有什么睁开了眼睛。噩梦测验归你了。","he":"למטה, משהו פקח את עיניו. חידון הסיוט שלך.","ar":"في الأسفل، فتح شيء ما عينيه. اختبار الكابوس لك."},"scroll.descend":{"en":"Descend","es":"Descender","fr":"Descendre","hi":"नीचे उतरें","zh-Hans":"下去","he":"רד","ar":"انزل"},"scroll.replay":{"en":"Replay ritual (dev)","es":"Repetir ritual (dev)","fr":"Rejouer le rituel (dev)","hi":"अनुष्ठान दोहराएँ (dev)","zh-Hans":"重播仪式（开发）","he":"נגן טקס שוב (dev)","ar":"أعد الطقس (dev)"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"scroll.ritual2":{"en":"Bound in blood. Bound in name.","es":"Atados con sangre. Atados con nombre.","fr":"Liés par le sang. Liés par le nom.","hi":"रक्त से बँधे। नाम से बँधे।","zh-Hans":"以血为缚。以名为缚。","he":"קשורים בדם. קשורים בשם.","ar":"مقيدة بالدم. مقيدة بالاسم."},"scroll.ritual3":{"en":"What was sealed must never be opened…","es":"Lo que fue sellado jamás debe abrirse…","fr":"Ce qui fut scellé ne doit jamais être ouvert…","hi":"जो मुहरबंद था, उसे कभी खोला नहीं जाना चाहिए…","zh-Hans":"被封印之物，永不可开启……","he":"מה שנחתם לעולם אסור שייפתח…","ar":"ما خُتم لا يجب أن يُفتح أبداً…"},"scroll.doneTitle":{"en":"The Seal Is Broken","es":"El Sello Se Ha Roto","fr":"Le Sceau Est Brisé","hi":"मुहर टूट गई","zh-Hans":"封印已破","he":"החותם נשבר","ar":"انكسر الختم"},"scroll.doneBody":{"en":"You have opened what was meant to stay closed. Something below has opened its eyes. The Nightmare Quiz is yours.","es":"Has abierto lo que debía permanecer cerrado. Algo allá abajo ha abierto los ojos. El Cuestionario Pesadilla es tuyo.","fr":"Vous avez ouvert ce qui devait rester fermé. Quelque chose, en bas, a ouvert les yeux. Le Quiz Cauchemar est à vous.","hi":"आपने वह खोल दिया जो बंद रहना था। नीचे किसी ने अपनी आँखें खोल दी हैं। नाइटमेयर क्विज़ अब आपका है।","zh-Hans":"你打开了本应永闭之物。下方，有什么睁开了眼睛。噩梦测验归你了。","he":"פתחת את מה שנועד להישאר סגור. משהו למטה פקח את עיניו. חידון הסיוט שלך.","ar":"لقد فتحت ما كان يجب أن يبقى مغلقاً. شيء في الأسفل فتح عينيه. اختبار الكابوس لك."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"scroll.subtitle":{"en":"Five torn fragments lie scattered across the realm. Gather them all to unlock the underworld.","es":"Cinco fragmentos rotos yacen dispersos por el reino. Reúnelos todos para abrir el inframundo.","fr":"Cinq fragments déchirés sont éparpillés à travers le royaume. Rassemblez-les pour accéder aux enfers.","hi":"पाँच फटे टुकड़े पूरे राज्य में बिखरे हैं। पाताल लोक खोलने के लिए सबको जमा करो।","zh-Hans":"五块残片散落在王国各处。集齐它们，开启冥界之门。","he":"חמישה שברים קרועים פזורים ברחבי הממלכה. אסוף את כולם כדי לפתוח את השאול.","ar":"خمس قطع ممزقة متناثرة في أرجاء المملكة. اجمعها كلها لتفتح العالم السفلي."},"scroll.progress":{"en":"%{n}/5 fragments","es":"%{n}/5 fragmentos","fr":"%{n}/5 fragments","hi":"%{n}/5 टुकड़े","zh-Hans":"%{n}/5 残片","he":"%{n}/5 שברים","ar":"%{n}/5 قطع"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"premium.dailyChestsPerDay":{"en":"Daily chests per day","es":"Cofres diarios por día","fr":"Coffres quotidiens par jour","hi":"प्रति दिन दैनिक संदूक","zh-Hans":"每天的每日宝箱","he":"תיבות יומיות ביום","ar":"الصناديق اليومية في اليوم"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"menu.invite":{"en":"Invite a Friend","es":"Invita a un amigo","fr":"Invitez un ami","hi":"मित्र को आमंत्रित करें","zh-Hans":"邀请朋友","he":"הזמן חבר","ar":"ادعُ صديقاً"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"trailQuiz.ruleTrail":{"en":"Every right answer moves you one step along a trail of neighboring countries.","es":"Cada respuesta correcta te hace avanzar un paso por un camino de países vecinos.","fr":"Chaque bonne réponse vous fait avancer d'un pas sur un chemin de pays voisins.","hi":"हर सही जवाब आपको पड़ोसी देशों के रास्ते पर एक कदम आगे ले जाता है।","zh-Hans":"每答对一题，你就沿着相邻国家的路线前进一步。","he":"כל תשובה נכונה מקדמת אותך צעד אחד בשביל של מדינות שכנות.","ar":"كل إجابة صحيحة تتقدّم بك خطوة على مسار من الدول المتجاورة."},"trailQuiz.ruleMix":{"en":"Questions mix it up: name the country, its capital or its flag.","es":"Las preguntas varían: nombra el país, su capital o su bandera.","fr":"Les questions varient : nommez le pays, sa capitale ou son drapeau.","hi":"सवाल बदलते रहते हैं: देश, उसकी राजधानी या उसका झंडा पहचानें।","zh-Hans":"题型多样：说出国家、首都或国旗。","he":"השאלות מתחלפות: זהו את המדינה, את הבירה שלה או את הדגל שלה.","ar":"الأسئلة متنوعة: سمِّ الدولة أو عاصمتها أو علمها."},"trailQuiz.ruleLives":{"en":"You have 3 lives. A wrong answer costs one; lose all 3 and the trail ends.","es":"Tienes 3 vidas. Cada error te quita una; si pierdes las 3, el camino termina.","fr":"Vous avez 3 vies. Chaque erreur en coûte une ; perdez-les toutes et le chemin s'arrête.","hi":"आपके पास 3 जानें हैं। हर गलत जवाब पर एक जाती है; तीनों गईं तो रास्ता खत्म।","zh-Hans":"你有 3 条命。答错一次扣一条，3 条用完路线就结束。","he":"יש לך 3 חיים. כל טעות עולה חיים אחד; אם כולם נגמרים, השביל נגמר.","ar":"لديك 3 أرواح. كل إجابة خاطئة تكلّفك روحاً؛ وإذا خسرتها كلها ينتهي المسار."},"trailQuiz.livesBonus":{"en":"Rewards bonus for lives left","es":"Bonus de recompensas por vidas restantes","fr":"Bonus de récompenses selon les vies restantes","hi":"बची जानों पर इनाम बोनस","zh-Hans":"按剩余生命计算的奖励加成","he":"בונוס פרסים לפי החיים שנשארו","ar":"مكافأة إضافية حسب الأرواح المتبقية"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"quizMenu.adsLeftToday":{"en":"%{n} / %{max} left today","es":"%{n} / %{max} disponibles hoy","fr":"%{n} / %{max} restants aujourd'hui","hi":"आज %{n} / %{max} बाकी","zh-Hans":"今日剩余 %{n} / %{max}","he":"%{n} / %{max} נשארו היום","ar":"متبقٍ اليوم %{n} / %{max}"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"results.doubleBtn":{"en":"Watch ad: double your gold (+%{gold})","es":"Ver anuncio: duplica tu oro (+%{gold})","fr":"Voir une pub : doublez votre or (+%{gold})","hi":"विज्ञापन देखें: अपना सोना दोगुना करें (+%{gold})","zh-Hans":"看广告：金币翻倍（+%{gold}）","he":"צפה בפרסומת: הכפל את הזהב (+%{gold})","ar":"شاهد إعلانًا: ضاعف ذهبك (+%{gold})"},"results.doubledTitle":{"en":"Gold doubled!","es":"¡Oro duplicado!","fr":"Or doublé !","hi":"सोना दोगुना!","zh-Hans":"金币已翻倍！","he":"הזהב הוכפל!","ar":"تمت مضاعفة الذهب!"},"results.doubledMsg":{"en":"+%{gold} gold added.","es":"+%{gold} de oro añadido.","fr":"+%{gold} or ajouté.","hi":"+%{gold} सोना जोड़ा गया।","zh-Hans":"已添加 +%{gold} 金币。","he":"נוספו +%{gold} זהב.","ar":"تمت إضافة +%{gold} ذهب."},"maps.getMap":{"en":"Get 2 maps · %{left} left today","es":"Obtener 2 mapas · %{left} restantes hoy","fr":"Obtenir 2 cartes · %{left} restantes aujourd’hui","hi":"2 मैप पाएं · आज %{left} बचे","zh-Hans":"获得2张地图 · 今天还剩%{left}次","he":"קבל 2 מפות · נותרו %{left} היום","ar":"احصل على خريطتين · تبقى %{left} اليوم"},"quizMenu.adUnavailableBody":{"en":"Could not load a rewarded ad right now. Please try again.","es":"No se pudo cargar un anuncio ahora. Inténtalo de nuevo.","fr":"Impossible de charger une pub pour le moment. Réessayez.","hi":"अभी विज्ञापन लोड नहीं हो सका। कृपया फिर से कोशिश करें।","zh-Hans":"暂时无法加载广告，请稍后再试。","he":"לא ניתן לטעון פרסומת כרגע. נסה שוב.","ar":"تعذر تحميل إعلان الآن. حاول مرة أخرى."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"common.gotIt":{"en":"Got it","es":"Entendido","fr":"Compris","hi":"समझ गया","zh-Hans":"知道了","he":"הבנתי","ar":"حسناً"},"common.loadingMap":{"en":"Loading map...","es":"Cargando mapa...","fr":"Chargement de la carte...","hi":"मैप लोड हो रहा है...","zh-Hans":"正在加载地图...","he":"טוען מפה...","ar":"جارٍ تحميل الخريطة..."},"common.loadingHiResMap":{"en":"Loading high-res map...","es":"Cargando mapa en alta resolución...","fr":"Chargement de la carte haute résolution...","hi":"हाई-रेज़ मैप लोड हो रहा है...","zh-Hans":"正在加载高清地图...","he":"טוען מפה ברזולוציה גבוהה...","ar":"جارٍ تحميل الخريطة عالية الدقة..."},"alerts.conquerorPass":{"en":"Conqueror's Pass","es":"Pase de Conquistador","fr":"Pass Conquérant","hi":"Conqueror पास","zh-Hans":"征服者通行证","he":"כרטיס הכובש","ar":"تذكرة الفاتح"},"alerts.conquerorOnlyNamed":{"en":"%{item} is exclusive to Conqueror's Pass members.\nUpgrade to unlock all premium content.","es":"%{item} es exclusivo para miembros del Pase de Conquistador.\nMejora para desbloquear todo el contenido premium.","fr":"%{item} est réservé aux membres du Pass Conquérant.\nPassez au niveau supérieur pour tout débloquer.","hi":"%{item} केवल Conqueror पास सदस्यों के लिए है।\nसारी प्रीमियम सामग्री पाने के लिए अपग्रेड करें।","zh-Hans":"%{item} 是征服者通行证会员专属。\n升级即可解锁全部高级内容。","he":"%{item} בלעדי לחברי כרטיס הכובש.\nשדרג כדי לפתוח את כל התוכן הפרימיום.","ar":"%{item} حصري لأعضاء تذكرة الفاتح.\nقم بالترقية لفتح كل المحتوى المميز."},"alerts.conquerorOnly":{"en":"This item is exclusive to Conqueror's Pass members.\nUpgrade to unlock all premium content.","es":"Este artículo es exclusivo para miembros del Pase de Conquistador.\nMejora para desbloquear todo el contenido premium.","fr":"Cet objet est réservé aux membres du Pass Conquérant.\nPassez au niveau supérieur pour tout débloquer.","hi":"यह आइटम केवल Conqueror पास सदस्यों के लिए है।\nसारी प्रीमियम सामग्री पाने के लिए अपग्रेड करें।","zh-Hans":"此物品为征服者通行证会员专属。\n升级即可解锁全部高级内容。","he":"הפריט הזה בלעדי לחברי כרטיס הכובש.\nשדרג כדי לפתוח את כל התוכן הפרימיום.","ar":"هذا العنصر حصري لأعضاء تذكرة الفاتح.\nقم بالترقية لفتح كل المحتوى المميز."},"alerts.levelRequiredTitle":{"en":"Level %{n} Required","es":"Se requiere nivel %{n}","fr":"Niveau %{n} requis","hi":"लेवल %{n} ज़रूरी","zh-Hans":"需要 %{n} 级","he":"נדרשת רמה %{n}","ar":"يتطلب المستوى %{n}"},"alerts.reachLevelNamed":{"en":"Reach Level %{n} to unlock %{item}.","es":"Alcanza el nivel %{n} para desbloquear %{item}.","fr":"Atteignez le niveau %{n} pour débloquer %{item}.","hi":"%{item} अनलॉक करने के लिए लेवल %{n} तक पहुंचें।","zh-Hans":"达到 %{n} 级即可解锁 %{item}。","he":"הגע לרמה %{n} כדי לפתוח את %{item}.","ar":"صل إلى المستوى %{n} لفتح %{item}."},"alerts.reachLevel":{"en":"Reach Level %{n} to unlock this item.","es":"Alcanza el nivel %{n} para desbloquear este artículo.","fr":"Atteignez le niveau %{n} pour débloquer cet objet.","hi":"यह आइटम अनलॉक करने के लिए लेवल %{n} तक पहुंचें।","zh-Hans":"达到 %{n} 级即可解锁此物品。","he":"הגע לרמה %{n} כדי לפתוח את הפריט.","ar":"صل إلى المستوى %{n} لفتح هذا العنصر."},"alerts.unlockNamed":{"en":"Unlock %{item}","es":"Desbloquea %{item}","fr":"Débloquer %{item}","hi":"%{item} अनलॉक करें","zh-Hans":"解锁 %{item}","he":"פתח את %{item}","ar":"افتح %{item}"},"alerts.specialRequirement":{"en":"Special Requirement","es":"Requisito especial","fr":"Condition spéciale","hi":"विशेष शर्त","zh-Hans":"特殊条件","he":"דרישה מיוחדת","ar":"شرط خاص"},"resultRating.whatever":{"en":"Whatever..","es":"Lo que sea..","fr":"Peu importe..","hi":"जो भी..","zh-Hans":"随便吧..","he":"לא משנה..","ar":"لا يهم.."},"resultRating.wellPlayedDark":{"en":"Well played..","es":"Bien jugado..","fr":"Bien joué..","hi":"अच्छा खेले..","zh-Hans":"打得不错..","he":"שוחק היטב..","ar":"أحسنت اللعب.."},"resultRating.payUp":{"en":"Pay up and get out","es":"Paga y lárgate","fr":"Paie et dégage","hi":"कीमत चुकाओ और निकलो","zh-Hans":"付钱走人","he":"שלם ותסתלק","ar":"ادفع واخرج"},"resultRating.flawless":{"en":"Flawless Victory!","es":"¡Victoria impecable!","fr":"Victoire parfaite !","hi":"बेदाग जीत!","zh-Hans":"完美胜利！","he":"ניצחון מושלם!","ar":"فوز بلا أخطاء!"},"resultRating.notGoodEnough":{"en":"Not good enough","es":"No es suficiente","fr":"Pas assez bien","hi":"काफी नहीं","zh-Hans":"还不够好","he":"לא מספיק טוב","ar":"ليس جيداً بما يكفي"},"resultRating.wastedTicket":{"en":"No way you wasted a ticket for this..","es":"No puede ser que gastaras un ticket en esto..","fr":"Tu as vraiment gâché un ticket pour ça..","hi":"सच में इसके लिए टिकट बर्बाद किया..","zh-Hans":"不会吧，你为这个浪费了一张门票..","he":"אין מצב שבזבזת כרטיס על זה..","ar":"لا يُعقل أنك أهدرت تذكرة على هذا.."},"resultRating.eternity":{"en":"Eternal Champion!","es":"¡Campeón eterno!","fr":"Champion éternel !","hi":"शाश्वत चैंपियन!","zh-Hans":"永恒冠军！","he":"אלוף נצחי!","ar":"بطل أبدي!"},"resultRating.oblivion":{"en":"Almost out","es":"Casi fuera","fr":"Presque sorti","hi":"लगभग बाहर","zh-Hans":"差一点就出来了","he":"כמעט בחוץ","ar":"على وشك الخروج"},"resultRating.inferno":{"en":"Fueled The Inferno","es":"Avivaste el infierno","fr":"Tu as nourri l'enfer","hi":"नरक की आग भड़काई","zh-Hans":"为炼狱添了把火","he":"הזנת את התופת","ar":"أشعلت الجحيم"},"resultRating.hell":{"en":"A Fresh Soul..","es":"Un alma nueva..","fr":"Une âme fraîche..","hi":"एक नई आत्मा..","zh-Hans":"一个新鲜的灵魂..","he":"נשמה טרייה..","ar":"روح جديدة.."},"resultRating.void":{"en":"Void Walker","es":"Caminante del vacío","fr":"Marcheur du néant","hi":"शून्य यात्री","zh-Hans":"虚空行者","he":"מהלך הריק","ar":"سائر الفراغ"},"resultRating.abyss":{"en":"Fell Too Deep","es":"Caíste demasiado hondo","fr":"Tombé trop profond","hi":"बहुत गहरे गिर गए","zh-Hans":"坠得太深","he":"נפלת עמוק מדי","ar":"سقطت عميقاً جداً"},"resultRating.peril":{"en":"Feeling the Peril","es":"Sintiendo el peligro","fr":"Le péril se fait sentir","hi":"खतरा महसूस हो रहा है","zh-Hans":"感受到危险","he":"מרגיש את הסכנה","ar":"تشعر بالخطر"},"resultRating.danger":{"en":"NOT WORTHY","es":"NO ERES DIGNO","fr":"PAS DIGNE","hi":"योग्य नहीं","zh-Hans":"不配","he":"לא ראוי","ar":"غير جدير"},"resultRating.wellPlayed":{"en":"Well played!","es":"¡Bien jugado!","fr":"Bien joué !","hi":"शानदार खेला!","zh-Hans":"打得好！","he":"שיחקת מעולה!","ar":"أحسنت اللعب!"},"resultRating.almostThere":{"en":"Almost there!","es":"¡Casi lo logras!","fr":"Presque !","hi":"बस थोड़ा और!","zh-Hans":"就差一点！","he":"כמעט שם!","ar":"اقتربت!"},"resultRating.pumpNumbers":{"en":"Gotta pump those numbers up","es":"Hay que subir esos números","fr":"Faut faire grimper ces chiffres","hi":"ये नंबर बढ़ाने होंगे","zh-Hans":"分数还得往上冲","he":"צריך להעלות את המספרים","ar":"عليك رفع هذه الأرقام"},"resultRating.solidEffort":{"en":"Solid effort","es":"Buen intento","fr":"Bel effort","hi":"अच्छी कोशिश","zh-Hans":"不错的尝试","he":"מאמץ יפה","ar":"محاولة جيدة"},"resultRating.oof":{"en":"Oof...","es":"Uf...","fr":"Aïe...","hi":"उफ़...","zh-Hans":"哎哟...","he":"אוף...","ar":"أوف..."},"goldShop.packTitle.gold_t1":{"en":"Warlord's Stash","es":"Botín del caudillo","fr":"Trésor du seigneur de guerre","hi":"सरदार का खज़ाना","zh-Hans":"军阀宝藏","he":"המטמון של שר המלחמה","ar":"كنز أمير الحرب"},"goldShop.packSub.gold_t1":{"en":"Build up your gold reserves","es":"Aumenta tus reservas de oro","fr":"Constituez vos réserves d'or","hi":"अपना सोने का भंडार बढ़ाएं","zh-Hans":"充实你的金币储备","he":"בנה את מאגר הזהב שלך","ar":"عزّز احتياطي الذهب لديك"},"goldShop.packTitle.gold_t2":{"en":"Forgotten Vault","es":"Bóveda olvidada","fr":"Chambre forte oubliée","hi":"भूली हुई तिजोरी","zh-Hans":"被遗忘的宝库","he":"הכספת הנשכחת","ar":"الخزنة المنسية"},"goldShop.packSub.gold_t2":{"en":"Expand your territory","es":"Expande tu territorio","fr":"Étendez votre territoire","hi":"अपना इलाका बढ़ाएं","zh-Hans":"扩张你的领土","he":"הרחב את השטח שלך","ar":"وسّع أراضيك"},"goldShop.packTitle.gold_t3":{"en":"Unclaimed Riches","es":"Riquezas sin reclamar","fr":"Richesses non réclamées","hi":"अनछुई दौलत","zh-Hans":"无主财富","he":"עושר שלא נתבע","ar":"ثروات بلا مالك"},"goldShop.packSub.gold_t3":{"en":"Premium collection for dedicated players","es":"Colección premium para jugadores dedicados","fr":"Collection premium pour joueurs dévoués","hi":"समर्पित खिलाड़ियों के लिए प्रीमियम संग्रह","zh-Hans":"为忠实玩家准备的高级合集","he":"אוסף פרימיום לשחקנים מסורים","ar":"مجموعة مميزة للاعبين المخلصين"},"goldShop.securePurchase":{"en":"Purchases are processed securely via %{store}.","es":"Las compras se procesan de forma segura a través de %{store}.","fr":"Les achats sont traités en toute sécurité via %{store}.","hi":"खरीदारी %{store} के ज़रिए सुरक्षित रूप से होती है।","zh-Hans":"购买通过 %{store} 安全处理。","he":"הרכישות מעובדות בצורה מאובטחת דרך %{store}.","ar":"تتم معالجة المشتريات بأمان عبر %{store}."},"username.tooShort":{"en":"Username must be at least 3 characters","es":"El nombre de usuario debe tener al menos 3 caracteres","fr":"Le pseudo doit contenir au moins 3 caractères","hi":"यूज़रनेम कम से कम 3 अक्षर का होना चाहिए","zh-Hans":"用户名至少需要 3 个字符","he":"שם המשתמש חייב להכיל לפחות 3 תווים","ar":"يجب أن يتكون اسم المستخدم من 3 أحرف على الأقل"},"username.tooLong":{"en":"Username must be 20 characters or fewer","es":"El nombre de usuario debe tener 20 caracteres o menos","fr":"Le pseudo doit contenir 20 caractères maximum","hi":"यूज़रनेम 20 अक्षरों या उससे कम का होना चाहिए","zh-Hans":"用户名不能超过 20 个字符","he":"שם המשתמש חייב להכיל 20 תווים לכל היותר","ar":"يجب ألا يتجاوز اسم المستخدم 20 حرفاً"},"username.badChars":{"en":"Only letters, numbers, and underscores","es":"Solo letras, números y guiones bajos","fr":"Uniquement des lettres, des chiffres et des tirets bas","hi":"केवल अक्षर, अंक और अंडरस्कोर","zh-Hans":"只能使用字母、数字和下划线","he":"רק אותיות, ספרות וקו תחתון","ar":"الأحرف والأرقام والشرطة السفلية فقط"},"username.profanity":{"en":"Username contains inappropriate language","es":"El nombre de usuario contiene lenguaje inapropiado","fr":"Le pseudo contient un langage inapproprié","hi":"यूज़रनेम में अनुचित भाषा है","zh-Hans":"用户名包含不当用语","he":"שם המשתמש מכיל שפה לא הולמת","ar":"يحتوي اسم المستخدم على كلمات غير لائقة"},"share.result":{"en":"This is how much I scored in the quiz, think you can do better?\nGeoConquest - find us on %{store}\n%{url}","es":"Esta es mi puntuación en el quiz, ¿crees que puedes superarla?\nGeoConquest - búscanos en %{store}\n%{url}","fr":"Voici mon score au quiz, tu penses faire mieux ?\nGeoConquest - retrouvez-nous sur %{store}\n%{url}","hi":"क्विज़ में मेरा इतना स्कोर आया, क्या तुम इससे बेहतर कर सकते हो?\nGeoConquest - हमें %{store} पर खोजें\n%{url}","zh-Hans":"这是我在测验中的得分，你觉得你能做得更好吗？\nGeoConquest - 在 %{store} 上找到我们\n%{url}","he":"זה הניקוד שלי בחידון, חושב שתצליח יותר?\nGeoConquest - מצאו אותנו ב-%{store}\n%{url}","ar":"هذه نتيجتي في الاختبار، هل تظن أنك تستطيع التفوق؟\nGeoConquest - تجدنا على %{store}\n%{url}"},"share.resultDialog":{"en":"Share Your Result","es":"Comparte tu resultado","fr":"Partagez votre résultat","hi":"अपना नतीजा शेयर करें","zh-Hans":"分享你的成绩","he":"שתף את התוצאה שלך","ar":"شارك نتيجتك"},"share.empire":{"en":"My GeoConquest empire: %{n} countries! Can you beat me?","es":"Mi imperio en GeoConquest: ¡%{n} países! ¿Puedes superarme?","fr":"Mon empire GeoConquest : %{n} pays ! Tu peux faire mieux ?","hi":"मेरा GeoConquest साम्राज्य: %{n} देश! क्या तुम मुझे हरा सकते हो?","zh-Hans":"我的 GeoConquest 帝国：%{n} 个国家！你能超过我吗？","he":"האימפריה שלי ב-GeoConquest: %{n} מדינות! תוכל לנצח אותי?","ar":"إمبراطوريتي في GeoConquest: %{n} دولة! هل تستطيع التفوق علي؟"},"share.empireDialog":{"en":"Share Your Empire","es":"Comparte tu imperio","fr":"Partagez votre empire","hi":"अपना साम्राज्य शेयर करें","zh-Hans":"分享你的帝国","he":"שתף את האימפריה שלך","ar":"شارك إمبراطوريتك"},"share.invite":{"en":"Join me on GeoConquest! Use code %{code} when you sign up — we both get 1500 gold! 🌍\n\nDownload on %{store}: %{url}\n\nAlready installed? %{link}","es":"¡Únete a mí en GeoConquest! Usa el código %{code} al registrarte y ambos recibimos 1500 de oro. 🌍\n\nDescárgalo en %{store}: %{url}\n\n¿Ya lo tienes? %{link}","fr":"Rejoins-moi sur GeoConquest ! Utilise le code %{code} à l'inscription — on gagne chacun 1500 or ! 🌍\n\nTélécharge-le sur %{store} : %{url}\n\nDéjà installé ? %{link}","hi":"GeoConquest पर मेरे साथ जुड़ो! साइन अप करते समय कोड %{code} इस्तेमाल करो — हम दोनों को 1500 सोना मिलेगा! 🌍\n\n%{store} पर डाउनलोड करें: %{url}\n\nपहले से इंस्टॉल है? %{link}","zh-Hans":"来 GeoConquest 和我一起玩！注册时使用代码 %{code}，我们都能获得 1500 金币！🌍\n\n在 %{store} 下载：%{url}\n\n已经安装？%{link}","he":"הצטרפו אליי ל-GeoConquest! השתמשו בקוד %{code} בהרשמה — שנינו נקבל 1500 זהב! 🌍\n\nהורדה ב-%{store}: %{url}\n\nכבר מותקן? %{link}","ar":"انضم إليّ في GeoConquest! استخدم الرمز %{code} عند التسجيل — سنحصل كلانا على 1500 ذهب! 🌍\n\nحمّله من %{store}: %{url}\n\nمثبّت بالفعل؟ %{link}"},"referralMsg.one":{"en":"You received %{gold} gold from a referral reward.","es":"Recibiste %{gold} de oro por una recompensa de referido.","fr":"Vous avez reçu %{gold} or grâce à un parrainage.","hi":"आपको रेफरल इनाम से %{gold} सोना मिला।","zh-Hans":"你从推荐奖励中获得了 %{gold} 金币。","he":"קיבלת %{gold} זהב מפרס הפניה.","ar":"حصلت على %{gold} ذهب من مكافأة إحالة."},"referralMsg.many":{"en":"You received %{gold} gold from %{n} referral rewards.","es":"Recibiste %{gold} de oro por %{n} recompensas de referido.","fr":"Vous avez reçu %{gold} or grâce à %{n} parrainages.","hi":"आपको %{n} रेफरल इनामों से %{gold} सोना मिला।","zh-Hans":"你从 %{n} 个推荐奖励中获得了 %{gold} 金币。","he":"קיבלת %{gold} זהב מ-%{n} פרסי הפניה.","ar":"حصلت على %{gold} ذهب من %{n} مكافآت إحالة."},"questToast.claim":{"en":"%{title} — claim your reward in Quests!","es":"%{title} — ¡reclama tu recompensa en Misiones!","fr":"%{title} — récupérez votre récompense dans Quêtes !","hi":"%{title} — क्वेस्ट में अपना इनाम लें!","zh-Hans":"%{title} — 去任务中领取奖励！","he":"%{title} — אספו את הפרס במשימות!","ar":"%{title} — استلم مكافأتك في المهام!"},"questToast.completeNamed":{"en":"%{title} quest complete!","es":"¡Misión %{title} completada!","fr":"Quête %{title} terminée !","hi":"%{title} क्वेस्ट पूरा!","zh-Hans":"任务 %{title} 已完成！","he":"המשימה %{title} הושלמה!","ar":"اكتملت مهمة %{title}!"},"errors.openChest":{"en":"Could not open chest. Try again.","es":"No se pudo abrir el cofre. Inténtalo de nuevo.","fr":"Impossible d'ouvrir le coffre. Réessayez.","hi":"संदूक नहीं खुल सका। फिर से कोशिश करें।","zh-Hans":"无法打开宝箱，请重试。","he":"לא ניתן לפתוח את התיבה. נסה שוב.","ar":"تعذر فتح الصندوق. حاول مرة أخرى."},"errors.activatePotion":{"en":"Could not activate potion.","es":"No se pudo activar la poción.","fr":"Impossible d'activer la potion.","hi":"पोशन सक्रिय नहीं हो सका।","zh-Hans":"无法激活药水。","he":"לא ניתן להפעיל את השיקוי.","ar":"تعذر تفعيل الجرعة."},"errors.adLoad":{"en":"Could not load an ad right now. Try again later.","es":"No se pudo cargar un anuncio ahora. Inténtalo más tarde.","fr":"Impossible de charger une pub pour le moment. Réessayez plus tard.","hi":"अभी विज्ञापन लोड नहीं हो सका। बाद में फिर कोशिश करें।","zh-Hans":"暂时无法加载广告，请稍后再试。","he":"לא ניתן לטעון פרסומת כרגע. נסה שוב מאוחר יותר.","ar":"تعذر تحميل إعلان الآن. حاول لاحقاً."},"quizMenu.oneTicket":{"en":"1 ticket","es":"1 ticket","fr":"1 ticket","hi":"1 टिकट","zh-Hans":"1 张门票","he":"כרטיס 1","ar":"تذكرة واحدة"},"quizMenu.go":{"en":"Go","es":"Ir","fr":"Go","hi":"चलें","zh-Hans":"前往","he":"קדימה","ar":"انطلق"},"premium.mythicChestsLine":{"en":"- 3 Mythic Chests","es":"- 3 Cofres Míticos","fr":"- 3 Coffres Mythiques","hi":"- 3 Mythic चेस्ट","zh-Hans":"- 3 个神话宝箱","he":"- 3 תיבות מית׳יק","ar":"- 3 صناديق أسطورية"},"premium.switchTo":{"en":"Switch to %{plan} (%{price})","es":"Cambiar a %{plan} (%{price})","fr":"Passer à %{plan} (%{price})","hi":"%{plan} पर जाएं (%{price})","zh-Hans":"切换到%{plan}（%{price}）","he":"עבור ל%{plan} (%{price})","ar":"التبديل إلى %{plan} (%{price})"},"premium.review1":{"en":"Went from rank #847 to top 50 in a month. The 2× gold boost is genuinely game-changing.","es":"Pasé del puesto #847 al top 50 en un mes. El bonus de 2× oro cambia el juego de verdad.","fr":"Je suis passé du rang #847 au top 50 en un mois. Le bonus 2× or change vraiment la donne.","hi":"एक महीने में रैंक #847 से टॉप 50 में पहुंच गया। 2× सोना बूस्ट सच में गेम बदल देता है।","zh-Hans":"一个月内从第 847 名冲进前 50。双倍金币加成真的改变了游戏体验。","he":"עליתי ממקום #847 לטופ 50 בתוך חודש. בוסט הזהב פי 2 באמת משנה את המשחק.","ar":"انتقلت من المركز #847 إلى أفضل 50 خلال شهر. مضاعفة الذهب 2× تغيّر اللعبة فعلاً."},"premium.review2":{"en":"The double tickets stack up fast. I now own 80+ countries and I'm not stopping.","es":"Los tickets dobles se acumulan rápido. Ya tengo más de 80 países y no pienso parar.","fr":"Les tickets doublés s'accumulent vite. J'ai maintenant plus de 80 pays et je ne m'arrête pas.","hi":"डबल टिकट तेज़ी से जमा होते हैं। अब मेरे पास 80+ देश हैं और मैं रुकने वाला नहीं।","zh-Hans":"双倍门票攒得飞快。我现在已经拥有 80 多个国家，还会继续。","he":"הכרטיסים הכפולים מצטברים מהר. יש לי כבר יותר מ-80 מדינות ואני לא עוצר.","ar":"التذاكر المضاعفة تتراكم بسرعة. أملك الآن أكثر من 80 دولة ولن أتوقف."},"premium.review3":{"en":"Conqueror avatars are incredible. Worth it for the exclusives alone — I get compliments every match.","es":"Los avatares de Conquistador son increíbles. Vale la pena solo por los exclusivos: me felicitan en cada partida.","fr":"Les avatars Conquérant sont incroyables. Ça vaut le coup rien que pour les exclusivités — on me complimente à chaque partie.","hi":"Conqueror अवतार कमाल के हैं। सिर्फ एक्सक्लूसिव के लिए ही इसके लायक है — हर मैच में तारीफ मिलती है।","zh-Hans":"征服者头像太棒了。光是专属内容就值了——每局都有人夸我。","he":"האווטארים של הכובש מדהימים. שווה רק בשביל הבלעדיים — מחמיאים לי בכל משחק.","ar":"صور الفاتح الرمزية مذهلة. تستحق من أجل الحصريات وحدها — أتلقى المديح في كل مباراة."},"results.potionLine":{"en":"+%{xp} XP · +%{gold} gold","es":"+%{xp} XP · +%{gold} de oro","fr":"+%{xp} XP · +%{gold} or","hi":"+%{xp} XP · +%{gold} सोना","zh-Hans":"+%{xp} 经验 · +%{gold} 金币","he":"+%{xp} XP · +%{gold} זהב","ar":"+%{xp} XP · +%{gold} ذهب"},"a11y.pen":{"en":"Pen","es":"Lápiz","fr":"Stylo","hi":"पेन","zh-Hans":"画笔","he":"עט","ar":"قلم"},"a11y.tapForBonus":{"en":"%{name}. Tap to view unique bonus.","es":"%{name}. Toca para ver la bonificación única.","fr":"%{name}. Touchez pour voir le bonus unique.","hi":"%{name}। अनोखा बोनस देखने के लिए टैप करें।","zh-Hans":"%{name}。点按查看专属加成。","he":"%{name}. הקש כדי לראות את הבונוס הייחודי.","ar":"%{name}. اضغط لعرض المكافأة الفريدة."},"a11y.about":{"en":"About %{name}","es":"Acerca de %{name}","fr":"À propos de %{name}","hi":"%{name} के बारे में","zh-Hans":"关于 %{name}","he":"על %{name}","ar":"حول %{name}"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"errors.loadPotions":{"en":"Could not load potions. Tap retry.","es":"No se pudieron cargar las pociones. Toca reintentar.","fr":"Impossible de charger les potions. Touchez Réessayer.","hi":"पोशन लोड नहीं हो सके। दोबारा कोशिश पर टैप करें।","zh-Hans":"无法加载药水。请点按重试。","he":"לא ניתן לטעון שיקויים. הקש על נסה שוב.","ar":"تعذر تحميل الجرعات. اضغط إعادة المحاولة."},"errors.loadChest":{"en":"Could not load your chest. Check your connection and retry.","es":"No se pudo cargar tu cofre. Revisa tu conexión y vuelve a intentarlo.","fr":"Impossible de charger votre coffre. Vérifiez votre connexion et réessayez.","hi":"आपका संदूक लोड नहीं हो सका। कनेक्शन जांचें और फिर कोशिश करें।","zh-Hans":"无法加载你的宝箱。请检查网络后重试。","he":"לא ניתן לטעון את התיבה שלך. בדוק את החיבור ונסה שוב.","ar":"تعذر تحميل صندوقك. تحقق من الاتصال وأعد المحاولة."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"quizMenu.goBig":{"en":"Go Big or Go Home","es":"A lo grande o nada","fr":"Tout ou rien","hi":"सब कुछ या कुछ नहीं","zh-Hans":"孤注一掷","he":"הכל או כלום","ar":"كل شيء أو لا شيء"},"wonders.huntTagline":{"he":"חצו את העולם, השיגו את האבן"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"gauntlet.badge.flag":{"en":"FLAG","es":"BANDERA","fr":"DRAPEAU","hi":"झंडा","zh-Hans":"国旗","he":"דגל","ar":"علم"},"gauntlet.badge.capital":{"en":"CAPITAL","es":"CAPITAL","fr":"CAPITALE","hi":"राजधानी","zh-Hans":"首都","he":"בירה","ar":"عاصمة"},"gauntlet.badge.borders":{"en":"BORDERS","es":"FRONTERAS","fr":"FRONTIÈRES","hi":"सीमाएं","zh-Hans":"边界","he":"גבולות","ar":"حدود"},"gauntlet.badge.border":{"en":"BORDER","es":"FRONTERA","fr":"FRONTIÈRE","hi":"सीमा","zh-Hans":"边界","he":"גבול","ar":"حدود"},"gauntlet.badge.shape":{"en":"SHAPE","es":"FORMA","fr":"FORME","hi":"आकार","zh-Hans":"轮廓","he":"צורה","ar":"شكل"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"gauntlet.continueTitle":{"en":"Second chance?","es":"¿Segunda oportunidad?","fr":"Seconde chance ?","hi":"दूसरा मौका?","zh-Hans":"再来一次机会？","he":"הזדמנות שנייה?","ar":"فرصة ثانية؟"},"gauntlet.continueBody":{"en":"Watch an ad to keep your run alive at %{score}. Once per run.","es":"Mira un anuncio para seguir con tu racha de %{score}. Una vez por partida.","fr":"Regardez une pub pour garder votre série à %{score}. Une fois par partie.","hi":"%{score} पर अपनी दौड़ जारी रखने के लिए विज्ञापन देखें। हर दौड़ में एक बार।","zh-Hans":"观看广告即可在 %{score} 分继续挑战。每局一次。","he":"צפה בפרסומת כדי להמשיך את הריצה ב-%{score}. פעם אחת בכל ריצה.","ar":"شاهد إعلانًا لمواصلة جولتك عند %{score}. مرة واحدة لكل جولة."},"gauntlet.continueBtn":{"en":"Watch ad & continue","es":"Ver anuncio y continuar","fr":"Voir la pub et continuer","hi":"विज्ञापन देखें और जारी रखें","zh-Hans":"看广告并继续","he":"צפה בפרסומת והמשך","ar":"شاهد الإعلان وتابع"},"gauntlet.endRun":{"en":"End run","es":"Terminar partida","fr":"Terminer la partie","hi":"दौड़ समाप्त करें","zh-Hans":"结束本局","he":"סיים ריצה","ar":"إنهاء الجولة"},"gauntlet.shieldAdBtn":{"en":"Watch ad: start with 1 shield","es":"Ver anuncio: empieza con 1 escudo","fr":"Voir une pub : commencez avec 1 bouclier","hi":"विज्ञापन देखें: 1 ढाल के साथ शुरू करें","zh-Hans":"看广告：开局获得1个护盾","he":"צפה בפרסומת: התחל עם מגן 1","ar":"شاهد إعلانًا: ابدأ بدرع واحد"},"gauntlet.shieldAdReady":{"en":"Starting shield ready","es":"Escudo inicial listo","fr":"Bouclier de départ prêt","hi":"शुरुआती ढाल तैयार","zh-Hans":"开局护盾已就绪","he":"מגן פתיחה מוכן","ar":"درع البداية جاهز"},"gauntlet.adLoading":{"en":"Loading ad…","es":"Cargando anuncio…","fr":"Chargement de la pub…","hi":"विज्ञापन लोड हो रहा है…","zh-Hans":"广告加载中…","he":"טוען פרסומת…","ar":"جارٍ تحميل الإعلان…"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"shop.gems":{"en":"Gems","es":"Gemas","fr":"Gemmes","hi":"रत्न","zh-Hans":"宝石","he":"אבני חן","ar":"الجواهر"},"gemShop.title":{"en":"Gem Shop","es":"Tienda de gemas","fr":"Boutique de gemmes","hi":"रत्न दुकान","zh-Hans":"宝石商店","he":"חנות אבני חן","ar":"متجر الجواهر"},"gemShop.gem":{"en":"Wonder Gem","es":"Gema de maravilla","fr":"Gemme de merveille","hi":"अजूबा रत्न","zh-Hans":"奇迹宝石","he":"אבן חן של פלא","ar":"جوهرة العجائب"},"gemShop.allDone":{"en":"All wonders are finished.","es":"Todas las maravillas están terminadas.","fr":"Toutes les merveilles sont terminées.","hi":"सभी अजूबे पूरे हो गए हैं।","zh-Hans":"所有奇迹都已完成。","he":"כל הפלאים הושלמו.","ar":"اكتملت جميع العجائب."},"gemShop.full":{"en":"This wonder has all its gems. Use them in Passport.","es":"Esta maravilla ya tiene todas sus gemas. Úsalas en el Pasaporte.","fr":"Cette merveille a toutes ses gemmes. Utilisez-les dans le Passeport.","hi":"इस अजूबे के सभी रत्न मिल चुके हैं। उन्हें पासपोर्ट में इस्तेमाल करें।","zh-Hans":"这座奇迹的宝石已集齐，请在护照中使用。","he":"לפלא הזה יש כבר את כל אבני החן. השתמש בהן בדרכון.","ar":"هذه العجيبة لديها كل جواهرها. استخدمها في جواز السفر."},"gemShop.gold":{"en":"Gold","es":"Oro","fr":"Or","hi":"सोना","zh-Hans":"金币","he":"זהב","ar":"ذهب"},"gemShop.tickets":{"en":"Tickets","es":"Boletos","fr":"Tickets","hi":"टिकट","zh-Hans":"门票","he":"כרטיסים","ar":"تذاكر"},"gemShop.diamond":{"en":"Diamond","es":"Diamante","fr":"Diamant","hi":"हीरा","zh-Hans":"钻石","he":"יהלום","ar":"ماسة"},"gemShop.crucible":{"en":"Crucible","es":"Crisol","fr":"Creuset","hi":"कुठाली","zh-Hans":"坩埚","he":"כור היתוך","ar":"بوتقة"},"gemShop.scroll":{"en":"Dark Scroll","es":"Pergamino oscuro","fr":"Parchemin sombre","hi":"काला पत्र","zh-Hans":"暗黑卷轴","he":"המגילה האפלה","ar":"اللفافة المظلمة"},"gemShop.buyGem":{"en":"Buy gem","es":"Comprar gema","fr":"Acheter une gemme","hi":"रत्न खरीदें","zh-Hans":"购买宝石","he":"קנה אבן חן","ar":"شراء جوهرة"},"gemShop.bought":{"en":"Gem bought! Use it on your wonder in Passport.","es":"¡Gema comprada! Úsala en tu maravilla en el Pasaporte.","fr":"Gemme achetée ! Utilisez-la sur votre merveille dans le Passeport.","hi":"रत्न खरीदा गया! इसे पासपोर्ट में अपने अजूबे पर इस्तेमाल करें।","zh-Hans":"宝石已购买！请在护照中用于你的奇迹。","he":"אבן החן נקנתה! השתמש בה על הפלא שלך בדרכון.","ar":"تم شراء الجوهرة! استخدمها على عجيبتك في جواز السفر."},"gemShop.materials":{"en":"Materials","es":"Materiales","fr":"Matériaux","hi":"सामग्री","zh-Hans":"材料","he":"חומרים","ar":"المواد"},"gemShop.owned":{"en":"Owned: %{n}","es":"Tienes: %{n}","fr":"Possédé : %{n}","hi":"आपके पास: %{n}","zh-Hans":"拥有：%{n}","he":"ברשותך: %{n}","ar":"لديك: %{n}"},"gemShop.lockedTitle":{"en":"The Gem Shop is locked","es":"La tienda de gemas está bloqueada","fr":"La boutique de gemmes est verrouillée","hi":"रत्न दुकान बंद है","zh-Hans":"宝石商店尚未解锁","he":"חנות אבני החן נעולה","ar":"متجر الجواهر مقفل"},"gemShop.lockedBody":{"en":"You own every country! Reach level %{level} to buy gems and paint the wonders of the world.","es":"¡Tienes todos los países! Llega al nivel %{level} para comprar gemas y pintar las maravillas del mundo.","fr":"Vous possédez tous les pays ! Atteignez le niveau %{level} pour acheter des gemmes et peindre les merveilles du monde.","hi":"आपके पास हर देश है! रत्न खरीदने और दुनिया के अजूबे रंगने के लिए स्तर %{level} तक पहुँचें।","zh-Hans":"你已拥有所有国家！达到 %{level} 级即可购买宝石，为世界奇迹上色。","he":"כל המדינות בידיך! הגע לרמה %{level} כדי לקנות אבני חן ולצבוע את פלאי העולם.","ar":"أنت تملك كل الدول! بلغ المستوى %{level} لشراء الجواهر وتلوين عجائب العالم."}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
{
  const K: Record<string, Record<string, string>> = {"tabs.challenges":{"en":"Challenges","es":"Desafíos","fr":"Défis","hi":"चुनौतियाँ","zh-Hans":"挑战","he":"אתגרים","ar":"التحديات"}};
  for (const [path, byLoc] of Object.entries(K)) for (const [loc, v] of Object.entries(byLoc)) {
    const parts = path.split(".");
    let o: any = translations[loc];
    for (const p of parts.slice(0, -1)) o = (o[p] ??= {});
    o[parts[parts.length - 1]] = v;
  }
}
