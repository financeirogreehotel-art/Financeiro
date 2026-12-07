-- Gree Hotel Finance: tarefas e anotações por usuário
-- Execute uma única vez no Supabase > SQL Editor.
create table if not exists public.gree_user_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  note text,
  due_date date,
  priority text not null default 'media' check (priority in ('alta','media','baixa')),
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists gree_user_tasks_user_due_idx on public.gree_user_tasks(user_id, completed, due_date);
alter table public.gree_user_tasks enable row level security;
drop policy if exists "Users can read own tasks" on public.gree_user_tasks;
drop policy if exists "Users can insert own tasks" on public.gree_user_tasks;
drop policy if exists "Users can update own tasks" on public.gree_user_tasks;
drop policy if exists "Users can delete own tasks" on public.gree_user_tasks;
create policy "Users can read own tasks" on public.gree_user_tasks for select using (auth.uid() = user_id);
create policy "Users can insert own tasks" on public.gree_user_tasks for insert with check (auth.uid() = user_id);
create policy "Users can update own tasks" on public.gree_user_tasks for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own tasks" on public.gree_user_tasks for delete using (auth.uid() = user_id);
grant select, insert, update, delete on public.gree_user_tasks to authenticated;
