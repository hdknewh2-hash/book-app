import type { SupabaseClient } from "@supabase/supabase-js";

const AUTH_TIMEOUT_MS = 4000;

/** Supabase 장애/잘못된 URL 시 무한 대기 방지 */
export async function getUserWithTimeout(supabase: SupabaseClient) {
  try {
    const result = await Promise.race([
      supabase.auth.getUser(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("auth_timeout")), AUTH_TIMEOUT_MS),
      ),
    ]);
    return result;
  } catch {
    return { data: { user: null }, error: null };
  }
}
