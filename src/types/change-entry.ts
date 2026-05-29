export type ChangeEntry = {
  id: string;
  user_id: string;
  book_title: string;
  book_author: string | null;
  impression_quote: string;
  why_resonated: string | null;
  action_one: string | null;
  expected_change: string | null;
  created_at: string;
  checkin_due_at: string | null;
  checkin_done_at: string | null;
  checkin_note: string | null;
  reminder_sent_at: string | null;
};

export type ChangeEntryInput = {
  book_title: string;
  book_author?: string;
  impression_quote: string;
  why_resonated?: string;
  action_one?: string;
  expected_change?: string;
};
