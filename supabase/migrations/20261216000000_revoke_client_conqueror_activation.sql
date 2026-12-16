-- STEP 2 of 20261001000000_conqueror_webhook.sql, which was left commented out.
-- Until now any signed-in player could call activate_conqueror_subscription from the app's public API and make
-- themselves a Conqueror (plan 'monthly', no expiry) without paying. Conqueror is granted by the RevenueCat webhook
-- (feature.rc_webhook = 1), which calls apply_conqueror_event with the service role, so the app no longer needs this.
-- Older app builds that still call it get an error, but the webhook activates their purchase anyway.
REVOKE EXECUTE ON FUNCTION public.activate_conqueror_subscription(uuid, text) FROM PUBLIC, anon, authenticated;
