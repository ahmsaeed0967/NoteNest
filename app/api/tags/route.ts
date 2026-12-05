import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/tags — public list of tags, used to populate filter/select UI.
export async function GET() {
  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, color: true },
  });
  return NextResponse.json({ data: tags });
}
