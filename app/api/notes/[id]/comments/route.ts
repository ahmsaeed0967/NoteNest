import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { commentSchema } from "@/lib/validations";
import { Errors } from "@/lib/api";
import { NoteStatus, Role } from "@prisma/client";

type Params = { params: Promise<{ id: string }> };

async function loadNote(id: string) {
  try {
    return await prisma.note.findUnique({ where: { id } });
  } catch {
    return null;
  }
}

// GET /api/notes/[id]/comments — public for published notes, otherwise
// restricted to the owner/staff (same visibility rule as the note itself).
export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const note = await loadNote(id);
  if (!note) return Errors.notFound("Note");

  const user = await getSessionUser();
  const isOwner = user?.id === note.authorId;
  const isStaff = user?.role === Role.ADMIN || user?.role === Role.CURATOR;
  if (note.status !== NoteStatus.PUBLISHED && !isOwner && !isStaff) {
    return Errors.notFound("Note");
  }

  const comments = await prisma.comment.findMany({
    where: { noteId: id },
    orderBy: { createdAt: "asc" },
    include: { author: { select: { name: true } } },
  });

  return NextResponse.json({
    data: comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      authorName: comment.author.name,
      date: comment.createdAt.toISOString(),
    })),
  });
}

// POST /api/notes/[id]/comments — any logged-in user may comment on a
// published note.
export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();

  const note = await loadNote(id);
  if (!note) return Errors.notFound("Note");
  if (note.status !== NoteStatus.PUBLISHED) return Errors.badRequest("Only published notes can be commented on.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Errors.badRequest("Request body must be valid JSON.");
  }

  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) {
    return Errors.badRequest(parsed.error.issues[0]?.message ?? "Invalid comment.");
  }

  const comment = await prisma.comment.create({
    data: { content: parsed.data.content, authorId: user.id, noteId: id },
    include: { author: { select: { name: true } } },
  });

  return NextResponse.json(
    {
      data: {
        id: comment.id,
        content: comment.content,
        authorName: comment.author.name,
        date: comment.createdAt.toISOString(),
      },
    },
    { status: 201 },
  );
}
