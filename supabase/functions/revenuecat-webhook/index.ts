// RevenueCat -> Supabase: the ONLY thing that grants or removes Conqueror.
// Also takes back the one-time Unlimited Maps purchase when it is refunded (and gives it back if the refund is reversed).
// Deploy:  supabase functions deploy revenuecat-webhook --no-verify-jwt
// Secret:  supabase secrets set RC_WEBHOOK_AUTH=<the same value you put in RevenueCat's "Authorization header value">
// RevenueCat sends that value verbatim in the Authorization header of every event.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ENTITLEMENT = 'Conqueror';
const MAPS_PRODUCT = 'unlimited_maps'; // store product id of the Unlimited Maps purchase (see iap_products)
// Only these store products are Conqueror. A product attached to the Conqueror entitlement by mistake in RevenueCat
// (it happened with mythic_chest_1) must not grant it: conq_monthly, geoconquest_conqueror_*, conqueror_yearly, membership_lifetime.
const CONQUEROR_PRODUCT = /conq|membership_lifetime/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Events after which the user HAS access (until expiration_at_ms, if there is one).
const GRANTING = new Set(['INITIAL_PURCHASE', 'RENEWAL', 'NON_RENEWING_PURCHASE', 'PRODUCT_CHANGE', 'UNCANCELLATION', 'SUBSCRIPTION_EXTENDED', 'TEMPORARY_ENTITLEMENT_GRANT']);
const REVOKING = new Set(['EXPIRATION']);
// CANCELLATION because the user turned auto-renew off, BILLING_ISSUE, TRANSFER, TEST etc. change nothing: the user paid for
// the period, so access ends with EXPIRATION.
// CANCELLATION with cancel_reason CUSTOMER_SUPPORT is a REFUND: access ends NOW (also for a lifetime purchase) and unspent perks are taken back.

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

function planFor(productId: string): 'unlimited' | 'monthly' {
  return /lifetime/i.test(productId) ? 'unlimited' : 'monthly'; // weekly / monthly / yearly are all "subscription"
}

Deno.serve(async (req) => {
  const expected = Deno.env.get('RC_WEBHOOK_AUTH');
  if (!expected || req.headers.get('Authorization') !== expected) return new Response('unauthorized', { status: 401 });
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });

  let ev: any;
  try { ev = (await req.json()).event; } catch { return new Response('bad json', { status: 400 }); }
  if (!ev?.type) return new Response('no event', { status: 400 });

  const candidates: string[] = [ev.app_user_id, ev.original_app_user_id, ...(ev.aliases ?? [])];
  const userId = candidates.find((id) => typeof id === 'string' && UUID.test(id));

  // Unlimited Maps (one-time, no entitlement): only refunds matter here, the grant itself goes through grant_iap_purchase.
  const isRefund = ev.type === 'CANCELLATION' && ev.cancel_reason === 'CUSTOMER_SUPPORT';
  if (String(ev.product_id ?? '').startsWith(MAPS_PRODUCT) && (isRefund || ev.type === 'REFUND_REVERSED')) {
    if (!userId) return new Response('ignored: no supabase user id');
    const { error: mapsError } = await supabase.rpc('set_unlimited_maps_owned', { p_user: userId, p_owned: !isRefund });
    if (mapsError) {
      console.error('set_unlimited_maps_owned failed', mapsError.message);
      return new Response('db error', { status: 500 }); // RevenueCat retries
    }
    return new Response(isRefund ? 'ok: maps refund' : 'ok: maps refund reversed');
  }

  const entitlements: string[] = ev.entitlement_ids ?? (ev.entitlement_id ? [ev.entitlement_id] : []);
  // an event with NO entitlement (e.g. a gold pack bought via react-native-iap) must never grant Conqueror
  if (!entitlements.includes(ENTITLEMENT)) return new Response('ignored: other entitlement');
  if (!CONQUEROR_PRODUCT.test(String(ev.product_id ?? ''))) return new Response('ignored: not a Conqueror product');
  if (!userId) return new Response('ignored: no supabase user id'); // anonymous RevenueCat id

  if (isRefund) {
    const { error: refundError } = await supabase.rpc('apply_conqueror_refund', {
      p_user: userId,
      p_plan: planFor(String(ev.product_id ?? '')),
    });
    if (refundError) {
      console.error('apply_conqueror_refund failed', refundError.message);
      return new Response('db error', { status: 500 });
    }
    return new Response('ok: refund');
  }

  const expiresMs: number | null = ev.expiration_at_ms ?? null;
  let active: boolean;
  if (REVOKING.has(ev.type)) active = false;
  else if (GRANTING.has(ev.type)) active = expiresMs === null || expiresMs > Date.now();
  else return new Response('ignored: ' + ev.type);

  const { error } = await supabase.rpc('apply_conqueror_event', {
    p_user: userId,
    p_plan: planFor(String(ev.product_id ?? '')),
    p_active: active,
    p_expires: expiresMs ? new Date(expiresMs).toISOString() : null,
  });
  if (error) {
    console.error('apply_conqueror_event failed', error.message);
    return new Response('db error', { status: 500 }); // RevenueCat retries
  }
  return new Response('ok');
});
