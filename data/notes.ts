// UI-only constants shared by the notes feature. The notes themselves now
// live in MongoDB (see prisma/schema.prisma and prisma/seed.ts) — this file
// just keeps the tag list and colours in one place, matching the Tag rows
// the seed script creates.

// All the tags a note can have.
export const tags: string[] = ["Work", "Study", "Personal", "Ideas", "Shopping"];

// Each tag has its own colour. The class names are written in full so Tailwind can find them.
export const tagColours: Record<string, string> = {
  Work: "bg-sky-100 text-sky-700",
  Study: "bg-emerald-100 text-emerald-700",
  Personal: "bg-rose-100 text-rose-700",
  Ideas: "bg-violet-100 text-violet-700",
  Shopping: "bg-amber-100 text-amber-700",
};
