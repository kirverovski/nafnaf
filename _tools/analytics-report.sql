-- Отчёт за последние 30 календарных дней по московскому времени.
select
  count(distinct session_id) filter (where event_name = 'page_view') as "Сеансы",
  count(*) filter (where event_name = 'page_view') as "Просмотры",
  count(*) filter (where event_name = 'click_call') as "Клики по телефону",
  count(*) filter (where event_name = 'click_telegram') as "Telegram",
  count(*) filter (where event_name = 'click_whatsapp') as "WhatsApp",
  count(*) filter (where event_name = 'click_max') as "MAX",
  count(*) filter (where event_name = 'click_sms') as "SMS",
  count(*) filter (where event_name = 'open_order_form') as "Открытия формы",
  count(*) filter (where event_name = 'submit_order_form') as "Заявки приняты Formspree",
  count(*) filter (where event_name = 'open_service') as "Открытия карточек",
  count(*) filter (where event_name = 'click_discount') as "Клики по скидкам"
from public.analytics_events
where occurred_at >= (
  ((now() at time zone 'Europe/Moscow')::date - 29)::timestamp
  at time zone 'Europe/Moscow'
);
