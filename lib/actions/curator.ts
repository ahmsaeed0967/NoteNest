"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/dal";
import { NoteStatus, Role } from "@prisma/client";
import type { ActionResult } from "@/lib/actions/notes";

// Both actions require the CURATOR role (ADMIN is always allowed too, see
// requireRole). This is the third role's main permission: deciding which
// notes become public on the Explore page.

export async function approveNoteAction(noteId: string): Promise<ActionResult> {
  const curator = await requireRole(Role.CURATOR);

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.status !== NoteStatus.PENDING_REVIEW) {
    return { error: "This note is not waiting for review." };
  }

  await prisma.note.update({
    where: { id: noteId },
    data: { status: NoteStatus.PUBLISHED, curatorId: curator.id, curatorNote: null },
  });

  revalidatePath("/curator");
  revalidatePath("/explore");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function rejectNoteAction(noteId: string, formData: FormData): Promise<ActionResult> {
  const curator = await requireRole(Role.CURATOR);

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.status !== NoteStatus.PENDING_REVIEW) {
    return { error: "This note is not waiting for review." };
  }

  const reason = String(formData.get("reason") ?? "").trim();
  if (!reason) return { error: "Please write a reason for rejecting this note." };
  
  await prisma.note.update({
    where: { id: noteId },
    data: { status: NoteStatus.REJECTED, curatorId: curator.id, curatorNote: reason },
  });

  revalidatePath("/curator");
   revalidatePath("/dashboard");
  return { success: true };
}
