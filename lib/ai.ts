import "server-only";
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { prisma } from "@/lib/prisma";

// Google Gemini has a free tier (API key from aistudio.google.com), which is
// enough for our demo. "gemini-flash-latest" always points to Google's
// newest Flash model; set GEMINI_MODEL in .env to use a different one.
const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
const MAX_NOTES_IN_CONTEXT = 30;
const MAX_CONTENT_CHARS = 600;

// Answers a question using only the current user's own notes as context,
// so the assistant can never see or leak another user's private notes.
export async function askAboutMyNotes(userId: string, question: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    return "The AI assistant is not configured yet. Ask an admin to set GEMINI_API_KEY in the environment.";
  }

  const notes = await prisma.note.findMany({
    where: { authorId: userId },
    orderBy: { updatedAt: "desc" },
    take: MAX_NOTES_IN_CONTEXT,
    select: { title: true, content: true },
  });

  if (notes.length === 0) {
    return "You don't have any notes yet, so I have nothing to answer from. Create a note first.";
  }

  const context = notes
    .map((note, index) => `Note ${index + 1}: "${note.title}"\n${note.content.slice(0, MAX_CONTENT_CHARS)}`)
    .join("\n\n");

  const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });

  const { text } = await generateText({
    model: google(MODEL),
    system:
      "You are a helpful assistant for the NoteNest app. Answer the user's question using ONLY the " +
      "notes provided below as context. If the answer isn't in the notes, say so plainly instead of " +
      "guessing. Keep answers short and conversational.\n\n" +
      context,
    prompt: question,
  });

  return text;
}
