import { ChangeRecordForm } from "@/components/records/ChangeRecordForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "변화 기록 | 책어플",
};

export default async function NewRecordPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/log/new");
  }

  return (
    <div className="mx-auto min-h-full max-w-lg px-4 py-8">
      <Link
        href="/library"
        className="text-sm text-stone-500 hover:text-stone-700"
      >
        ← 내 서재
      </Link>
      <h1 className="mt-4 text-xl font-bold text-stone-900">변화 기록</h1>
      <p className="mt-1 text-sm text-stone-500">
        인상 문장과 내 생각을 남기면 7일 뒤 회고를 받을 수 있어요.
      </p>
      <div className="mt-8">
        <ChangeRecordForm />
      </div>
    </div>
  );
}
