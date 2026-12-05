import type { Metadata } from "next";
import Image from "next/image";
import Button from "@/components/Button";
import NoteCard from "@/components/NoteCard";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/dal";
import { noteWithRelations, toNoteView, getFavoriteNoteIds, getAllTags } from "@/lib/notes";
import { NoteStatus } from "@prisma/client";

export const metadata: Metadata = {
  title: "Home | NoteNest",
  description: "Create, edit, search and tag your notes, and share the best ones publicly.",
};

// Server Component: this page only displays data from the database, so no 'use client'.
export default async function HomePage() {
  const user = await getSessionUser();

  const [recentNotesRaw, publishedCount, tags, favoriteNoteIds] = await Promise.all([
    prisma.note.findMany({
      where: { status: NoteStatus.PUBLISHED },
      orderBy: { createdAt: "desc" },
      take: 3,
      ...noteWithRelations,
    }),
    prisma.note.count({ where: { status: NoteStatus.PUBLISHED } }),
    getAllTags(),
    getFavoriteNoteIds(user?.id ?? null),
  ]);

  const recentNotes = recentNotesRaw.map((note) => toNoteView(note, favoriteNoteIds));

  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
            Keep all your notes in one simple place
          </h1>
          <p className="mt-4 text-slate-600">
            Write notes, give them tags, search through them in seconds, mark your favourites, and
            share the best ones with the community once a curator approves them.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/explore">Browse Explore</Button>
            <Button href={user ? "/create" : "/register"} variant="secondary">
              {user ? "+ Create a Note" : "Sign up free"}
            </Button>
          </div>
        </div>
        <Image
          src="/images/notes-illustration.svg"
          alt="Illustration of a stack of notes"
          width={400}
          height={300}
          className="mx-auto w-full max-w-md"
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-3xl font-bold text-blue-600">{publishedCount}</p>
          <p className="mt-1 text-sm text-slate-500">Public notes on Explore</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-3xl font-bold text-blue-600">{tags.length}</p>
          <p className="mt-1 text-sm text-slate-500">Tags to organise notes</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-3xl font-bold text-blue-600">{recentNotes[0]?.date ?? "—"}</p>
          <p className="mt-1 text-sm text-slate-500">Last note published</p>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">Recently published</h2>
          <Button href="/explore" variant="secondary">
            View all
          </Button>
        </div>
        {recentNotes.length === 0 ? (
          <p className="text-sm text-slate-500">No public notes yet — be the first to share one!</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentNotes.map((note) => (
              <NoteCard key={note.id} note={note} href={`/notes/${note.id}`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
