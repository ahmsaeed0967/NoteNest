import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Errors } from "@/lib/api";

// GET /api/users/me — the current user's own profile. Never returns
// passwordHash or any other sensitive field.
export async function GET() {
  const user = await getSessionUser();
  if (!user) return Errors.unauthenticated();

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, name: true, email: true, role: true, image: true, createdAt: true },
  });
  if (!dbUser) return Errors.notFound("User");

  return NextResponse.json({ data: dbUser });
}
