-- ============================================================================
-- Migration 023: Phase 2 — Topic Curriculum Metadata & Dictionary Lookup History
-- 100% additive & idempotent migration. Zero destructive DDL/DML; preserves all
-- existing learner progress, SRS records, bookmarks, and exam history.
-- ============================================================================

-- 1. Enrich public.courses and public.lessons with topic/skill/review metadata
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS topic_slug TEXT;

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS topic_slug TEXT,
  ADD COLUMN IF NOT EXISTS skill_tags TEXT[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS review_summary_vi TEXT,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_courses_lang_published_order
  ON public.courses (language_code, is_published, order_index);

CREATE INDEX IF NOT EXISTS idx_lessons_unit_published_order
  ON public.lessons (unit_id, is_published, order_index);

-- 2. Persistent per-user Dictionary Lookup History (Section VI — Lookup Tools)
CREATE TABLE IF NOT EXISTS public.user_dictionary_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  query_text TEXT NOT NULL CHECK (char_length(trim(query_text)) BETWEEN 1 AND 120),
  matched_vocabulary_id UUID REFERENCES public.vocabulary_items(id) ON DELETE SET NULL,
  matched_word TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_user_dict_history_user_lang_created
  ON public.user_dictionary_history (user_id, language_code, created_at DESC);

ALTER TABLE public.user_dictionary_history ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_dictionary_history'
      AND policyname = 'Users can read own dictionary history'
  ) THEN
    CREATE POLICY "Users can read own dictionary history"
      ON public.user_dictionary_history
      FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_dictionary_history'
      AND policyname = 'Users can insert own dictionary history'
  ) THEN
    CREATE POLICY "Users can insert own dictionary history"
      ON public.user_dictionary_history
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_dictionary_history'
      AND policyname = 'Users can delete own dictionary history'
  ) THEN
    CREATE POLICY "Users can delete own dictionary history"
      ON public.user_dictionary_history
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END
$$;

GRANT SELECT, INSERT, DELETE ON public.user_dictionary_history TO authenticated;

-- 3. Force PostgREST schema cache reload
NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK GUIDE (Manual execution ONLY if reverting Migration 023)
-- Note: Dropping user_dictionary_history deletes only dictionary search logs;
-- existing vocabulary, SRS reviews, bookmarks, courses, and lessons remain intact.
--
--   BEGIN;
--     DROP TABLE IF EXISTS public.user_dictionary_history;
--     DROP INDEX IF EXISTS public.idx_courses_lang_published_order;
--     DROP INDEX IF EXISTS public.idx_lessons_unit_published_order;
--     ALTER TABLE public.lessons
--       DROP COLUMN IF EXISTS topic_slug,
--       DROP COLUMN IF EXISTS skill_tags,
--       DROP COLUMN IF EXISTS review_summary_vi,
--       DROP COLUMN IF EXISTS published_at;
--     ALTER TABLE public.courses
--       DROP COLUMN IF EXISTS topic_slug;
--   COMMIT;
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
