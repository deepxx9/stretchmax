-- StretchMax migration 002: course progress + custom stretches.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to re-run.

create table if not exists public.course_progress (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course_id   text not null check (char_length(course_id) between 1 and 64),
  started_at  timestamptz not null default now(),
  completed   jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now(),
  primary key (user_id, course_id)
);
alter table public.course_progress enable row level security;
drop policy if exists "course_progress: own" on public.course_progress;
create policy "course_progress: own" on public.course_progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.custom_moves (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id          text not null check (char_length(id) between 1 and 64),
  name        text not null check (char_length(btrim(name)) between 1 and 60),
  region      text check (region is null or char_length(region) <= 32),
  hold        integer not null default 30 check (hold between 5 and 600),
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.custom_moves enable row level security;
drop policy if exists "custom_moves: own" on public.custom_moves;
create policy "custom_moves: own" on public.custom_moves
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.course_progress to authenticated;
grant select, insert, update, delete on public.custom_moves to authenticated;
