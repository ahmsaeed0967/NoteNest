import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { noteWithRelations, toNoteView, getFavoriteNoteIds, getAllTags } from "@/lib/notes";
import { NoteStatus } from "@prisma/client";
import NotesExplorer from "@/components/NotesExplorer";

export const metadata: Metadata = {
  title: "Explore | NoteNest",
  description: "Browse public notes shared by the community, search by title or content, filter by tag and favourite the ones you like.",
};

// Public Server Component: anyone can see published notes, logged in or not.
// This is the "All Notes" listing from Assignment 3, now backed by MongoDB
// and scoped to notes the Curator has approved for the public Explore page.
export default async function ExplorePage() {
  const user = await getSessionUser();

  const [rawNotes, tags, favoriteNoteIds] = await Promise.all([
    prisma.note.findMany({
      where: { status: NoteStatus.PUBLISHED },
      orderBy: { createdAt: "desc" },
      ...noteWithRelations,
    }),
    getAllTags(),
    getFavoriteNoteIds(user?.id ?? null),
  ]);

  const notes = rawNotes.map((note) => toNoteView(note, favoriteNoteIds));

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Explore</h1>
      <p className="mt-2 mb-6 text-slate-600">
        Public notes shared by the community, approved by a NoteNest curator. Search, filter by
        tag and star the ones you like.
      </p>
      <NotesExplorer notes={notes} tags={tags.map((tag) => tag.name)} canFavourite={Boolean(user)} />
    </div>
  );
}
