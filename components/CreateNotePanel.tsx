
"use client";

import { useState } from "react";
import { Note } from "@/types/note";
import NoteForm from "./NoteForm";
import NoteCard from "./NoteCard";
import EmptyState from "./EmptyState";
import ConfirmationMessage from "./ConfirmationMessage";

interface CreateNotePanelProps {
  tags: string[];
}

export default function CreateNotePanel({
  tags,
}: CreateNotePanelProps) {

  const [createdNotes, setCreatedNotes] = useState<Note[]>([]);
  const [successMessage, setSuccessMessage] = useState("");

  // Create a new note after successful validation.
  function handleCreateNote(
    title: string,
    content: string,
    tag: string
  ) {
    const newNote: Note = {
      id: Date.now(),
      title: title.trim(),
      content: content.trim(),
      tag,
      date: new Date().toISOString().slice(0, 10),
    };

    // Functional update uses the latest available state.
    setCreatedNotes((previousNotes) => [
      newNote,
      ...previousNotes,
    ]);

    setSuccessMessage(
      `Note "${title}" was created successfully!`
    );
  }

  // Delete a note after receiving user confirmation.
  function handleDeleteNote(id: number) {

    const selectedNote = createdNotes.find(
      (note) => note.id === id
    );

    if (!selectedNote) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${selectedNote.title}"?`
    );

    // Do not delete if the user selects Cancel.
    if (!confirmed) {
      return;
    }

    setCreatedNotes((previousNotes) =>
      previousNotes.filter((note) => note.id !== id)
    );

    setSuccessMessage(
      `Note "${selectedNote.title}" was deleted successfully.`
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">

      {/* Note creation form */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

        <div className={successMessage ? "mb-5" : ""}>
          <ConfirmationMessage message={successMessage} />
        </div>

        <NoteForm
          tags={tags}
          submitLabel="Create Note"
          onSubmit={handleCreateNote}
        />
      </div>

      {/* Display newly created notes */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Notes created this session ({createdNotes.length})
        </h2>

        {createdNotes.length === 0 ? (
          <EmptyState
            title="No new notes yet"
            message="Create your first note using the form. Your notes will appear here."
          />
        ) : (
          <div className="grid gap-4">
            {createdNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={handleDeleteNote}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}