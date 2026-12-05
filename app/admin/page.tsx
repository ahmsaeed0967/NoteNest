import type { Metadata } from "next";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Role, NoteStatus } from "@prisma/client";
import AdminUserRow from "@/components/AdminUserRow";
import AdminNoteRow from "@/components/AdminNoteRow";

export const metadata: Metadata = {
  title: "Admin Dashboard | NoteNest",
  description: "Manage users, roles and every note on the platform.",
};

// Server Component, protected by requireRole(ADMIN). Every mutation here
// (changing a role, deleting a user or a note) is handled by a Server Action
// that re-checks ADMIN itself — this page only renders the controls.
export default async function AdminDashboard() {
  const admin = await requireRole(Role.ADMIN);

  const [users, notes, stats] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.note.findMany({
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true } } },
    }),
    Promise.all([
      prisma.note.count({ where: { status: NoteStatus.PUBLISHED } }),
      prisma.note.count({ where: { status: NoteStatus.PENDING_REVIEW } }),
      prisma.user.count(),
    ]),
  ]);

  const [publishedCount, pendingCount, userCount] = stats;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="mt-2 text-slate-600">Full access to users, roles and notes.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-3xl font-bold text-blue-600">{userCount}</p>
          <p className="mt-1 text-sm text-slate-500">Total users</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-3xl font-bold text-blue-600">{publishedCount}</p>
          <p className="mt-1 text-sm text-slate-500">Published notes</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-3xl font-bold text-blue-600">{pendingCount}</p>
          <p className="mt-1 text-sm text-slate-500">Pending review</p>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-900">Users</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <AdminUserRow key={user.id} user={user} isSelf={user.id === admin.id} />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-900">All Notes</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {notes.map((note) => (
                <AdminNoteRow
                  key={note.id}
                  noteId={note.id}
                  title={note.title}
                  authorName={note.author.name}
                  status={note.status}
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
