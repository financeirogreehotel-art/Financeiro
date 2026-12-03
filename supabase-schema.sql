-- Execute no SQL Editor do projeto Supabase.
create table if not exists public.gree_user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.gree_user_data enable row level security;

-- Cada usuário só pode ler e alterar o próprio registro.
drop policy if exists "read own Gree data" on public.gree_user_data;
create policy "read own Gree data" on public.gree_user_data
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "insert own Gree data" on public.gree_user_data;
create policy "insert own Gree data" on public.gree_user_data
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "update own Gree data" on public.gree_user_data;
create policy "update own Gree data" on public.gree_user_data
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.gree_user_data to authenticated;
revoke all on public.gree_user_data from anon;
