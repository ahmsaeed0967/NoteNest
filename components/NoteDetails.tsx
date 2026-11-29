
"use client";

import { useState } from "react";
import Image from "next/image";
import { Note } from "@/types/note";
import { tagColours } from "@/data/notes";
import NoteForm from "./NoteForm";
import Button from "./Button";
import ConfirmationMessage from "./ConfirmationMessage";

interface NoteDetailsProps {
  note: Note;
  tags: string[];
}

export default function NoteDetails({
  note,
  tags,
}: NoteDetailsProps) {

  const [currentNote, setCurrentNote] = useState(note);
  const [isEditing, setIsEditing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] =
    useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");

  // Save the updated note.
  function handleSaveNote(
    title: string,
    content: string,
    tag: string
  ) {

    setCurrentNote((previousNote) => ({
      ...previousNote,
      title: title.trim(),
      content: content.trim(),
      tag,
    }));

    setHasUnsavedChanges(false);
    setIsEditing(false);

    setSuccessMessage(
      "Note updated successfully!"
    );
  }

  // Enter edit mode.
  function handleStartEditing() {
    setSuccessMessage("");
    setHasUnsavedChanges(false);
    setIsEditing(true);
  }

  // Cancel editing without accidentally losing changes.
  function handleCancelEditing() {

    if (hasUnsavedChanges) {

      const confirmed = window.confirm(
        "You have unsaved changes. Are you sure you want to discard them?"
      );

      if (!confirmed) {
        return;
      }
    }

    setHasUnsavedChanges(false);
    setIsEditing(false);
  }

  // Editing view.
  if (isEditing) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">

        <div className="mb-6">

          <h1 className="text-2xl font-bold text-slate-800">
            Edit Note
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update your note and save your changes.
          </p>

          {hasUnsavedChanges && (
            <p
              role="status"
              className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700"
            >
              You have unsaved changes.
            </p>
          )}

        </div>

        <NoteForm
          tags={tags}
          submitLabel="Save Changes"
          initialNote={currentNote}
          onSubmit={handleSaveNote}
          onDirtyChange={setHasUnsavedChanges}
        />

        <div className="mt-3">
          <Button
            variant="secondary"
            onClick={handleCancelEditing}
          >
            Cancel
          </Button>
        </div>

      </div>
    );
  }

  // Normal note details view.
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">

      <div className={successMessage ? "mb-5" : ""}>
        <ConfirmationMessage message={successMessage} />
      </div>

      {/* Display the note's image when available. */}
      {currentNote.image && (
        <Image
          src={currentNote.image}
          alt={`Picture for the note: ${currentNote.title}`}
          width={800}
          height={400}
          className="mb-6 h-auto w-full rounded-lg"
        />
      )}

      {/* Note information */}
      <div className="flex flex-wrap items-center gap-3 text-sm">

        <span
          className={`rounded-full px-3 py-1 font-medium ${
            tagColours[currentNote.tag] ??
            "bg-slate-100 text-slate-700"
          }`}
        >
          {currentNote.tag}
        </span>

        <span className="text-slate-400">
          {currentNote.date}
        </span>

      </div>

      {/* Note title and content */}
      <h1 className="mt-4 break-words text-2xl font-bold text-slate-800 sm:text-3xl">
        {currentNote.title}
      </h1>

      <p className="mt-4 whitespace-pre-wrap break-words leading-7 text-slate-600">
        {currentNote.content}
      </p>

      {/* Available actions */}
      <div className="mt-8 flex flex-wrap gap-3">

        <Button onClick={handleStartEditing}>
          Edit Note
        </Button>

        <Button href="/notes" variant="secondary">
          ← Back to all notes
        </Button>

      </div>
    </article>
  );
}