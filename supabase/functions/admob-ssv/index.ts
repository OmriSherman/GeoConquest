// AdMob rewarded-ad server-side verification (SSV) callback -> private.ad_views (via public.record_ad_view).
// Deploy:  supabase functions deploy admob-ssv --no-verify-jwt
// AdMob:   on each rewarded ad unit, "Server-side verification" -> callback URL
//          https://<project-ref>.supabase.co/functions/v1/admob-ssv
// The app sets the player's id as SSV user_id. Once callbacks arrive, set game_config 'ads.require_ssv' = 1.
// Google signs every callback; we verify it with Google's published keys, so no shared secret is needed.
import { createClient } from 'npm:@supabase/supabase-js@2';

const KEYS_URL = 'https://www.gstatic.com/admob/reward/verifier-keys.json';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

let keyCache: { at: number; keys: Map<string, CryptoKey> } | null = null;

const b64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));

async function getKey(id: string, refresh = false): Promise<CryptoKey | undefined> {
  if (!keyCache || refresh || Date.now() - keyCache.at > 6 * 3600_000) {
    const json = await (await fetch(KEYS_URL)).json();
    const keys = new Map<string, CryptoKey>();
    for (const k of json.keys ?? []) {
      keys.set(String(k.keyId), await crypto.subtle.importKey('spki', b64(k.base64), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']));
    }
    keyCache = { at: Date.now(), keys };
  }
  return keyCache.keys.get(id);
}

// Google sends an ASN.1 DER signature; WebCrypto wants raw r||s (32 bytes each).
function derToRaw(der: Uint8Array): Uint8Array {
  let i = 2; // 0x30, total length (always < 128 for P-256)
  const part = () => {
    i++; // 0x02
    const len = der[i++];
    let v = der.slice(i, i + len);
    i += len;
    while (v.length > 32 && v[0] === 0) v = v.slice(1);
    const out = new Uint8Array(32);
    out.set(v, 32 - v.length);
    return out;
  };
  const r = part(), s = part();
  const raw = new Uint8Array(64);
  raw.set(r, 0);
  raw.set(s, 32);
  return raw;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const query = url.search.slice(1);
  const cut = query.indexOf('&signature=');
  if (cut < 0) return new Response('ok'); // AdMob's "verify URL" test ping has no signature
  const message = new TextEncoder().encode(query.slice(0, cut));
  const params = url.searchParams;
  const signature = params.get('signature') ?? '';
  const keyId = params.get('key_id') ?? '';

  try {
    const key = (await getKey(keyId)) ?? (await getKey(keyId, true));
    if (!key) return new Response('unknown key', { status: 400 });
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, derToRaw(b64(signature)), message);
    if (!ok) return new Response('bad signature', { status: 403 });
  } catch (e) {
    return new Response(`verify failed: ${e}`, { status: 400 });
  }

  const tx = params.get('transaction_id');
  const userId = params.get('user_id') ?? '';
  if (!tx || !UUID.test(userId)) return new Response('ok'); // signed but not ours to credit (e.g. signed-out player)
  const { error } = await supabase.rpc('record_ad_view', { p_tx: tx, p_user: userId, p_ad_unit: params.get('ad_unit') });
  if (error) return new Response(error.message, { status: 500 }); // 5xx -> AdMob retries
  return new Response('ok');
});
