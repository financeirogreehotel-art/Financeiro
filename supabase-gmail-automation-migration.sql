-- Execute no Supabase > SQL Editor. Migração aditiva; preserva mensagens e conexões existentes.
alter table public.gree_gmail_messages add column if not exists body_text text;
alter table public.gree_gmail_messages add column if not exists extracted_data jsonb not null default '{}'::jsonb;
alter table public.gree_gmail_messages add column if not exists missing_fields jsonb not null default '[]'::jsonb;
alter table public.gree_gmail_messages add column if not exists review_status text not null default 'Para revisar';
alter table public.gree_gmail_messages add column if not exists reviewed_at timestamptz;
grant select, insert, update on public.gree_gmail_messages to service_role;
grant usage on schema public to service_role;
