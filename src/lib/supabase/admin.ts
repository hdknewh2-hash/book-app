import { createClient } from "@supabase/supabase-js";

/** cron·서버 전용. 절대 클라이언트/브라우저에서 import 하지 마세요. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY가 필요합니다. Supabase → Settings → API → service_role",
    );
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
