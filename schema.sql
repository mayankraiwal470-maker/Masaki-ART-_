create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  user_email text,
  chat_id text not null,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_user_created_idx on public.chat_messages(user_id, created_at desc);
create index if not exists chat_messages_chat_idx on public.chat_messages(user_id, chat_id, created_at asc);
alter table public.chat_messages enable row level security;
drop policy if exists "Users can read their own chat messages" on public.chat_messages;
create policy "Users can read their own chat messages" on public.chat_messages for select to authenticated using (auth.uid() = user_id);
-- Server writes and owner analytics use the service-role key. Never expose that key in browser code.
