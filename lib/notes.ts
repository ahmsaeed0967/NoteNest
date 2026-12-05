import "server-only";
import { prisma } from "@/lib/prisma";
import { NoteView } from "@/types/note";
import { Prisma } from "@prisma/client";

// The shape we always fetch a note in: with its author's name, its tags,
// and a count of favourites. Reused by every query in this file so the
// mapping function below always receives the same shape.
export const noteWithRelations = Prisma.validator<Prisma.NoteDefaultArgs>()({
  include: {
    author: { select: { id: true, name: true } },
    tags: { select: { id: true, name: true, color: true } },
    _count: { select: { favorites: true } },
  },
});

type NoteWithRelations = Prisma.NoteGetPayload<typeof noteWithRelations>;

// Turns a raw Prisma note into the plain NoteView shape our components use.
// currentUserId is used only to compute isFavorite; it does not affect
// authorization (that happens separately, see lib/dal.ts).
export function toNoteView(
  note: NoteWithRelations,
  favoriteNoteIds: Set<string>
): NoteView {
  return {
    id: note.id,
    title: note.title,
    content: note.content,
    imageUrl: note.imageUrl,
    status: note.status,
    date: note.createdAt.toISOString().slice(0, 10),
    authorId: note.authorId,
    authorName: note.author.name,
    tag: note.tags[0]?.name ?? "Personal",
    favoritesCount: note._count.favorites,
    isFavorite: favoriteNoteIds.has(note.id),
  };
}

// Builds the set of note ids the given user has favourited, in a single
// query, so pages that render many notes don't run one query per card.
export async function getFavoriteNoteIds(userId: string | null): Promise<Set<string>> {
  if (!userId) return new Set();
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    select: { noteId: true },
  });
  return new Set(favorites.map((favorite) => favorite.noteId));
}

export async function getAllTags() {
  return prisma.tag.findMany({ orderBy: { name: "asc" } });
}
