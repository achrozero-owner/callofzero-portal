-- Run this whole script in Supabase Dashboard > SQL Editor > New query.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','moderator')),
  created_at timestamptz not null default now()
);

create table if not exists public.lowtex_requests (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  username_lower text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  lookup_hash text not null,
  moderator_note text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists lowtex_requests_status_created on public.lowtex_requests(status, created_at desc);
create index if not exists lowtex_requests_username_status on public.lowtex_requests(username_lower,status);

create table if not exists public.site_settings (
  key text primary key,
  value text not null default ''
);

alter table public.profiles enable row level security;
alter table public.lowtex_requests enable row level security;
alter table public.site_settings enable row level security;

-- Browser clients cannot read or write these tables directly.
-- Netlify Functions use the service-role key on the server only.
revoke all on public.profiles from anon, authenticated;
revoke all on public.lowtex_requests from anon, authenticated;
revoke all on public.site_settings from anon, authenticated;

insert into public.site_settings(key,value) values
 ('version','Latest version'),
 ('apk_url','')
on conflict (key) do nothing;

-- After creating your first staff account under Authentication > Users,
-- insert its UUID below and make it the admin:
-- insert into public.profiles(id, role) values ('PASTE-AUTH-USER-UUID-HERE','admin');
