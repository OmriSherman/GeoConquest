// Sends the notifications that notif_claim_due() says are due, through Expo's push service.
// Deploy:  supabase functions deploy send-notifications --no-verify-jwt
// Secret:  supabase secrets set NOTIF_CRON_SECRET=<random string>      (pg_cron sends it in the x-cron-secret header)
// Optional: supabase secrets set EXPO_ACCESS_TOKEN=<token>             (only if you enabled "enhanced push security" in Expo)
// Which players get what, quiet hours, the daily cap and the texts all live in SQL (migrations 20261109 / 20261110).
//
// TEST: POST {"test_user_id": "<auth user uuid>"} with the same x-cron-secret header sends ONE sample of every notification type
// to that player's devices (their language, sample numbers, no log rows, no cap). Put the app in the background, then tap each.
import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const EXPO_URL = 'https://exp.host/--/api/v2/push/send';

type Row = { token: string; title: string; body: string; data: unknown };

// Where each type opens (mirrors notif_claim_due) + sample numbers for the placeholders.
const TEST_TYPES: Record<string, string> = {
  weekly_start: 'Leaderboard', weekly_last_day: 'Leaderboard', weekly_results: 'Leaderboard', weekly_win: 'Leaderboard',
  event_double: 'Quizzes', event_sale: 'Shop', daily_challenge: 'DailyChallenge',
};
// Mascot picture per notification type (files in the public 'mascots' bucket, uploaded by scripts/upload-mascots.cjs).
// Android shows it as the notification image; iOS ignores it until a Notification Service Extension exists.
const MASCOT_FILE: Record<string, string> = {
  weekly_start: 'captain_compass_happy', weekly_last_day: 'captain_compass_urgent', weekly_results: 'captain_compass_happy', weekly_win: 'captain_compass_win',
  daily_challenge: 'pip_nagging', event_double: 'madame_merchant_double', event_sale: 'madame_merchant_sale', announcement: 'atlas_awake',
};
function imageFor(data: unknown): string | undefined {
  const f = MASCOT_FILE[(data as { type?: string })?.type ?? ''];
  return f ? `${Deno.env.get('SUPABASE_URL')}/storage/v1/object/public/mascots/${f}.png` : undefined;
}

const SAMPLE = { '%{rank}': '3', '%{pct}': '30', '%{mult}': '2' };

async function testRows(userId: string): Promise<Row[]> {
  const { data: toks } = await supabase.from('push_tokens').select('token, locale').eq('user_id', userId).order('updated_at', { ascending: false });
  if (!toks?.length) return [];
  const locale = toks[0].locale as string;
  const { data: copy } = await supabase.from('notification_copy').select('key, locale, title, body').in('locale', [locale, 'en']).in('key', Object.keys(TEST_TYPES));
  const fill = (s: string) => Object.entries(SAMPLE).reduce((a, [k, v]) => a.split(k).join(v), s);
  const out: Row[] = [];
  for (const [type, screen] of Object.entries(TEST_TYPES)) {
    const c = copy?.find((r) => r.key === type && r.locale === locale) ?? copy?.find((r) => r.key === type && r.locale === 'en');
    if (!c) continue;
    for (const t of toks) out.push({ token: t.token, title: fill(c.title), body: fill(c.body), data: { type, screen } });
  }
  // announcement sample (real ones come from the announcements table)
  for (const t of toks) out.push({ token: t.token, title: 'Atlas has awakened', body: 'Something new has arrived in Geo Conquest. Come and see!', data: { type: 'announcement', screen: 'Passport' } });
  return out;
}

Deno.serve(async (req) => {
  const expected = Deno.env.get('NOTIF_CRON_SECRET');
  if (!expected || req.headers.get('x-cron-secret') !== expected) return new Response('unauthorized', { status: 401 });

  const payload = await req.json().catch(() => ({} as Record<string, unknown>));
  let rows: Row[];
  if (typeof payload.test_user_id === 'string') {
    rows = await testRows(payload.test_user_id);
  } else {
    const { data, error } = await supabase.rpc('notif_claim_due');
    if (error) return new Response('claim failed: ' + error.message, { status: 500 });
    rows = (data ?? []) as Row[];
  }

  let sent = 0, dead = 0;
  for (let i = 0; i < rows.length; i += 100) {              // Expo accepts up to 100 messages per request
    const batch = rows.slice(i, i + 100);
    const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
    const at = Deno.env.get('EXPO_ACCESS_TOKEN');
    if (at) headers.Authorization = `Bearer ${at}`;
    try {
      const res = await fetch(EXPO_URL, {
        method: 'POST', headers,
        body: JSON.stringify(batch.map((r) => ({ to: r.token, title: r.title, body: r.body, data: r.data, channelId: 'default', richContent: imageFor(r.data) ? { image: imageFor(r.data) } : undefined }))),
      });
      const tickets = ((await res.json()).data ?? []) as { status: string; details?: { error?: string } }[];
      const gone: string[] = [];
      tickets.forEach((t, j) => {
        if (t.status === 'ok') sent++;
        else if (t.details?.error === 'DeviceNotRegistered') gone.push(batch[j].token);
      });
      if (gone.length) { dead += gone.length; await supabase.from('push_tokens').delete().in('token', gone); }
    } catch (e) {
      console.error('expo batch failed', e); // ponytail: already logged as sent, so a failed batch is not retried
    }
  }
  return Response.json({ due: rows.length, sent, removedTokens: dead });
});
