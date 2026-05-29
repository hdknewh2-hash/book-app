import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-gradient-to-b from-emerald-50/80 to-stone-50 px-4 py-16">
      <main className="max-w-lg text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-emerald-800/80">
          독서 기반 변화 트래커
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-stone-900">
          책어플
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">
          인상 깊은 문장, 내 생각, 작은 실천까지.
          <br />
          읽은 책이 남긴 변화를 기록하세요.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex h-12 min-w-[160px] items-center justify-center rounded-lg bg-emerald-700 px-6 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            시작하기
          </Link>
          <Link
            href="/login"
            className="inline-flex h-12 min-w-[160px] items-center justify-center rounded-lg border border-stone-300 bg-white px-6 text-sm font-medium text-stone-800 hover:bg-stone-50"
          >
            로그인
          </Link>
        </div>
      </main>
    </div>
  );
}
