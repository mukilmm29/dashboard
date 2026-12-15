-- =====================================================================
-- Runs the reminder sender every 5 minutes.
-- BEFORE running: replace YOUR-PROJECT-REF with your project's ref
-- (the part before .supabase.co in your Project URL).
-- Paste into Supabase → SQL Editor → New query → Run.
--
-- Security: the reminder program only works when the request carries a
-- private password ("cron_secret"). It is made here, stored in the locked
-- app_secrets table, and read by the timer each time, so it never appears
-- in any file.
-- =====================================================================
insert into public.app_secrets (name, value)
values ('cron_secret', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (name) do nothing;

select cron.unschedule('send-reminders')
where exists (select 1 from cron.job where jobname = 'send-reminders');

select cron.schedule('send-reminders', '*/5 * * * *', $$
  select net.http_post(
    url     := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object('Content-Type', 'application/json',
                                  'x-cron-secret', (select value from public.app_secrets where name = 'cron_secret')),
    body    := '{"action": "send"}'::jsonb
  );
$$);
