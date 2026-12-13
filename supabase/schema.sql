-- =====================================================================
-- Curriculum Tracker: Supabase schema (Auth + Row Level Security)
-- =====================================================================
-- Run this once in the Supabase SQL Editor on a fresh project.
-- It creates the two tables the frontend uses (see src/lib/storage.ts and
-- src/lib/configStorage.ts), enables RLS, and scopes every row to the
-- signed-in user.
--
-- Existing databases: apply supabase/migrations/*.sql in order instead.
-- The files in api/*.sql are the older single-user migrations (pre-auth).
-- Use them only to understand the history of an existing database.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. subjects: one row per course in a user's curriculum
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subjects (
    -- Course code, e.g. "IS304". Unique per user (see the primary key below);
    -- the app upserts with onConflict: 'user_id,id'.
    id            TEXT NOT NULL,
    user_id       UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    name          TEXT NOT NULL,
    credits       INTEGER NOT NULL,
    semester      TEXT NOT NULL,             -- "Semestre 1" .. "Semestre 10"
    grade         REAL,                      -- numeric grade, nullable
    status        TEXT NOT NULL DEFAULT 'missing'
                  CHECK (status IN ('completed', 'in-progress', 'missing', 'current')),
    completed     BOOLEAN DEFAULT FALSE,     -- derived from status on save
    order_index   INTEGER DEFAULT 0,         -- position inside its semester
    prerequisites TEXT[] DEFAULT '{}',       -- course codes this one depends on
    PRIMARY KEY (user_id, id)
);

CREATE INDEX IF NOT EXISTS idx_subjects_user_id   ON subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_subjects_semester  ON subjects(semester);
CREATE INDEX IF NOT EXISTS idx_subjects_completed ON subjects(completed);

-- ---------------------------------------------------------------------
-- 2. config: one row of preferences per user
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS config (
    user_id                 UUID PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    dark_mode               BOOLEAN DEFAULT FALSE,
    student_name            TEXT DEFAULT 'Cristian Gutierrez Gonzalez',
    show_prerequisite_lines BOOLEAN DEFAULT FALSE
);

-- ---------------------------------------------------------------------
-- 3. Row Level Security
-- ---------------------------------------------------------------------
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE config   ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own subjects" ON subjects;
CREATE POLICY "Users can manage their own subjects" ON subjects
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own config" ON config;
CREATE POLICY "Users can manage their own config" ON config
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
