import { NoteStatus } from "@prisma/client";

// The shape of one note as the UI uses it: a plain object built from the
// Prisma Note (plus its author and tags), safe to pass from a Server
// Component into a Client Component as props.
export interface NoteView {
  id: string;
  title: string;
  content: string;
  imageUrl: string | null;
  status: NoteStatus;
  date: string; // createdAt, written as "YYYY-MM-DD"
  authorId: string;
  authorName: string;
  tag: string; // this app keeps exactly one tag per note, like Assignment 3
  favoritesCount: number;
  isFavorite: boolean; // favourited by the CURRENT user
}

// The shape of one group member (used in the footer and about page).
export interface TeamMember {
  name: string;
  rollNumber: string;
  role: string;
}
