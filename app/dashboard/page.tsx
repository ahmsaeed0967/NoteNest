import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { noteWithRelations, toNoteView, getFavoriteNoteIds } from "@/lib/notes";
import Button from "@/components/Button";
import NoteCard from "@/components/NoteCard";
import EmptyState from "@/components/EmptyState";
import AssistantPanel from "@/components/AssistantPanel";

export const metadata: Metadata = {
  title: "My Dashboard | NoteNest",
  description: "Your own notes, their review status, and the notes you have favourited.",
};

// Server Component, protected both by proxy.ts (optimistic) and requireUser()
// (the real check). A user can only ever see their OWN notes here — never
// another user's private notes, even if they guess a different user id.
export default async function DashboardPage() {
  const user = await requireUser();

  const [ownNotesRaw, favoriteNoteIds] = await Promise.all([
    prisma.note.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: "desc" },
      ...noteWithRelations,
    }),
    getFavoriteNoteIds(user.id),
  ]);

  const favoriteNotesRaw =
    favoriteNoteIds.size > 0
      ? await prisma.note.findMany({
          where: { id: { in: [...favoriteNoteIds] } },
          orderBy: { createdAt: "desc" },
          ...noteWithRelations,
        })
      : [];

  const ownNotes = ownNotesRaw.map((note) => toNoteView(note, favoriteNoteIds));
  const favoriteNotes = favoriteNotesRaw.map((note) => toNoteView(note, favoriteNoteIds));

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Notes</h1>
            <p className="mt-1 text-slate-600">
              Welcome back, {user.name}. These notes are private until you submit them for review.
            </p>
          </div>
          <Button href="/create">+ Create a Note</Button>
        </div>

        <AssistantPanel />

        {ownNotes.length === 0 ? (
          <EmptyState title="No notes yet" message="Create your first note to see it here." />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ownNotes.map((note) => (
              <NoteCard key={note.id} note={note} href={`/notes/${note.id}`} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-bold text-slate-900">My Favourites</h2>
        {favoriteNotes.length === 0 ? (
          <EmptyState
            title="No favourites yet"
            message="Star a published note on the Explore page to see it here."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteNotes.map((note) => (
              <NoteCard key={note.id} note={note} href={`/notes/${note.id}`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
