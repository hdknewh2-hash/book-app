import { CheckinReminderBanner } from "@/components/records/CheckinReminderBanner";
import { EntryCard } from "@/components/records/EntryCard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { listChangeEntries } from "@/lib/change-entries";
import { countDueCheckins } from "@/lib/reminders/checkin-reminders";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "내 서재 | 책어플",
};

export default async function LibraryPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const entries = await listChangeEntries();
  const dueCheckinCount = countDueCheckins(entries);

  return (
    <div className="mx-auto min-h-full max-w-2xl px-4 py-10">
      <header className="flex items-center justify-between border-b border-stone-200 pb-6">
        <div>
          <h1 className="text-xl font-bold text-stone-900">내 변화 타임라인</h1>
          <p className="mt-1 text-sm text-stone-500">{user.email}</p>
        </div>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50"
          >
            로그아웃
          </button>
        </form>
      </header>

      <CheckinReminderBanner count={dueCheckinCount} />

      <div className="mt-6">
        <Link
          href="/log/new"
          className="flex w-full items-center justify-center rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          + 새 변화 기록
        </Link>
      </div>

      {entries.length === 0 ? (
        <section className="mt-10 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center">
          <p className="text-stone-600">아직 기록이 없습니다.</p>
          <p className="mt-2 text-sm text-stone-500">
            읽은 책에서 마음에 남은 문장을 첫 기록으로 남겨 보세요.
          </p>
        </section>
      ) : (
        <ul className="mt-8 flex flex-col gap-6">
          {entries.map((entry) => (
            <li key={entry.id}>
              <EntryCard entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
