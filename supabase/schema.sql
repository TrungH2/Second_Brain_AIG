-- ═══════════════════════════════════════════
-- Second Brain — Database Schema
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════

-- Table: notes
CREATE TABLE IF NOT EXISTS notes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('text', 'url', 'pdf')),
  title       TEXT NOT NULL,
  raw_content TEXT NOT NULL,
  summary     TEXT NOT NULL,
  tags        TEXT[] DEFAULT '{}',
  source_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- Full-text search index
CREATE INDEX IF NOT EXISTS notes_fts ON notes USING GIN (
  to_tsvector('english', title || ' ' || summary || ' ' || raw_content)
);

-- Tag index for array searches
CREATE INDEX IF NOT EXISTS notes_tags ON notes USING GIN (tags);

-- User ID index for fast user-scoped queries
CREATE INDEX IF NOT EXISTS notes_user_id ON notes (user_id);

-- Table: chat_history
CREATE TABLE IF NOT EXISTS chat_history (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role       TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- User ID index for chat history
CREATE INDEX IF NOT EXISTS chat_history_user_id ON chat_history (user_id);

-- ═══════════════════════════════════════════
-- Row Level Security (RLS)
-- ═══════════════════════════════════════════

-- Notes: Only owner can CRUD their own notes
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notes"
  ON notes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notes"
  ON notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes"
  ON notes FOR DELETE
  USING (auth.uid() = user_id);

-- Chat: Only owner can CRUD their own chat messages
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own chat"
  ON chat_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat"
  ON chat_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own chat"
  ON chat_history FOR DELETE
  USING (auth.uid() = user_id);
