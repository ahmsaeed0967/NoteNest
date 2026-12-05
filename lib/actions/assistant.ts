"use server";

import { getSessionUser } from "@/lib/dal";
import { assistantQuestionSchema } from "@/lib/validations";
import { askAboutMyNotes } from "@/lib/ai";

export type AssistantResult = { error?: string; answer?: string };

// Bonus feature: ask a question and get an answer generated from the
// current user's own notes only (never another user's notes).
export async function askAssistantAction(question: string): Promise<AssistantResult> {
  const user = await getSessionUser();
  if (!user) return { error: "You must be logged in to use the assistant." };

  const parsed = assistantQuestionSchema.safeParse({ question });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid question." };
  }

  try {
    const answer = await askAboutMyNotes(user.id, parsed.data.question);
    return { answer };
  } catch {
    return { error: "The assistant couldn't answer right now. Please try again." };
  }
}
