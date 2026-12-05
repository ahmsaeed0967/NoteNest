"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteNoteAction } from "@/lib/actions/notes";
import Button from "./Button";

interface DeleteNoteButtonProps {
  noteId: string;
  redirectTo?: string; // where to go after deleting (e.g. back to the dashboard)
}

export default function DeleteNoteButton({ noteId, redirectTo }: DeleteNoteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    startTransition(async () => {
      await deleteNoteAction(noteId);
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <Button variant="danger" onClick={handleClick} disabled={isPending}>
      {isPending ? "Deleting..." : "Delete"}
    </Button>
  );
}
