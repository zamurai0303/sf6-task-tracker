-- SF6 Task Tracker: cloud sync schema
-- Run this once in the Supabase dashboard's SQL Editor.
-- Each table is keyed by the signed-in user's id, with Row Level Security
-- so a user can only ever read or write their own rows.

create table if not exists daily_records (
  user_id uuid references auth.users(id) on delete cascade not null,
  date text not null,
  tasks jsonb not null default '[]',
  counts jsonb not null default '{}',
  character_counts jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

alter table daily_records enable row level security;

create policy "daily_records_owner" on daily_records
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists notes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  common jsonb not null default '[]',
  character_items jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

alter table notes enable row level security;

create policy "notes_owner" on notes
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  character_mode boolean not null default false,
  theme text not null default 'light',
  updated_at timestamptz not null default now()
);

alter table settings enable row level security;

create policy "settings_owner" on settings
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
