-- Execute este arquivo no Supabase > SQL Editor, além do supabase-schema.sql existente.
-- Tokens OAuth ficam criptografados pelo servidor. A chave service_role nunca vai ao navegador.
create table if not exists public.gree_gmail_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  encrypted_refresh_token text not null,
  gmail_email text,
  updated_at timestamptz not null default now()
);
alter table public.gree_gmail_connections enable row level security;
revoke all on public.gree_gmail_connections from anon, authenticated;

create table if not exists public.gree_gmail_messages (
  user_id uuid not null references auth.users(id) on delete cascade,
  gmail_message_id text not null,
  thread_id text,
  sender text,
  subject text,
  snippet text,
  category text,
  received_at text,
  has_attachments boolean not null default false,
  attachments jsonb not null default '[]'::jsonb,
  checked_at timestamptz not null default now(),
  primary key (user_id, gmail_message_id)
);
alter table public.gree_gmail_messages enable row level security;
revoke all on public.gree_gmail_messages from anon, authenticated;
