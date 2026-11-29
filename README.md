# CS4032 Web Programming Assignment 3: Next.js Frontend

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

**Create, edit, search, sort, tag and favourite your notes, all in a clean frontend-only Next.js app.**

[Live demo](http://notenest0.vercel.app/) · [Features](#-features-step-by-step) · [How to run](#how-to-run) · [Routes](#routes)

</div>

## NoteNest — a Notes App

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
| Jan Muhammad | 24I-2051 |

## Description

NoteNest is a simple, frontend-only notes app where users can create, edit, delete, search, sort and tag notes, open each note on its own detail page and mark notes as favourites. There is no backend or database: 20 sample notes (250–300 words each, some with a picture) are stored as mock data in `data/notes.ts`, and every action (creating, editing, deleting, favouriting) updates React state and shows a confirmation message.

## How to run

```bash
npm install
npm run dev
```

Then open <http://localhost:3000> in your browser.

To create a production build:

```bash
npm run build
npm start
```

## 📸 Features, step by step

Every screenshot below was taken on the live site ([notenest0.vercel.app](https://notenest0.vercel.app)). Follow the steps in order to see each feature.

### Step 1: Open the home page

**Page:** `/`

The home page introduces NoteNest with an illustration, quick stats and the 3 most recent notes. Use the navigation bar to move between pages.

<img src="docs/screenshots/01-home.jpg" alt="Home page" width="100%">

### Step 2: Browse all notes

**Page:** `/notes`

All 20 notes are shown as cards with a colour-coded tag. The counter above the list reads "Showing 20 of 20 notes".

<img src="docs/screenshots/02-all-notes.jpg" alt="All notes page" width="100%">

### Step 3: Search notes

**Page:** `/notes`

Type a word in the search box. Notes are matched live against both their **title and content**, and the counter updates as you type.

<img src="docs/screenshots/03-search.jpg" alt="Searching notes" width="100%">

### Step 4: Filter by tag

**Page:** `/notes`

Click a colour-coded tag (Work, Study, Personal, Ideas, Shopping) to see only those notes. **All** shows everything again.

<img src="docs/screenshots/04-tag-filter.jpg" alt="Filtering by tag" width="100%">

### Step 5: Sort the list

**Page:** `/notes`

Use the **Sort by** menu to order notes by *Newest first*, *Oldest first* or *Title (A–Z)*.

<img src="docs/screenshots/05-sort.jpg" alt="Sorting notes" width="100%">

### Step 6: Mark favourites

**Page:** `/notes`

Click the ★ on a card to favourite it. The **Favourites only** button shows just those notes, and **Clear filters** resets search, tag, sort and favourites.

<img src="docs/screenshots/06-favourites.jpg" alt="Favourite notes" width="100%">

### Step 7: Open a note

**Page:** `/notes/[id]`

Click a card to open it on its own page (a dynamic route) with the full text and its picture, if it has one.

<img src="docs/screenshots/07-note-details.jpg" alt="Note details page" width="100%">

### Step 8: Edit a note

**Page:** `/notes/[id]`

Press **Edit** to switch the page to a form that is already filled with the note. Change what you like and save.

<img src="docs/screenshots/08-edit-note.jpg" alt="Editing a note" width="100%">

### Step 9: See the update confirmation

**Page:** `/notes/[id]`

After saving, a green message confirms **Note updated successfully!** and the new text is shown.

<img src="docs/screenshots/09-edit-success.jpg" alt="Edit confirmation message" width="100%">

### Step 10: Open the create form

**Page:** `/create`

The create page has an empty form (title, content, tag) on the left and a list of notes created in this session on the right.

<img src="docs/screenshots/10-create-form.jpg" alt="Empty create note form" width="100%">

### Step 11: Validation on the create form

**Page:** `/create`

Submitting invalid data shows red errors: the title needs at least 3 characters, the content at least 10, and a tag must be chosen.

<img src="docs/screenshots/11-create-validation.jpg" alt="Form validation errors" width="100%">

### Step 12: Create a note

**Page:** `/create`

A green message confirms the note was created, and the new note appears in the list beside the form.

<img src="docs/screenshots/12-create-success.jpg" alt="Note created" width="100%">

### Step 13: Delete a note

**Page:** `/create`

Press delete on a note you created. It is removed from the list and a **Note deleted.** message is shown.

<img src="docs/screenshots/13-delete-note.jpg" alt="Note deleted" width="100%">

### Step 14: About page

**Page:** `/about`

The about page explains the app, its features, the technologies used and the team.

<img src="docs/screenshots/14-about.jpg" alt="About page" width="100%">

### Step 15: Unknown pages show a custom 404

**Page:** any unknown URL, e.g. `/notes/999`

Opening a note ID that does not exist, or any unknown URL, shows the custom not-found page with a way back home.

<img src="docs/screenshots/15-not-found.jpg" alt="Custom 404 page" width="100%">

### Bonus: responsive layout

The layout adapts to small screens: the navigation and note cards stack neatly on a phone-sized window.

<img src="docs/screenshots/16-responsive.jpg" alt="Responsive layout on a small screen" width="320">

## Routes

| Route | What it shows | Component type |
| --- | --- | --- |
| `/` | Home page: introduction, image, quick stats and the 3 most recent notes | Server |
| `/notes` | All notes, with live search (title or content), colour-coded tag filter, sort (newest, oldest, title A–Z), favourites (★) and a "favourites only" filter | Server page + `NotesExplorer` Client Component |
| `/notes/[id]` | Dynamic route: shows one note by its ID (with its picture, if it has one) and lets the user edit it. Unknown IDs (e.g. `/notes/999`) call `notFound()` | Server page + `NoteDetails` Client Component |
| `/create` | Form to create a new note, with validation errors and a success message; new notes are listed beside the form and can be deleted | Server page + `CreateNotePanel` Client Component |
| `/about` | About the app, its features, the technologies used and the team | Server |
| any unknown URL | Custom 404 page (`app/not-found.tsx`) | Server |

`app/notes/loading.tsx` is shown while pages inside `/notes` load. Every page exports `metadata` (or `generateMetadata` for the dynamic route) with a title and description.

## Folder structure

```
app/
  layout.tsx          root layout with Navbar and Footer
  page.tsx            home page
  not-found.tsx       404 page
  globals.css
  notes/
    page.tsx          all notes
    loading.tsx       loading UI
    [id]/page.tsx     note detail (dynamic route)
  create/page.tsx     create note form
  about/page.tsx      about page
components/           12 reusable components, each with a props interface
data/
  notes.ts            20 mock notes, the list of tags and a colour for each tag
  team.ts             group members
types/
  note.ts             Note and TeamMember interfaces
public/images/        pictures shown with next/image (home illustration + 4 note pictures)
```

## Components

| Component | Type | Purpose |
| --- | --- | --- |
| `Navbar` | Server | Shared top navigation using `next/link` |
| `Footer` | Server | Shared footer listing the team |
| `Button` | Server | Reusable button; renders a `next/link` when `href` is given |
| `NoteCard` | Server | Shows one note with its tag colour; reused on Home (link only), All Notes (link + star) and Create (delete button) with different props |
| `SearchBar` | used inside a Client Component | Controlled search input |
| `TagFilter` | used inside a Client Component | Tag buttons (All, Work, Study, ...) |
| `EmptyState` | Server | Message shown when a list is empty; also used on the 404 page |
| `ConfirmationMessage` | Server | Green success message after an action |
| `NoteForm` | Client | Controlled form with validation, used for both creating and editing |
| `NotesExplorer` | Client | Holds search, tag, sort and favourites state, then filters and sorts the notes |
| `CreateNotePanel` | Client | Holds the notes created in this session, adds and deletes them, shows the success message |
| `NoteDetails` | Client | Shows a note (and its picture with `next/image`) and switches to edit mode |

**Why these are Client Components:** they use `useState` and event handlers (`onChange`, `onClick`, `onSubmit`), which only run in the browser. All pages stay Server Components because they only read mock data and pass it down as props.

## Contribution table

| Member | Pages | Components / features |
| --- | --- | --- |
| Ahmed Saeed (24i-2005) | `app/layout.tsx`, `/` (Home), `/about`, `not-found.tsx` | `Navbar`, `Footer`, `Button`, `EmptyState`, NoteNest branding, teal colour theme and responsive layout |
| Roshni Fawad (23i-2107) | `/notes`, `/notes/[id]`, `notes/loading.tsx` | `NoteCard` with tag colours, `SearchBar`, `TagFilter`, sort dropdown in `NotesExplorer`, `NoteDetails`, the 20 mock notes |
| Jan Muhammad (24I-2051) | `/create` | `NoteForm` (validation), `CreateNotePanel` with delete, `ConfirmationMessage`, favourites feature, editing, note pictures |

## Links

- Repository: https://github.com/ahmsaeed0967/NoteNest
- Video demo: https://drive.google.com/file/d/1jXPyuabRNt6FhcccRwhiS1B2c0O1UQeb/view?usp=sharing
- Vercel deployment (bonus): http://notenest0.vercel.app/

## Technologies used

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4


## Individual Contribution – Jan Muhammad (24i-2051)

### Note Management and User Experience Improvements

The note management module has been enhanced to improve input validation, accessibility, state management and protection against accidental data loss.

| Component | Implemented Improvements |
|---|---|
| `NoteForm.tsx` | Real-time character counters, input length restrictions, improved validation, accessible error messages and unsaved changes detection. |
| `CreateNotePanel.tsx` | Delete confirmation, functional state updates and descriptive success messages. |
| `ConfirmationMessage.tsx` | Accessible status announcements using ARIA attributes and an improved notification icon. |
| `NotesExplorer.tsx` | Improved favourite-note empty states, whitespace-tolerant search, accessible favourite toggle and filter reset controls. |
| `NoteDetails.tsx` | Unsaved changes warning, discard confirmation and improved rendering of lengthy note content. |

### React Concepts Applied

- Controlled form components.
- State management using the `useState` hook.
- Unique accessible identifiers using `useId`.
- Functional state updates.
- Parent-child communication through callback props.
- Conditional rendering.
- Array filtering, searching and sorting.
- Event handling and input validation.

### Accessibility Improvements

ARIA status announcements, accessible validation messages and favourite-toggle state indicators improve usability for users of assistive technologies.

### Technical Scope

All enhancements maintain the original frontend-only architecture using Next.js, React, TypeScript and Tailwind CSS. No external dependencies, backend services or database systems have been introduced.

### Testing

The following scenarios should be verified before merging the contribution:

- Valid and invalid note creation.
- Character limit enforcement.
- Whitespace-only input rejection.
- Note deletion confirmation and cancellation.
- Favourite-note filtering and empty states.
- Editing and saving notes.
- Cancelling editing with and without unsaved changes.
- Successful TypeScript compilation and production build.
:::
