import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { Errors } from "@/lib/api";
import { Role } from "@prisma/client";

type Params = { params: Promise<{ id: string }> };

const VALID_ROLES = new Set(Object.values(Role));

// PATCH /api/admin/users/[id] — ADMIN only, change a user's role. Admins
// cannot change their own role (would allow self-demotion with no one left
// to undo it, or is simply pointless for self-promotion since they're ADMIN
// already).
export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getSessionUser();
  if (!admin) return Errors.unauthenticated();
  if (admin.role !== Role.ADMIN) return Errors.forbidden();
  if (admin.id === id) return Errors.badRequest("You cannot change your own role.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Errors.badRequest("Request body must be valid JSON.");
  }

  const role = (body as { role?: unknown })?.role;
  if (typeof role !== "string" || !VALID_ROLES.has(role as Role)) {
    return Errors.badRequest("role must be one of USER, CURATOR, ADMIN.");
  }

  let target;
  try {
    target = await prisma.user.findUnique({ where: { id } });
  } catch {
    return Errors.notFound("User");
  }
  if (!target) return Errors.notFound("User");

  const updated = await prisma.user.update({
    where: { id },
    data: { role: role as Role },
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json({ data: updated });
}

// DELETE /api/admin/users/[id] — ADMIN only, cascades the user's own
// notes/favorites/comments first (Mongo has no FK cascade).
export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getSessionUser();
  if (!admin) return Errors.unauthenticated();
  if (admin.role !== Role.ADMIN) return Errors.forbidden();
  if (admin.id === id) return Errors.badRequest("You cannot delete your own account.");

  let target;
  try {
    target = await prisma.user.findUnique({ where: { id } });
  } catch {
    return Errors.notFound("User");
  }
  if (!target) return Errors.notFound("User");

  const authoredNoteIds = (
    await prisma.note.findMany({ where: { authorId: id }, select: { id: true } })
  ).map((note) => note.id);

  await prisma.favorite.deleteMany({ where: { OR: [{ userId: id }, { noteId: { in: authoredNoteIds } }] } });
  await prisma.comment.deleteMany({ where: { OR: [{ authorId: id }, { noteId: { in: authoredNoteIds } }] } });
  await prisma.note.deleteMany({ where: { authorId: id } });
  await prisma.user.delete({ where: { id } });

  return NextResponse.json({ data: { id } });
}
