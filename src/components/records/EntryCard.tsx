"use client";

import { completeCheckin } from "@/app/actions/change-entries";
import type { ChangeEntry } from "@/types/change-entry";
import { useState, useTransition } from "react";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function EntryCard({ entry }: { entry: ChangeEntry }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const needsCheckin =
    entry.checkin_due_at &&
    !entry.checkin_done_at &&
    new Date(entry.checkin_due_at) <= new Date();

  function handleCheckin() {
    setError(null);
    startTransition(async () => {
      const result = await completeCheckin(entry.id, note);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <header className="border-b border-stone-100 pb-3">
        <h2 className="font-semibold text-stone-900">{entry.book_title}</h2>
        {entry.book_author && (
          <p className="text-sm text-stone-500">{entry.book_author}</p>
        )}
        <time className="mt-1 block text-xs text-stone-400">
          {formatDate(entry.created_at)}
        </time>
      </header>

      <blockquote className="mt-4 border-l-4 border-emerald-600 pl-3 text-stone-800 italic">
        {entry.impression_quote}
      </blockquote>

      {entry.why_resonated && (
        <p className="mt-3 text-sm text-stone-600">
          <span className="font-medium text-stone-700">와닿은 이유:</span>{" "}
          {entry.why_resonated}
        </p>
      )}
      {entry.action_one && (
        <p className="mt-2 text-sm text-stone-600">
          <span className="font-medium text-stone-700">행동:</span> {entry.action_one}
        </p>
      )}
      {entry.expected_change && (
        <p className="mt-2 text-sm text-stone-600">
          <span className="font-medium text-stone-700">기대 변화:</span>{" "}
          {entry.expected_change}
        </p>
      )}

      {entry.checkin_done_at ? (
        <div className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          <span className="font-medium">7일 회고 완료</span>
          {entry.checkin_note && <p className="mt-1">{entry.checkin_note}</p>}
        </div>
      ) : needsCheckin ? (
        <div className="mt-4 space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-sm font-medium text-amber-900">7일 회고할 시간이에요</p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="실천했나요? 무엇이 바뀌었나요?"
            className="w-full rounded border border-amber-200 px-2 py-1.5 text-sm outline-none focus:border-amber-400"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="button"
            onClick={handleCheckin}
            disabled={pending}
            className="rounded bg-amber-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 disabled:opacity-60"
          >
            {pending ? "저장 중…" : "회고 저장"}
          </button>
        </div>
      ) : entry.checkin_due_at ? (
        <p className="mt-3 text-xs text-stone-400">
          회고 예정: {formatDate(entry.checkin_due_at)}
        </p>
      ) : null}
    </article>
  );
}
