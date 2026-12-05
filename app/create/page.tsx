import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";
import { getAllTags } from "@/lib/notes";
import CreateNotePanel from "@/components/CreateNotePanel";

export const metadata: Metadata = {
  title: "Create Note | NoteNest",
  description: "Write a new note with a title, content and tag.",
};

// Server Component: the form itself lives in the CreateNotePanel Client Component.
// requireUser() redirects to /login if nobody is signed in (proxy.ts already
// does this optimistically; this is the real, server-side check).
export default async function CreatePage() {
  await requireUser();
  const tags = await getAllTags();

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Create a Note</h1>
      <p className="mt-2 mb-6 text-slate-600">
        Fill in all the fields below. New notes are private until you submit them for review.
      </p>
      <CreateNotePanel tags={tags.map((tag) => tag.name)} />
    </div>
  );
}
