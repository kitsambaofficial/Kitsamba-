-- KITSAMBA AI — private, per-user cloud chat history.
-- Single PostgreSQL DO statement, suitable for editors requiring one query.
-- Run once in Supabase Dashboard > SQL Editor > New query > Run.
-- Requires only the existing Supabase Google/email sign-in; no service-role key
-- is ever needed in the website.
DO $kitsamba_cloud$
BEGIN

create table if not exists public.kitsamba_ai_chats (
  user_id uuid not null references auth.users (id) on delete cascade,
  chat_id text not null check (char_length(chat_id) between 4 and 100),
  title text not null default 'New conversation'
    check (char_length(title) between 1 and 160),
  messages jsonb not null default '[]'::jsonb
    check (
      jsonb_typeof(messages) = 'array'
      and jsonb_array_length(messages) <= 100
      and octet_length(messages::text) <= 750000
    ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, chat_id)
);

create index if not exists kitsamba_ai_chats_recent
  on public.kitsamba_ai_chats (user_id, updated_at desc);

alter table public.kitsamba_ai_chats enable row level security;

-- No anonymous access. Authenticated users can only access rows they own.
revoke all privileges on table public.kitsamba_ai_chats from public;
revoke all privileges on table public.kitsamba_ai_chats from "anon";
grant select, insert, update, delete
  on table public.kitsamba_ai_chats to authenticated;

drop policy if exists "AI chats: select own" on public.kitsamba_ai_chats;
create policy "AI chats: select own"
on public.kitsamba_ai_chats for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "AI chats: insert own" on public.kitsamba_ai_chats;
create policy "AI chats: insert own"
on public.kitsamba_ai_chats for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "AI chats: update own" on public.kitsamba_ai_chats;
create policy "AI chats: update own"
on public.kitsamba_ai_chats for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "AI chats: delete own" on public.kitsamba_ai_chats;
create policy "AI chats: delete own"
on public.kitsamba_ai_chats for delete to authenticated
using ((select auth.uid()) = user_id);

END
$kitsamba_cloud$;
