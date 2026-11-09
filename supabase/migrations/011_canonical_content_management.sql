-- Migration 011: Canonical Content Management & Review Audit Ledger
-- Additive, strictly reversible, non-destructive migration.
-- Enforces server-authoritative review workflow and standard metadata catalog.

-- 1. Standard versions metadata table
CREATE TABLE IF NOT EXISTS public.content_standard_versions (
  id TEXT PRIMARY KEY,
  program TEXT NOT NULL,
  title TEXT NOT NULL,
  authority TEXT NOT NULL,
  version_string TEXT NOT NULL,
  publication_date DATE NOT NULL,
  effective_date DATE NOT NULL,
  syllabus_url TEXT NOT NULL,
  documentation_url TEXT,
  license_category TEXT NOT NULL DEFAULT 'proprietary',
  license_name TEXT NOT NULL,
  attribution_required BOOLEAN NOT NULL DEFAULT TRUE,
  attribution_text TEXT,
  commercial_allowed BOOLEAN NOT NULL DEFAULT FALSE,
  derivative_allowed BOOLEAN NOT NULL DEFAULT FALSE,
  rights_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verified_by TEXT,
  verified_at TIMESTAMPTZ,
  notes TEXT,
  allowed_use_description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Content Review Records Ledger
CREATE TABLE IF NOT EXISTS public.content_review_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('course', 'module', 'lesson', 'vocabulary', 'grammar', 'question')),
  entity_id TEXT NOT NULL,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  reviewer_name TEXT NOT NULL,
  reviewer_role TEXT NOT NULL CHECK (reviewer_role IN ('content_editor', 'teacher', 'admin', 'super_admin')),
  previous_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  review_notes TEXT NOT NULL,
  flagged_issues TEXT[] NOT NULL DEFAULT '{}',
  technical_validation_passed BOOLEAN NOT NULL DEFAULT TRUE,
  linguistic_review_passed BOOLEAN NOT NULL DEFAULT FALSE,
  rights_verified BOOLEAN NOT NULL DEFAULT FALSE,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for review ledger
CREATE INDEX IF NOT EXISTS content_review_entity_idx
  ON public.content_review_records (entity_type, entity_id, reviewed_at DESC);
CREATE INDEX IF NOT EXISTS content_review_reviewer_idx
  ON public.content_review_records (reviewer_id, reviewed_at DESC);

-- Enable RLS
ALTER TABLE public.content_standard_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_review_records ENABLE ROW LEVEL SECURITY;

-- Policies for content_standard_versions
DROP POLICY IF EXISTS standard_versions_public_read ON public.content_standard_versions;
CREATE POLICY standard_versions_public_read ON public.content_standard_versions
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS standard_versions_admin_write ON public.content_standard_versions;
CREATE POLICY standard_versions_admin_write ON public.content_standard_versions
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

-- Policies for content_review_records
DROP POLICY IF EXISTS review_records_editor_read ON public.content_review_records;
CREATE POLICY review_records_editor_read ON public.content_review_records
  FOR SELECT USING (public.is_content_editor());

DROP POLICY IF EXISTS review_records_editor_write ON public.content_review_records;
CREATE POLICY review_records_editor_write ON public.content_review_records
  FOR INSERT WITH CHECK (
    auth.uid() = reviewer_id AND public.is_content_editor()
  );

-- Grants
GRANT SELECT ON public.content_standard_versions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.content_standard_versions TO authenticated;
GRANT SELECT, INSERT ON public.content_review_records TO authenticated;

