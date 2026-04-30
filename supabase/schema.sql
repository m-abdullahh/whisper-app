create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  age text,
  profession text,
  intent text,
  tags text[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles enable row level security;

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.handle_updated_at();

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create table if not exists public.encounters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  poetic_name text not null,
  city text not null,
  shared_interests text[] not null default '{}',
  status text not null default 'active',
  stage text not null default 'prechat',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint encounters_status_check check (status in ('active', 'expired')),
  constraint encounters_stage_check check (stage in ('prechat', 'chatting'))
);

alter table public.encounters enable row level security;

drop trigger if exists encounters_set_updated_at on public.encounters;
create trigger encounters_set_updated_at
before update on public.encounters
for each row
execute function public.handle_updated_at();

drop policy if exists "Users can view their own encounters" on public.encounters;
create policy "Users can view their own encounters"
on public.encounters
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own encounters" on public.encounters;
create policy "Users can insert their own encounters"
on public.encounters
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own encounters" on public.encounters;
create policy "Users can update their own encounters"
on public.encounters
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  encounter_id uuid not null references public.encounters(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  sender text not null,
  body text not null,
  created_at timestamptz not null default timezone('utc', now()),
  constraint messages_sender_check check (sender in ('me', 'them'))
);

alter table public.messages enable row level security;

drop policy if exists "Users can view their own messages" on public.messages;
create policy "Users can view their own messages"
on public.messages
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own messages" on public.messages;
create policy "Users can insert their own messages"
on public.messages
for insert
to authenticated
with check (auth.uid() = user_id);

alter publication supabase_realtime add table public.encounters;
alter publication supabase_realtime add table public.messages;
