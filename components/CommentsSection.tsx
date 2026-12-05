"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { addCommentAction } from "@/lib/actions/notes";
import Button from "./Button";

export interface CommentView {
  id: string;
  content: string;
  authorName: string;
  date: string;
}

interface CommentsSectionProps {
  noteId: string;
  comments: CommentView[];
  canComment: boolean; // true for any logged-in user
}

export default function CommentsSection({ noteId, comments, canComment }: CommentsSectionProps) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData();
    formData.set("content", content);

    startTransition(async () => {
      const result = await addCommentAction(noteId, formData);
      if (result.error) {
        setError(result.error);
      } else {
        setContent("");
        router.refresh();
      }
    });
  }

  return (
    <div className="mt-8 border-t border-slate-200 pt-6">
      <h2 className="text-lg font-semibold text-slate-800">Comments ({comments.length})</h2>

      <div className="mt-4 space-y-4">
        {comments.length === 0 && <p className="text-sm text-slate-500">No comments yet.</p>}
        {comments.map((comment) => (
          <div key={comment.id} className="rounded-lg bg-slate-50 p-3">
            <p className="text-sm text-slate-700">{comment.content}</p>
            <p className="mt-1 text-xs text-slate-400">
              {comment.authorName} · {comment.date}
            </p>
          </div>
        ))}
      </div>

      {canComment ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={3}
            placeholder="Write a comment..."
              maxLength={500}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Posting..." : "Post comment"}
          </Button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-slate-500">
          <Link href="/login" className="font-medium text-blue-600 hover:underline">
            Log in
          </Link>{" "}
          to leave a comment.
        </p>
      )}
    </div>
  );
}
