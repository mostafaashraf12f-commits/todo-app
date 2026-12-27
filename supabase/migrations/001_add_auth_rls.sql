-- Phase 5A Migration: Add user ownership (user_id) and enforce Row-Level Security (RLS)
-- Run this in Supabase Dashboard -> SQL Editor.

BEGIN;

-- 1. Wipe old unowned test rows from Phases 3–4 (otherwise Postgres rejects NOT NULL on user_id)
TRUNCATE TABLE public.todos;

-- 2. Add a `user_id` column pointing to Supabase's built-in `auth.users` table
--    - REFERENCES auth.users(id): must be a real registered user
--    - ON DELETE CASCADE: if a user deletes their account, auto-delete their todos
ALTER TABLE public.todos
  ADD COLUMN IF NOT EXISTS user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE;

-- Speed up queries that filter by `user_id`
CREATE INDEX IF NOT EXISTS idx_todos_user_id ON public.todos (user_id);

-- 3. Revoke temporary anonymous access & turn on Row-Level Security (default-deny)
REVOKE ALL ON TABLE public.todos FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.todos TO authenticated;
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies (so logged-in users can ONLY touch rows where `auth.uid() = user_id`)
DROP POLICY IF EXISTS "Users can view their own todos" ON public.todos;
CREATE POLICY "Users can view their own todos"
  ON public.todos
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own todos" ON public.todos;
CREATE POLICY "Users can create their own todos"
  ON public.todos
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own todos" ON public.todos;
CREATE POLICY "Users can delete their own todos"
  ON public.todos
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own todos" ON public.todos;
CREATE POLICY "Users can update their own todos"
  ON public.todos
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


COMMIT;
