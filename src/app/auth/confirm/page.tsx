"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * 이메일 링크가 #access_token=... 형태로 올 때 (서버가 못 읽는 hash)
 */
export default function AuthConfirmPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "ok" | "fail">("loading");

  useEffect(() => {
    const supabase = createClient();

    async function run() {
      const hash = window.location.hash;
      if (hash && hash.includes("access_token")) {
        const { error } = await supabase.auth.getSession();
        if (!error) {
          setStatus("ok");
          router.replace("/library");
          router.refresh();
          return;
        }
      }

      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      if (code) {
        window.location.href = `/auth/callback?code=${encodeURIComponent(code)}`;
        return;
      }

      setStatus("fail");
    }

    run();
  }, [router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-full items-center justify-center p-8 text-stone-600">
        이메일 인증 처리 중…
      </div>
    );
  }

  if (status === "fail") {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <p className="text-stone-800">인증 링크를 처리하지 못했습니다.</p>
        <p className="mt-2 text-sm text-stone-500">
          이메일 인증은 완료됐을 수 있습니다. 아래에서 로그인을 시도해 보세요.
        </p>
        <Link
          href="/login?verified=1"
          className="mt-6 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
        >
          로그인 하러 가기
        </Link>
      </div>
    );
  }

  return null;
}
