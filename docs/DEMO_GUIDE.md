# NoteNest — Demo Guide (12–15 minutes)

A suggested run-through for the project demo. Before recording, make sure `.env` has a real
`DATABASE_URL` and you've run `npm run db:push && npm run db:seed`.

## 1. Introduce the app (1 min)

- "NoteNest is our Assignment 3 notes app, now a full-stack Next.js app with real accounts, a
  MongoDB database, and a curator-approval workflow before a note becomes public."
- Show the home page (`/`) — point out it's reading live stats from the database (published note
  count, tag count), not mock data.

## 2. Register & log in (2 min)

- Go to `/register`, create a brand-new account. Point out: password rules enforced (min 8 chars,
  letter + number), and the account always becomes role `USER` — there is no way to pick a role
  from the signup form.
- Log out, log back in at `/login` with the seeded **user** account: `user@test.com` / `User@123`.
- Try visiting `/admin` while logged in as this USER — show that it redirects to `/forbidden`
  (role check in `proxy.ts`, backed up again inside the page itself).

## 3. Create and submit a note (3 min)

- Go to `/create`. Create a note with a title, content, a tag, and (if Cloudinary is configured) a
  real uploaded picture.
- Go to `/dashboard` — show the new note sitting there as `PRIVATE`.
- Open the note, click "Submit for review" — status becomes `PENDING_REVIEW`.
- Point out: it is **not** visible on `/explore` yet.

## 4. Curator review (2 min)

- Log out, log in as the seeded **curator**: `role@test.com` / `Role@123`.
- Go to `/curator` — show the pending queue, including the note just submitted.
- Approve one note (becomes `PUBLISHED`, now visible on `/explore`).
- Reject another, typing a reason — log back in as its author and show the rejection reason on the
  note page, and that it can be edited and resubmitted.

## 5. Public Explore page (2 min)

- Log out entirely (or open an incognito window) and visit `/explore` — show that published notes
  are visible with no login required.
- Search by keyword, filter by tag, sort, and show that favouriting/commenting prompts a login
  (since those require an account).
- Log in as the **user** account again, favourite a note and leave a comment.

## 6. Admin dashboard (2 min)

- Log in as the seeded **admin**: `admin@test.com` / `Admin@123`.
- Go to `/admin` — show the users table (promote the user account to CURATOR, or back), and the
  all-notes table (delete a note as admin, something a normal user can't do to someone else's
  note).

## 7. Bonus features (2–3 min, as available)

- **AI assistant:** on `/dashboard`, ask a question about your own notes (e.g. "What tags have I
  used?") and show the answer is generated only from your own notes.
- **Google login:** show the "Continue with Google" button on `/login` (if configured).
- **Image upload:** show a note with a Cloudinary-hosted picture, and that the upload field only
  accepts real image files, not an arbitrary URL.

## 8. API (optional, 1 min)

- Briefly show a `curl`/Postman call to `GET /api/notes` (public, paginated) and `GET
  /api/notes?mine=true` with a session cookie, to demonstrate the JSON API behind the pages.

## Closing

- Mention the tech stack (Next.js 16, Prisma + MongoDB, Auth.js, Tailwind) and that every
  Server Action and API route re-checks authentication and role server-side, never trusting the
  client.
