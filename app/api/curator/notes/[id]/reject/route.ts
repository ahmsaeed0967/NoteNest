import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { Errors } from "@/lib/api";
import { NoteStatus, Role } from "@prisma/client";

type Params = { params: Promise<{ id: string }> };

// POST /api/curator/notes/[id]/reject — CURATOR/ADMIN only, moves a
// PENDING_REVIEW note to REJECTED with a reason the author can see.
export async function POST(request: NextRequest, { params }: Params) {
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
    return Errors.badRequest("Only notes pending review can be rejected.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const reason = typeof (body as { reason?: unknown })?.reason === "string"
    ? (body as { reason: string }).reason.trim()
    : "";
  if (!reason) return Errors.badRequest("A rejection reason is required.");

  const updated = await prisma.note.update({
    where: { id },
    data: { status: NoteStatus.REJECTED, curatorId: user.id, curatorNote: reason },
  });

  return NextResponse.json({ data: { id: updated.id, status: updated.status } });
}
