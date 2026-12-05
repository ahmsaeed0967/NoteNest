import { Role } from "@prisma/client";
import { DefaultSession } from "next-auth";

// Adds our own fields (id, role) to Auth.js's built-in Session and JWT types,
// so the rest of the app gets type-checked access to session.user.role.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
  }
}
