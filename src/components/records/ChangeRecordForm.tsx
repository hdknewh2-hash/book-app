"use client";

import { createChangeEntry } from "@/app/actions/change-entries";
import { BookSearchPicker } from "@/components/books/BookSearchPicker";
import { useState, useTransition } from "react";

export function ChangeRecordForm() {
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await createChangeEntry({
        book_title: bookTitle || String(form.get("book_title") ?? ""),
        book_author: bookAuthor || String(form.get("book_author") ?? ""),
        impression_quote: String(form.get("impression_quote") ?? ""),
        why_resonated: String(form.get("why_resonated") ?? ""),
        action_one: String(form.get("action_one") ?? ""),
        expected_change: String(form.get("expected_change") ?? ""),
      });
      if (!result.ok) {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <legend className="px-1 text-sm font-semibold text-stone-800">책</legend>
        <BookSearchPicker
          titleValue={bookTitle}
          authorValue={bookAuthor}
          onTitleChange={setBookTitle}
          onAuthorChange={setBookAuthor}
          onSelect={({ title, author }) => {
            setBookTitle(title);
            setBookAuthor(author);
          }}
        />
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-5">
        <legend className="px-1 text-sm font-semibold text-emerald-900">변화 기록</legend>
        <div>
          <label htmlFor="impression_quote" className="mb-1 block text-sm font-medium text-stone-700">
            인상 문장 <span className="text-red-500">*</span>
          </label>
          <textarea
            id="impression_quote"
            name="impression_quote"
            required
            rows={3}
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-y"
            placeholder="긍정적으로 바뀌게 만든 문장, 글귀"
          />
        </div>
        <div>
          <label htmlFor="why_resonated" className="mb-1 block text-sm font-medium text-stone-700">
            왜 와닿았는지
          </label>
          <textarea
            id="why_resonated"
            name="why_resonated"
            rows={2}
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-y"
            placeholder="그때의 나와 연결된 이유"
          />
        </div>
        <div>
          <label htmlFor="action_one" className="mb-1 block text-sm font-medium text-stone-700">
            실행할 행동 1개
          </label>
          <input
            id="action_one"
            name="action_one"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            placeholder="이번 주에 할 작은 한 가지"
          />
        </div>
        <div>
          <label htmlFor="expected_change" className="mb-1 block text-sm font-medium text-stone-700">
            기대하는 변화
          </label>
          <input
            id="expected_change"
            name="expected_change"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            placeholder="7일 뒤 어떤 나가 되었으면 좋을지"
          />
        </div>
      </fieldset>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {pending ? "저장 중…" : "기록 저장 (7일 후 회고 예정)"}
      </button>
    </form>
  );
}
