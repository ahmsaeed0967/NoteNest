"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/dal";
import { Role } from "@prisma/client";
import type { ActionResult } from "@/lib/actions/notes";

// Every action here requires ADMIN. An admin can change any user's role
// (except their own, to avoid accidentally locking themselves out) and
// remove any note or user from the platform.

export async function changeUserRoleAction(userId: string, role: Role): Promise<ActionResult> {
  const admin = await requireRole(Role.ADMIN);
  if (userId === admin.id) {
    return { error: "You cannot change your own role." };
  }

  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin");
  return { success: true };
}

export async function deleteUserAction(userId: string): Promise<ActionResult> {
  const admin = await requireRole(Role.ADMIN);
  if (userId === admin.id) {
    return { error: "You cannot delete your own account." };
  }

  const noteIds = (await prisma.note.findMany({ where: { authorId: userId }, select: { id: true } })).map(
    (note) => note.id
  );

  await prisma.favorite.deleteMany({ where: { OR: [{ userId }, { noteId: { in: noteIds } }] } });
  await prisma.comment.deleteMany({ where: { OR: [{ authorId: userId }, { noteId: { in: noteIds } }] } });
  await prisma.note.deleteMany({ where: { authorId: userId } });
  await prisma.user.delete({ where: { id: userId } });

  revalidatePath("/admin");
  return { success: true };
}

export async function deleteAnyNoteAction(noteId: string): Promise<ActionResult> {
  await requireRole(Role.ADMIN);

  await prisma.favorite.deleteMany({ where: { noteId } });
  await prisma.comment.deleteMany({ where: { noteId } });
  await prisma.note.delete({ where: { id: noteId } });

  revalidatePath("/admin");
  revalidatePath("/explore");
  return { success: true };
}
