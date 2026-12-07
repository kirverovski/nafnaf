begin;

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null default now(),
  event_name text not null check (event_name in (
    'page_view', 'click_call', 'click_telegram', 'click_whatsapp',
    'click_max', 'click_sms', 'open_order_form', 'submit_order_form',
    'open_service', 'click_discount'
  )),
  page_path text not null check (page_path ~ '^/([a-z0-9-]+[.]html)?$'),
  session_id uuid not null
);

create index analytics_events_occurred_at_idx
  on public.analytics_events (occurred_at);

alter table public.analytics_events enable row level security;
revoke all on public.analytics_events from public, anon, authenticated;
grant insert (event_name, page_path, session_id) on public.analytics_events to anon;
create policy analytics_insert on public.analytics_events
  for insert to anon with check (true);

commit;
