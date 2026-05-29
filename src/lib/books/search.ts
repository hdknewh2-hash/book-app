import type { BookSearchResult } from "@/types/book";

function cleanTitle(raw: string) {
  return raw.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export async function searchKakaoBooks(
  query: string,
  apiKey: string,
): Promise<BookSearchResult[]> {
  const url = new URL("https://dapi.kakao.com/v3/search/book");
  url.searchParams.set("query", query);
  url.searchParams.set("size", "10");

  const res = await fetch(url.toString(), {
    headers: { Authorization: `KakaoAK ${apiKey}` },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`Kakao API ${res.status}`);
  }

  const data = (await res.json()) as {
    documents?: Array<{
      title?: string;
      authors?: string[];
      publisher?: string;
      thumbnail?: string;
      isbn?: string;
    }>;
  };

  return (data.documents ?? []).map((doc, i) => ({
    id: `kakao-${i}-${doc.isbn ?? doc.title}`,
    title: cleanTitle(doc.title ?? ""),
    authors: (doc.authors ?? []).join(", "),
    publisher: doc.publisher,
    thumbnail: doc.thumbnail,
    isbn: doc.isbn?.split(" ")[0],
    source: "kakao" as const,
  }));
}

export async function searchGoogleBooks(
  query: string,
  apiKey: string,
): Promise<BookSearchResult[]> {
  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", "10");
  url.searchParams.set("langRestrict", "ko");
  url.searchParams.set("key", apiKey);

  const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`Google Books API ${res.status}`);
  }

  const data = (await res.json()) as {
    items?: Array<{
      id?: string;
      volumeInfo?: {
        title?: string;
        authors?: string[];
        publisher?: string;
        imageLinks?: { thumbnail?: string };
        industryIdentifiers?: Array<{ type?: string; identifier?: string }>;
      };
    }>;
  };

  return (data.items ?? []).map((item) => {
    const v = item.volumeInfo ?? {};
    const isbn =
      v.industryIdentifiers?.find((x) => x.type === "ISBN_13")?.identifier ??
      v.industryIdentifiers?.[0]?.identifier;

    return {
      id: `google-${item.id ?? v.title}`,
      title: v.title ?? "",
      authors: (v.authors ?? []).join(", "),
      publisher: v.publisher,
      thumbnail: v.imageLinks?.thumbnail,
      isbn,
      source: "google" as const,
    };
  });
}

export async function searchBooks(query: string): Promise<{
  results: BookSearchResult[];
  provider: "kakao" | "google" | "none";
}> {
  const q = query.trim();
  if (q.length < 2) {
    return { results: [], provider: "none" };
  }

  const kakaoKey = process.env.KAKAO_REST_API_KEY;
  const googleKey = process.env.GOOGLE_BOOKS_API_KEY;

  if (kakaoKey) {
    try {
      const results = await searchKakaoBooks(q, kakaoKey);
      if (results.length > 0) {
        return { results, provider: "kakao" };
      }
    } catch (e) {
      console.error("Kakao book search:", e);
    }
  }

  if (googleKey) {
    try {
      const results = await searchGoogleBooks(q, googleKey);
      return { results, provider: "google" };
    } catch (e) {
      console.error("Google book search:", e);
    }
  }

  return { results: [], provider: "none" };
}
