-- ============================================================================
-- Migration 020: 5-Step Guided Learning Loop (PR-2 / RC2)
-- Additive & idempotent migration:
--   1. P2-01: Extends public.user_settings with Guided/Hybrid preferences,
--      daily_goal_customized flag, 20-min defaults, and safe legacy backfill
--      (upgrades only untouched auto-default 15-min rows without overwriting
--      explicit user choices).
--   2. P1-02: Creates public.guided_learning_sessions enforcing 1 shared
--      20-minute Guided Session per (user_id, local_date) so language locks
--      once today's session starts.
--   3. P1-04: Adds BEFORE UPDATE trigger guard_completed_guided_session()
--      preventing stale PATCH writes from reverting completed sessions.
--   4. P1-03: Adds atomic SECURITY DEFINER RPC complete_guided_learning_session()
--      that validates steps, awards idempotent XP, and marks completed inside
--      a single PostgreSQL transaction (full rollback on XP failure).
--   5. Enforces strict per-user RLS and least-privilege grants.
-- ============================================================================

-- 1. Extend public.user_settings & safely migrate untouched legacy 15m defaults (P2-01)
ALTER TABLE public.user_settings
  ADD COLUMN IF NOT EXISTS learning_method TEXT NOT NULL DEFAULT 'five_step_loop',
  ADD COLUMN IF NOT EXISTS learning_mode TEXT NOT NULL DEFAULT 'hybrid',
  ADD COLUMN IF NOT EXISTS language_scope TEXT NOT NULL DEFAULT 'both',
  ADD COLUMN IF NOT EXISTS daily_goal_customized BOOLEAN NOT NULL DEFAULT FALSE;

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

-- Mark rows that were explicitly customized (non-15 value or updated after creation)
UPDATE public.user_settings
SET daily_goal_customized = TRUE
WHERE daily_goal_customized = FALSE
  AND (
    daily_goal_minutes <> 15
    OR updated_at > created_at
    OR EXISTS (
      SELECT 1
      FROM public.study_plans sp
      WHERE sp.user_id = public.user_settings.user_id
        AND (sp.daily_minutes <> 15 OR sp.updated_at > sp.created_at)
    )
  );

-- Upgrade ONLY untouched legacy auto-default 15-minute rows to 20 minutes
UPDATE public.user_settings
SET
  daily_goal_minutes = 20,
  updated_at = timezone('utc'::text, now())
WHERE daily_goal_minutes = 15
  AND daily_goal_customized = FALSE
  AND created_at = updated_at;

UPDATE public.study_plans sp
SET
  daily_minutes = 20,
  updated_at = timezone('utc'::text, now())
WHERE sp.daily_minutes = 15
  AND sp.created_at = sp.updated_at
  AND NOT EXISTS (
    SELECT 1
    FROM public.user_settings us
    WHERE us.user_id = sp.user_id
      AND us.daily_goal_customized = TRUE
  );

-- 2. Guided Learning Sessions orchestration table (P1-02: 1 shared session per user + local_date)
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
  xp_awarded INTEGER NOT NULL DEFAULT 0 CHECK (xp_awarded >= 0),
  xp_reward_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (xp_reward_status IN ('pending', 'awarded')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_guided_sessions_user_local_date UNIQUE (user_id, local_date),
  CONSTRAINT uq_guided_sessions_user_idempotency UNIQUE (user_id, idempotency_key)
);

-- Idempotent upgrade guards if an earlier draft of 020 existed on staging
ALTER TABLE public.guided_learning_sessions
  ADD COLUMN IF NOT EXISTS xp_awarded INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS xp_reward_status TEXT NOT NULL DEFAULT 'pending';

ALTER TABLE public.guided_learning_sessions
  DROP CONSTRAINT IF EXISTS guided_learning_sessions_user_id_local_date_language_code_key;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'uq_guided_sessions_user_local_date'
      AND conrelid = 'public.guided_learning_sessions'::regclass
  ) THEN
    ALTER TABLE public.guided_learning_sessions
      ADD CONSTRAINT uq_guided_sessions_user_local_date UNIQUE (user_id, local_date);
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_guided_sessions_user_date
  ON public.guided_learning_sessions(user_id, local_date DESC);

-- 3. Trigger Guard: Prevent stale PATCH from overwriting completed session (P1-04)
CREATE OR REPLACE FUNCTION public.guard_completed_guided_session()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF OLD.status = 'completed' THEN
    IF NEW.status <> 'completed'
      OR NEW.steps_json IS DISTINCT FROM OLD.steps_json
      OR NEW.language_code IS DISTINCT FROM OLD.language_code
      OR NEW.content_ref IS DISTINCT FROM OLD.content_ref
    THEN
      RAISE EXCEPTION 'SESSION_ALREADY_COMPLETED' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_completed_guided_session
  ON public.guided_learning_sessions;

CREATE TRIGGER trg_guard_completed_guided_session
  BEFORE UPDATE ON public.guided_learning_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_completed_guided_session();

-- 4. Atomic Session Completion + Idempotent XP Reward RPC (P1-03)
CREATE OR REPLACE FUNCTION public.complete_guided_learning_session(
  p_session_id UUID,
  p_elapsed_seconds INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_session public.guided_learning_sessions%ROWTYPE;
  v_updated public.guided_learning_sessions%ROWTYPE;
  v_step_key TEXT;
  v_step_status TEXT;
  v_completed_count INTEGER := 0;
  v_skipped_count INTEGER := 0;
  v_unresolved TEXT[] := ARRAY[]::TEXT[];
  v_server_xp INTEGER := 0;
  v_xp_result JSONB := '{}'::jsonb;
  v_xp_awarded INTEGER := 0;
  v_next_elapsed INTEGER := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED' USING ERRCODE = 'P0001';
  END IF;

  -- Lock row FOR UPDATE to serialize concurrent PATCH / complete requests
  SELECT *
  INTO v_session
  FROM public.guided_learning_sessions
  WHERE id = p_session_id
    AND user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'SESSION_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;

  -- Evaluate all 5 steps deterministically on the server
  FOREACH v_step_key IN ARRAY ARRAY['learn', 'listen', 'understand', 'practice', 'recall']
  LOOP
    v_step_status := COALESCE(v_session.steps_json -> v_step_key ->> 'status', 'pending');
    IF v_step_status = 'completed' THEN
      v_completed_count := v_completed_count + 1;
    ELSIF v_step_status = 'skipped' THEN
      v_skipped_count := v_skipped_count + 1;
    ELSE
      v_unresolved := array_append(v_unresolved, v_step_key);
    END IF;
  END LOOP;

  -- Strict idempotency: already completed AND XP already recorded
  IF v_session.status = 'completed' AND v_session.xp_reward_status = 'awarded' THEN
    RETURN jsonb_build_object(
      'already_completed', TRUE,
      'xp_awarded', 0,
      'completed_count', v_completed_count,
      'skipped_count', v_skipped_count,
      'is_full_completion', (v_completed_count = 5),
      'session', to_jsonb(v_session)
    );
  END IF;

  IF array_length(v_unresolved, 1) IS NOT NULL OR v_completed_count = 0 THEN
    RAISE EXCEPTION 'SESSION_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  v_server_xp := CASE WHEN v_completed_count = 5 THEN 25 ELSE 15 END;

  -- Award XP INSIDE the exact same PostgreSQL transaction:
  -- If award_xp_and_update_streak fails, the whole transaction rolls back cleanly.
  v_xp_result := public.award_xp_and_update_streak(
    v_server_xp,
    'practice_activity',
    'Hoàn thành phiên 5-Step Learning Loop (' || upper(v_session.language_code) || ')',
    'guided_loop:' || v_session.id::text,
    jsonb_build_object(
      'guidedSessionId', v_session.id,
      'languageCode', v_session.language_code,
      'contentType', v_session.content_type,
      'contentRef', v_session.content_ref,
      'completedSteps', v_completed_count,
      'skippedSteps', v_skipped_count
    )
  );

  v_xp_awarded := CASE
    WHEN COALESCE((v_xp_result ->> 'awarded')::BOOLEAN, FALSE) THEN v_server_xp
    ELSE 0
  END;

  v_next_elapsed := GREATEST(
    COALESCE(v_session.elapsed_seconds, 0),
    COALESCE(p_elapsed_seconds, 0)
  );

  UPDATE public.guided_learning_sessions
  SET
    status = 'completed',
    elapsed_seconds = v_next_elapsed,
    completed_at = COALESCE(completed_at, v_now),
    xp_awarded = GREATEST(xp_awarded, v_xp_awarded),
    xp_reward_status = 'awarded',
    last_active_at = v_now,
    updated_at = v_now
  WHERE id = v_session.id
    AND user_id = v_user_id
  RETURNING * INTO v_updated;

  RETURN jsonb_build_object(
    'already_completed', FALSE,
    'xp_awarded', v_xp_awarded,
    'completed_count', v_completed_count,
    'skipped_count', v_skipped_count,
    'is_full_completion', (v_completed_count = 5),
    'xp_result', v_xp_result,
    'session', to_jsonb(v_updated)
  );
END;
$$;

-- 5. Strict per-user RLS & least-privilege grants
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

REVOKE ALL ON FUNCTION public.complete_guided_learning_session(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_guided_learning_session(UUID, INTEGER) TO authenticated, service_role;

-- 6. Force PostgREST to immediately reload its schema cache so
-- public.guided_learning_sessions and complete_guided_learning_session() are visible right away
-- without waiting for an automatic schema cache refresh (prevents PGRST205).
NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK GUIDE (Manual execution ONLY if reverting Migration 020)
-- Note: Reverting drops guided_learning_sessions and its RPC/trigger while
-- preserving all existing learner profiles, courses, lessons, SRS, and exam data.
--
--   DROP TRIGGER IF EXISTS trg_guard_completed_guided_session ON public.guided_learning_sessions;
--   DROP FUNCTION IF EXISTS public.guard_completed_guided_session();
--   DROP FUNCTION IF EXISTS public.complete_guided_learning_session(UUID, INTEGER);
--   DROP TABLE IF EXISTS public.guided_learning_sessions;
--   ALTER TABLE public.user_settings
--     DROP CONSTRAINT IF EXISTS user_settings_learning_method_check,
--     DROP CONSTRAINT IF EXISTS user_settings_learning_mode_check,
--     DROP CONSTRAINT IF EXISTS user_settings_language_scope_check;
--   ALTER TABLE public.user_settings
--     DROP COLUMN IF EXISTS learning_method,
--     DROP COLUMN IF EXISTS learning_mode,
--     DROP COLUMN IF EXISTS language_scope,
--     DROP COLUMN IF EXISTS daily_goal_customized;
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
