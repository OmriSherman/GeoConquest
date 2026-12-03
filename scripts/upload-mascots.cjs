// Uploads the mascot PNGs to the public 'mascots' Supabase Storage bucket (create it first: migration 20261111000000).
// Run from the repo root (PowerShell):
//   $env:SUPABASE_URL="https://<ref>.supabase.co"; $env:SUPABASE_SERVICE_ROLE_KEY="<service role key>"; node scripts/upload-mascots.cjs
// The service role key is only read from the environment; it is never stored in the repo.
const fs = require('fs');
const path = require('path');
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.'); process.exit(1); }
const FILES = [
  'captain_compass_happy', 'captain_compass_urgent', 'captain_compass_win',
  'pip_happy', 'pip_nagging', 'pip_proud',
  'madame_merchant_happy', 'madame_merchant_sale', 'madame_merchant_double',
  'atlas_sleeping', 'atlas_awake',
  'lost_pigeon_day3', 'lost_pigeon_day7', 'lost_pigeon_day14', 'lost_pigeon_returned',
];
(async () => {
  for (const name of FILES) {
    const file = path.join('assets', 'avatars', name + '.png');
    const res = await fetch(`${url}/storage/v1/object/mascots/${name}.png`, {
      method: 'POST',
      // new-style sb_secret_... keys are not JWTs: they go in apikey only. Legacy service_role keys (eyJ...) are JWTs and also go in Authorization.
      headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'image/png', 'x-upsert': 'true', 'cache-control': 'max-age=31536000' },
      body: fs.readFileSync(file),
    });
    console.log(res.ok ? 'ok  ' : 'FAIL', name, res.ok ? '' : await res.text());
  }
  console.log(`Check one: ${url}/storage/v1/object/public/mascots/captain_compass_happy.png`);
})();
