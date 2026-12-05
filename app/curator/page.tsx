import type { Metadata } from "next";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Role, NoteStatus } from "@prisma/client";
import EmptyState from "@/components/EmptyState";
import CuratorReviewCard from "@/components/CuratorReviewCard";

export const metadata: Metadata = {
  title: "Curator Dashboard | NoteNest",
  description: "Review notes submitted by users and approve or reject them for the Explore page.",
};

// Server Component, protected by requireRole(CURATOR) — an ADMIN may also
// open this page, but a plain USER is redirected to /forbidden.
export default async function CuratorDashboard() {
  await requireRole(Role.CURATOR);

  const pendingNotes = await prisma.note.findMany({
    where: { status: NoteStatus.PENDING_REVIEW },
    orderBy: { createdAt: "asc" },
    include: { author: { select: { name: true, email: true } }, tags: { select: { name: true } } },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Curator Dashboard</h1>
      <p className="mt-2 mb-6 text-slate-600">
        Notes waiting for review. Approving a note publishes it on the Explore page for everyone;
        rejecting it sends it back to its author as private, with your reason attached.
      </p>

      {pendingNotes.length === 0 ? (
        <EmptyState title="Nothing to review" message="There are no notes pending review right now." />
      ) : (
        <div className="space-y-4">
          {pendingNotes.map((note) => (
            <CuratorReviewCard
              key={note.id}
              noteId={note.id}
              title={note.title}
              content={note.content}
              tag={note.tags[0]?.name ?? "Personal"}
              authorName={note.author.name}
              authorEmail={note.author.email}
            />
          ))}
        </div>
      )}
    </div>
  );
}
