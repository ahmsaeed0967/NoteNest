"use client";

// This is a Client Component because it uses useState for the success/error
// message and useTransition while the Server Action is running.

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import NoteForm from "./NoteForm";
import ConfirmationMessage from "./ConfirmationMessage";
import { createNoteAction } from "@/lib/actions/notes";

interface CreateNotePanelProps {
  tags: string[];
}

export default function CreateNotePanel({ tags }: CreateNotePanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleCreateNote(title: string, content: string, tag: string, imageUrl: string) {
    setError("");
    setMessage("");

    const formData = new FormData();
    formData.set("title", title);
    formData.set("content", content);
    formData.set("tag", tag);
    formData.set("imageUrl", imageUrl);

    startTransition(async () => {
      const result = await createNoteAction(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setMessage(`Note "${title}" was created successfully! It is private until you submit it for review.`);
        router.refresh();
      }
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      {message && (
        <div className="mb-5">
          <ConfirmationMessage message={message} />
        </div>
      )}
      {error && <p className="mb-5 text-sm text-red-600">{error}</p>}
      <NoteForm
        tags={tags}
        submitLabel={isPending ? "Creating..." : "Create Note"}
        onSubmit={handleCreateNote}
      />
    </div>
  );
}
