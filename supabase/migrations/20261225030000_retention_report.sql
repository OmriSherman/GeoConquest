-- Only the admin dashboard can read aggregate install cohorts. One JSON value
-- avoids PostgREST row limits when several builds run on the same day.
create or replace function public.retention_report(p_days integer default 30)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
with first_opens as (
  select install_id, created_at as opened,
    (created_at at time zone 'UTC')::date as cohort,
    coalesce(props->>'platform', 'unknown') as platform,
    coalesce(props->>'version', 'unknown') as version
  from public.app_events
  where event = 'first_open'
), installs as (
  select f.install_id, f.cohort, f.platform, f.version,
    f.opened + interval '24 hours' <= now() as mature,
    (now() at time zone 'UTC')::date - f.cohort as age,
    bool_or(e.event = 'quiz_start' and e.props->>'round' = '1') filter (where first_day) as started,
    bool_or(e.event = 'first_answer' and e.props->>'round' = '1') filter (where first_day) as answered,
    bool_or(e.event = 'quiz_finish' and e.props->>'round' = '1') filter (where first_day) as finished,
    bool_or(e.event = 'country_conquered') filter (where first_day) as conquered,
    bool_or(e.event = 'quiz_start' and e.props->>'round' = '2') filter (where first_day) as second_start,
    bool_or(e.event = 'quiz_finish' and e.props->>'round' = '2') filter (where first_day) as second_finish,
    bool_or(e.event = 'auth_prompt') filter (where first_day) as prompted,
    bool_or(e.event = 'auth_completed') filter (where first_day) as saved,
    bool_or(e.event = 'walkthrough_step') filter (where first_day) as tour,
    bool_or(e.event = 'maps_empty_shown') filter (where first_day) as empty_maps,
    bool_or(e.event = 'welcome_chest' and day_number < 7) as chest,
    bool_or(e.event = 'notif_open' and day_number < 7) as reminder,
    bool_or(e.event = 'quiz_finish' and day_number = 1) as d1,
    bool_or(e.event = 'quiz_finish' and day_number = 3) as d3,
    bool_or(e.event = 'quiz_finish' and day_number = 7) as d7
  from first_opens f
  join public.app_events e on e.install_id = f.install_id
    and e.created_at >= f.opened
    and e.created_at < ((f.cohort + 8)::timestamp at time zone 'UTC')
  cross join lateral (select e.created_at < f.opened + interval '24 hours' as first_day,
    (e.created_at at time zone 'UTC')::date - f.cohort as day_number) t
  where f.cohort between (now() at time zone 'UTC')::date - (least(90, greatest(1, p_days)) - 1)
                     and (now() at time zone 'UTC')::date
  group by f.install_id, f.cohort, f.platform, f.version, f.opened
), totals as (
  select cohort, platform, version, count(*) as installs,
    count(*) filter (where mature) as mature,
    count(*) filter (where mature and started) as started,
    count(*) filter (where mature and answered) as answered,
    count(*) filter (where mature and finished) as finished,
    count(*) filter (where mature and conquered) as conquered,
    count(*) filter (where mature and second_start) as second_start,
    count(*) filter (where mature and second_finish) as second_finish,
    count(*) filter (where mature and prompted) as prompted,
    count(*) filter (where mature and saved) as saved,
    count(*) filter (where mature and tour) as tour,
    count(*) filter (where mature and empty_maps) as empty_maps,
    count(*) filter (where age >= 7) as week_complete,
    count(*) filter (where age >= 7 and chest) as chest,
    count(*) filter (where age >= 7 and reminder) as reminder,
    count(*) filter (where age > 1) as eligible1,
    count(*) filter (where age > 1 and d1) as d1,
    count(*) filter (where age > 3) as eligible3,
    count(*) filter (where age > 3 and d3) as d3,
    count(*) filter (where age > 7) as eligible7,
    count(*) filter (where age > 7 and d7) as d7
  from installs group by cohort, platform, version
)
select coalesce(jsonb_agg(totals order by cohort desc), '[]'::jsonb) from totals
$$;

revoke all on function public.retention_report(integer) from public, anon, authenticated;
grant execute on function public.retention_report(integer) to service_role;
