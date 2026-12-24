# New player rollout

## What a player experiences

A fresh install starts with five questions about flags, shapes and capitals. Sign In stays available. The guest saves each answer on the device. The first claim costs no gold. The map zooms in when the player claims the country.

| Correct | Country |
| --- | --- |
| 0–1 | Poland |
| 2 | Japan |
| 3 | Spain |
| 4 | Türkiye |
| 5 | Egypt |

Claiming after question five starts five three-second scenes showing the conquest, gold earnings, a country purchase attempt, quiz modes and weekly leaderboards, then the day-two chest. Tap to advance or skip to the persistent sign-up and login choices. Reduced motion shows still frames with the same timing. A new account keeps its country and 100 starter XP. The server receives zero for the legacy second score unless the device has an older guest save with earned points. The guest quiz counts in the retention funnel and is excluded from competitive records. Existing accounts retain their own progress. Clearing local data before registration loses guest progress.

The server accepts a bounded, client-reported guest score once per account created within the past seven days. It does not verify individual offline answers. The pending package is bound to the user ID at profile creation and retried from Passport. Test with a new account in a non-development build since DEV_MODE overrides balance, level and locks.

## Rewards and unlocks

- The free Silver chest pays 500 gold once from the next UTC date after saving progress. It stays available even after a missed day. It does not consume the mission chest.
- The first saved conquest starts a play streak. Subsequent days count after finishing a recorded quiz, Daily Challenge or Pigment Hunt. Missed days reset the streak and preserve welcome-week progress. The third through seventh distinct days unlock 100, 150, 200, 250 and 500 gold, respectively. Unclaimed bonuses accumulate. No new avatar is required.
- Medium awards the regular Daily Chest. Hard takes over the former Medium gold and XP amounts, including level scaling. The existing quest.medium.gold and quest.medium.xp config keys still determine that payout. The Conqueror chest stays separate.
- Daily Challenge opens at level 10 for free players. Conquerors keep daily access. Change dc.unlock_level in game_config to tune this.
- The welcome reminder is opt-in on Passport. Tapping the checked button cancels it. It is a single local notification at the first 10am local time after the UTC reset. Sign-out cancels it.

## Release checks

1. Apply the three 20261225 migrations in order to staging. Verify against a copy of the full game schema and the deployed privileges. The smoke tests use limited fixtures.
2. Coordinate the Medium chest migration with a client update at a UTC reset. The old app still treats slot 3 as the chest and will call the wrong claim function. Existing missions keep their payout snapshot. Require an updated client before switching claims in production or introduce a versioned compatibility path.
3. Deploy the sibling admin-dashboard with the existing administrator access controls. Only the service role can call retention_report. Keep privileged credentials out of the game. Review analytics disclosures and retention periods before collection.
4. Build new native clients for expo-crypto and expo-notifications. Check existing sign-in, new email, Apple and Google sign-up, interrupted registration, logout and account switching. Verify the reminder on Android and iOS with permission granted and denied, a cold start, a timezone change and an early manual claim.
5. Validate all four tour steps on small screens and in RTL. Verify Settings replays it. Confirm a real level 9 player cannot be assigned a Daily Challenge mission, then test level 10 and Conqueror access.
6. Check the Retention tab after a fresh installation. The funnel uses 24 hours after first open. D1, D3 and D7 use exact UTC days with completed quizzes and exclude unfinished observation days. The denominator is new observed signed-out installations. Reinstalls can count again. Offline events are buffered up to 64 rows and dated by server receipt, so delays across UTC midnight can shift cohorts.

## Local regression checks

Run from the game directory with the project dependencies installed. These commands keep the test-only dependencies outside the app.

```powershell
npm install --prefix "$env:TEMP/geo-dbcheck" @electric-sql/pglite@0.6.3 react@19.1.0 react-test-renderer@19.1.0 --no-audit --no-fund
$env:NODE_PATH = "$env:TEMP/geo-dbcheck/node_modules"
node scripts/retention/guest.cjs
node scripts/retention/database.cjs
node node_modules/typescript/bin/tsc --noEmit
```

The guest test mounts the actual screen with mocked native views and storage. The database test runs the migrations in temporary PGlite with stub dependencies and tests duplicate rewards, mission claims, play streaks, map deductions, challenge gating and report permissions.


## Starter deployment and developer replay

The GeoConquest project ouuotimrozifispzclxl has the starter migration deployed under remote version 20261222074149, name starter. It corresponds to local 20261225010000_starter.sql. Account for this version mapping before a future CLI migration push. Medium chest and retention report migrations were not deployed in this step.

Live verification exercised scores 0 through 5 as the authenticated role with temporary signup fixtures in a rolled-back transaction. Each produced the expected owned country and exactly 100 XP. Repeating with a different score preserved the original country and did not award additional XP. These checks exercise the deployed RPC and ownership records, not a physical-device signup.

In the development client, reload from Metro, open Settings, then First-time experience. Use Replay full tour to restart at Passport as often as needed. Check saved starter country reads the server reward and owned-country records for the signed-in account. Simulated guest replays do not create real accounts or award countries. A real signup after the intro is needed to exercise the complete account handoff.

The mounted walkthrough regression completes Passport, Quests, Quizzes and Challenges three consecutive times and verifies that each replay starts at Passport and clears its completion state. TypeScript and the Android Metro bundle passed.


## Final Captain Compass tour

The tour uses the supplied English script in 12 manually advanced bubbles across 11 stops, including a full-screen opening, two Daily Missions bubbles, separate Countries and Avatars shop stops, two weekly challenge explanations and a closing Play action that starts standard Flags. The optional Daily Challenge line is omitted. The cutscene and walkthrough are localized in English, Spanish, French, Hindi, Simplified Chinese, Hebrew and Arabic. The third scene previews a neighboring country at the configured shop price, including any active discount. Its 10 gold counter is illustrative. The invitation pulses unless reduced motion is enabled.

Skip requires confirmation. Keep going preserves the current step. Passport Main shows Take the tour below level 5, and Passport's profile menu offers replay at every level. Replays restart from the opening without changing rewards.

The Medium Daily Chest wording requires the pending medium_chest migration and a compatible client rollout. That migration was not deployed as part of the tour UI work.


## Fresh real sign-up test

In the developer Experience Lab, Start fresh sign-up test confirms before signing out this device. It backs up the current guest intro, clears only that guest intro and sets a development-only fresh-start marker. Registered-install history, account caches, pending account mutations and pending account-bound rewards remain intact. No countries, purchases or accounts are deleted. Failed sign-out restores the original intro and marker.

Answer all five questions correctly, then register a new account to earn Egypt. Complete profile creation and the tour, then use Check saved starter country to verify the server reward, ownership and total owned-country count. A clean account should report Egypt and one country. Sign out and use Sign In with the original account credentials to return. Each full signup test needs a fresh account; walkthrough replays do not.

Local checks cover account-data preservation, local-only sign-out, backup, failure recovery and the production guard. This button has not been used to sign the owner's actual account out during implementation.
