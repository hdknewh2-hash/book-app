"use client";

import type { BookSearchResult } from "@/types/book";
import { useCallback, useEffect, useState } from "react";

type Props = {
  onSelect: (book: { title: string; author: string }) => void;
  titleValue: string;
  authorValue: string;
  onTitleChange: (v: string) => void;
  onAuthorChange: (v: string) => void;
};

export function BookSearchPicker({
  onSelect,
  titleValue,
  authorValue,
  onTitleChange,
  onAuthorChange,
}: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const runSearch = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      setHint(null);
      return;
    }

    setLoading(true);
    setHint(null);
    try {
      const res = await fetch(`/api/books/search?q=${encodeURIComponent(q.trim())}`);
      const data = await res.json();
      setResults(data.results ?? []);
      if (data.message) setHint(data.message);
      setOpen(true);
    } catch {
      setHint("검색 중 오류가 났습니다.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    const t = setTimeout(() => runSearch(query), 400);
    return () => clearTimeout(t);
  }, [query, runSearch]);

  function pick(book: BookSearchResult) {
    onSelect({ title: book.title, author: book.authors });
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="book_search" className="mb-1 block text-sm font-medium text-stone-700">
          책 검색
        </label>
        <input
          id="book_search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="제목이나 저자로 검색 (2글자 이상)"
          className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          autoComplete="off"
        />
        {loading && (
          <p className="mt-1 text-xs text-stone-500">검색 중…</p>
        )}
        {hint && !loading && (
          <p className="mt-1 text-xs text-amber-700">{hint}</p>
        )}
      </div>

      {open && results.length > 0 && (
        <ul className="max-h-56 overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-sm">
          {results.map((book) => (
            <li key={book.id}>
              <button
                type="button"
                onClick={() => pick(book)}
                className="flex w-full gap-3 px-3 py-2.5 text-left hover:bg-emerald-50"
              >
                {book.thumbnail ? (
                  <img
                    src={book.thumbnail}
                    alt=""
                    className="h-12 w-9 shrink-0 rounded object-cover bg-stone-100"
                  />
                ) : (
                  <div className="h-12 w-9 shrink-0 rounded bg-stone-100" />
                )}
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-stone-900 line-clamp-2">
                    {book.title}
                  </span>
                  <span className="block text-xs text-stone-500 truncate">
                    {[book.authors, book.publisher].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div>
        <label htmlFor="book_title" className="mb-1 block text-sm font-medium text-stone-700">
          제목 <span className="text-red-500">*</span>
        </label>
        <input
          id="book_title"
          name="book_title"
          required
          value={titleValue}
          onChange={(e) => onTitleChange(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
          placeholder="검색해서 고르거나 직접 입력"
        />
      </div>
      <div>
        <label htmlFor="book_author" className="mb-1 block text-sm font-medium text-stone-700">
          저자
        </label>
        <input
          id="book_author"
          name="book_author"
          value={authorValue}
          onChange={(e) => onAuthorChange(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
          placeholder="선택"
        />
      </div>
    </div>
  );
}
