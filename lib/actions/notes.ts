"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, getSessionUser } from "@/lib/dal";
import { noteSchema, commentSchema } from "@/lib/validations";
import { NoteStatus, Role } from "@prisma/client";

export type ActionResult = { error?: string; success?: boolean };

// Create a new note. Every new note starts PRIVATE — only the author can see
// it until they choose to submit it for the public Explore page.
export async function createNoteAction(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = noteSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    tagNames: [formData.get("tag")].filter((value): value is string => typeof value === "string" && value !== ""),
    imageUrl: formData.get("imageUrl") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  const tag = await prisma.tag.findFirst({ where: { name: parsed.data.tagNames[0] } });
  if (!tag) {
    return { error: "Please choose a valid tag." };
  }

  await prisma.note.create({
    data: {
      title: parsed.data.title,
      content: parsed.data.content,
      imageUrl: parsed.data.imageUrl || undefined,
      authorId: user.id,
      tagIds: [tag.id],
    },
  });

  revalidatePath("/dashboard");
  return { success: true };
}

// Edit a note. Only the author (or an ADMIN) may edit it — the ownership
// check happens here, server-side, not just by hiding the Edit button.
export async function updateNoteAction(noteId: string, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return { error: "Note not found." };
  if (note.authorId !== user.id && user.role !== Role.ADMIN) {
    return { error: "You do not have permission to edit this note." };
  }

  const parsed = noteSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    tagNames: [formData.get("tag")].filter((value): value is string => typeof value === "string" && value !== ""),
    imageUrl: formData.get("imageUrl") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  const tag = await prisma.tag.findFirst({ where: { name: parsed.data.tagNames[0] } });
  if (!tag) return { error: "Please choose a valid tag." };

  await prisma.note.update({
    where: { id: noteId },
    data: {
      title: parsed.data.title,
      content: parsed.data.content,
      imageUrl: parsed.data.imageUrl || undefined,
      tagIds: [tag.id],
      // If the author edits a PUBLISHED note, a CURATOR must check it again.
      ...(note.status === NoteStatus.PUBLISHED && user.role !== Role.ADMIN
        ? { status: NoteStatus.PENDING_REVIEW, curatorNote: null }
        : {}),
    },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/notes/${noteId}`);
  revalidatePath("/explore");
  return { success: true };
}

// Delete a note. Only the author (or an ADMIN) may delete it.
export async function deleteNoteAction(noteId: string): Promise<ActionResult> {
  const user = await requireUser();
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return { error: "Note not found." };
  if (note.authorId !== user.id && user.role !== Role.ADMIN) {
    return { error: "You do not have permission to delete this note." };
  }

  await prisma.favorite.deleteMany({ where: { noteId } });
  await prisma.comment.deleteMany({ where: { noteId } });
  await prisma.note.delete({ where: { id: noteId } });

  revalidatePath("/dashboard");
  revalidatePath("/explore");
  return { success: true };
}

// Submit a private (or rejected) note for the Curator to review.
export async function submitForReviewAction(noteId: string): Promise<ActionResult> {
  const user = await requireUser();
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return { error: "Note not found." };
  if (note.authorId !== user.id) {
    return { error: "You do not have permission to submit this note." };
  }
  if (note.status === NoteStatus.PUBLISHED || note.status === NoteStatus.PENDING_REVIEW) {
    return { error: "This note is already published or already pending review." };
  }

  await prisma.note.update({
    where: { id: noteId },
    data: { status: NoteStatus.PENDING_REVIEW, curatorNote: null },
  });

  revalidatePath("/dashboard");
  revalidatePath("/curator");
  return { success: true };
}

// Toggle whether the current user has favourited a PUBLISHED note.
export async function toggleFavoriteAction(noteId: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: "You must be logged in to favourite a note." };

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.status !== NoteStatus.PUBLISHED) {
    return { error: "This note is not available to favourite." };
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_noteId: { userId: user.id, noteId } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
  } else {
    await prisma.favorite.create({ data: { userId: user.id, noteId } });
  }

  revalidatePath("/explore");
  revalidatePath(`/notes/${noteId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

// Add a comment to a PUBLISHED note.
export async function addCommentAction(noteId: string, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.status !== NoteStatus.PUBLISHED) {
    return { error: "Comments are only allowed on published notes." };
  }

  const parsed = commentSchema.safeParse({ content: formData.get("content") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your comment." };
  }

  await prisma.comment.create({
    data: { content: parsed.data.content, authorId: user.id, noteId },
  });

  revalidatePath(`/notes/${noteId}`);
  return { success: true };
}
