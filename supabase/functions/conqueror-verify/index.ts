// Safety net for Conqueror: re-checks the CALLER's membership against RevenueCat and ends it if RevenueCat says it is gone
// (refund, expiry, or a webhook event we missed). The app calls this when it opens for a Conqueror.
// Deploy:  supabase functions deploy conqueror-verify          (JWT required: do NOT pass --no-verify-jwt)
// Secret:  supabase secrets set RC_SECRET_KEY=<RevenueCat REST API v1 SECRET key, starts with sk_>
// Switch:  game_config feature.rc_verify = 1 (default 0, so nothing happens until you turn it on)
// It never revokes when RevenueCat is unreachable or errors.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ENTITLEMENT = 'Conqueror';
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: { user } } = await admin.auth.getUser(jwt);
  if (!user) return json({ error: 'unauthorized' }, 401);

  const { data: flag } = await admin.from('game_config').select('value').eq('key', 'feature.rc_verify').maybeSingle();
  if (Number(flag?.value ?? 0) !== 1) return json({ skipped: 'disabled' });
  const secret = Deno.env.get('RC_SECRET_KEY');
  if (!secret) return json({ skipped: 'no RC_SECRET_KEY' });

  const { data: profile } = await admin.from('profiles').select('is_conquerer, conqueror_plan').eq('id', user.id).maybeSingle();
  if (!profile?.is_conquerer) return json({ skipped: 'not conqueror' });

  let body: any;
  try {
    const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(user.id)}`, {
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    });
    if (!res.ok) return json({ skipped: `revenuecat ${res.status}` });
    body = await res.json();
  } catch {
    return json({ skipped: 'revenuecat unreachable' });
  }

  const ent = body?.subscriber?.entitlements?.[ENTITLEMENT];
  // A misconfigured consumable is not evidence of a subscription or a refund.
  if (/^mythic_chest(?:_|:|$)/i.test(ent?.product_identifier ?? '')) return json({ error: 'Unexpected entitlement product' }, 409);
  const active = !!ent && (ent.expires_date == null || Date.parse(ent.expires_date) > Date.now());
  if (active) return json({ active: true });

  // Gone from RevenueCat. A lifetime purchase cannot expire, so for it "gone" means refunded.
  const lifetime = profile.conqueror_plan === 'unlimited';
  const { error } = lifetime
    ? await admin.rpc('apply_conqueror_refund', { p_user: user.id, p_plan: 'unlimited' })
    : await admin.rpc('apply_conqueror_event', { p_user: user.id, p_plan: 'monthly', p_active: false, p_expires: new Date().toISOString() });
  if (error) return json({ error: error.message }, 500);
  return json({ active: false, revoked: true, refunded: lifetime });
});
