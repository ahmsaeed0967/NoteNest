"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { NoteStatus } from "@prisma/client";
import { deleteAnyNoteAction } from "@/lib/actions/admin";
import Button from "./Button";

interface AdminNoteRowProps {
  noteId: string;
  title: string;
  authorName: string;
  status: NoteStatus;
}

export default function AdminNoteRow({ noteId, title, authorName, status }: AdminNoteRowProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    startTransition(async () => {
      await deleteAnyNoteAction(noteId);
      router.refresh();
    });
  }

  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-4 py-3">
        <Link href={`/notes/${noteId}`} className="font-medium text-blue-600 hover:underline">
          {title}
        </Link>
      </td>
      <td className="px-4 py-3 text-slate-500">{authorName}</td>
      <td className="px-4 py-3 text-slate-500">{status}</td>
      <td className="px-4 py-3">
        <Button variant="danger" onClick={handleDelete} disabled={isPending}>
          Delete
        </Button>
      </td>
    </tr>
  );
}
