-- Install analytics have no client read path. Never accept an arbitrary account ID.
create table public.app_events (
  id uuid primary key, install_id uuid not null,
  user_id uuid default auth.uid() references auth.users on delete set null,
  event text not null check(event in ('first_open','app_open','quiz_start','first_answer','quiz_finish',
    'country_conquered','auth_prompt','auth_completed','onboarding_step','walkthrough_step',
    'notif_permission','notif_open','maps_empty_shown','welcome_chest','scroll_assembled')),
  props jsonb not null check(jsonb_typeof(props)='object' and octet_length(props::text)<=1024),
  created_at timestamptz not null default now()
);
create index app_events_install_time on public.app_events(install_id,created_at);
create index app_events_event_time on public.app_events(event,created_at);
create unique index app_events_first on public.app_events(install_id) where event='first_open';
alter table public.app_events enable row level security;
revoke all on public.app_events from public, anon, authenticated;
grant insert(id, install_id, event, props) on public.app_events to anon, authenticated;
create policy append_event on public.app_events for insert to anon,authenticated
  with check(user_id is not distinct from (select auth.uid()));
grant select on public.app_events to service_role;

-- Guest answers are untrusted. Limit to one bounded welcome package per new account.
create table private.starter_rewards (
  uid uuid primary key references auth.users on delete cascade,
  country text not null, started date not null default (now() at time zone 'UTC')::date,
  chest_claimed boolean not null default false,
  play_days int not null default 1, streak int not null default 1,
  last_play date not null default (now() at time zone 'UTC')::date,
  paid_day int not null default 2
);
alter table private.starter_rewards enable row level security;
revoke all on private.starter_rewards from public,anon,authenticated;
create function private.starter(p_score int,p_second int,p_open boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  u uuid := auth.uid(); r private.starter_rewards; c text;
  today date := (now() at time zone 'UTC')::date;
  payout integer := 0; bonus integer := 0;
begin
  if u is null then raise exception 'Sign in first'; end if;
  perform 1 from public.profiles where id=u for update;
  if not found then raise exception 'Profile required'; end if;
  if p_score between 0 and 5 and p_second between 0 and 10 and exists
    (select 1 from auth.users where id=u and created_at >= now()-interval '7 days') then
    c := (array['PL','JP','ES','TR','EG'])[greatest(1,p_score)];
    insert into private.starter_rewards(uid,country) values(u,c) on conflict do nothing;
    if found then
      insert into public.owned_countries(user_id,country_code) values(u,c) on conflict do nothing;
      update public.profiles set xp=coalesce(xp,0)+100+5*p_second,
        gold_balance=coalesce(gold_balance,0)+10*p_second where id=u;
    end if;
  end if;
  select * into r from private.starter_rewards where uid=u;
  if not found then return '{}'::jsonb; end if;
  if p_open and today>r.started and not r.chest_claimed then
    payout := 500;
    update private.starter_rewards set chest_claimed=true where uid=u;
    update public.profiles set gold_balance=gold_balance+payout where id=u;
  end if;
  -- Welcome week counts distinct play days. A missed day only breaks the visible streak.
  if least(7,r.play_days) > r.paid_day and p_open then
    select sum((array[0,0,100,150,200,250,500])[d]) into bonus
    from generate_series(r.paid_day+1,least(7,r.play_days)) as d;
    update private.starter_rewards set paid_day=least(7,r.play_days) where uid=u;
    update public.profiles set gold_balance=gold_balance+bonus where id=u;
  end if;
  return jsonb_build_object('country',r.country,
    'days',r.play_days,'streak',case when r.last_play < today-1 then 0 else r.streak end,
    'bonus_ready',least(7,r.play_days)>r.paid_day and bonus=0,'bonus',bonus,'ready',today>r.started and not r.chest_claimed and payout=0,
    'pending',today=r.started and not r.chest_claimed,'gold',payout);
end $$;
create function public.starter_reward(p_score int default null,p_second int default null,p_open boolean default false)
returns jsonb language sql security invoker set search_path='' as $$
  select private.starter(p_score,p_second,p_open)
$$;
revoke all on function private.starter(int,int,boolean),public.starter_reward(int,int,boolean) from public,anon;
grant usage on schema private to authenticated;
grant execute on function private.starter(int,int,boolean),public.starter_reward(int,int,boolean) to authenticated;

insert into public.game_config(key,value,category,description,min_value,max_value)
values ('dc.unlock_level',10,'Daily Challenge','Minimum level for free players',1,100)
on conflict(key) do nothing;
create or replace function private.dc_locked(p_uid uuid,p_day date) returns boolean
language sql stable security definer set search_path='' as $$
  select not exists (
    select 1 from public.profiles p where p.id=p_uid and (
      p.is_conquerer or (public.level_from_xp(coalesce(p.xp,0))>=public.cfg('dc.unlock_level',10)
        and (public.cfg('dc.free_weekly',1)<>1 or not exists (
          select 1 from public.daily_challenge_runs where user_id=p_uid
            and day>=date_trunc('week',p_day::timestamp)::date and day<p_day
        )))
    )
  )
$$;

-- First 24 hours are free, including older callers.
CREATE OR REPLACE FUNCTION public.deduct_map()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_maps integer;
  v_next_refill timestamptz;
  v_is_conquerer boolean;
  v_refill_interval interval := interval '60 minutes';
BEGIN
  SELECT maps, maps_next_refill_at, is_conquerer OR created_at > now() - interval '24 hours'
    INTO v_maps, v_next_refill, v_is_conquerer
    FROM profiles
   WHERE id = v_user_id
     FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;

  IF v_is_conquerer THEN
    RETURN jsonb_build_object('maps', v_maps, 'maps_next_refill_at', v_next_refill, 'bypassed', true);
  END IF;

  WHILE v_maps < 5 AND v_next_refill IS NOT NULL AND v_next_refill <= now() LOOP
    v_maps := v_maps + 1;
    v_next_refill := v_next_refill + v_refill_interval;
  END LOOP;
  IF v_maps >= 5 THEN v_next_refill := NULL; END IF;

  IF v_maps <= 0 THEN RAISE EXCEPTION 'No maps remaining'; END IF;

  IF v_maps = 5 THEN v_next_refill := now() + v_refill_interval; END IF;
  v_maps := v_maps - 1;

  UPDATE profiles SET maps = v_maps, maps_next_refill_at = v_next_refill WHERE id = v_user_id;

  RETURN jsonb_build_object('maps', v_maps, 'maps_next_refill_at', v_next_refill, 'bypassed', false);
END;
$$;

-- Only gameplay writes count. App opens, reminder taps and reward claims never extend a streak.
create function private.starter_play_day() returns trigger
language plpgsql security definer set search_path='' as $$
declare today date := (now() at time zone 'UTC')::date;
begin
  update private.starter_rewards
    set play_days=play_days+1, streak=case when last_play=today-1 then streak+1 else 1 end,
        last_play=today
    where uid=new.user_id and last_play<today;
  return null;
end $$;
revoke all on function private.starter_play_day() from public,anon,authenticated;
create trigger starter_quiz after insert on public.quiz_results
for each row execute function private.starter_play_day();
create trigger starter_hunt after update of status on public.hunt_runs
for each row when (old.status='active' and new.status in ('lost','won'))
execute function private.starter_play_day();
create trigger starter_challenge after update of answered_at on public.daily_challenge_runs
for each row when (new.q=3 and old.answered_at is null and new.answered_at is not null)
execute function private.starter_play_day();
