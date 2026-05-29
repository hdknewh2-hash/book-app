import { createAdminClient } from "@/lib/supabase/admin";
import { Resend } from "resend";
import type { ChangeEntry } from "@/types/change-entry";

export type ReminderRunResult = {
  dueCount: number;
  emailsSent: number;
  skippedNoEmail: number;
  errors: string[];
};

function appUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

function buildEmailHtml(
  books: { title: string; action: string | null }[],
  libraryUrl: string,
) {
  const items = books
    .map(
      (b) =>
        `<li style="margin-bottom:8px"><strong>${escapeHtml(b.title)}</strong>${b.action ? `<br><span style="color:#57534e">실천: ${escapeHtml(b.action)}</span>` : ""}</li>`,
    )
    .join("");

  return `
    <div style="font-family:sans-serif;max-width:480px;line-height:1.5;color:#1c1917">
      <p>안녕하세요, 책어플입니다.</p>
      <p>일주일 전 기록한 책의 <strong>7일 회고</strong> 시간이에요.</p>
      <ul>${items}</ul>
      <p><a href="${libraryUrl}" style="display:inline-block;background:#047857;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:600">회고하러 가기</a></p>
      <p style="font-size:12px;color:#78716c">실천했는지, 무엇이 바뀌었는지 짧게 남겨 보세요.</p>
    </div>
  `;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function runCheckinReminders(): Promise<ReminderRunResult> {
  const result: ReminderRunResult = {
    dueCount: 0,
    emailsSent: 0,
    skippedNoEmail: 0,
    errors: [],
  };

  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { data: dueEntries, error } = await admin
    .from("change_entries")
    .select("*")
    .lte("checkin_due_at", now)
    .is("checkin_done_at", null)
    .is("reminder_sent_at", null);

  if (error) {
    if (error.message.includes("reminder_sent_at")) {
      throw new Error(
        "reminder_sent_at 컬럼이 없습니다. supabase/migrations/002_reminder_sent_at.sql 을 실행하세요.",
      );
    }
    throw new Error(error.message);
  }

  const entries = (dueEntries ?? []) as ChangeEntry[];
  result.dueCount = entries.length;
  if (entries.length === 0) return result;

  const byUser = new Map<string, ChangeEntry[]>();
  for (const e of entries) {
    const list = byUser.get(e.user_id) ?? [];
    list.push(e);
    byUser.set(e.user_id, list);
  }

  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "onboarding@resend.dev";
  const resend = resendKey ? new Resend(resendKey) : null;
  const libraryUrl = `${appUrl()}/library`;

  for (const [userId, userEntries] of byUser) {
    const { data: userData, error: userError } =
      await admin.auth.admin.getUserById(userId);

    if (userError || !userData.user?.email) {
      result.skippedNoEmail += userEntries.length;
      result.errors.push(`user ${userId}: email 없음`);
      continue;
    }

    const email = userData.user.email;
    const books = userEntries.map((e) => ({
      title: e.book_title,
      action: e.action_one,
    }));

    if (resend) {
      const { error: sendError } = await resend.emails.send({
        from,
        to: email,
        subject: `[책어플] 7일 회고 — ${books[0].title}${books.length > 1 ? ` 외 ${books.length - 1}권` : ""}`,
        html: buildEmailHtml(books, libraryUrl),
      });

      if (sendError) {
        result.errors.push(`${email}: ${sendError.message}`);
        continue;
      }
      result.emailsSent += 1;
    } else {
      result.errors.push(
        `RESEND_API_KEY 없음 — ${email}에게 ${userEntries.length}건 회고 대기 (이메일 미발송)`,
      );
    }

    const ids = userEntries.map((e) => e.id);
    const sentAt = resend ? new Date().toISOString() : null;

    if (sentAt) {
      const { error: updateError } = await admin
        .from("change_entries")
        .update({ reminder_sent_at: sentAt })
        .in("id", ids);

      if (updateError) {
        result.errors.push(`update ${userId}: ${updateError.message}`);
      }
    }
  }

  return result;
}

export function countDueCheckins(entries: ChangeEntry[]) {
  const now = new Date();
  return entries.filter(
    (e) =>
      e.checkin_due_at &&
      !e.checkin_done_at &&
      new Date(e.checkin_due_at) <= now,
  ).length;
}
