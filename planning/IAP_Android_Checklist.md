# IAP Android checklist (Google Play Console + RevenueCat)

Package: `com.geoconquest.app`. Everything below is done by you in the dashboards; nothing here is automated.
`BILLING` permission is added automatically by the `react-native-iap` config plugin (verified in `plugin/src/withIAP.ts`), no `app.json` change needed.

## 0. Prerequisites
- [ ] Play Console: merchant (payments) profile set up, app created, at least one build uploaded to a testing track (products/subscriptions can only be created once the app has a build with the BILLING permission).
- [ ] Android build is a real EAS build (`eas build -p android`), not Expo Go. IAP does not work in Expo Go.

## 1. One-time in-app products (Monetize > Products > In-app products)
IDs must match exactly (they are hardcoded in `GoldShopScreen.tsx` and in the `iap_products` table):

| Product ID | Type | Notes |
|---|---|---|
| `gold_t1` | consumable | 20,000 gold, price ~$2.99 |
| `gold_t2` | consumable | 140,000 gold, price ~$12.99 |
| `gold_t3` | consumable | 500,000 gold, price ~$29.99 |
| `tickets_t1` | consumable | 10 tickets (placeholder size), ~$1.99 |
| `tickets_t2` | consumable | 30 tickets (placeholder size), ~$4.99 |
| `tickets_t3` | consumable | 100 tickets (placeholder size), ~$12.99 |
| `unlimited_maps` | non-consumable | NO LONGER SOLD: deactivate in Play Console; keep the `iap_products` row so owners can restore |
| `mythic_chest_1` | consumable | already exists |

- Play has no consumable/non-consumable flag: the app decides. The app consumes everything except `unlimited_maps` (it only acknowledges that one), so never test-buy `unlimited_maps` twice expecting a second grant.
- For each: set name, description, status **Active**, and a default price (use "Set prices" to auto-convert to other countries).
- Ticket amounts must match the `iap_products` rows in migration `20261201000000_iap_store.sql` (the server decides what is granted, the store only charges).

## 2. Subscriptions (Monetize > Products > Subscriptions)
- [ ] Create two subscriptions, e.g. `conqueror_weekly` and `conqueror_yearly`. (Names must contain `week` / `year` or be set as RevenueCat Weekly / Annual packages, because `PremiumScreen.tsx` finds them by package type or by `week` / `year` / `annual` in the product identifier.)
- [ ] Each gets one **base plan**: weekly (renews every 1 week), yearly (renews every 1 year). Auto-renewing, set a price, countries, and activate the base plan.
- [ ] Optional intro offer (e.g. a discounted first period) on the base plans. The app no longer promises "50% off first month".
- [ ] Do NOT enable "prepaid" plans. Grace period and account hold: leave Google defaults (on). The webhook only revokes on `EXPIRATION`, which Google sends after grace/hold ends.
- [ ] Old `monthly` / `lifetime` Conqueror products: do NOT delete them. Existing owners keep access. Just remove them from the RevenueCat offering so new users don't see them; deactivate the old monthly base plan to stop new sales.

## 3. Pricing, countries, tax
- [ ] Availability: confirm every product is available in the countries you ship to (Monetize setup > Pricing templates, or per-product "Set prices").
- [ ] Check tax category / "price includes tax" defaults are right for your merchant profile.
- [ ] Re-check the fallback strings in `PremiumScreen.tsx` ($19.99 yearly, $2.99 weekly): only used if RevenueCat offerings fail to load.

## 4. Testing
- [ ] Setup > License testing: add your tester Gmail accounts (these get "test card, always approves" and don't get charged).
- [ ] Internal testing track: upload the build, add the same testers, install via the opt-in link. Purchases only work on a Play-installed build (internal track), not a sideloaded APK.
- [ ] Test each: gold pack (balance rises once, `iap_purchase_receipts` row exists), ticket pack, `unlimited_maps` (map counter stops deducting), weekly and yearly subscription (Conqueror turns on via webhook).
- [ ] Test "slow card" / pending: License testing has test instruments such as "Test card, always declines" and "slow test card, approves after a few minutes". Buy a gold pack with the slow card: gold must NOT be granted until it approves (see app issue 1 below).
- [ ] Test-subscription renewals are accelerated (weekly = ~5 min, yearly = ~30 min), so you can see EXPIRATION arrive.
- [ ] Test refund/cancel: cancel from Play > Subscriptions; Conqueror should stay until the period ends.

## 5. RevenueCat (Android app)
- [ ] RevenueCat > Project > Apps > add/open the Google Play app, package `com.geoconquest.app`. The public SDK key `goog_...` is already in `app/lib/revenueCat.ts`.
- [ ] **Service credentials**: in Google Cloud create a service account, give it a JSON key, enable the "Google Play Android Developer API" and "Google Play Developer Reporting API", then in Play Console > Users and permissions invite the service account email with permissions: view app information, view financial data, manage orders and subscriptions. Upload the JSON to RevenueCat. (Takes up to ~36 h to propagate; RevenueCat shows a credentials check.)
- [ ] **Real-time developer notifications**: RevenueCat shows a Pub/Sub topic to copy. In Play Console > Monetize setup > Real-time developer notifications paste that topic name, set notification content to "Subscriptions, voided purchases, and all one-time products", send a test notification and confirm RevenueCat receives it.
- [ ] Products: import/add `conqueror_weekly` and `conqueror_yearly` (shows as `subscriptionId:basePlanId`), attach BOTH to the entitlement **`Conqueror`** (exact casing, see `ENTITLEMENT_ID`). Keep old lifetime/monthly products attached too so old owners keep the entitlement.
- [ ] Offering: put Weekly (`$rc_weekly`) and Annual (`$rc_annual`) packages in the **current** offering. Remove lifetime and monthly packages from it.
- [ ] Do NOT attach gold, ticket, `unlimited_maps` or `mythic_chest_1` to the `Conqueror` entitlement. They are sold through `react-native-iap`, not RevenueCat.

## 6. Webhook (RevenueCat > Integrations > Webhooks)
- [ ] Deploy: `supabase functions deploy revenuecat-webhook --no-verify-jwt`.
- [ ] Set the secret: `supabase secrets set RC_WEBHOOK_AUTH=<long random string>`.
- [ ] In RevenueCat add the webhook URL `https://<project-ref>.supabase.co/functions/v1/revenuecat-webhook` and paste the same random string in "Authorization header value". Environment: both Production and Sandbox while testing.
- [ ] Run migrations `20261001000000_conqueror_webhook.sql` and `20261201000000_iap_store.sql`.
- [ ] After a test subscription purchase flips Conqueror on: set `feature.rc_webhook = 1` in `game_config`, ship the app build, then run the commented `REVOKE` for `activate_conqueror_subscription`.
- [ ] IMPORTANT before enabling: see "webhook hardening" below.

## 7. Releasing
- [ ] Production build (`eas build -p android --profile production`), upload AAB to Play (EAS submit needs a service-account JSON; `eas.json` has no Android `submit` entry yet, so either add `submit.production.android.serviceAccountKeyPath` or upload the AAB manually).
- [ ] Promote internal > closed/open > production once purchases are verified.

---

## Findings from the Android code review (code not changed by this session)
`GoldShopScreen.tsx`, `PremiumScreen.tsx`, `revenueCat.ts` and `supabase/` were off limits to this session, so these are exact changes for whoever owns those files.

1. **Pending purchases get granted early (important, Android).** In `purchaseUpdatedListener` the app never checks `purchase.purchaseState`. With react-native-iap v14 Play Billing, a purchase made with a slow payment method (cash/convenience stores, slow cards) arrives first with `purchaseState === 'pending'`. Today that grants gold immediately and calls `finishTransaction` (which fails / is wrong for a pending purchase) while the user may never pay. Fix at the top of the listener, after finding `pkg`:
   `if (purchase.purchaseState === 'pending') { showAlert(<pending message>); setPurchasing(null); return; }`
   The final `purchased` event is delivered later (or on next app start, see 2).
2. **Unfinished purchases are never recovered.** The listener only exists while the Store modal is mounted, and it is registered after `initConnection` + `fetchProducts`. If the app is killed, or the grant RPC fails offline, the purchase stays un-acknowledged and **Google refunds it automatically after 3 days**, with the user having paid and got nothing. Fix: after `initConnection` succeeds (and each time the Store opens), call `IAP.getAvailablePurchases()`; for each item whose `productId` is in `GOLD_PACKAGES` and `purchaseState === 'purchased'`, run the same `deliverRef.current(pkg, purchase)` + `finishTransaction({ purchase, isConsumable: pkg.kind !== 'maps' })`. `grant_iap_purchase` is idempotent per transaction id, so re-delivery is safe. This also restores `unlimited_maps` after reinstall (non-consumables stay in the list; consumables disappear once consumed).
3. **Use the purchase token as the Android transaction id.** `deliverRef` uses `purchase.transactionId ?? purchase.purchaseToken ?? ...`. On Android v14, `transactionId` is optional and may be absent or an order id that can be missing for pending orders; `purchaseToken` is always the unique key (and is what `finishTransaction` itself requires). Change to `Platform.OS === 'android' ? purchase.purchaseToken : (purchase.transactionId ?? purchase.id)`. The mythic chest screen has the same pattern (`MythicChestScreen.tsx`).
4. **`flushFailedPurchasesCachedAsPendingAndroid` does not exist in react-native-iap v14.** The call is wrapped in `?.()` so it is a harmless no-op; it can be deleted, and issue 2 is the real replacement.
5. **Quantity.** Play can return `quantity > 1` for a consumable if multi-quantity is enabled in Play Console (it is off by default; leave it off). The server grants exactly one pack per transaction regardless.
6. **Webhook hardening (high priority, affects both stores): `supabase/functions/revenuecat-webhook/index.ts`.** The line
   `if (entitlements.length && !entitlements.includes(ENTITLEMENT)) return ...ignored`
   lets an event through when `entitlement_ids` is empty/null. RevenueCat's SDK also posts purchases made through `react-native-iap` (gold/tickets/maps) as `NON_RENEWING_PURCHASE` events with NO entitlement. Those pass this check, are in `GRANTING`, have no expiration, and `planFor('gold_t1')` returns `monthly`, so **buying a gold pack could grant permanent Conqueror**. Fix: `if (!entitlements.includes(ENTITLEMENT)) return new Response('ignored: other entitlement');` (and keep `NON_RENEWING_PURCHASE` out of `GRANTING`, it is only for legacy lifetime). Also consider matching `product_id` against an allow-list (`conqueror_weekly`, `conqueror_yearly`, legacy ids) before granting.
7. **RevenueCat + react-native-iap on the same device.** Both libraries talk to Play Billing. RevenueCat (default mode) may acknowledge/consume purchases it sees, including gold packs, before the app finishes them. This is tolerable (finish after consume is harmless, the server grant is by transaction id) but must be tested on the internal track with a real gold purchase and a subscription in the same session.
8. **PremiumScreen offerings (Android specifics).** RevenueCat's Android `product.identifier` is `subscriptionId:basePlanId`, lowercased in the code, so `week` / `year` / `annual` in either id works, and `packageType` `WEEKLY` / `ANNUAL` works regardless of naming. If a package is not found the screen shows the "plans loading" alert, so make sure both packages are in the **current** offering. Hardcoded fallback prices are display only.
9. **Not an issue:** Android SDK key is public by design, BILLING permission is auto-added, `edgeToEdgeEnabled` and `AD_ID` permission are unrelated to billing.
