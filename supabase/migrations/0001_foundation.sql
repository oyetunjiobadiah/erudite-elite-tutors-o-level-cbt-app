-- Erudite O'Level: foundation. Run once in the NEW Supabase project (SQL Editor > New query > Run). Safe to run again.

-- PROFILES: one row per account, made automatically at sign-up.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 100),
  phone       text not null default '' check (char_length(phone) <= 30),
  state       text not null default '' check (char_length(state) <= 40),
  subjects    text[] not null default '{english,mathematics}' check (cardinality(subjects) between 1 and 9),
  role        text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  created_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Students may change only these columns. Nobody can make themselves an admin.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone, state, subjects) on public.profiles to authenticated;
grant all on public.profiles to service_role;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone, state) values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 100),
    left(coalesce(new.raw_user_meta_data->>'phone', ''), 30),
    left(coalesce(new.raw_user_meta_data->>'state', ''), 40)
  ) on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- RESULTS: written only by the server after it marks a paper, so scores cannot be faked from a browser.
create table if not exists public.exam_results (
  id          uuid primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  exam        text not null check (exam in ('waec', 'neco')),
  subject     text not null,
  mode        text not null check (mode in ('exam', 'practice', 'study')),
  topic       text,
  score       int not null check (score >= 0),
  total       int not null check (total > 0 and score <= total),
  late        boolean not null default false,
  topics      jsonb not null default '{}',
  answers     jsonb not null default '{}',
  started_at  timestamptz not null,
  finished_at timestamptz not null default now()
);
create index if not exists exam_results_user_idx on public.exam_results (user_id, finished_at desc);
alter table public.exam_results enable row level security;
drop policy if exists "read own results" on public.exam_results;
create policy "read own results" on public.exam_results for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.exam_results from anon, authenticated;
grant select on public.exam_results to authenticated;
grant all on public.exam_results to service_role;

-- RATE LIMIT: server only. Returns false when there were already p_max calls in the current window.
create table if not exists public.rate_hits (key text primary key, window_start timestamptz not null default now(), hits int not null default 1);
alter table public.rate_hits enable row level security;
revoke all on public.rate_hits from anon, authenticated;
grant all on public.rate_hits to service_role;
create or replace function public.rate_hit(p_key text, p_max int, p_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  insert into public.rate_hits as r (key) values (p_key)
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_seconds) then now() else r.window_start end
  returning hits into n;
  return n <= p_max;
end $$;
revoke execute on function public.rate_hit(text, int, int) from public, anon, authenticated;
grant execute on function public.rate_hit(text, int, int) to service_role;
