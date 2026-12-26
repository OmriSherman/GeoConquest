# GeoConquest IAP – iOS checklist (App Store Connect, RevenueCat, TestFlight)

Bundle ID `com.geoconquest.app`, ASC app id `6775380741`. Everything below is done by you in the dashboards; the app code only reads the product IDs.

## 0. Prerequisites
- [ ] Apple Developer: **Paid Applications Agreement** accepted, banking + tax forms complete (ASC → Business). Without it products never load (`[IAP] Store did not return products`).
- [ ] App ID has the **In-App Purchase** capability (default on; check Certificates, Identifiers & Profiles).
- [ ] A new app **build** is needed (new store UI + server grant code). New IAP products must be attached to a build submission the first time (step 6).

## 1. Consumables (react-native-iap) – ASC → app → Monetization → In-App Purchases → +
Product IDs must match exactly (they are in `GoldShopScreen.tsx` and in the `iap_products` table):

| Reference name | Product ID | Type | Suggested tier |
|---|---|---|---|
| Gold 20k | `gold_t1` | Consumable | $2.99 (existing) |
| Gold 140k | `gold_t2` | Consumable | $12.99 (existing) |
| Gold 500k | `gold_t3` | Consumable | $29.99 (existing) |
| Tickets small | `tickets_t1` | Consumable | $1.99 (placeholder) |
| Tickets medium | `tickets_t2` | Consumable | $4.99 (placeholder) |
| Tickets large | `tickets_t3` | Consumable | $12.99 (placeholder) |
| Mythic Chest | `mythic_chest_1` | Consumable | existing, do not touch |

Ticket sizes in the DB are placeholders (10 / 30 / 100, `iap_products`); the store price you pick must match what you edit in the migration seed.

## 2. Non-consumable
- `unlimited_maps` – NO LONGER SOLD: remove from sale in App Store Connect; keep the `iap_products` row so owners can restore. Was: **Non-Consumable**, ~$19.99. Display name "Unlimited Maps", description "Play map quizzes with no limit, forever."
- Apple requires a visible **Restore Purchases** for non-consumables (see "Code changes still needed" below).

## 3. Subscriptions (RevenueCat) – ASC → Monetization → Subscriptions
- [ ] Create ONE **Subscription Group**, e.g. "Conqueror" (all Conqueror plans in one group so users can switch, not stack).
- [ ] Add two **Auto-Renewable Subscriptions** in it:
  - `conqueror_weekly` – duration 1 week
  - `conqueror_yearly` – duration 1 year (rank it above weekly: Level 1 = yearly, Level 2 = weekly, or per your preference)
  - IDs can differ, but the app finds them by **text in the RevenueCat product identifier**: weekly must contain `week` (or be a WEEKLY package), yearly must contain `year` or `annual` (or be an ANNUAL package). Don't name them `monthly`/`lifetime`.
- [ ] Prices: pick your tiers (app fallback text is $2.99 weekly / $19.99 yearly; real price always comes from the store).
- [ ] Subscription Group display name + per-product localization (display name + description) for every language you ship: en, es, fr, hi, zh-Hans, he, ar.
- [ ] No introductory offer for now (the app no longer promises "50% first month"). If you add one later, show the offer only to eligible users (RevenueCat `checkTrialOrIntroductoryPriceEligibility`).
- [ ] Old monthly / lifetime products: leave them live (or "Remove from sale") so existing subscribers/owners keep working. Existing lifetime owners are kept by the webhook (`apply_conqueror_event` never removes a lifetime plan).

## 4. Review metadata (required for every product)
- [ ] Review screenshot per product (a screenshot of the Store page / Premium screen showing it, min 640×920). One generic screenshot per type is accepted.
- [ ] Review notes: "Open Shop → gold/ticket button (top bar) → Store. Conqueror: Passport/Quiz menu → Conqueror."
- [ ] Subscription screen must show (guideline 3.1.2): title, length, price, auto-renew terms, and working **Terms of Use (EULA)** and **Privacy Policy** links. Links are defined in `app/lib/storeLinks.ts` (`TERMS_URL`, `PRIVACY_URL`) but are currently **not rendered on the Premium screen** – see below. Also put the same URLs in the app's ASC description + Privacy Policy URL field.
- [ ] App Privacy / age rating: already set; no change for IAP.

## 5. RevenueCat dashboard (iOS app)
- [ ] Project → Apps → add **App Store** app, bundle `com.geoconquest.app`. Public iOS SDK key must equal the one in `app/lib/revenueCat.ts` (`appl_…`).
- [ ] Add **In-App Purchase Key** (ASC → Users and Access → Integrations → In-App Purchase → generate key, upload `.p8` + Key ID + Issuer ID to RevenueCat). Also upload the **App Store Connect API key** if prompted (price/offer sync).
- [ ] Products: import `conqueror_weekly`, `conqueror_yearly` (and keep old ones).
- [ ] Entitlement `Conqueror` (exact case; the app and webhook check this name) → attach weekly, yearly and the legacy monthly + lifetime products.
- [ ] Offering "current" → packages: `$rc_weekly` (weekly), `$rc_annual` (yearly). Remove monthly/lifetime from the current offering so they stop showing.
- [ ] **Do not add** gold/ticket/unlimited_maps/mythic products to RevenueCat; they run through react-native-iap + the `grant_iap_purchase` / `grant_mythic_chest_purchase` RPCs (see "Risks").
- [ ] Integrations → Webhooks → **Add**: URL `https://<project-ref>.supabase.co/functions/v1/revenuecat-webhook`, Authorization header value = the secret you also set with `supabase secrets set RC_WEBHOOK_AUTH=…`. Use **Production + Sandbox** events. Then deploy: `supabase functions deploy revenuecat-webhook --no-verify-jwt`.
- [ ] Use "Send test event" in RevenueCat; function should answer `ok` / `ignored: TEST`.

## 6. First submission
- [ ] Attach all new IAPs + the two subscriptions to the **app version** in "In-App Purchases and Subscriptions" (the first time they must go in with a build; status must be "Ready to Submit", not "Missing Metadata").
- [ ] Submit with the new build. Reviewer can test with sandbox; give no login requirement if the app has guest play, otherwise add a demo account in Review Notes.

## 7. Sandbox + TestFlight test plan
Setup: ASC → Users and Access → Sandbox → add a sandbox tester (new, unused email). On the device: Settings → Developer → Sandbox Apple Account (iOS 16+), or sign in when prompted at purchase.
Run on a **TestFlight or dev-client build** (not Expo Go; IAP modules don't load there).

Gold / tickets:
- [ ] Open Store: all three sections show store prices (not fallback `$2.99`). Missing product in a section = section hidden or item hidden.
- [ ] Buy `gold_t1`: confirm sheet → Apple sheet → success alert; gold balance +20,000 (+ sale bonus if a sale event is active). Check `iap_purchase_receipts` has a row, `granted_kind='gold'`.
- [ ] Kill the app right after paying (before the alert): reopen Store; the unfinished transaction must be delivered and finished (no double grant: receipts PK `transaction_id`).
- [ ] Cancel at the Apple sheet: **no error alert** should appear (see bug note).
- [ ] Ask-to-Buy (child sandbox account, or "interrupt purchase" in sandbox): pending state must not grant until approved.
- [ ] Buy each ticket pack; tickets increase by the DB amount.

Unlimited maps:
- [ ] Buy `unlimited_maps`; card shows "Owned"; start a map quiz with 0 maps → no limit prompt; `user_unlocked_items` has `upgrade_infinite_maps`.
- [ ] Delete app, reinstall, sign in same account → still owned (server flag).
- [ ] Tap **Restore Purchases** (once added) on a fresh account with the same Apple ID → should restore (see limitation below).

Conqueror:
- [ ] Premium screen shows weekly + yearly with store prices.
- [ ] Buy weekly (sandbox renews every ~5 min, auto-expires after ~6 renewals). Check webhook logs; `profiles.is_conquerer = true`, `conqueror_plan='monthly'`, `conqueror_expires_at` set.
- [ ] Let it expire → webhook EXPIRATION sets `is_conquerer=false` (unless lifetime).
- [ ] Restore Purchases on a reinstall → Conqueror comes back.
- [ ] With `feature.rc_webhook=1` the app waits up to ~15 s for the webhook; check the "taking longer than usual" message never shows in normal conditions.
- [ ] Order of rollout: deploy webhook → run both migrations → set `feature.rc_webhook=1` after the build is out → only then run the commented `REVOKE` on `activate_conqueror_subscription`.

## 8. Risks / things to verify on a real device
1. **RevenueCat + react-native-iap on the same StoreKit queue.** `Purchases.configure()` makes RevenueCat observe all StoreKit transactions; RC may finish a gold/ticket transaction before `IAP.finishTransaction` runs, so `finishTransaction` can fail *after* the grant succeeded. Test a gold purchase and watch the console: if you see a finish error or a repeated "pending delivery" alert, the listener must treat a finish failure as non-fatal (see below).
2. **Same Apple ID on two game accounts.** `iap_purchase_receipts.transaction_id` is unique, so a non-consumable restored on a *second* account is not re-granted. Acceptable; mention in support docs.
3. Transaction ID: on iOS `purchase.transactionId` is used as the receipt key (correct; unique per purchase). For restores of the same non-consumable the id repeats, which is why replays are safe.

## Code changes still needed (files owned by the other session or main session – NOT edited here)
All three are in `app/screens/GoldShopScreen.tsx` / `PremiumScreen.tsx`.

1. **Cancel detection is wrong for react-native-iap v14.** v14 error codes are kebab-case: `ErrorCode.UserCancelled === 'user-cancelled'`, not `'E_USER_CANCELLED'`. Result: cancelling the Apple sheet shows an error alert. Fix in `GoldShopScreen.tsx` (`purchaseProduct` catch, line ~141, and `purchaseErrorListener`, line ~255): `const cancelled = (c) => c === 'user-cancelled' || c === 'E_USER_CANCELLED';`. Same in `MythicChestScreen.tsx` lines ~172 and ~257. `PremiumScreen.tsx` is fine (RevenueCat's `userCancelled`).
2. **Add a "Restore Purchases" button to the Store** (App Review 3.1.1 for the non-consumable `unlimited_maps`). Implementation: `const owned = await IAP.getAvailablePurchases(); for (const p of owned.filter(x => x.productId === 'unlimited_maps')) await supabase.rpc('grant_iap_purchase', { p_transaction_id: String(p.transactionId), p_store: 'ios', p_product_id: 'unlimited_maps' });` then `refreshUnlockedItems()`. (Already-granted → `granted:false`, harmless.) Needs a short i18n string.
3. **Make `finishTransaction` non-fatal** in the purchase listener: after `deliverRef.current(...)` succeeds, wrap `await IAP.finishTransaction(...)` in `try { … } catch {}`; otherwise a finish error after a successful server grant shows "purchase failed / pending delivery" although the user already got the goods.
4. **Subscription legal links on `PremiumScreen`** (guideline 3.1.2(c)): under the CTA add two `Linking.openURL(TERMS_URL)` / `Linking.openURL(PRIVACY_URL)` text links (`import { TERMS_URL, PRIVACY_URL } from '../lib/storeLinks'`) plus a one-line renewal disclosure ("Auto-renews weekly/yearly until cancelled in App Store settings"). `premium.terms` / `premium.privacy` strings already exist.

## Update: code fixes applied + refund protection
Applied: cancel-code fix (Gold shop + Mythic chest), non-fatal `finishTransaction`, Restore Purchases in the Store, Terms/Privacy links on Premium.

### Refund protection (a refunded Conqueror loses everything unspent)
- Apple "cancel" of a subscription = auto-renew off: user paid, keeps access until the period ends (then `EXPIRATION` ends it). A **refund** (Apple "Report a Problem") is what the webhook now treats as "over, right now": `CANCELLATION` with `cancel_reason = CUSTOMER_SUPPORT` -> `apply_conqueror_refund`.
- Refund effects: Conqueror off, monthly chest removed; for a refunded **lifetime**: also the 3 bonus chests (unopened ones), 10 tickets, and optional gold (`refund.lifetime_gold_clawback`, default 0). All floored at 0. Bonus flags stay set, so buy -> refund -> buy again does not pay the bonus twice.
- Chests already opened / gold already spent cannot be recovered automatically. Find those accounts with `select id, username, conqueror_refunded_at from profiles where conqueror_refund_count > 0;` and adjust by hand, or set `refund.lifetime_gold_clawback` (e.g. 100000) before refunds happen.
- Safety net for missed webhooks (and for the period before the webhook is live): edge function `conqueror-verify` re-checks the caller against RevenueCat's REST API when the app opens. Off by default (`feature.rc_verify = 0`).

Your steps: run `20261206000000_conqueror_refund.sql`; redeploy `revenuecat-webhook`; deploy `supabase functions deploy conqueror-verify`; `supabase secrets set RC_SECRET_KEY=sk_...` (RevenueCat -> API keys -> secret key, v1); test with a sandbox refund or by removing a test user's entitlement in RevenueCat, then set `feature.rc_verify = 1`. **Do not enable `feature.rc_verify` while any Conqueror was granted by hand/legacy RPC without a RevenueCat purchase (testers, friends)**: they would be removed. Existing abusers: refund events that happened before the webhook went live are not replayed; with `feature.rc_verify = 1` their next app open fixes them.
