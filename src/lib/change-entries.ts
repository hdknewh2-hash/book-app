import { createClient } from "@/lib/supabase/server";
import type { ChangeEntry } from "@/types/change-entry";

export async function listChangeEntries(): Promise<ChangeEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("change_entries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("listChangeEntries:", error.message);
    return [];
  }

  return (data ?? []) as ChangeEntry[];
}
