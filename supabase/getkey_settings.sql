-- Run once in the SAME Supabase project used by svmanager.indevs.in.
-- Stores only the public output mode. Never put API/service-role secrets here.
create table if not exists public.getkey_settings (
  id integer primary key default 1 check (id = 1),
  mode text not null default 'link4m' check (mode in ('link4m', 'key_free')),
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.getkey_settings (id, mode, enabled)
values (1, 'link4m', true)
on conflict (id) do nothing;
alter table public.getkey_settings enable row level security;
revoke all on public.getkey_settings from anon, authenticated;

-- Explicit allowlist for public Key Free distribution.
-- Add only keys that the server owner has designated as free/public.
create table if not exists public.getkey_free_pool (
  license_key text primary key,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.getkey_free_pool enable row level security;
revoke all on public.getkey_free_pool from anon, authenticated;
