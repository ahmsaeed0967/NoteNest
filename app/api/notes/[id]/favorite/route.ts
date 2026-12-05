import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { Errors } from "@/lib/api";
import { NoteStatus } from "@prisma/client";

type Params = { params: Promise<{ id: string }> };

// POST /api/notes/[id]/favorite — toggle the current user's favorite on a
// published note. Any logged-in user may favorite any published note (not
// just their own), which is what makes this a genuine many-to-many.
export async function POST(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();

  let note;
  try {
    note = await prisma.note.findUnique({ where: { id } });
  } catch {
    return Errors.notFound("Note");
  }
  if (!note) return Errors.notFound("Note");
  if (note.status !== NoteStatus.PUBLISHED) return Errors.badRequest("Only published notes can be favorited.");

  const existing = await prisma.favorite.findUnique({
    where: { userId_noteId: { userId: user.id, noteId: id } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ data: { favorited: false } });
  }

  await prisma.favorite.create({ data: { userId: user.id, noteId: id } });
  return NextResponse.json({ data: { favorited: true } }, { status: 201 });
}
