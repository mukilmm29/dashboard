-- =====================================================================
-- Runs the reminder sender every 5 minutes.
-- BEFORE running: replace YOUR-PROJECT-REF with your project's ref
-- (the part before .supabase.co in your Project URL).
-- Paste into Supabase → SQL Editor → New query → Run.
-- =====================================================================
select cron.unschedule('send-reminders')
where exists (select 1 from cron.job where jobname = 'send-reminders');

select cron.schedule('send-reminders', '*/5 * * * *', $$
  select net.http_post(
    url     := 'https://qsenfctwtcehhvdaxtsc.supabase.co/functions/v1/send-reminders',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body    := '{"action": "send"}'::jsonb
  );
$$);
