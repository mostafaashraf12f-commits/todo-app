# Stage 1 Build Checklist — Full-Stack To-Do App (Dev 1)

> **Goal:** Build a fully functional, production-deployed To-Do app with **Next.js (TypeScript) + Tailwind CSS + Supabase (Postgres)** that maximizes real-world backend, networking, and Git friction—preparing you directly for Stages 2–5 of the Campus Pre-Order App.

---

## The Non-Negotiable Rules (From the Roadmap)

Before **every single commit and PR**, check these:

- [ ] **Write-First Rule:** For any new pattern in JS/TS/SQL you haven't written before, write the first one yourself (with guidance) before handing repetitive ones off to AI.
- [ ] **Explain every line:** If AI wrote (or helped write) a line of code and you cannot explain what it does and *why* it's there, **do not commit or merge it**.
- [ ] **One small feature at a time:** Commit after each working step (small, focused commits—never one giant commit at the end).
- [ ] **Check official docs for auth/security:** Whenever you touch auth, RLS, or validation, verify against the official Supabase / Next.js docs.
- [ ] **No secrets in Git or AI chats:** Never commit `.env.local` and never paste live API keys, service role keys, or real user data into any AI chat.
- [ ] **No direct pushes to `main`:** Every change goes through a feature branch + Pull Request (even working solo).

---

## Phase 0: Git, GitHub & Professional Workflow Setup

- [ ] Initialize Git in this folder (`git init`) and confirm your default branch is `main`.
- [ ] Create a public or private GitHub repository (e.g., `stage1-todo-app`) and link it as `origin`.
- [ ] Add a `README.md` (project purpose, tech stack, how to run locally) and make your first commit on `main`.
- [ ] Push `main` to GitHub.
- [ ] **Turn on Branch Protection on GitHub** for `main`:
  - Require a Pull Request before merging.
  - (Optional) Block force pushes and branch deletions.
- [ ] Create a simple GitHub Project Kanban board with columns: **Backlog → Doing → Review → Done**, and add the phases below as Issues/cards.
- [ ] Practice branch naming from now on: `feat/<name>`, `fix/<name>`, `chore/<name>`.

---

## Phase 1: Project Bootstrap & Environment Hygiene

*Branch: `chore/init-nextjs-supabase`*

- [ ] Scaffold a Next.js app (App Router, TypeScript, Tailwind CSS, ESLint) in this folder.
- [ ] Create a free **Supabase** project and note your **Project URL** and **Publishable/Anon Key** (do **not** expose the `service_role` key in client code).
- [ ] Create `.env.local` with your Supabase env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- [ ] Create `.env.example` with placeholder values (`your-project-url`, `your-anon-key`) so anyone cloning the repo knows what's needed.
- [ ] Verify `.env.local` is listed in `.gitignore` and run `git status` to confirm it is **not** tracked.
- [ ] Install `@supabase/supabase-js` (and `@supabase/ssr` if using cookie-based auth later).
- [ ] Verify the app runs locally (`npm run dev`), open a PR, review your own diff on GitHub, and merge to `main`.

---

## Phase 2: Database Schema & Data Integrity (SQL First)

*Branch: `feat/db-schema`*

> **Why:** As Dev 1, the database is your home turf. Don't just click around in the UI—version your SQL so your schema is reproducible.

- [ ] Create a `supabase/schema.sql` file in the repo to keep your schema version-controlled.
- [ ] Design and run the SQL in Supabase to create a `todos` table with real constraints:
  - `id`: `uuid` primary key (`default gen_random_uuid()`)
  - `title`: `text not null` with a `CHECK (char_length(trim(title)) between 1 and 120)`
  - `description`: `text` (nullable, `CHECK (description is null or char_length(description) <= 500)`)
  - `is_completed`: `boolean not null default false`
  - `priority`: `text not null default 'medium'` with `CHECK (priority in ('low', 'medium', 'high'))`
  - `due_at`: `timestamptz` (nullable — **always store times in UTC!**)
  - `created_at`: `timestamptz not null default now()`
  - `updated_at`: `timestamptz not null default now()`
- [ ] Add a Postgres trigger (or handle on update) so `updated_at` updates whenever a row is modified.
- [ ] **Friction Drill — Database Constraints:** Try inserting a todo with an empty title `""` or invalid priority `'urgent'` directly in the Supabase SQL Editor. Confirm Postgres rejects it.
- [ ] Define matching TypeScript types/interfaces in `src/types/todo.ts` (avoid `any`).
- [ ] Commit, push, open PR, explain every line of SQL + TS, and merge.

---

## Phase 3: Build a Real REST API (Your Network Deep-Dive)

*Branch: `feat/todos-api`*

> **Why:** You mentioned you haven't practiced the network part much yet. Instead of calling Supabase directly from React components, build **Next.js Route Handlers** (`src/app/api/todos/...`) so you actually build and debug HTTP, JSON, REST, headers, and status codes.

- [ ] Write a clean API contract in `API_CONTRACT.md` *before* coding (endpoints, methods, request JSON, response JSON, status codes).
- [ ] Implement `GET /api/todos` (`src/app/api/todos/route.ts`):
  - Returns JSON `{ data: Todo[] }` with HTTP `200 OK`.
  - Supports query parameters: `?status=all|active|completed`, `?priority=low|medium|high`, `?search=<text>`, `?sort=created_at|due_at`.
- [ ] Implement `POST /api/todos` (`src/app/api/todos/route.ts`):
  - Parses JSON safely (catch malformed JSON and return `400 Bad Request`).
  - Validates inputs on the server (required `title`, length limits, valid `priority`, valid ISO date for `due_at`). Return `400` or `422` with a clear `{ error: "..." }` JSON body on failure.
  - Inserts into Supabase and returns `{ data: Todo }` with HTTP `201 Created`.
- [ ] Implement `PATCH /api/todos/[id]` (`src/app/api/todos/[id]/route.ts`):
  - Validates UUID format (`400` if invalid UUID—don't let Postgres throw a raw 500!).
  - Updates only allowed fields (whitelist `title`, `description`, `is_completed`, `priority`, `due_at`—never blindly spread `req.json()` into `.update()`).
  - Returns `404 Not Found` if no row with that ID exists.
  - Returns `200 OK` with the updated todo.
- [ ] Implement `DELETE /api/todos/[id]` (`src/app/api/todos/[id]/route.ts`):
  - Validates UUID format (`400`).
  - Returns `404 Not Found` if the ID doesn't exist.
  - Returns `200 OK` (or `204 No Content`) on success.
- [ ] Never leak raw database/stack errors to the client—log the real error on the server (`console.error`) and return a safe `500 Internal Server Error` JSON message.

### Network Friction Drills (Do ALL of these before moving on!)

Test your API **without using your UI** (use PowerShell `Invoke-RestMethod`, `curl.exe`, or Postman/Bruno/Thunder Client):

- [ ] Send `POST /api/todos` with valid JSON → confirm `201` + `Content-Type: application/json`.
- [ ] Send `POST /api/todos` with broken JSON (`{title: oops}`) → confirm `400` (not `500`!).
- [ ] Send `POST /api/todos` with `{ "title": "   " }` → confirm `400`/`422`.
- [ ] Send `GET /api/todos?status=active&priority=high` → confirm filtering works on the server.
- [ ] Send `PATCH /api/todos/not-a-uuid` → confirm `400`.
- [ ] Send `PATCH /api/todos/00000000-0000-0000-0000-000000000000` → confirm `404`.
- [ ] Send `PUT /api/todos` (an unsupported method) → confirm Next.js returns `405 Method Not Allowed`.
- [ ] Commit, open PR, explain every line of your route handlers, and merge.

---

## Phase 4: Frontend UI & Real-World Client/Network Friction

*Branch: `feat/todo-ui`*

- [ ] Build a clean, usable UI using Tailwind CSS that talks **only** to your `/api/todos` endpoints via `fetch()`:
  - Add todo form (title, optional description, priority, optional due date).
  - Todo list with checkbox toggle (`PATCH`), inline or modal edit (`PATCH`), and delete (`DELETE`).
  - Filter bar (All / Active / Completed, Priority filter, Search input).
  - Display `due_at` converted from UTC into the user's local timezone, and highlight overdue tasks.
- [ ] Handle **all 4 UI states** explicitly:
  - Loading state (initial fetch + per-action pending state).
  - Empty state (no todos yet vs. no todos match filter).
  - Error state (visible banner with a "Retry" button).
  - Success state.

### Browser DevTools & Edge-Case Friction Drills

Open Chrome/Edge DevTools → **Network** tab while testing:

- [ ] **Inspect real HTTP traffic:** Create, toggle, filter, and delete a todo. For each request, inspect the **Method**, **Status Code**, **Request Headers**, **Request Payload**, and **Response JSON**.
- [ ] **Slow 3G & Double-Click Race Condition:** Set Network throttling to **Slow 3G**. Click "Add Todo" rapidly 3 times in a row.
  - *Problem to fix:* Did it create 3 duplicate todos? Disable the button while submitting (`isSubmitting`) so double-clicks can't create duplicates.
- [ ] **Offline / Server Failure Test:** Set Network to **Offline** (or stop your dev server temporarily) and try toggling or creating a todo.
  - *Problem to fix:* Does the UI lie and pretend it saved, or does it show a clear error and keep the real state?
- [ ] **Hard Refresh Persistence:** Reload the page (`Ctrl+Shift+R`) and verify all data comes back from Postgres accurately.
- [ ] Commit, open PR, explain every line, and merge.

---

## Phase 5: Real-World Backend Friction (Preview of Stages 2–4)

These drills give you early exposure to the exact problems you'll face in the Campus Pre-Order App.

### 5A. Auth & Row-Level Security (RLS) — *Branch: `feat/auth-rls`*

- [ ] Add `user_id uuid references auth.users(id) on delete cascade not null` to your `todos` table (save the migration SQL in `supabase/`).
- [ ] Enable **Row-Level Security (RLS)** on `todos` in Supabase.
- [ ] Write RLS policies so a logged-in user can only `SELECT`, `INSERT`, `UPDATE`, and `DELETE` rows where `auth.uid() = user_id`.
- [ ] Add basic Email + Password **Sign Up / Log In / Log Out** using Supabase Auth (`@supabase/ssr` with cookies so your Next.js API routes know who is logged in!).
- [ ] Protect `/api/todos` routes: if no authenticated user session exists, return `401 Unauthorized`.
- [ ] **Security Friction Drill (IDOR Attack):**
  1. Sign up as **User A** and create a todo. Copy its `id`.
  2. Sign in as **User B** in an Incognito window.
  3. Try to `PATCH` or `DELETE` User A's todo `id` using User B's session (via DevTools Console `fetch()` or `curl` with User B's cookie).
  4. **Verify it fails** (`404` or `403`) and User A's todo is untouched!

### 5B. Git Merge Conflict Drill — *Branch: `chore/conflict-drill`*

- [ ] Create two branches from `main`: `feat/conflict-a` and `feat/conflict-b`.
- [ ] Edit the **same lines** of `README.md` (or a component title) differently on both branches.
- [ ] Open a PR for `feat/conflict-a` and merge it into `main`.
- [ ] Open a PR for `feat/conflict-b` — GitHub will warn you of a **merge conflict**.
- [ ] Pull `main` locally, merge `main` into `feat/conflict-b` (`git merge main`), resolve the `<<<<<<< / ======= / >>>>>>>` markers cleanly by hand, commit the resolution, push, and merge the PR.

---

## Phase 6: Production Deployment & Live Friction (Vercel)

*Branch: `chore/deploy-prep`*

- [ ] Run `npm run build` locally first and fix **every** TypeScript or ESLint error (production builds are stricter than `npm run dev`!).
- [ ] Connect your GitHub repo to **Vercel** (free tier).
- [ ] Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
- [ ] Update your Supabase Auth **Site URL** and **Redirect URLs** to include your live `https://<your-app>.vercel.app` domain.
- [ ] Deploy and test the **live production URL** (not localhost!):
  - Sign up, log in, create, edit, filter, toggle, delete, refresh.
  - Open DevTools Network tab on the live site and verify HTTPS requests & status codes.
  - Trigger a `400` or `404` on your live API and check **Vercel → Logs** to see how server logs look in production.
- [ ] Add the live URL to your `README.md` and merge via PR.

---

## Phase 7: Stage 1 Graduation Check

Before moving on to **Stage 2 (Database & SQLBolt)**, confirm you can answer all of these out loud without looking them up:

- [ ] What is the difference between `GET`, `POST`, `PATCH`, and `DELETE`?
- [ ] When should an API return `200`, `201`, `400`, `401`, `404`, `405`, and `500`?
- [ ] Why do we validate data on the server even when the frontend form already validates it?
- [ ] Why do we store timestamps in UTC (`timestamptz`) in Postgres instead of local time?
- [ ] What does Row-Level Security (RLS) protect against, and why isn't hiding buttons in React enough?
- [ ] How do you create a branch, open a PR, and resolve a Git merge conflict?
- [ ] Can you explain **every file** in this repository line by line?

---

### Working Together With AI on This Checklist
When you're ready to start a phase, tell me which step you're on (e.g., *"Let's start Phase 0"* or *"Help me design `API_CONTRACT.md` for Phase 3"*). I'll keep steps small, challenge you with questions before you commit, and make sure you can explain every line before merging.
