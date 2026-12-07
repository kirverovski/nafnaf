begin;

create or replace function public.site_analytics_report(p_days integer)
returns table(event_name text, total bigint)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from auth.users u
    where u.id = auth.uid()
      and lower(u.email) = 'kirverovski@icloud.com'
      and u.email_confirmed_at is not null
  ) then
    raise exception 'Analytics access denied' using errcode = '42501';
  end if;

  if p_days is null or p_days not in (1, 7, 30) then
    raise exception 'Invalid reporting period' using errcode = '22023';
  end if;

  return query
    with events as (
      select e.event_name, e.session_id
      from public.analytics_events e
      where e.occurred_at >= (
        ((now() at time zone 'Europe/Moscow')::date - (p_days - 1))::timestamp
        at time zone 'Europe/Moscow'
      )
    )
    select e.event_name, count(*) from events e group by e.event_name
    union all
    select 'visits'::text, count(distinct e.session_id)
    from events e where e.event_name = 'page_view';
end;
$$;

revoke all on function public.site_analytics_report(integer) from public, anon, authenticated;
grant execute on function public.site_analytics_report(integer) to authenticated;

commit;
