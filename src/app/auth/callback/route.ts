import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/library";

  const supabase = await createClient();

  // OAuth / PKCE (구글, 이메일 링크 최신 방식)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    console.error("auth callback code:", error.message);
    return NextResponse.redirect(
      `${origin}/login?error=auth&detail=code_exchange`,
    );
  }

  // 이메일 인증 링크 (token_hash 방식)
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        return NextResponse.redirect(`${origin}${next}`);
      }
      return NextResponse.redirect(`${origin}/login?verified=1`);
    }
    console.error("auth callback otp:", error.message);
    return NextResponse.redirect(
      `${origin}/login?error=auth&detail=otp_verify`,
    );
  }

  return NextResponse.redirect(`${origin}/login?error=auth&detail=missing_params`);
}
