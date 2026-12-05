"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { approveNoteAction, rejectNoteAction } from "@/lib/actions/curator";
import { tagColours } from "@/data/notes";
import Button from "./Button";

interface CuratorReviewCardProps {
  noteId: string;
  title: string;
  content: string;
  tag: string;
  authorName: string;
  authorEmail: string;
}

export default function CuratorReviewCard({
  noteId,
  title,
  content,
  tag,
  authorName,
  authorEmail,
}: CuratorReviewCardProps) {
  const router = useRouter();
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleApprove() {
    setError("");
    startTransition(async () => {
      const result = await approveNoteAction(noteId);
      if (result.error) setError(result.error);
      else router.refresh();
    });
  }

  function handleReject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData();
    formData.set("reason", reason);
    startTransition(async () => {
      const result = await rejectNoteAction(noteId, formData);
      if (result.error) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${tagColours[tag]}`}>{tag}</span>
        <span className="text-xs text-slate-400">
          {authorName} ({authorEmail})
        </span>
      </div>
      <h3 className="mt-3 text-lg font-semibold text-slate-800">{title}</h3>
      <p className="mt-2 line-clamp-3 text-sm text-slate-600">{content}</p>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {isRejecting ? (
        <form onSubmit={handleReject} className="mt-4 space-y-2">
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={2}
            placeholder="Reason for rejecting (shown to the author)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          <div className="flex gap-2">
            <Button variant="danger" type="submit" disabled={isPending}>
              Confirm reject
            </Button>
            <Button variant="secondary" onClick={() => setIsRejecting(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex gap-2">
          <Button onClick={handleApprove} disabled={isPending}>
            Approve
          </Button>
          <Button variant="danger" onClick={() => setIsRejecting(true)} disabled={isPending}>
            Reject
          </Button>
        </div>
      )}
    </div>
  );
}
