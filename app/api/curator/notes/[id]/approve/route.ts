import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { Errors } from "@/lib/api";
import { NoteStatus, Role } from "@prisma/client";

type Params = { params: Promise<{ id: string }> };

// POST /api/curator/notes/[id]/approve — CURATOR/ADMIN only, moves a
// PENDING_REVIEW note to PUBLISHED.
export async function POST(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();
  if (user.role !== Role.CURATOR && user.role !== Role.ADMIN) return Errors.forbidden();

  let note;
  try {
    note = await prisma.note.findUnique({ where: { id } });
  } catch {
    return Errors.notFound("Note");
  }
  if (!note) return Errors.notFound("Note");
  if (note.status !== NoteStatus.PENDING_REVIEW) {
    return Errors.badRequest("Only notes pending review can be approved.");
  }

  const updated = await prisma.note.update({
    where: { id },
    data: { status: NoteStatus.PUBLISHED, curatorId: user.id, curatorNote: null },
  });

  return NextResponse.json({ data: { id: updated.id, status: updated.status } });
}
