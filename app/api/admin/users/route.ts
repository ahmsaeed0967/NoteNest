import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { Errors } from "@/lib/api";
import { Role } from "@prisma/client";

// GET /api/admin/users — ADMIN only, list of all users (no passwordHash).
export async function GET() {
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();
  if (user.role !== Role.ADMIN) return Errors.forbidden();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return NextResponse.json({ data: users });
}
