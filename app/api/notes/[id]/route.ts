import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { noteSchema } from "@/lib/validations";
import { noteWithRelations, toNoteView, getFavoriteNoteIds } from "@/lib/notes";
import { Errors } from "@/lib/api";
import { NoteStatus, Role } from "@prisma/client";

type Params = { params: Promise<{ id: string }> };

async function loadNote(id: string) {
  try {
    return await prisma.note.findUnique({ where: { id }, ...noteWithRelations });
  } catch {
    return null;
  }
}

// GET /api/notes/[id] — same visibility rule as the detail page: anyone can
// see a PUBLISHED note, only the owner/CURATOR/ADMIN can see other statuses.
// A private note the caller may not see 404s exactly like a missing id, so
// guessing ids leaks nothing.
export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const note = await loadNote(id);
  if (!note) return Errors.notFound("Note");

  const user = await getSessionUser();
  const isOwner = user?.id === note.authorId;
  const isStaff = user?.role === Role.ADMIN || user?.role === Role.CURATOR;
  const canView = note.status === NoteStatus.PUBLISHED || isOwner || isStaff;
  if (!canView) return Errors.notFound("Note");

  const favoriteNoteIds = await getFavoriteNoteIds(user?.id ?? null);
  return NextResponse.json({ data: toNoteView(note, favoriteNoteIds) });
}

// PUT /api/notes/[id] — owner or ADMIN only.
export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();

  const note = await loadNote(id);
  if (!note) return Errors.notFound("Note");
  if (note.authorId !== user.id && user.role !== Role.ADMIN) return Errors.forbidden();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Errors.badRequest("Request body must be valid JSON.");
  }

  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return Errors.badRequest(parsed.error.issues[0]?.message ?? "Invalid note.");
  }

  const tag = await prisma.tag.findFirst({ where: { name: parsed.data.tagNames[0] } });
  if (!tag) return Errors.badRequest("Unknown tag.");

  const updated = await prisma.note.update({
    where: { id },
    data: {
      title: parsed.data.title,
      content: parsed.data.content,
      imageUrl: parsed.data.imageUrl || null,
      tagIds: [tag.id],
      // If the author edits a PUBLISHED note, a CURATOR must check it again.
      ...(note.status === NoteStatus.PUBLISHED && user.role !== Role.ADMIN
        ? { status: NoteStatus.PENDING_REVIEW, curatorNote: null }
        : {}),
    },
    ...noteWithRelations,
  });

  const favoriteNoteIds = await getFavoriteNoteIds(user.id);
  return NextResponse.json({ data: toNoteView(updated, favoriteNoteIds) });
}

// DELETE /api/notes/[id] — owner or ADMIN only. Mongo has no cascading
// deletes, so favorites/comments pointing at this note are removed first.
export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();

  const note = await loadNote(id);
  if (!note) return Errors.notFound("Note");
  if (note.authorId !== user.id && user.role !== Role.ADMIN) return Errors.forbidden();

  await prisma.favorite.deleteMany({ where: { noteId: id } });
  await prisma.comment.deleteMany({ where: { noteId: id } });
  await prisma.note.delete({ where: { id } });

  return NextResponse.json({ data: { id } });
}
