// Seed script: fills the database with demo accounts and realistic notes.
// Safe to run more than once — it looks each record up before creating it,
// so re-running "npx prisma db seed" never creates duplicates.
//
// Run with: npx prisma db seed
import { PrismaClient, Role, NoteStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const TAGS: { name: string; color: string }[] = [
  { name: "Work", color: "bg-sky-100 text-sky-700" },
  { name: "Study", color: "bg-emerald-100 text-emerald-700" },
  { name: "Personal", color: "bg-rose-100 text-rose-700" },
  { name: "Ideas", color: "bg-violet-100 text-violet-700" },
  { name: "Shopping", color: "bg-amber-100 text-amber-700" },
];

// The 20 notes from the Assignment 3 mock data, reused here as real seed data.
const NOTES: { title: string; tag: string; image?: string; content: string }[] = [
  {
    title: "Web Programming Assignment 3 plan",
    tag: "Study",
    image: "/images/study-desk.svg",
    content:
      "Today we finally sat down in the library and divided the Next.js assignment properly. The deadline is the 29th at midnight, so we have less time than it feels like.",
  },
  {
    title: "Monthly grocery list (November)",
    tag: "Shopping",
    image: "/images/grocery-bag.svg",
    content:
      "Ammi asked me to do the big grocery run this month because Abbu is travelling. Going to the Metro on Saturday morning, because the evenings are far too crowded.",
  },
  {
    title: "Team meeting notes: client website",
    tag: "Work",
    content:
      "Meeting with the team at the internship office, around 45 minutes. The main topic was the website for the furniture shop client and what is still pending before the demo.",
  },
  {
    title: "App idea: campus bus tracker",
    tag: "Ideas",
    content:
      "Waiting at the bus point for 25 minutes again today gave me this idea. A small web app that shows where each university bus is and roughly when it will reach each stop.",
  },
  {
    title: "Gym routine for winter",
    tag: "Personal",
    image: "/images/dumbbell.svg",
    content:
      "Every winter I stop going to the gym because it is cold and dark by 5 PM. This year I am writing a proper routine so I do not have to think about it.",
  },
  {
    title: "React hooks revision notes",
    tag: "Study",
    content:
      "Revision notes from Sir's lecture and the React documentation, written in my own words. State is data that belongs to a component and can change over time.",
  },
  {
    title: "Books I want to read this year",
    tag: "Personal",
    content:
      "I used to read a lot in school and then university and my phone slowly took over. The plan is simple: read 20 pages every night before sleeping.",
  },
  {
    title: "Client feedback summary for the portfolio site",
    tag: "Work",
    content:
      "Got a long voice note from the photographer client today, so I am writing the main points down before I forget them. Overall she is happy with the first version.",
  },
  {
    title: "Birthday gift ideas for Abbu",
    tag: "Shopping",
    content:
      "Abbu's birthday is on the 5th of December and this year I want to get him something he will actually use, not another perfume that sits in the cupboard.",
  },
  {
    title: "Database exam topics and plan",
    tag: "Study",
    content:
      "Database Systems mid-term is in nine days. The paper is out of 50 and Sir said it will be mostly problems, not theory, so practising is more important than memorising.",
  },
  {
    title: "Blog post idea: Server vs Client Components",
    tag: "Ideas",
    content:
      "While doing the Next.js assignment I realised that the hardest thing to understand was the difference between Server Components and Client Components.",
  },
  {
    title: "Monthly budget for the semester",
    tag: "Personal",
    content:
      "Every month the money finishes around the 20th and then I am borrowing from Hamza for the rest of the month. That has to stop. This month I am writing everything down.",
  },
  {
    title: "Sprint tasks for the internship project",
    tag: "Work",
    content:
      "New two-week sprint started today at the internship. We are working on the internal leave management system for the company's staff.",
  },
  {
    title: "Laptop accessories to buy",
    tag: "Shopping",
    content:
      "My neck has been hurting from looking down at the laptop for hours every day, especially during assignment week. Time to get a proper stand and keyboard.",
  },
  {
    title: "Tailwind CSS tips I keep forgetting",
    tag: "Study",
    content:
      "A list of Tailwind things I keep searching again and again. Writing them here so I search less and build more. Tailwind is mobile first.",
  },
  {
    title: "Weekend trip idea: Nathia Gali",
    tag: "Ideas",
    image: "/images/mountains.svg",
    content:
      "The whole group has been stressed with assignments and quizzes, so we were talking about a short trip after the mid-terms. Nathia Gali came up because it is close.",
  },
  {
    title: "Morning routine I want to follow",
    tag: "Personal",
    content:
      "Most days I wake up at 8:15 for a 9:00 class, skip breakfast, and feel tired and annoyed until lunch. This time the plan is small and realistic.",
  },
  {
    title: "Presentation prep: Software Engineering project",
    tag: "Work",
    content:
      "Our Software Engineering project presentation is next Tuesday at 10 AM. We have 12 minutes plus 5 minutes of questions, so timing matters a lot.",
  },
  {
    title: "Things to buy for the hostel room",
    tag: "Shopping",
    content:
      "Shifting to the new hostel room next week, and the room is completely empty except for a bed, a cupboard and a small table. Time to make a shopping list.",
  },
  {
    title: "Idea: study group reminder bot",
    tag: "Ideas",
    content:
      "Our class WhatsApp group has more than 60 people, and important messages about quizzes and deadlines get lost under hundreds of memes. This could be solved simply.",
  },
];

async function upsertUser(name: string, email: string, password: string, role: Role) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: { name, email, passwordHash, role },
  });
}

async function main() {
  console.log("Seeding tags...");
  const tagsByName = new Map<string, { id: string }>();
  for (const tag of TAGS) {
    const saved = await prisma.tag.upsert({
      where: { name: tag.name },
      update: { color: tag.color },
      create: tag,
    });
    tagsByName.set(tag.name, saved);
  }

  console.log("Seeding users...");
  const admin = await upsertUser("Admin", "admin@test.com", "Admin@123", Role.ADMIN);
  const user = await upsertUser("Roshni Fawad", "user@test.com", "User@123", Role.USER);
  const curator = await upsertUser("Fayyaz Ahmed", "role@test.com", "Role@123", Role.CURATOR);

  console.log("Seeding notes...");
  let created = 0;
  for (let i = 0; i < NOTES.length; i++) {
    const noteData = NOTES[i];
    const author = i % 3 === 0 ? admin : i % 3 === 1 ? user : curator;

    const existing = await prisma.note.findFirst({
      where: { title: noteData.title, authorId: author.id },
    });
    if (existing) continue;

    // Spread a few notes across every status so the Curator dashboard has
    // something to review as soon as the app is seeded.
    const status: NoteStatus =
      i < 5 ? NoteStatus.PUBLISHED : i < 8 ? NoteStatus.PENDING_REVIEW : NoteStatus.PRIVATE;
    const tag = tagsByName.get(noteData.tag);

    await prisma.note.create({
      data: {
        title: noteData.title,
        content: noteData.content,
        imageUrl: noteData.image,
        status,
        authorId: author.id,
        curatorId: status === NoteStatus.PUBLISHED ? curator.id : undefined,
        tagIds: tag ? [tag.id] : [],
      },
    });
    created++;
  }
  console.log(`Created ${created} new notes (skipped ${NOTES.length - created} already present).`);

  // A couple of demo favourites / comments so the "favourites" and "comments" features have data.
  const firstPublished = await prisma.note.findFirst({ where: { status: NoteStatus.PUBLISHED } });
  if (firstPublished) {
    await prisma.favorite.upsert({
      where: { userId_noteId: { userId: user.id, noteId: firstPublished.id } },
      update: {},
      create: { userId: user.id, noteId: firstPublished.id },
    });

    const existingComment = await prisma.comment.findFirst({
      where: { noteId: firstPublished.id, authorId: user.id },
    });
    if (!existingComment) {
      await prisma.comment.create({
        data: {
          content: "This was really useful, thanks for sharing!",
          authorId: user.id,
          noteId: firstPublished.id,
        },
      });
    }
  }

  console.log("Seed complete.");
  console.log("Test accounts: admin@test.com / Admin@123, user@test.com / User@123, role@test.com / Role@123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
