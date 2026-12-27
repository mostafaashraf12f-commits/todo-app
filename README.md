# Stage 1 To-Do App (Dev 1 Foundations)

A full-stack To-Do application built with **Next.js (TypeScript)**, **Tailwind CSS**, and **Supabase (Postgres)** as part of the Stage 1 Foundations milestone for the Campus Pre-Order App roadmap.

**Live Production URL:** https://todoapp-gilt-pi.vercel.app/

## Tech Stack
- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL + Cookie-based SSR Auth + Row-Level Security)
- **Hosting:** Vercel

## Learning Goals
- Git & GitHub workflow (feature branches, PRs, protected `main`, merge conflict resolution)
- HTTP, REST APIs, JSON validation, and proper status codes (see [`API_CONTRACT.md`](./API_CONTRACT.md))
- Server-side validation, UTC timestamps, and Row-Level Security (RLS)

## Getting Started (Local)

### Prerequisites
- Node.js 20+ and npm
- A Supabase project

### Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and add your Supabase project values:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   *(Never commit `.env.local` or expose your `service_role` key.)*
3. Run the SQL files in your Supabase SQL Editor in order:
   1. `supabase/schema.sql`
   2. `supabase/migrations/001_add_auth_rls.sql`
4. Start the local dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
