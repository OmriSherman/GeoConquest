# GeoConquest – Retention & Notifications Plan

Last updated: 2026-12-21 · App version at time of writing: 1.3.3

---

## Part A – What is wrong

### A1. The numbers (signups Oct 19 – Dec 20, 2026)

From `auth.users` + `profiles` + `quiz_results`:

| Stage | Players | Share |
|---|---|---|
| Signed up | 58 | 100% |
| Stuck at the username step | 0 | 0% |
| **Finished onboarding but never finished a quiz** | **26** | **45%** |
| Finished 1–2 quizzes | 10 | 17% |
| Finished 3–9 quizzes | 19 | 33% |
| Finished 10+ quizzes | 3 | 5% |
| **Came back on a second day (ever)** | **6** | **10%** |
| Came back within their first week | 1 | 2% |

Caveats
- Small sample. Treat these as direction, not exact rates.
- A quiz is only saved when the player reaches the results screen. A player who quit halfway counts as "never finished".
- Daily Challenge, Dark Scroll and Pigment Hunt don't write to `quiz_results`, so a player who only played those shows as zero.
- Players who installed but quit at the login screen never appear here. Compare with Play Console / App Store Connect installs (see B0.4).

### A2. Two leaks

1. **First session (45% lost).** Players finish sign-up and onboarding (username → avatar → flag → referral), land on the home screen, and leave before finishing one quiz.
2. **Next day (90% lost).** Even players who finished several quizzes almost never come back. Nothing reminds them, and nothing on screen says "come back tomorrow for X".

### A3. Likely causes (from reading the code)

| # | Cause | Where | Which leak |
|---|---|---|---|
| 1 | Sign-up before any play, then 4 onboarding steps, then the home screen. The player has used up their patience before the first question. | `AppNavigator.tsx` (Auth → ChooseUsername → Main), `OnboardingScreen.tsx` | 1 |
| 2 | The home screen is crowded for a new player: maps, gold, tickets, XP, quests, chests, shop, locks, ads. No single obvious "Play" button. | `QuizMenuScreen.tsx` | 1 |
| 2b | **The Daily Challenge is the first thing a new player sees** (top of the Passport home tab), and it is very hard even for experienced players. A new player's first experience is "I can't do this." | `PassportScreen.tsx` → `DailyChallengeCard` | 1 |
| 3 | The first quiz is a plain 10-question random flag quiz. It can feel like a test you fail, and 10 questions is long for a first try. | `FlagQuizScreen.tsx`, `effectiveMaxTurns` | 1 |
| 4 | No reason to return, and nothing tells the player there is one. | – | 2 |
| 5 | No notifications at all (removed on Dec 8). | commit `f9469f9` | 2 |
| 6 | Maps energy: 5 maps, 1 per hour. Doesn't explain quitting after 1–2 quizzes, but it cuts off a hooked new player's first session. | `AuthContext.tsx` `MAX_MAPS` | 1/2 |
| 7 | No analytics on where people quit, so every fix is a guess. | – | both |
| 8 | The store review prompt needs 3 days + 5 good quizzes, so the people who quit early never see it. Correct by design, but it means few ratings until retention improves. | `app/lib/storeReview.ts` | – |

### A4. Targets

| Metric | Now | Target after Phase 1+2 |
|---|---|---|
| Signups who finish quiz 1 | ~55% | **80%+** |
| Signups who return on a second day | ~10% | **25%+** |
| Signups who return within 7 days | ~2% | **15%+** |

---

## Part B – Improvement plan

### Phase 0 – Measure (1–2 days, do first)

Without this we can't tell whether players leave from the home screen or halfway through a quiz.

- **B0.1 Events table.** Add an `app_events` table in Supabase (`user_id`, `event`, `props jsonb`, `created_at`, insert-only RLS for own rows). This avoids a new vendor. PostHog is fine too if you want dashboards.
- **B0.2 Events to log:**
  - `app_open`, `onboarding_step` (username / avatar / flag / referral / done)
  - `home_view`, `quiz_start` (mode), `quiz_quit` (mode, question index), `quiz_finish` (mode, score)
  - `maps_empty_shown`, `shop_open`, `paywall_shown`
  - later: `notif_permission` (granted / denied), `notif_open` (type)
- **B0.3** Save Daily Challenge / Dark Scroll / Pigment Hunt completions too (as `quiz_finish` events), so "zero quizzes" is accurate.
- **B0.4** Write down the install counts from Play Console and App Store Connect for the same weeks. If installs are much higher than 58, the login screen is a third leak, so add Phase 3 earlier.
- **B0.5** Save the funnel SQL query as a Supabase snippet and rerun it weekly.

### Phase 1 – First session (fixes the 45%) · ~1 week

**1.1 Straight into a quiz after the username.**
After the username step, skip avatar / flag / referral and open the first quiz directly. Move avatar and flag to the first results screen as a reward ("Pick your avatar!"). Ask for a referral code only from Settings or the results screen.

**1.2 A guided first quiz.**
- 5 questions, not 10. Flags of the best-known countries (USA, Brazil, Japan, France, UK, etc.).
- A wrong answer shows the right answer with the country's name and a short "Now you know!". It never feels like failing.
- Free: costs no map.
- Mark it in AsyncStorage + profile so it runs only once.

**1.3 A big first results screen.**
Confetti, gold + XP, "Level 2!", then:
- choose your avatar (moved from onboarding),
- show the **Day 1 streak** and "Come back tomorrow for your Daily Chest",
- the **notification explainer** (Part C, step C6),
- one big button for the next quiz ("Try Capitals").

**1.4 A simpler home screen for new players (level < 3).**
- One large "Play" card with a recommended mode.
- Hide the shop button, gems/tickets counters and locked modes. Reveal them with a small "New!" unlock moment at level 3.
- Keep Daily Quests visible: they are the "come back tomorrow" hook.

**1.4b A short walkthrough on the home screen.**
After the first results screen, the first visit to the home screen shows 3 short tips, one at a time, each pointing at one thing:
1. "Tap here to play" (the Play card)
2. "Finish quests for chests" (Daily Quests)
3. "Every country you get right fills your map" (the world map)

Skip button on every tip. Shown once, stored in AsyncStorage.

**Unlock schedule: what a new player sees, and when**

Everything not listed stays hidden until its level, then appears with a short "New: …!" moment.

| When | Appears |
|---|---|
| Sign-up | Guided first quiz → Flags + Shapes, Daily Quests, the world map |
| Level 2 | Gold counter, avatar/flag crates |
| Level 3 | Shop, Capitals, Leaderboard |
| Level 5 **or** 7 days after sign-up | **Daily Challenge** (see 1.7) |
| Level 5+ | Gems/tickets, Millionaire, the rest by their existing unlock levels |

**1.5 No energy wall in the first 24 hours.**
Maps aren't spent for the first 24 hours after sign-up, or for the first 10 quizzes. Server side: `deduct_map` returns OK without spending when `profiles.created_at > now() - interval '24 hours'`.

**1.6 Quitting mid-quiz.**
In `QuitConfirmModal`, show "You're 3 away from finishing – keep going?" with the gold they'd lose. Log `quiz_quit` with the question index.

**1.7 Hide the Daily Challenge from new players.**

Problem: the Daily Challenge card is at the top of the Passport home tab. It's the first thing a new player sees, and it's hard even for experienced players.

Rule: hide the card until the player is **level 5 or 7 days after sign-up, whichever comes first**.
- Why not level 10: level 10 takes about 3,200 XP, roughly 80 flag quizzes. Almost nobody would ever see it.
- Level 5 is about 800 XP (roughly 20 quizzes). Together with "7 days", a player who sticks around finds it in their first week, and nobody meets it on day 1.
- Put both numbers in `game_config` (`dc.unlock_level`, `dc.unlock_days`) so they can be changed from the dashboard without a release.

- **Conqueror subscribers always see it.** Playing it every day is one of the perks they pay for.

Implementation notes (checked against the code on 2026-12-21):
- **There is only one way in:** `<DailyChallengeCard />` on the Passport tab (`PassportScreen.tsx`). Nothing else navigates to the `DailyChallenge` screen.
- **App:**
  - Add `'dc.unlock_level': 5, 'dc.unlock_days': 7` to `CONFIG_DEFAULTS` in `app/lib/gameConfig.ts`.
  - Add a helper `dcUnlockedFor(profile)` in `app/lib/dailyChallenge.ts`: Conqueror, or `getLevelInfo(profile.xp).level >= dc.unlock_level`, or `profile.created_at` at least `dc.unlock_days` days ago. `Profile` already has `created_at`.
  - `DailyChallengeCard.tsx`: return nothing, and skip fetching the status, when the helper says locked or the server says `too_new`.
  - `DailyChallengeScreen.tsx`: if the status says `too_new`, go back. This is a safety net only.
- **Server:** a new migration.
  - Add the two `game_config` keys, so they can be edited in the dashboard.
  - Add `private.dc_too_new(uid)`: not a Conqueror AND `level_from_xp(xp) < dc.unlock_level` AND `created_at > now() - dc.unlock_days`.
  - Extend `private.dc_locked` to `dc_too_new(uid) OR <the existing weekly rule>`. This one change also makes `start_daily_challenge_question` refuse new players, and makes the quest and mission pickers (`20261211…`, `20261217_daily_missions_redesign`) skip `dc_*` quests for them.
  - Add `'too_new'` to `get_daily_challenge()`, so the app can tell "too new" (hide everything) apart from the weekly free-play lock (the existing "next free challenge in…" screen).
- **Daily Quests:** nothing else to do.
- **Size:** about 4 small app files and one migration. Run the migration before the app release; older app versions then simply see the card disappear for new players.

When it unlocks:
- A one-time "New: Daily Challenge unlocked!" card that says plainly it's the hardest mode: "3 tough questions every day. Can you get all 3?"
- The first time, give a generous hint or an extra try, so the first go isn't a wall.

Optional, later: consider making the challenge easier overall (an easy first question, then medium, then hard), or show "Only 12% got all 3 today" so a miss doesn't feel personal.

### Phase 2 – Bring them back (fixes the 10%) · ~1 week

- **2.1 Local notifications.** Full step-by-step plan in Part C.
- **2.2 A visible daily loop.** On the home screen: "Today: 3 quests · Daily Chest · Daily Challenge" with checkmarks. When all are done: "Come back tomorrow – new quests in 5h".
- **2.3 A streak that matters.** Show the streak flame on the home screen. Give a small reward on days 2, 3, 7. On day 2 offer one free "streak freeze" so missing a day isn't the end.
- **2.4 Day-2 gift.** At the end of the first session: "Come back tomorrow for a free Rare Crate." Grant it on the next day's first open.

### Phase 3 – Play first, sign up later (if B0.4 shows a login-screen leak) · ~1 week

- Use Supabase anonymous sign-in (`supabase.auth.signInAnonymously()`), so the app opens straight into the guided quiz.
- After quiz 1–2: "Save your progress" → Google / Apple / email, linking the anonymous user (`linkIdentity` / `updateUser`) so nothing is lost.
- Leaderboards and purchases require a linked account.

### Phase 4 – Later

- Server push for events everyone shares (Part C, Stage 2).
- Review the paywall and ad timing in the first 3 days (no interstitials, no paywall before level 3).
- After retention improves: the store review prompt starts working on its own.

### Order of work

| Week | Work |
|---|---|
| 1 | Phase 0 (measure) + Phase 1.1–1.3 + **1.7 (hide the Daily Challenge: small change, big effect)** |
| 2 | Phase 1.4, 1.4b, 1.5, 1.6 + release 1.4.0 → watch the numbers for a week |
| 3 | Phase 2 (local notifications + daily loop) → release 1.5.0 |
| 4+ | Phase 3 if needed; Stage 2 push when there are enough daily players |

---

## Part C – Notifications, step by step (iOS + Android)

### C0. Why it felt complicated last time, and what changes

The Dec 3 attempt (commit `ea7564f`) built **server push** straight away: Firebase / FCM, APNs keys, a `push_tokens` table, a `send-notifications` edge function, scheduled server rules and mascot images. Server push needs credentials on both stores, a server job, time zones, token clean-up and testing on real devices. That's a lot to get working at once.

**New approach: start with LOCAL notifications only.** The phone schedules them itself.

| | Local (Stage 1) | Server push (Stage 2, later) |
|---|---|---|
| Firebase / google-services.json | **Not needed** | Needed |
| APNs key / Apple push capability | **Not needed** | Needed |
| Tokens table, edge function, cron | **Not needed** | Needed |
| Works offline | Yes | No |
| Good for | Streak at risk, daily quests, maps full, "we miss you" | Weekly results, events, announcements, rank changes |

The reminders that matter most for retention are all based on the player's own state, which the phone already knows. Stage 1 covers about 90% of the value for about 20% of the work.

### C1. What Stage 1 sends (max 1 per day)

The phone keeps a small schedule. Every time the app opens or goes to the background, **cancel everything and reschedule** from the current state. So if the player plays, today's reminder is replaced automatically.

| Type | When | Example text | Opens |
|---|---|---|---|
| Daily quests | Next day at the player's usual play hour (default 18:00) | "3 new quests are waiting 🗺️" | Passport → Quests |
| Streak at risk | Next day 20:00, only if streak ≥ 2 (replaces "Daily quests" that day) | "Your 5-day streak ends tonight 🔥" | Quiz menu |
| Maps full | When maps reach 5 again, if they were empty, and only between 09:00–21:00 | "Your maps are full – ready to conquer?" | Quiz menu |
| Miss you | 3, 7 and 14 days after the last open, then stop | "The world isn't going to conquer itself 🌍" | Quiz menu |

Rules
- **At most one per calendar day.** The schedule picks the highest-priority one for each day: streak > daily quests > maps full.
- **Quiet hours** 22:00–08:00 local time.
- **Usual play hour:** keep the hours of the last 7 app opens in AsyncStorage and use the median, clamped to 10:00–21:00.
- **Daily quests reset at 00:00 UTC** (02:00/03:00 in Israel). Schedule "new quests" for the play hour, never at the reset itself.
- Text in the player's current app language (all 7 locales).
- Never more than about 10 pending at once (iOS allows 64).

### C2. Step 1 – Install (both platforms)

```bash
npx expo install expo-notifications expo-device
```

In `app.json` → `plugins`, add:

```json
["expo-notifications", {
  "icon": "./assets/notification-icon.png",
  "color": "#FFD700"
}]
```

- **Android icon:** a 96×96 PNG, **white shape on a transparent background**. Android shows a grey square if the icon has colour. Make it from the compass or globe outline.
- This adds native code, so it needs a **new EAS build** for both platforms. An OTA update can't add it. Bump the version (e.g. 1.5.0).
- No `google-services.json` and no Apple push key are needed for local notifications.

### C3. Step 2 – Android specifics

1. **Notification channel first.** Create the channel at startup, before asking permission. On Android 13+ the system permission dialog only appears once a channel exists.
   ```ts
   await Notifications.setNotificationChannelAsync('reminders', {
     name: 'Reminders',          // shown in Android system settings – localize
     importance: Notifications.AndroidImportance.DEFAULT,
   });
   ```
2. **Permission (Android 13+, API 33).** `POST_NOTIFICATIONS` is a runtime permission. The plugin adds it to the manifest, and `requestPermissionsAsync()` shows the dialog. On Android 12 and below it's granted automatically.
3. **Two denials = permanent.** After the player denies twice, Android won't show the dialog again. Only our explainer card (C6) leads to the OS dialog, so it isn't wasted.
4. **No exact alarms.** Use normal date triggers. A few minutes' delay is fine, and we avoid the `SCHEDULE_EXACT_ALARM` permission and its Play Console declaration.
5. **Reboot.** expo-notifications re-registers scheduled notifications after a reboot. Check it in testing (C10) anyway.
6. **Some phones (Xiaomi, Huawei, some Samsung battery modes) delay or drop scheduled notifications.** Because we reschedule on every app open, the next open fixes it. Accept it.
7. **Play Console:** nothing to declare. `POST_NOTIFICATIONS` isn't a restricted permission, and the Data safety form doesn't change, since nothing leaves the phone.

### C4. Step 3 – iOS specifics

1. **One chance at the system dialog.** iOS shows "Allow notifications?" once. If the player taps "Don't Allow", only the iOS Settings app can turn it back on. So **always show our own explainer first** (C6), and call `requestPermissionsAsync()` only when they tap "Yes".
2. **No APNs key, no Push capability, no App Store Connect changes** for local notifications.
3. Request `{ ios: { allowAlert: true, allowBadge: false, allowSound: true } }`.
4. **Foreground behaviour:** set `setNotificationHandler` so a reminder doesn't pop up while the player is already in the app (`shouldShowBanner: false`). It's for when they're away.
5. **Limit:** iOS keeps at most 64 pending local notifications. We use about 10.
6. Focus modes and Scheduled Summary can hold notifications back. Nothing to do about that.

### C5. Step 4 – The module: `app/lib/localNotifications.ts`

Reuse what still works from the old attempt (`git show ea7564f:app/lib/notifications.ts`): the lazy `require`, the permission flow and the Settings switches. Drop the token and server parts.

Functions:

```ts
setupNotifications()          // on app start: channel (Android), handler, tap listener
askWithExplainer()            // shows our card → OS dialog on "Yes"; remembers it asked
rescheduleAll(state)          // cancelAll + schedule the next ~7 days from state
recordAppOpen()               // stores the hour for the "usual play hour"
```

`state` comes from data the app already has: `login_streak`, whether the player played today, `maps` + `maps_next_refill_at`, the last-open time, the per-category settings and the locale.

Each notification carries `data: { type, screen, params }` for tap routing and analytics.

### C6. Step 5 – When to ask for permission

- **Never at app launch.**
- **First ask:** on the first results screen (Phase 1.3), after the reward. Our card: "Want a reminder so you don't lose your streak?" [Yes, remind me] [Not now].
- "Not now" → ask again once, after the first finished quiz on day 2 or later. After that, only from Settings.
- If the OS says permission is blocked (`canAskAgain === false`), the Settings switch opens the system settings with `Linking.openSettings()`.
- Log `notif_permission` (granted / denied / not_now).

### C7. Step 6 – When to reschedule

Call `rescheduleAll()`:
- on app start (after the profile loads),
- when the app goes to the background (`AppState` change to `background`) – the most important one,
- after a quiz result is saved,
- after quests are claimed or maps change,
- when a Settings switch changes or the language changes.

Since it always starts with `cancelAllScheduledNotificationsAsync()`, calling it often is safe.

### C8. Step 7 – Tapping a notification

- `Notifications.addNotificationResponseReceivedListener` when the app is open or in the background.
- `Notifications.getLastNotificationResponseAsync()` on a cold start (the app was closed).
- Both: wait until `navigationRef.isReady()` and the session is loaded, then navigate to `data.screen`. Log `notif_open` with `data.type`.
- If the player isn't signed in, open the app normally.

### C9. Step 8 – Settings

The Settings screen already has sound on/off + volume. Add:
- a master "Reminders" switch,
- per-type switches: Daily quests · Streak · Maps full · "Miss you",
- stored in AsyncStorage; reschedule on change,
- DEV only: "Send test reminder in 10 s" and "Show scheduled list".

### C10. Step 9 – Testing checklist

Test on a real Android 13+ phone, one Android 12 or older (emulator is fine), and a real iPhone.

- [ ] First results screen → explainer → OS dialog → granted
- [ ] "Not now" → no OS dialog; asked once more on day 2
- [ ] Denied → Settings switch opens system settings
- [ ] Dev "test in 10 s" arrives with the app in the background and with the app killed
- [ ] Tap opens the right screen: from background and from killed
- [ ] Play today → today's reminder is gone, tomorrow's is scheduled
- [ ] Streak ≥ 2 → streak text, not quests text
- [ ] Maps empty → "maps full" arrives at refill time, not during quiet hours
- [ ] Reboot the phone → scheduled reminders still arrive
- [ ] Change the phone's time zone → reminders move with it after the next open
- [ ] Change the app language → texts change
- [ ] Never more than one per day (dev "show scheduled list")
- [ ] Android: icon shows as a white silhouette, not a grey square

### C11. Step 10 – Release

1. Bump the version, run `eas build` for Android and iOS, and submit.
2. Store notes: "Reminders so you never lose your streak".
3. A week later: compare the funnel query (day-2 return) and the `notif_open` rate per type. Drop or change any type with a low open rate.

### C12. Stage 2 – Server push (later, when there are enough daily players)

Only for things the phone can't know: weekly results, events / double-gold days, announcements, "a friend joined".

**Android (Firebase Cloud Messaging)**
1. Create a Firebase project, add an Android app `com.geoconquest.app`, download `google-services.json`.
2. `app.json` → `android.googleServicesFile: "./google-services.json"`.
3. Firebase → Project settings → Service accounts → generate a private key (JSON).
4. `eas credentials` → Android → Google Service Account Key for **FCM V1** → upload that JSON.

**iOS (APNs)**
1. `eas credentials` → iOS → Push Notifications → let EAS create the APNs key (or upload a `.p8` from Apple Developer → Keys).
2. The expo-notifications plugin adds the `aps-environment` entitlement. Make sure Push Notifications is on for the App ID.

**App**
- Get the token with `getExpoPushTokenAsync({ projectId })` and save it with the `register_push_token` RPC. Migrations `20261108`–`20261110` are still in the repo. First check whether they ran on the live database.

**Server**
- Bring back the `send-notifications` edge function from commit `ea7564f`. It sends through Expo's push API (`https://exp.host/--/api/v2/push/send`).
- Run it on a schedule with Supabase cron (pg_cron).
- Read push receipts and delete tokens that return `DeviceNotRegistered`.
- Respect the same daily cap: server pushes count toward "1 per day". Skip a server push if the phone already has a local reminder that day, or keep server pushes to categories local reminders don't cover.
