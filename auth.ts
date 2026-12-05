import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

// Auth.js (NextAuth v5) configuration, written ourselves (no ready-made
// app template). JWT session strategy is used on purpose: it lets proxy.ts
// read "who is logged in" straight from the cookie, without a database call
// on every request (see Next.js's "optimistic checks" guidance).
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email;
        const password = credentials?.password;

        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        // Emails are saved in lowercase when registering, so match that here.
        const user = await prisma.user.findUnique({
          where: { email: email.trim().toLowerCase() },
        });

        // Unknown email, or an OAuth-only account with no password set.
        if (!user || !user.passwordHash) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(password, user.passwordHash);
        if (!passwordMatches) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
    // Bonus: Google OAuth login. Only becomes usable once AUTH_GOOGLE_ID and
    // AUTH_GOOGLE_SECRET are set in .env (see .env.example for setup steps).
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    // Runs whenever a JWT is created or read. We copy the role onto the
    // token so it is available later without another database call.
    async jwt({ token, user, account }) {
      // Google sign-in does not go through authorize(), so the first time a
      // Google user logs in we create (or look up) their row in our database.
      if (account?.provider === "google" && token.email) {
        const dbUser = await prisma.user.upsert({
          where: { email: token.email.toLowerCase() },
          update: {},
          create: {
            name: token.name ?? token.email,
            email: token.email.toLowerCase(),
            image: token.picture ?? null,
            role: Role.USER, // never let sign-in assign ADMIN
          },
        });
        token.id = dbUser.id;
        token.role = dbUser.role;
      } else if (user) {
        // Email/password login: authorize() already returned our DB user.
        token.id = user.id as string;
        token.role = (user as { role?: Role }).role ?? Role.USER;
      }

      return token;
    },
    // Runs whenever a Server Component calls auth() and reads the session.
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as Role) ?? Role.USER;
      }
      return session;
    },
  },
});
