import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { noteWithRelations, toNoteView, getFavoriteNoteIds, getAllTags } from "@/lib/notes";
import { tagColours } from "@/data/notes";
import { NoteStatus, Role } from "@prisma/client";
import Button from "@/components/Button";
import FavoriteButton from "@/components/FavoriteButton";
import SubmitForReviewButton from "@/components/SubmitForReviewButton";
import EditableNote from "@/components/EditableNote";
import DeleteNoteButton from "@/components/DeleteNoteButton";
import CommentsSection from "@/components/CommentsSection";

interface NotePageProps {
  params: Promise<{ id: string }>;
}

async function loadNote(id: string) {
  try {
    return await prisma.note.findUnique({ where: { id }, ...noteWithRelations });
  } catch {
    // An id that is not a valid MongoDB ObjectId throws instead of returning null.
    return null;
  }
}

export async function generateMetadata({ params }: NotePageProps): Promise<Metadata> {
  const { id } = await params;
  const note = await loadNote(id);

  if (!note) {
    return { title: "Note not found | NoteNest", description: "This note does not exist." };
  }

  return {
    title: `${note.title} | NoteNest`,
    description: note.content.slice(0, 150),
  };
}

const STATUS_LABEL: Record<NoteStatus, string> = {
  PRIVATE: "Private",
  PENDING_REVIEW: "Pending review",
  PUBLISHED: "Published",
  REJECTED: "Rejected",
};

// Server Component: reads the id from the URL, loads the note from MongoDB
// and enforces who may see it before rendering anything.
export default async function NotePage({ params }: NotePageProps) {
  const { id } = await params;
  const note = await loadNote(id);
  if (!note) {
    notFound();
  }

  const user = await getSessionUser();
  const isOwner = user?.id === note.authorId;
  const isStaff = user?.role === Role.ADMIN || user?.role === Role.CURATOR;

  // Ownership check: only the author, an admin/curator, or the public (for a
  // PUBLISHED note) may view it. Everyone else gets the same 404 an unknown
  // id would give, so a guessed id never leaks whether a private note exists.
  const canView = note.status === NoteStatus.PUBLISHED || isOwner || isStaff;
  if (!canView) {
    notFound();
  }

  const [favoriteNoteIds, tags, comments] = await Promise.all([
    getFavoriteNoteIds(user?.id ?? null),
    getAllTags(),
    note.status === NoteStatus.PUBLISHED
      ? prisma.comment.findMany({
          where: { noteId: note.id },
          orderBy: { createdAt: "asc" },
          include: { author: { select: { name: true } } },
        })
      : Promise.resolve([]),
  ]);

  const noteView = toNoteView(note, favoriteNoteIds);

  return (
    <div className="mx-auto max-w-3xl">
      <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
        {note.imageUrl && (
          <div className="relative mb-6 h-64 w-full overflow-hidden rounded-lg">
            <Image
              src={note.imageUrl}
              alt={`Picture for the note: ${note.title}`}
              fill
              className="object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className={`rounded-full px-3 py-1 font-medium ${tagColours[noteView.tag]}`}>
            {noteView.tag}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
            {STATUS_LABEL[note.status]}
          </span>
          <span className="text-slate-400">
            {noteView.date} · by {noteView.authorName}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-800 sm:text-3xl">{note.title}</h1>
        <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">{note.content}</p>

        {note.status === NoteStatus.REJECTED && note.curatorNote && isOwner && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            A curator rejected this note: {note.curatorNote}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {note.status === NoteStatus.PUBLISHED && user && (
            <FavoriteButton noteId={note.id} initialIsFavorite={noteView.isFavorite} />
          )}

          {isOwner && (note.status === NoteStatus.PRIVATE || note.status === NoteStatus.REJECTED) && (
            <SubmitForReviewButton noteId={note.id} />
          )}

          {(isOwner || user?.role === Role.ADMIN) && <DeleteNoteButton noteId={note.id} redirectTo="/dashboard" />}

          <Button href={isOwner ? "/dashboard" : "/explore"} variant="secondary">
            ← Back
          </Button>
        </div>

        {(isOwner || user?.role === Role.ADMIN) && (
          <div className="mt-4">
            <EditableNote note={noteView} tags={tags.map((tag) => tag.name)} />
          </div>
        )}

        {note.status === NoteStatus.PUBLISHED && (
          <CommentsSection
            noteId={note.id}
            canComment={Boolean(user)}
            comments={comments.map((comment) => ({
              id: comment.id,
              content: comment.content,
              authorName: comment.author.name,
              date: comment.createdAt.toISOString().slice(0, 10),
            }))}
          />
        )}
      </article>
    </div>
  );
}
