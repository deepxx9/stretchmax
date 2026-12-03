-- StretchMax database schema.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run.
--
-- Security model: Row Level Security is ON for every table. The public "anon" key in
-- the website can only do what these policies allow: each signed-in user reads and
-- writes *their own* holds. Nobody can touch anybody else's data.

-- ─── Profiles ──────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text unique
              check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Signed-in users can see usernames (needed for friends + leaderboard later).
drop policy if exists "profiles: signed-in can read" on public.profiles;
create policy "profiles: signed-in can read" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── Holds (every completed stretch) ───────────────────────────────────────
create table if not exists public.holds (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id          text not null check (char_length(id) between 1 and 64),
  stretch_id  text not null check (char_length(stretch_id) between 1 and 80),
  seconds     integer not null check (seconds between 1 and 3600),
  at          timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists holds_user_at on public.holds (user_id, at desc);

alter table public.holds enable row level security;

drop policy if exists "holds: read own" on public.holds;
create policy "holds: read own" on public.holds
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "holds: insert own" on public.holds;
create policy "holds: insert own" on public.holds
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "holds: delete own" on public.holds;
create policy "holds: delete own" on public.holds
  for delete to authenticated using ((select auth.uid()) = user_id);

-- No update policy: a logged hold is immutable.

-- ─── Table privileges ──────────────────────────────────────────────────────
-- Newer Supabase projects don't auto-grant table access to API roles.
-- Signed-in users get exactly what the policies above need; anon gets nothing.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.holds to authenticated;

-- See 002_courses_custom.sql for course progress + custom stretches.
