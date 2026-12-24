const { PGlite } = require('@electric-sql/pglite'),
  fs = require('fs'),
  assert = require('node:assert/strict');
(async () => {
  const db = new PGlite(),
    run = (s) => db.exec(s),
    one = async (s) => (await db.query('select ' + s + ' as x')).rows[0].x;
  const uid = 'aaaa1111-1111-1111-1111-111111111111';
  await run(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema private; create schema auth;
 create table auth.users(id uuid primary key, created_at timestamptz default now());
 create function auth.uid() returns uuid language sql as $$select '${uid}'::uuid$$;
 grant usage on schema auth to anon,authenticated;
 create table profiles(id uuid primary key,xp int default 0,gold_balance int default 500,tickets int default 0,is_conquerer boolean default false,created_at timestamptz default now(), maps int default 5,maps_next_refill_at timestamptz);
 insert into auth.users(id) values('${uid}');insert into profiles(id) values('${uid}');
 create table owned_countries(user_id uuid,country_code text,unique(user_id,country_code));
 create table game_config(key text primary key,value numeric,category text,description text,min_value numeric,max_value numeric);
 create table daily_challenge_runs(user_id uuid,day date,q integer,answered_at timestamptz);
 create table hunt_runs(user_id uuid,status text);
 create table quiz_results(user_id uuid);
 create function public.cfg(text,numeric) returns numeric language sql as $$select $2$$;
 create function public.level_from_xp(bigint) returns int language sql as $$select ($1/100+1)::int$$;
 create table user_potions(user_id uuid,kind text,duration int,quantity int,primary key(user_id,kind,duration));
 create table quest_templates(code text,metric text,mode text,arg text,min_pct int,min_q int,bonus_gold int,bonus_xp int,bonus_tickets int);
 create table user_daily_quests(user_id uuid,day date,slot int,code text,tier text,metric text,target int,pct int,mode text,arg text,min_pct int,min_q int,band int,reward_gold int,reward_xp int,bonus_gold int default 0,bonus_xp int default 0,bonus_tickets int default 0,claimed boolean default false,unique(user_id,day,slot));
 create function private.quest_band(uuid) returns int language sql as $$select 1$$;
 create function private.quest_mult(text,int) returns numeric language sql as $$select case when $1='rmult' then (array[1,1.5,2,3])[$2] else 1::numeric end$$;
 create function private.pick_quest(uuid,date,text,text[]) returns quest_templates language sql as $$select null::quest_templates$$;
 create function private.quest_progress(uuid,date,user_daily_quests) returns int language sql as $$select 10$$;
 create function private.daily_chest(boolean) returns jsonb language sql as $$select '{"available":true,"reward":{"kind":"gold","quantity":1}}'::jsonb$$;
 `);
  for (const f of fs.readdirSync('supabase/migrations').filter((f) => /^2026122[57]0[123]0000_(starter|mission_rewards|medium_chest|retention_report)/.test(f)))
    await run(fs.readFileSync('supabase/migrations/' + f, 'utf8'));
  await run(
    "set role authenticated; insert into app_events(id,install_id,event,props) values(gen_random_uuid(),gen_random_uuid(),'first_open','{}')",
  );
  assert.equal((await one('starter_reward(5,7,false)')).country, 'EG');
  assert.equal((await one('starter_reward(4,9,true)')).gold, 0);
  await assert.rejects(one('retention_report()'), /permission denied/);
  await run('reset role');
  await run("set role service_role");
  assert.equal((await one('retention_report()'))[0].installs, 1);
  await run("reset role");
  assert.equal(await one('(select count(*) from owned_countries)'), 1);
  assert.equal(await one('(select country_code from owned_countries)'), 'EG');
  assert.equal(await one('(select xp from profiles)'), 135);
  assert.equal(await one('private.dc_locked(auth.uid(),current_date)'), true);
  assert.equal((await one('deduct_map()')).bypassed, true);
  await run(
    "update profiles set xp=900,created_at=now()-interval '2 days';update private.starter_rewards set started=current_date-1",
  );
  assert.equal(await one('private.dc_locked(auth.uid(),current_date)'), false);
  assert.equal((await one('deduct_map()')).maps, 4);
  assert.equal((await one('starter_reward(null,null,true)')).gold, 500);
  assert.equal((await one('starter_reward(null,null,true)')).gold, 0);
  await run(
    'update private.starter_rewards set last_play=current_date-1;insert into quiz_results values(auth.uid()),(auth.uid())',
  );
  assert.equal((await one('starter_reward()')).days, 2);
  assert.equal((await one('starter_reward()')).streak, 2);
  await run(
    'update private.starter_rewards set last_play=current_date-2;insert into quiz_results values(auth.uid())',
  );
  assert.equal((await one('starter_reward()')).streak, 1);
  assert.equal((await one('starter_reward(null,null,true)')).bonus, 100);
  assert.equal((await one('starter_reward(null,null,true)')).bonus, 0);
  assert.equal((await one('get_daily_chest()')).available, true);
  await assert.rejects(one('claim_daily_quest(2)'), /Medium/);
  await one('claim_daily_chest()');
  await assert.rejects(one('claim_daily_chest()'), /Medium/);
  await run('update user_daily_quests set target=10 where slot=3');
  assert.equal(await one('private.mission_xp(3,4,false)'),180);
  assert.equal(await one('private.mission_xp(1,2,true)'),45);
  const hard = await one('claim_daily_quest(3)');
  assert.equal(hard.gold, 200);
  assert.equal(hard.xp, 60);
  await run("insert into user_daily_quests(user_id,day,slot,band,target,reward_gold) values(auth.uid(),current_date,1,1,1,100);update profiles set maps=2");
  assert.equal((await one('claim_daily_quest(1)')).maps, 2);
  await run('update profiles set is_conquerer=true;update user_daily_quests set claimed=false where slot in (1,3)');
  const preview = await one('private.quest_json(auth.uid(),current_date)');
  assert.equal(preview.quests.find(q=>q.slot===3).reward_potion,true);
  assert.equal(preview.quests.find(q=>q.slot===1).reward_maps,0);
  const easy = await one('claim_daily_quest(1)');
  assert.equal(easy.xp,60);
  assert.equal(easy.maps,0);
  const premium = await one('claim_daily_quest(3)');
  assert.equal(premium.xp,0);
  assert.ok(['gold_potion','xp_potion'].includes(premium.potion));
  assert.equal(await one('(select quantity from user_potions)'),1);
  await assert.rejects(one('claim_daily_quest(3)'), /Already/);
  console.log('SQL smoke checks passed');
  await db.close();
})().catch((e) => {
  console.error(e.message, e.where, e.detail);
  process.exitCode = 1;
});
