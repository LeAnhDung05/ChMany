-- ============================================================================
-- Migration 032: Open vocabulary source rights, translation workflow & staging
-- Additive and idempotent. No published vocabulary or learner progress is
-- changed. Imports remain in vocabulary_staging_items pending human review.
-- ============================================================================

ALTER TABLE public.vocabulary_source_documents
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS license_url TEXT,
  ADD COLUMN IF NOT EXISTS license_version TEXT,
  ADD COLUMN IF NOT EXISTS commercial_use_allowed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS share_alike_required BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS rights_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS attribution_required BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.vocabulary_staging_items
  ADD COLUMN IF NOT EXISTS external_source_key TEXT,
  ADD COLUMN IF NOT EXISTS source_record_id TEXT,
  ADD COLUMN IF NOT EXISTS source_gloss_en TEXT,
  ADD COLUMN IF NOT EXISTS source_example_en TEXT,
  ADD COLUMN IF NOT EXISTS source_license_category TEXT,
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS attribution_text TEXT,
  ADD COLUMN IF NOT EXISTS translation_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS translation_model TEXT,
  ADD COLUMN IF NOT EXISTS frequency_rank INTEGER,
  ADD COLUMN IF NOT EXISTS frequency_per_million NUMERIC(12,4),
  ADD COLUMN IF NOT EXISTS zh_pinyin_numbered TEXT,
  ADD COLUMN IF NOT EXISTS zh_hsk_band TEXT,
  ADD COLUMN IF NOT EXISTS zh_hsk_sequence INTEGER,
  ADD COLUMN IF NOT EXISTS zh_hsk2_level TEXT,
  ADD COLUMN IF NOT EXISTS zh_example_pinyin TEXT;

ALTER TABLE public.vocabulary_items
  ADD COLUMN IF NOT EXISTS source_license_category TEXT,
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS attribution_text TEXT,
  ADD COLUMN IF NOT EXISTS translation_status TEXT,
  ADD COLUMN IF NOT EXISTS translation_model TEXT,
  ADD COLUMN IF NOT EXISTS frequency_rank INTEGER,
  ADD COLUMN IF NOT EXISTS frequency_per_million NUMERIC(12,4),
  ADD COLUMN IF NOT EXISTS zh_pinyin_numbered TEXT,
  ADD COLUMN IF NOT EXISTS zh_hsk_band TEXT,
  ADD COLUMN IF NOT EXISTS zh_hsk_sequence INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint
    WHERE conname = 'vocabulary_staging_translation_status_check'
      AND conrelid = 'public.vocabulary_staging_items'::regclass
  ) THEN
    ALTER TABLE public.vocabulary_staging_items
      ADD CONSTRAINT vocabulary_staging_translation_status_check
      CHECK (translation_status IN ('pending', 'machine_translated', 'human_reviewed', 'approved', 'rejected'));
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_vocabulary_staging_source_external_key
  ON public.vocabulary_staging_items (source_doc_id, external_source_key)
  WHERE external_source_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_vocabulary_staging_frequency
  ON public.vocabulary_staging_items (language_code, frequency_rank)
  WHERE frequency_rank IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_vocabulary_staging_hsk_band_sequence
  ON public.vocabulary_staging_items (framework_id, zh_hsk_band, zh_hsk_sequence)
  WHERE zh_hsk_band IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_vocabulary_items_open_source_frequency
  ON public.vocabulary_items (language_code, frequency_rank)
  WHERE frequency_rank IS NOT NULL;

-- Refresh PostgREST without touching learner data.
NOTIFY pgrst, 'reload schema';

-- Verification queries (run after migration):
-- SELECT column_name FROM information_schema.columns
-- WHERE table_schema='public' AND table_name='vocabulary_staging_items'
--   AND column_name IN ('external_source_key','translation_status','source_license_category');
-- SELECT indexname FROM pg_indexes
-- WHERE schemaname='public' AND indexname='uq_vocabulary_staging_source_external_key';
