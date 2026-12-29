# NoteNest: Full-Stack Notes App

**CS4032 Web Programming, Semester Project**

| Item | Details |
| --- | --- |
| Group number | 27 |
| Topic number | 43 |
| Topic title | Notes App (Productivity) |

### Group members

| Name | Roll number |
| --- | --- |
| Ahmed Saeed (Group Leader) | 24i-2005 |
| Roshni Fawad | 23i-2107 |
| Fayyaz Ahmed | 24i-2051 |

## Demo

![Demo](docs/demo.gif)

[Watch the full demo video](https://cdn.jsdelivr.net/gh/ahmsaeed0967/NoteNest@main/docs/demo.mp4) (63 seconds, no sound)

## About the project

In Assignment 3 we built NoteNest as a frontend-only notes app that ran on mock data. For the
semester project we turned it into a real full-stack app. Notes are now saved in a MongoDB
database, people sign up and log in, and each person only sees and edits their own notes.

Every new note is **private**. When the author is happy with it, they can submit it for review.
A **curator** then approves it (it shows up on the public **Explore** page) or rejects it with a
reason, so the author knows what to fix. On Explore, logged-in users can favourite and comment on
published notes. An **admin** manages users and their roles. As extras, we added Google login,
real image upload and a small AI assistant that answers questions about your own notes.

## Roles

| Role | Can do |
| --- | --- |
| **USER** (default) | Create/edit/delete their own notes, submit for review, favourite & comment on published notes, use the AI assistant on their own notes |
| **CURATOR** | Everything a USER can do, plus: approve or reject notes that are `PENDING_REVIEW` |
| **ADMIN** | Everything, plus: change any user's role, delete any user, delete any note |

New accounts are always `USER`. Only an admin can change someone's role, from `/admin`.

## Note lifecycle

```
PRIVATE  --submit for review-->  PENDING_REVIEW  --curator approves-->  PUBLISHED
   ^                                    |
   |                                    `--curator rejects (with a reason)--> REJECTED
   `-------------------- author can resubmit a rejected note ---------------------'
```

Only `PUBLISHED` notes appear on `/explore` or can be favourited/commented on. A private, pending or
rejected note can only be seen by its author and by curators/admins. Anyone else gets the same 404
a nonexistent note would give, so guessing another user's note ID leaks nothing.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Prisma ORM with MongoDB (Atlas)
- Auth.js (NextAuth v5) with email/password (bcrypt) and Google login, JWT sessions
- Zod for validating form and API input
- `proxy.ts` (the Next.js 16 name for middleware) for route protection
- Cloudinary for image upload (bonus)
- Vercel AI SDK with Google Gemini (free tier) for the notes assistant (bonus)

## Environment setup

Copy `.env.example` to `.env` and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Needed? | What it is for |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MongoDB connection string (a free MongoDB Atlas cluster works) |
| `AUTH_SECRET` | Yes | Secret used to sign login sessions. Generate one with `npx auth secret` |
| `AUTH_URL` | No | The app's address, e.g. `http://localhost:3000` |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Only for Google login | From a Google Cloud OAuth client |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Only for image upload | From a free Cloudinary account with an **unsigned** upload preset |
| `GEMINI_API_KEY` | Only for the AI assistant | Free key from [Google AI Studio](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | No | Gemini model name, defaults to `gemini-flash-latest` |

The app still runs without the optional values. The upload field just says it is not set up,
the Google button is hidden, and the assistant says it is not configured.

## How to run

```bash
npm install
npm run db:push     # creates the MongoDB collections from prisma/schema.prisma
npm run db:seed     # adds the 3 test accounts below and about 20 sample notes
npm run dev
```

Then open <http://localhost:3000>.

For a production build:

```bash
npm run build
npm start
```

Other handy commands: `npm run lint`, `npx tsc --noEmit` (type check) and `npm run db:studio`
(view the database in Prisma Studio).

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
| `/explore` | All published notes, with search, tag filter, sort and favourites | Public |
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
`/admin`/`/curator`). Every Server Action and Route Handler checks the session and role again on
the server, so `proxy.ts` is never the only check.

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

No route ever trusts an `id` or `role` sent by the client for anything security-related. Every
mutation re-reads the session from the server and re-checks ownership/role before touching the
database.

## Data model (ERD)

![ERD](docs/erd.png)

We have 5 Prisma models: `User`, `Note`, `Tag`, `Favorite` and `Comment`. The full schema with
comments is in `prisma/schema.prisma`.

- **One-to-many:** a `User` writes many `Note`s, a curator `User` reviews many `Note`s, a `User`
  writes many `Comment`s, and a `Note` has many `Comment`s.
- **Many-to-many:** `Note` and `Tag` (stored as id arrays, the MongoDB way), and `User` and `Note`
  through favourites, using the `Favorite` join model with `@@unique([userId, noteId])` so a user
  can only favourite a note once.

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
  seed.ts               idempotent seed script (3 test accounts + ~20 notes)
components/             shared UI, most carried over from Assignment 3
data/, types/           shared constants and TypeScript types
```

## Bonus features

| Feature | Where |
| --- | --- |
| Google login | `auth.ts`, `components/GoogleSignInButton.tsx` (needs the Google variables in `.env`) |
| Third role: CURATOR | Approve or reject notes at `/curator` |
| Real image upload | Cloudinary upload in `components/ImageUploadField.tsx`, not a URL text box |
| AI assistant | "Ask about your notes" on `/dashboard`. It only reads the logged-in user's own notes |

## Security notes

- Passwords are hashed with bcrypt, and the password hash is never sent to the browser.
- Nobody can make themselves an admin. Registering or signing in with Google always creates a
  plain `USER`, and only an admin can change roles.
- Every Server Action and API route checks the session, ownership and role on the server again.
  `proxy.ts` is only the first check.
- If an author edits a note that is already published, it goes back to the curator for review.

## Who did what

| Member | Main area |
| --- | --- |
| **Ahmed Saeed** (24i-2005, Group Leader) | Database and notes: Prisma schema, seed script, notes CRUD (Server Actions and `/api/notes`), create page, dashboard, note form and cards |
| **Roshni Fawad** (23i-2107) | Login and protection: Auth.js setup, register/login/logout, `proxy.ts`, role checks, Zod validation, login and register pages |
| **Fayyaz Ahmed** (24i-2051) | Curator and admin: curator review page, admin panel, Explore page, favourites, comments, image upload and the AI assistant |

The git history shows each member's own commits.

## Links

- Repository: https://github.com/ahmsaeed0967/NoteNest
- Demo video: https://drive.google.com/file/d/1HkKFt00vjRy0lb8tRYFoOaFCX6kHT60P/view?usp=sharing


## AI tools used

We used Claude (by Anthropic) while building this project, mainly to help plan the database
schema, understand Auth.js and Server Actions, fix build errors and tidy up this README. Each of
us went through the code for our own part and can explain how it works.
