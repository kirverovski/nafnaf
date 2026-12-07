begin;

create or replace function public.site_analytics_page_views(p_days integer, p_offset integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  from_time timestamptz;
begin
  -- Reuse the same authorization and period validation as the main report.
  perform 1 from public.site_analytics_report(p_days) limit 1;
  if p_offset is null or p_offset < 0 then
    raise exception 'Invalid offset' using errcode = '22023';
  end if;

  from_time := (((now() at time zone 'Europe/Moscow')::date - (p_days - 1))::timestamp
    at time zone 'Europe/Moscow');

  return jsonb_build_object(
    'visitors', (
      select count(distinct session_id)
      from public.analytics_events
      where event_name = 'page_view' and occurred_at >= from_time
    ),
    'pages', (
      select coalesce(jsonb_agg(to_jsonb(p) order by p.views desc, p.page_path), '[]'::jsonb)
      from (
        select page_path, count(distinct session_id) as views
        from public.analytics_events
        where event_name = 'page_view' and occurred_at >= from_time
        group by page_path
      ) p
    ),
    'recent', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'page_path', r.page_path, 'occurred_at', r.occurred_at
      ) order by r.occurred_at desc, r.id desc), '[]'::jsonb)
      from (
        select first_view.id, first_view.page_path, first_view.occurred_at
        from (
          select distinct on (session_id) id, page_path, occurred_at
          from public.analytics_events
          where event_name = 'page_view' and occurred_at >= from_time
          order by session_id, occurred_at, id
        ) first_view
        order by occurred_at desc, id desc
        limit 51 offset p_offset
      ) r
    )
  );
end;
$$;

revoke all on function public.site_analytics_page_views(integer, integer) from public, anon, authenticated;
grant execute on function public.site_analytics_page_views(integer, integer) to authenticated;

commit;
