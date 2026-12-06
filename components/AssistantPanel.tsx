"use client";

import { useState, useTransition } from "react";
import { askAssistantAction } from "@/lib/actions/assistant";
import Button from "./Button";
import AiAnswer from "./AiAnswer";

// Client Component: a small chat-style box that asks a question and shows
// one answer at a time, generated only from the current user's own notes.
export default function AssistantPanel() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleAsk(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await askAssistantAction(question);
      if (result.error) {
        setError(result.error);
        setAnswer(null);
      } else {
        setAnswer(result.answer ?? null);
      }
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-slate-900">Ask about your notes</h2>
      <p className="mt-1 text-sm text-slate-500">
        The assistant answers using only the notes you&apos;ve written.
      </p>

      <form onSubmit={handleAsk} className="mt-4 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="e.g. What did I write about groceries?"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        <Button type="submit" disabled={isPending || question.trim().length < 3}>
          {isPending ? "Thinking…" : "Ask"}
        </Button>
      </form>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {answer && (
        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <AiAnswer text={answer} />
        </div>
      )}
    </div>
  );
}
