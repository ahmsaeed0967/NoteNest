# CS4032 Web Programming — Semester Project

## NoteNest — a full-stack Notes App

| Item | Details |
| --- | --- |
| Group number | 27 |
| Topic number | 43 |
| Topic title | Notes App (Productivity) |

This is the full-stack continuation of our Assignment 3 frontend. The UI, branding and core
notes concept from Assignment 3 are unchanged — what's new is a real MongoDB database, accounts
with email/password (and Google) login, role-based permissions, and a curator-approval workflow
that turns the old mock-data list into persistent, user-owned data.

### Group members

| Name | Roll number |
| --- | --- |
| Ahmad Saeed (Group Leader) | 24i-2005 |
| Roshni Fawad | 23i-2107 |
| Fayyaz Ahmed | 24i-2051 |

## Description

NoteNest lets people write notes, tag them, and keep them private — or submit them for review so
they can be published to a public **Explore** page where anyone can read, favourite and comment on
them. Every note starts out **private** to its author. Submitting it for review moves it into a
**curator** queue; a curator either approves it (it becomes public) or rejects it with a reason the
author can see and fix. Admins can manage every user's role and every note on the platform. A small
AI assistant (bonus feature) can answer questions about a user's own notes.

## Roles

| Role | Can do |
| --- | --- |
| **USER** (default) | Create/edit/delete their own notes, submit for review, favourite & comment on published notes, use the AI assistant on their own notes |
| **CURATOR** | Everything a USER can do, plus: approve or reject notes that are `PENDING_REVIEW` |
| **ADMIN** | Everything, plus: change any user's role, delete any user, delete any note |

No one can grant themselves `ADMIN` — registering and signing in with Google always create a plain
`USER` account. Roles are only ever changed by an existing admin, from `/admin`.

## Note lifecycle

```
PRIVATE  --submit for review-->  PENDING_REVIEW  --curator approves-->  PUBLISHED
   ^                                    |
   |                                    `--curator rejects (with a reason)--> REJECTED
   `-------------------- author can resubmit a rejected note ---------------------'
```

Only `PUBLISHED` notes appear on `/explore` or can be favourited/commented on. A private, pending or
rejected note is visible only to its author and to curators/admins — anyone else gets the same 404
a nonexistent note would give, so guessing another user's note ID leaks nothing.

## Tech stack

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS 4**
- **Prisma 6** ORM + **MongoDB**
- **Auth.js (NextAuth v5, beta)** — Credentials (email/password) + Google OAuth, JWT sessions
- **Zod** for validation (shared between forms and API routes)
- **proxy.ts** (the Next.js 16 rename of `middleware.ts`) for route protection
- **Cloudinary** (unsigned upload) for real image uploads — bonus
- **Vercel AI SDK** (`ai` + `@ai-sdk/anthropic`) for the notes assistant — bonus

## Environment setup

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Required? | What it's for |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MongoDB connection string (e.g. a free MongoDB Atlas cluster) |
| `AUTH_SECRET` | Yes | Random string NextAuth uses to sign session tokens — generate with `npx auth secret` |
| `AUTH_URL` | Yes | The app's own URL, e.g. `http://localhost:3000` in development |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Only for Google login (bonus) | From a Google Cloud OAuth Client |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Only for image upload (bonus) | From a free Cloudinary account, with an **unsigned** upload preset |
| `ANTHROPIC_API_KEY` | Only for the AI assistant (bonus) | From console.anthropic.com |

Without the bonus variables, the app still runs and every core feature works — the image upload
field shows a "not configured yet" message instead of letting you pick a file, Google sign-in is
simply not shown, and the assistant explains it isn't configured instead of answering.

## How to run

```bash
npm install
npm run db:push     # creates the MongoDB collections from prisma/schema.prisma
npm run db:seed      # creates the 3 test accounts below + ~20 sample notes
npm run dev
```

Then open <http://localhost:3000>.

To create a production build:

```bash
npm run build
npm start
```

Other useful commands:

```bash
npm run lint         # ESLint
npx tsc --noEmit     # TypeScript type-check
npm run db:studio    # Prisma Studio — browse the database in a GUI
```

## Test accounts (created by `npm run db:seed`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@test.com` | `Admin@123` |
| User | `user@test.com` | `User@123` |
| Curator | `role@test.com` | `Role@123` |

## Routes

| Route | What it shows | Protection |
| --- | --- | --- |
| `/` | Home: intro, live stats, 3 most recent published notes | Public |
| `/explore` | All published notes — search, tag filter, sort, favourite | Public |
| `/notes/[id]` | One note's detail page. Public if published; otherwise only its author/curators/admins can see it (dynamic route) | Visibility checked per-note |
| `/create` | Create a new note | Logged in |
| `/dashboard` | Your own notes (any status) + your favourites + the AI assistant | Logged in |
| `/curator` | Queue of notes `PENDING_REVIEW`, with approve/reject | CURATOR or ADMIN |
| `/admin` | All users (change role / delete) and all notes (delete) | ADMIN |
| `/login`, `/register` | Email/password + Google sign-in | Public (redirects away if already logged in) |
| `/forbidden` | Shown when a logged-in user without the right role visits a protected route | Public |
| `/about` | About the app, features, technologies, team | Public |

`proxy.ts` is the first check on every request (redirecting logged-out users to `/login` with a
`callbackUrl`, logged-in users away from `/login`/`/register`, and the wrong role away from
`/admin`/`/curator`). Every Server Action and Route Handler re-checks the session and role itself —
`proxy.ts` is only ever a first line of defence, never the only one.

## API

All routes return JSON in the shape `{ data: ... }` on success or `{ error: "message" }` on
failure, with one of `200 / 201 / 400 / 401 / 403 / 404 / 500`.

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/notes` | Public (own notes need `?mine=true` + login) | List notes. Supports `?search=`, `?tag=`, `?mine=true`, `?page=`, `?pageSize=` |
| `POST` | `/api/notes` | Logged in | Create a note (owned by the caller) |
| `GET` | `/api/notes/[id]` | Visibility-checked | Get one note |
| `PUT` | `/api/notes/[id]` | Owner or ADMIN | Update a note |
| `DELETE` | `/api/notes/[id]` | Owner or ADMIN | Delete a note (and its comments/favourites) |
| `POST` | `/api/notes/[id]/favorite` | Logged in | Toggle favourite on a published note |
| `GET` | `/api/notes/[id]/comments` | Visibility-checked | List comments on a note |
| `POST` | `/api/notes/[id]/comments` | Logged in | Add a comment to a published note |
| `GET` | `/api/tags` | Public | List all tags |
| `GET` | `/api/users/me` | Logged in | Current user's own profile (never includes the password hash) |
| `POST` | `/api/curator/notes/[id]/approve` | CURATOR or ADMIN | Publish a pending note |
| `POST` | `/api/curator/notes/[id]/reject` | CURATOR or ADMIN | Reject a pending note with a reason |
| `GET` | `/api/admin/users` | ADMIN | List all users |
| `PATCH` | `/api/admin/users/[id]` | ADMIN | Change a user's role |
| `DELETE` | `/api/admin/users/[id]` | ADMIN | Delete a user (and their notes) |
| `POST` | `/api/register` | Public | Create an account (always role `USER`) |

No route ever trusts an `id` or `role` sent by the client for anything security-relevant — every
mutation re-reads the session from the server and re-checks ownership/role before touching the
database.

## Data model

5 Prisma models on MongoDB: `User`, `Note`, `Tag`, `Favorite`, `Comment`. See
[`docs/erd.png`](docs/erd.png) for the diagram and `prisma/schema.prisma` for the full schema with
comments. In short:

- **One-to-many:** a `User` authors many `Note`s; a `User` (as curator) reviews many `Note`s; a
  `User` writes many `Comment`s; a `Note` has many `Comment`s.
- **Many-to-many:** `Note` ↔ `Tag` (array-based, MongoDB style); `User` ↔ `Note` "favourited",
  implemented as an explicit `Favorite` join model with a `@@unique([userId, noteId])` constraint.

## Folder structure

```
app/
  api/                  Route Handlers (see API table above)
  (public pages)        /, /explore, /notes/[id], /login, /register, /about, /forbidden
  create/, dashboard/    logged-in pages
  curator/, admin/        role-gated pages
  */loading.tsx, */error.tsx   loading & error UI for every main data route
auth.ts                 NextAuth config (Credentials + Google providers)
proxy.ts                route protection (first check only)
lib/
  prisma.ts             shared PrismaClient singleton
  dal.ts                requireUser / requireRole / getSessionUser
  validations.ts        Zod schemas shared by forms and API routes
  notes.ts, api.ts, ai.ts
  actions/              Server Actions (auth, notes, curator, admin, assistant)
prisma/
  schema.prisma         5 models, 2 enums
  seed.ts                idempotent seed script (3 test accounts + ~20 notes)
components/             shared UI, most carried over from Assignment 3
data/, types/           shared constants and TypeScript types
```

## Bonus features implemented

| Feature | Status |
| --- | --- |
| Google OAuth login | Implemented (`auth.ts`, `GoogleSignInButton`) — needs `AUTH_GOOGLE_ID`/`SECRET` to enable |
| Third role (CURATOR) | Implemented — approve/reject workflow at `/curator` |
| Real image upload | Implemented via Cloudinary's unsigned upload API (`ImageUploadField`) — not a URL text field |
| AI feature | Implemented — "Ask about your notes" on `/dashboard`, via the Vercel AI SDK + Claude, answering only from the signed-in user's own notes |
| Vercel deployment | Not deployed — see "Known limitations" below |

## Known limitations / what could not be tested here

This project was built in a sandboxed environment with **no live MongoDB connection and no
Anthropic API key available to this assistant**, so being honest about what was and wasn't actually
run:

- **Verified:** `npx tsc --noEmit` passes with no errors; `prisma validate` passes; the schema's
  many-to-many relations were checked by hand against Prisma's MongoDB connector rules.
- **Not verified end-to-end:** running `db:push`/`db:seed` against a real database, logging in,
  submitting/approving/rejecting a note, favouriting, commenting, the Cloudinary upload, Google
  sign-in, and the AI assistant's actual answers. These all need a real `DATABASE_URL` (e.g. a free
  MongoDB Atlas cluster) and the relevant API keys, which only the group has access to.
- **Before submitting:** each member should run the app locally with a real `DATABASE_URL`, run
  through `docs/DEMO_GUIDE.md`, and fix anything that doesn't behave as described above.
- Deploying to Vercel is not done from here — it needs the group's own Vercel account connected to
  a real MongoDB Atlas database and the environment variables above set in Vercel's dashboard.

## Contribution plan

No commits were made by this assistant — the group makes every commit itself, each member
committing their own work below. This mirrors `data/team.ts`.

| Member | Area | Files to review & commit |
| --- | --- | --- |
| **Ahmad Saeed** (24i-2005, Group Leader) | Database & main-entity API | `prisma/schema.prisma`, `prisma/seed.ts`, `lib/prisma.ts`, `lib/notes.ts`, `lib/actions/notes.ts`, `app/api/notes/**`, `app/api/tags/route.ts`, `app/create/**`, `app/dashboard/**`, `components/NoteCard.tsx`, `components/NoteForm.tsx`, `components/CreateNotePanel.tsx`, `components/EditableNote.tsx`, `components/DeleteNoteButton.tsx` |
| **Roshni Fawad** (23i-2107) | Authentication & route protection | `auth.ts`, `proxy.ts`, `types/next-auth.d.ts`, `lib/dal.ts`, `lib/validations.ts`, `lib/actions/auth.ts`, `app/api/auth/**`, `app/api/register/route.ts`, `app/api/users/me/route.ts`, `app/login/**`, `app/register/**`, `app/forbidden/**`, `components/LoginForm.tsx`, `components/RegisterForm.tsx`, `components/GoogleSignInButton.tsx`, `components/LogoutButton.tsx`, `components/Navbar.tsx` |
| **Fayyaz Ahmed** (24i-2051) | Curator role, image upload, AI assistant | `lib/actions/curator.ts`, `lib/actions/admin.ts`, `lib/ai.ts`, `lib/actions/assistant.ts`, `app/api/curator/**`, `app/api/admin/**`, `app/curator/**`, `app/admin/**`, `app/explore/**`, `components/CuratorReviewCard.tsx`, `components/AdminUserRow.tsx`, `components/AdminNoteRow.tsx`, `components/ImageUploadField.tsx`, `components/AssistantPanel.tsx`, `components/FavoriteButton.tsx`, `components/CommentsSection.tsx`, `components/SubmitForReviewButton.tsx` |

Shared/updated files (`app/page.tsx`, `app/about/page.tsx`, `data/`, `types/note.ts`,
`components/Button.tsx`, `next.config.ts`, `.env.example`, `README.md`) can be committed by whoever
finishes that part of the review first — just avoid duplicate commits of the same file.

## Links

- Repository: https://github.com/ahmsaeed0967/NoteNest
- Video demo: _add Google Drive link here_
- Vercel deployment: _add link here once deployed_

## AI tools used

Claude (Anthropic) was used throughout this project to help plan the database schema, write and
explain the authentication, authorization, Server Action, Route Handler and bonus-feature code, and
draft this README and `docs/DEMO_GUIDE.md`. Every group member reviewed and can explain the code
they are responsible for (see the contribution plan below).
