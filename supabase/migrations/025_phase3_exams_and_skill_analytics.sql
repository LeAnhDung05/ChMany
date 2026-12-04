-- ============================================================================
-- Migration 025: Phase 3 — International Exam Blueprints & 4-Skill Practice Logs
-- 100% additive & idempotent. Zero destructive DDL/DML; preserves all existing
-- learner progress, exam attempts, results, SRS reviews, and history.
-- ============================================================================

-- 1. Enrich public.examinations with official blueprint metadata & modular flag
ALTER TABLE public.examinations
  ADD COLUMN IF NOT EXISTS exam_code TEXT,
  ADD COLUMN IF NOT EXISTS blueprint_version TEXT,
  ADD COLUMN IF NOT EXISTS is_modular BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS passing_rules TEXT,
  ADD COLUMN IF NOT EXISTS rubric_config JSONB;

CREATE INDEX IF NOT EXISTS idx_examinations_lang_fw_level_pub
  ON public.examinations (language_code, exam_framework, level_code, is_published);

-- 2. Track optional modular skill selection on examination_attempts
ALTER TABLE public.examination_attempts
  ADD COLUMN IF NOT EXISTS selected_skill TEXT
  CHECK (
    selected_skill IS NULL
    OR selected_skill IN ('listening', 'reading', 'writing', 'speaking', 'grammar', 'vocabulary')
  );

-- 3. Persistent per-skill practice log for 4-Skill Studio (Reading/Listening/Writing/Speaking)
CREATE TABLE IF NOT EXISTS public.user_skill_practice_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  skill TEXT NOT NULL CHECK (skill IN ('reading', 'listening', 'writing', 'speaking')),
  level_code TEXT NOT NULL,
  topic_label TEXT,
  task_id TEXT NOT NULL,
  score_earned NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (score_earned >= 0),
  max_score NUMERIC(6, 2) NOT NULL DEFAULT 100 CHECK (max_score > 0),
  percentage NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (percentage BETWEEN 0 AND 100),
  duration_seconds INT NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  is_ai_reference BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_user_skill_logs_user_lang_skill_created
  ON public.user_skill_practice_logs (user_id, language_code, skill, created_at DESC);

ALTER TABLE public.user_skill_practice_logs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_skill_practice_logs'
      AND policyname = 'Users can read own skill practice logs'
  ) THEN
    CREATE POLICY "Users can read own skill practice logs"
      ON public.user_skill_practice_logs
      FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_skill_practice_logs'
      AND policyname = 'Users can insert own skill practice logs'
  ) THEN
    CREATE POLICY "Users can insert own skill practice logs"
      ON public.user_skill_practice_logs
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_skill_practice_logs'
      AND policyname = 'Users can delete own skill practice logs'
  ) THEN
    CREATE POLICY "Users can delete own skill practice logs"
      ON public.user_skill_practice_logs
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END
$$;

GRANT SELECT, INSERT, DELETE ON public.user_skill_practice_logs TO authenticated;

-- 4. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK GUIDE (Manual execution ONLY if reverting Migration 025)
-- Note: Dropping user_skill_practice_logs removes only standalone 4-skill studio
-- practice logs; all examination_attempts, examination_results, SRS reviews,
-- and lesson_progress remain completely intact.
--
--   BEGIN;
--     DROP TABLE IF EXISTS public.user_skill_practice_logs;
--     DROP INDEX IF EXISTS public.idx_examinations_lang_fw_level_pub;
--     ALTER TABLE public.examination_attempts
--       DROP COLUMN IF EXISTS selected_skill;
--     ALTER TABLE public.examinations
--       DROP COLUMN IF EXISTS exam_code,
--       DROP COLUMN IF EXISTS blueprint_version,
--       DROP COLUMN IF EXISTS is_modular,
--       DROP COLUMN IF EXISTS passing_rules,
--       DROP COLUMN IF EXISTS rubric_config;
--   COMMIT;
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
