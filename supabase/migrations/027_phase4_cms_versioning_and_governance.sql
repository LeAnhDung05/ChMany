-- ============================================================================
-- Migration 027: Phase 4 — CMS Content Versioning, Editorial Governance & Dedup Metadata
-- 100% additive & idempotent. Zero destructive DDL/DML; preserves all existing
-- catalog records, learner progress, SRS reviews, exam attempts, and results.
-- ============================================================================

-- 1. Standardize governance & timestamp columns across core catalog tables
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

ALTER TABLE public.course_units
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

ALTER TABLE public.vocabulary_items
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

ALTER TABLE public.grammar_topics
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

ALTER TABLE public.question_bank
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

ALTER TABLE public.examinations
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'published'
    CHECK (editorial_status IN ('draft', 'pending_review', 'approved', 'published', 'archived')),
  ADD COLUMN IF NOT EXISTS content_version TEXT NOT NULL DEFAULT '1.0.0',
  ADD COLUMN IF NOT EXISTS source_origin TEXT NOT NULL DEFAULT 'chmany_original',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

-- 2. Non-destructive deduplication & lookup indexes (language + level + slug)
CREATE INDEX IF NOT EXISTS idx_courses_lang_level_status
  ON public.courses (language_code, level_code, editorial_status, is_published);

CREATE INDEX IF NOT EXISTS idx_lessons_lang_level_status
  ON public.lessons (language_code, level_code, editorial_status, is_published);

CREATE INDEX IF NOT EXISTS idx_vocab_lang_level_word
  ON public.vocabulary_items (language_code, level_code, lower(word));

CREATE INDEX IF NOT EXISTS idx_grammar_lang_level_slug
  ON public.grammar_topics (language_code, level_code, slug);

CREATE INDEX IF NOT EXISTS idx_question_bank_lang_skill_status
  ON public.question_bank (language_code, skill, editorial_status, is_published);

-- 3. Content Revisions Table (Immutable version history & one-click rollback support)
CREATE TABLE IF NOT EXISTS public.cms_content_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (
    entity_type IN ('course', 'unit', 'lesson', 'vocabulary', 'grammar', 'question', 'exam')
  ),
  entity_id TEXT NOT NULL,
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  level_code TEXT,
  version_number INT NOT NULL DEFAULT 1 CHECK (version_number >= 1),
  version_label TEXT NOT NULL DEFAULT '1.0.0',
  editorial_status TEXT NOT NULL CHECK (
    editorial_status IN ('draft', 'pending_review', 'approved', 'published', 'archived')
  ),
  change_summary_vi TEXT NOT NULL,
  source_origin TEXT NOT NULL DEFAULT 'chmany_cms',
  snapshot JSONB NOT NULL,
  validation_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_cms_revisions_entity_version UNIQUE (entity_type, entity_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_cms_revisions_entity_created
  ON public.cms_content_revisions (entity_type, entity_id, version_number DESC);

CREATE INDEX IF NOT EXISTS idx_cms_revisions_lang_created
  ON public.cms_content_revisions (language_code, created_at DESC);

ALTER TABLE public.cms_content_revisions ENABLE ROW LEVEL SECURITY;

-- Strict editorial RBAC via public.user_roles: students NEVER see or write CMS revisions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'cms_content_revisions'
      AND policyname = 'Editorial staff can read CMS content revisions'
  ) THEN
    CREATE POLICY "Editorial staff can read CMS content revisions"
      ON public.cms_content_revisions
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1
          FROM public.user_roles ur
          WHERE ur.user_id = auth.uid()
            AND ur.role IN ('content_editor', 'teacher', 'admin', 'super_admin')
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'cms_content_revisions'
      AND policyname = 'Editorial writers can insert CMS content revisions'
  ) THEN
    CREATE POLICY "Editorial writers can insert CMS content revisions"
      ON public.cms_content_revisions
      FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1
          FROM public.user_roles ur
          WHERE ur.user_id = auth.uid()
            AND ur.role IN ('content_editor', 'admin', 'super_admin')
        )
      );
  END IF;
END
$$;

GRANT SELECT, INSERT ON public.cms_content_revisions TO authenticated;

-- 4. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK GUIDE (Manual execution ONLY if reverting Migration 027)
-- Note: Dropping cms_content_revisions removes only editorial version snapshots;
-- all courses, lessons, vocabulary, exams, learner progress, SRS reviews, and
-- examination_results remain 100% intact.
--
--   BEGIN;
--     DROP TABLE IF EXISTS public.cms_content_revisions;
--     DROP INDEX IF EXISTS public.idx_courses_lang_level_status;
--     DROP INDEX IF EXISTS public.idx_lessons_lang_level_status;
--     DROP INDEX IF EXISTS public.idx_vocab_lang_level_word;
--     DROP INDEX IF EXISTS public.idx_grammar_lang_level_slug;
--     DROP INDEX IF EXISTS public.idx_question_bank_lang_skill_status;
--     ALTER TABLE public.examinations
--       DROP COLUMN IF EXISTS editorial_status,
--       DROP COLUMN IF EXISTS content_version,
--       DROP COLUMN IF EXISTS source_origin,
--       DROP COLUMN IF EXISTS updated_at;
--     ALTER TABLE public.grammar_topics
--       DROP COLUMN IF EXISTS slug,
--       DROP COLUMN IF EXISTS updated_at;
--     ALTER TABLE public.question_bank DROP COLUMN IF EXISTS updated_at;
--     ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS updated_at;
--     ALTER TABLE public.lessons DROP COLUMN IF EXISTS updated_at;
--     ALTER TABLE public.course_units DROP COLUMN IF EXISTS updated_at;
--     ALTER TABLE public.courses DROP COLUMN IF EXISTS updated_at;
--   COMMIT;
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
