import { searchBooks } from "@/lib/books/search";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return NextResponse.json({
      results: [],
      provider: "none",
      message: "2글자 이상 입력해 주세요.",
    });
  }

  if (q.length > 100) {
    return NextResponse.json({ error: "검색어가 너무 깁니다." }, { status: 400 });
  }

  const hasKey =
    Boolean(process.env.KAKAO_REST_API_KEY) ||
    Boolean(process.env.GOOGLE_BOOKS_API_KEY);

  if (!hasKey) {
    return NextResponse.json(
      {
        results: [],
        provider: "none",
        message:
          "책 검색 API 키가 없습니다. .env.local에 KAKAO_REST_API_KEY 또는 GOOGLE_BOOKS_API_KEY를 추가하세요.",
      },
      { status: 503 },
    );
  }

  const { results, provider } = await searchBooks(q);

  return NextResponse.json({
    results,
    provider,
    message: results.length === 0 ? "검색 결과가 없습니다." : undefined,
  });
}
