-- ============================================================================
-- Migration 021: Phase 1 — Smart Vocabulary & Linguistic Metadata Enrichment
-- 100% additive & idempotent migration. Zero destructive DDL/DML; preserves
-- all existing learner SRS history (`vocabulary_reviews`, `vocabulary_review_history`,
-- `user_vocabulary_bookmarks`) and existing catalog rows.
-- ============================================================================

-- 1. Enrich public.vocabulary_items with structured Phase 1 metadata
ALTER TABLE public.vocabulary_items
  ADD COLUMN IF NOT EXISTS difficulty_tier TEXT,
  ADD COLUMN IF NOT EXISTS de_verb_forms JSONB,
  ADD COLUMN IF NOT EXISTS zh_example_pinyin TEXT,
  ADD COLUMN IF NOT EXISTS related_words JSONB,
  ADD COLUMN IF NOT EXISTS accepted_meanings_vi TEXT[];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint
    WHERE conname = 'vocabulary_items_difficulty_tier_check'
      AND conrelid = 'public.vocabulary_items'::regclass
  ) THEN
    ALTER TABLE public.vocabulary_items
      ADD CONSTRAINT vocabulary_items_difficulty_tier_check
      CHECK (
        difficulty_tier IS NULL
        OR difficulty_tier IN ('easy', 'medium', 'hard', 'advanced')
      );
  END IF;
END
$$;

-- 2. Backfill difficulty_tier safely ONLY where currently NULL (never overwrites curated values)
UPDATE public.vocabulary_items
SET difficulty_tier = CASE
  WHEN language_code = 'de' AND UPPER(level_code) IN ('A1') THEN 'easy'
  WHEN language_code = 'de' AND UPPER(level_code) IN ('A2') THEN 'medium'
  WHEN language_code = 'de' AND UPPER(level_code) IN ('B1') THEN 'hard'
  WHEN language_code = 'de' AND UPPER(level_code) IN ('B2', 'C1', 'C2') THEN 'advanced'
  WHEN language_code = 'zh' AND level_code IN ('1', 'HSK 1', 'Band A (Level 1-2)') THEN 'easy'
  WHEN language_code = 'zh' AND level_code IN ('2', 'HSK 2') THEN 'medium'
  WHEN language_code = 'zh' AND level_code IN ('3', '4', 'HSK 3', 'HSK 4', 'Band B (Level 3-4)') THEN 'hard'
  WHEN language_code = 'zh' AND level_code IN ('5', '6', '7-9', 'HSK 5', 'HSK 6', 'Band C (Level 5-6)') THEN 'advanced'
  ELSE 'medium'
END
WHERE difficulty_tier IS NULL;

-- 3. Composite index for Smart Flashcard & 60s Reflex Quiz filtering by language/framework/level/difficulty
CREATE INDEX IF NOT EXISTS idx_vocab_items_lang_fw_level_diff
  ON public.vocabulary_items (language_code, framework_id, level_code, difficulty_tier)
  WHERE is_published = TRUE;

-- 4. Force PostgREST schema cache reload
NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK GUIDE (Manual execution ONLY if reverting Migration 021)
-- Note: Dropping these additive columns does NOT affect existing vocabulary rows,
-- learner SRS reviews, bookmarks, or exam results.
--
--   BEGIN;
--     DROP INDEX IF EXISTS public.idx_vocab_items_lang_fw_level_diff;
--     ALTER TABLE public.vocabulary_items
--       DROP CONSTRAINT IF EXISTS vocabulary_items_difficulty_tier_check;
--     ALTER TABLE public.vocabulary_items
--       DROP COLUMN IF EXISTS difficulty_tier,
--       DROP COLUMN IF EXISTS de_verb_forms,
--       DROP COLUMN IF EXISTS zh_example_pinyin,
--       DROP COLUMN IF EXISTS related_words,
--       DROP COLUMN IF EXISTS accepted_meanings_vi;
--   COMMIT;
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
