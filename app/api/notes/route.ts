import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { noteSchema } from "@/lib/validations";
import { noteWithRelations, toNoteView, getFavoriteNoteIds } from "@/lib/notes";
import { Errors } from "@/lib/api";
import { NoteStatus, Prisma } from "@prisma/client";

// GET /api/notes?search=&tag=&mine=&page=&pageSize=
// - By default, returns PUBLISHED notes (the public Explore feed), paginated.
// - With ?mine=true and a valid session, returns the current user's own
//   notes instead (any status) — never another user's.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim() ?? "";
  const tag = searchParams.get("tag")?.trim() ?? "";
  const mine = searchParams.get("mine") === "true";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize")) || 12));

  const user = await getSessionUser();
  if (mine && !user) {
    return Errors.unauthenticated();
  }

  const where: Prisma.NoteWhereInput = mine
    ? { authorId: user!.id }
    : { status: NoteStatus.PUBLISHED };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { content: { contains: search, mode: "insensitive" } },
    ];
  }
  if (tag) {
    const tagRecord = await prisma.tag.findUnique({ where: { name: tag } });
    where.tagIds = tagRecord ? { has: tagRecord.id } : { has: "__no_such_tag__" };
  }

  const [total, rawNotes] = await Promise.all([
    prisma.note.count({ where }),
    prisma.note.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      ...noteWithRelations,
    }),
  ]);

  const favoriteNoteIds = await getFavoriteNoteIds(user?.id ?? null);
  const notes = rawNotes.map((note) => toNoteView(note, favoriteNoteIds));

  return NextResponse.json({
    data: notes,
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  });
}

// POST /api/notes — create a note owned by the current user.
export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();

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

  const note = await prisma.note.create({
    data: {
      title: parsed.data.title,
      content: parsed.data.content,
      imageUrl: parsed.data.imageUrl || undefined,
      authorId: user.id,
      tagIds: [tag.id],
    },
    ...noteWithRelations,
  });

  return NextResponse.json({ data: toNoteView(note, new Set()) }, { status: 201 });
}
