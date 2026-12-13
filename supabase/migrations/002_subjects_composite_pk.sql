-- =====================================================================
-- Migration 002: make subjects unique per user, not globally
-- =====================================================================
-- Before: subjects.id (course code) was the primary key, so only one user
-- could own "IS304". After: the key is (user_id, id).
--
-- Run this in the Supabase SQL Editor BEFORE deploying the app version
-- that upserts with onConflict 'user_id,id'.
-- Safe to re-run.
-- =====================================================================

BEGIN;

-- 1. Rows without an owner can't be reached by anyone under RLS.
--    Inspect them first if you care:  SELECT * FROM subjects WHERE user_id IS NULL;
--    To keep them, assign them instead of deleting, e.g.:
--    UPDATE subjects SET user_id = '<your-auth-user-uuid>' WHERE user_id IS NULL;
DELETE FROM subjects WHERE user_id IS NULL;

-- 2. Every row must have an owner from now on.
ALTER TABLE subjects ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE subjects ALTER COLUMN user_id SET DEFAULT auth.uid();

-- 3. Swap the primary key.
ALTER TABLE subjects DROP CONSTRAINT IF EXISTS subjects_pkey;
ALTER TABLE subjects ADD CONSTRAINT subjects_pkey PRIMARY KEY (user_id, id);

COMMIT;

-- Verify: should list user_id, id
SELECT a.attname
FROM pg_index i
JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
WHERE i.indrelid = 'subjects'::regclass AND i.indisprimary;
