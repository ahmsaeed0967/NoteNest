import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { Errors } from "@/lib/api";
import { Role } from "@prisma/client";

// POST /api/register — creates a new account. Mirrors registerAction, kept
// as a plain JSON endpoint for curl/Postman testing. role is always USER —
// never trusted from the request body — so no client can self-assign ADMIN.
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Errors.badRequest("Request body must be valid JSON.");
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return Errors.badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return Errors.badRequest("An account with this email already exists.");

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: { name: parsed.data.name, email: parsed.data.email, passwordHash, role: Role.USER },
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json({ data: user }, { status: 201 });
}
