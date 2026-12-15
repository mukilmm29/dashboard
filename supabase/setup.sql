-- =====================================================================
-- My Life Dashboard: database setup
-- Paste ALL of this into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once.
-- "Row level security" (RLS) means each signed-in person can only ever
-- read and change their own rows.
-- =====================================================================

-- 1) Your dashboard data: one row per person, holding everything as JSON
create table if not exists public.dashboard (
  user_id    uuid primary key references auth.users on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.dashboard enable row level security;
drop policy if exists "own dashboard" on public.dashboard;
create policy "own dashboard" on public.dashboard
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2) Devices that should receive notifications (your iPhone, laptop…)
create table if not exists public.push_subscriptions (
  endpoint     text primary key,
  user_id      uuid not null default auth.uid() references auth.users on delete cascade,
  subscription jsonb not null,
  created_at   timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "own devices" on public.push_subscriptions;
create policy "own devices" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3) Your reminders
create table if not exists public.reminders (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users on delete cascade,
  kind      text not null default 'custom',            -- daily | daily_gym | gym | todos | habits | custom
  time      text not null,                             -- 'HH:MM' in your local time
  days      int[] not null default '{0,1,2,3,4,5,6}',  -- 0 = Monday … 6 = Sunday
  message   text not null default '',
  tz        text not null default 'UTC',               -- your time zone, set by the app
  enabled   boolean not null default true,
  last_sent date
);
alter table public.reminders enable row level security;
drop policy if exists "own reminders" on public.reminders;
create policy "own reminders" on public.reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4) Server-only settings (the notification keys are created here automatically).
--    RLS on with no policies = nobody can read it from the app, only the server.
create table if not exists public.app_secrets (
  name  text primary key,
  value text not null
);
alter table public.app_secrets enable row level security;

-- 5) Permissions. Newer Supabase projects don't grant these automatically.
--    Signed-in people: their own rows only (enforced by the RLS policies above).
--    The server (service_role): everything, including app_secrets.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.dashboard, public.push_subscriptions, public.reminders to authenticated, service_role;
grant select, insert, update, delete on public.app_secrets to service_role;
-- No "wipe the whole table" (TRUNCATE) or schema powers for app users: TRUNCATE ignores the row locks above.
revoke truncate, trigger, references on public.dashboard, public.push_subscriptions, public.reminders, public.app_secrets from anon, authenticated;
revoke all on public.app_secrets from anon, authenticated;

-- 6) Tools needed for the every-5-minutes reminder check (step 3 of the guide)
create extension if not exists pg_cron;
create extension if not exists pg_net;
