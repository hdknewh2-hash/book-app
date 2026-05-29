"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ChangeEntryInput } from "@/types/change-entry";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function createChangeEntry(
  input: ChangeEntryInput,
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase가 연결되지 않았습니다." };
  }

  const bookTitle = input.book_title?.trim();
  const impression = input.impression_quote?.trim();

  if (!bookTitle || !impression) {
    return { ok: false, error: "책 제목과 인상 문장은 필수입니다." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "로그인이 필요합니다." };
  }

  const checkinDue = new Date();
  checkinDue.setDate(checkinDue.getDate() + 7);

  const { error } = await supabase.from("change_entries").insert({
    user_id: user.id,
    book_title: bookTitle,
    book_author: input.book_author?.trim() || null,
    impression_quote: impression,
    why_resonated: input.why_resonated?.trim() || null,
    action_one: input.action_one?.trim() || null,
    expected_change: input.expected_change?.trim() || null,
    checkin_due_at: checkinDue.toISOString(),
  });

  if (error) {
    if (error.message.includes("change_entries")) {
      return {
        ok: false,
        error:
          "DB 테이블이 없습니다. Supabase SQL Editor에서 supabase/schema.sql을 실행해 주세요.",
      };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/library");
  revalidatePath("/log/new");
  redirect("/library");
}

export async function completeCheckin(
  entryId: string,
  note: string,
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase가 연결되지 않았습니다." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "로그인이 필요합니다." };
  }

  const { error } = await supabase
    .from("change_entries")
    .update({
      checkin_done_at: new Date().toISOString(),
      checkin_note: note.trim() || null,
    })
    .eq("id", entryId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/library");
  return { ok: true };
}
