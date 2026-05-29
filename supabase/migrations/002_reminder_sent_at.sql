-- 이미 schema.sql 실행한 DB에만 실행 (알림 발송 기록)
alter table public.change_entries
  add column if not exists reminder_sent_at timestamptz;

create index if not exists change_entries_checkin_due_idx
  on public.change_entries (checkin_due_at)
  where checkin_done_at is null and reminder_sent_at is null;
