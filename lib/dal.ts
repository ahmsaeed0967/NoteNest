import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Role } from "@prisma/client";

// Data Access Layer: every Server Component, Server Action and Route Handler
// that needs to know "who is logged in" goes through these two functions,
// instead of re-reading the session in a dozen different places.

// Use when a page/action requires ANY logged-in user.
export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session.user;
}

// Use when a page/action requires a specific role (or ADMIN, who can do everything).
export async function requireRole(...roles: Role[]) {
  const user = await requireUser();
  if (!roles.includes(user.role) && user.role !== Role.ADMIN) {
    redirect("/forbidden");
  }
  return user;
}

// Use in Server Actions / Route Handlers where we want to return a 401/403
// JSON response ourselves instead of redirecting (redirect() only makes
// sense in something that renders a page).
export async function getSessionUser() {
  const session = await auth();
  return session?.user ?? null;
}
