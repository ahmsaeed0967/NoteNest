import { PrismaClient } from "@prisma/client";

// Next.js reloads modules on every change in development, which would create a
// brand new PrismaClient (and a brand new database connection) on every save.
// We store the client on the Node.js global object so the same instance is
// reused across reloads. In production there is only ever one instance.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
