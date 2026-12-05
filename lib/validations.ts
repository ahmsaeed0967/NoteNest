import { z } from "zod";

// Shared validation rules, used by both Server Actions (forms) and
// Route Handlers (API requests), so the two never drift apart.

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters long."),
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .regex(/[a-zA-Z]/, "Password must contain at least one letter.")
    .regex(/[0-9]/, "Password must contain at least one number."),
});

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(1, "Password is required."),
});

export const noteSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters long."),
  content: z.string().trim().min(10, "Content must be at least 10 characters long."),
  tagNames: z.array(z.string()).min(1, "Choose at least one tag."),
  imageUrl: z.url().optional().or(z.literal("")),
});

export const commentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty.").max(500, "Comment is too long."),
});

export const assistantQuestionSchema = z.object({
  question: z.string().trim().min(3, "Ask a slightly longer question.").max(300, "Question is too long."),
});
