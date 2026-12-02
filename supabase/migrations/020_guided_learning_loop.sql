-- ============================================================================
-- Migration 020: 5-Step Guided Learning Loop (PR-2)
-- Additive & idempotent migration:
--   1. Extends public.user_settings with Guided/Hybrid preferences & 20-min default
--   2. Creates public.guided_learning_sessions for 5-step session orchestration
--   3. Enforces strict per-user RLS and least-privilege grants
-- ============================================================================

-- 1. Extend public.user_settings & align daily goal defaults to 20 minutes
ALTER TABLE public.user_settings
  ADD COLUMN IF NOT EXISTS learning_method TEXT NOT NULL DEFAULT 'five_step_loop',
  ADD COLUMN IF NOT EXISTS learning_mode TEXT NOT NULL DEFAULT 'hybrid',
  ADD COLUMN IF NOT EXISTS language_scope TEXT NOT NULL DEFAULT 'both';

ALTER TABLE public.user_settings
  ALTER COLUMN daily_goal_minutes SET DEFAULT 20;

ALTER TABLE public.study_plans
  ALTER COLUMN daily_minutes SET DEFAULT 20;

ALTER TABLE public.user_settings
  DROP CONSTRAINT IF EXISTS user_settings_learning_method_check,
  DROP CONSTRAINT IF EXISTS user_settings_learning_mode_check,
  DROP CONSTRAINT IF EXISTS user_settings_language_scope_check;

ALTER TABLE public.user_settings
  ADD CONSTRAINT user_settings_learning_method_check
    CHECK (learning_method IN ('five_step_loop')),
  ADD CONSTRAINT user_settings_learning_mode_check
    CHECK (learning_mode IN ('hybrid')),
  ADD CONSTRAINT user_settings_language_scope_check
    CHECK (language_scope IN ('de', 'zh', 'both'));

-- 2. Guided Learning Sessions orchestration table
CREATE TABLE IF NOT EXISTS public.guided_learning_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  local_date DATE NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  content_type TEXT NOT NULL CHECK (content_type IN ('beginner_step', 'lesson')),
  content_ref TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  target_minutes SMALLINT NOT NULL DEFAULT 20 CHECK (target_minutes BETWEEN 5 AND 90),
  elapsed_seconds INTEGER NOT NULL DEFAULT 0 CHECK (elapsed_seconds >= 0),
  steps_json JSONB NOT NULL DEFAULT '{
    "learn": {"status": "pending", "completedAt": null, "durationSeconds": 0},
    "listen": {"status": "pending", "completedAt": null, "durationSeconds": 0},
    "understand": {"status": "pending", "completedAt": null, "durationSeconds": 0},
    "practice": {"status": "pending", "completedAt": null, "durationSeconds": 0},
    "recall": {"status": "pending", "completedAt": null, "durationSeconds": 0}
  }'::jsonb,
  idempotency_key TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(user_id, local_date, language_code),
  UNIQUE(user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_guided_sessions_user_date
  ON public.guided_learning_sessions(user_id, local_date DESC);

-- 3. Strict per-user RLS & grants
ALTER TABLE public.guided_learning_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own guided learning sessions"
  ON public.guided_learning_sessions;
DROP POLICY IF EXISTS "Users can insert own guided learning sessions"
  ON public.guided_learning_sessions;
DROP POLICY IF EXISTS "Users can update own guided learning sessions"
  ON public.guided_learning_sessions;

CREATE POLICY "Users can read own guided learning sessions"
  ON public.guided_learning_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own guided learning sessions"
  ON public.guided_learning_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own guided learning sessions"
  ON public.guided_learning_sessions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

REVOKE ALL ON TABLE public.guided_learning_sessions FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.guided_learning_sessions TO authenticated;
GRANT ALL ON TABLE public.guided_learning_sessions TO service_role;
