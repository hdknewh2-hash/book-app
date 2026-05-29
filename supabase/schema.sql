-- 책어플 MVP: Supabase SQL Editor에서 전체 실행

create table if not exists public.change_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_title text not null,
  book_author text,
  impression_quote text not null,
  why_resonated text,
  action_one text,
  expected_change text,
  created_at timestamptz not null default now(),
  checkin_due_at timestamptz,
  checkin_done_at timestamptz,
  checkin_note text,
  reminder_sent_at timestamptz
);

create index if not exists change_entries_user_id_idx on public.change_entries (user_id);
create index if not exists change_entries_created_at_idx on public.change_entries (created_at desc);

alter table public.change_entries enable row level security;

drop policy if exists "change_entries_select_own" on public.change_entries;
drop policy if exists "change_entries_insert_own" on public.change_entries;
drop policy if exists "change_entries_update_own" on public.change_entries;
drop policy if exists "change_entries_delete_own" on public.change_entries;

create policy "change_entries_select_own"
  on public.change_entries for select
  using (auth.uid() = user_id);

create policy "change_entries_insert_own"
  on public.change_entries for insert
  with check (auth.uid() = user_id);

create policy "change_entries_update_own"
  on public.change_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "change_entries_delete_own"
  on public.change_entries for delete
  using (auth.uid() = user_id);
