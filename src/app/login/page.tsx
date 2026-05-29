import { LoginForm } from "@/components/auth/LoginForm";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "로그인 | 책어플",
  description: "독서 변화 기록을 시작하세요",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-gradient-to-b from-stone-50 to-stone-100 px-4 py-12">
      <div className="mb-8 text-center">
        <Link href="/" className="text-sm text-stone-500 hover:text-stone-700">
          ← 홈
        </Link>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900">
          책어플
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          읽은 책이 나를 어떻게 바꿨는지 기록해 보세요
        </p>
      </div>

      <div className="w-full max-w-sm rounded-2xl border border-stone-200/80 bg-white p-8 shadow-sm">
        <Suspense fallback={<p className="text-center text-sm text-stone-500">불러오는 중…</p>}>
          <LoginForm />
        </Suspense>
      </div>

      <p className="mt-8 max-w-xs text-center text-xs text-stone-500">
        로그인하면 독서 기록이 안전하게 계정에 저장됩니다.
      </p>
    </div>
  );
}
