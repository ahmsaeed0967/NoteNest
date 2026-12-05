"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { NoteView } from "@/types/note";
import NoteForm from "./NoteForm";
import Button from "./Button";
import ConfirmationMessage from "./ConfirmationMessage";
import { updateNoteAction } from "@/lib/actions/notes";

interface EditableNoteProps {
  note: NoteView;
  tags: string[];
}

export default function EditableNote({ note, tags }: EditableNoteProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSave(title: string, content: string, tag: string, imageUrl: string) {
    setError("");
    const formData = new FormData();
    formData.set("title", title);
    formData.set("content", content);
    formData.set("tag", tag);
    formData.set("imageUrl", imageUrl);

    startTransition(async () => {
      const result = await updateNoteAction(note.id, formData);
      if (result.error) {
        setError(result.error);
      } else {
        setIsEditing(false);
        setMessage(
          note.status === "PUBLISHED"
            ? "Note updated! It has been sent back to a curator for review."
            : "Note updated successfully!"
        );
        router.refresh();
      }
    });
  }

  if (isEditing) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-800">Edit Note</h1>
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        <NoteForm
          tags={tags}
          submitLabel={isPending ? "Saving..." : "Save Changes"}
          initialNote={note}
          onSubmit={handleSave}
        />
        <div className="mt-3">
          <Button variant="secondary" onClick={() => setIsEditing(false)}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {message && (
        <div className="mb-5">
          <ConfirmationMessage message={message} />
        </div>
      )}
      <Button onClick={() => setIsEditing(true)}>Edit Note</Button>
    </>
  );
}
