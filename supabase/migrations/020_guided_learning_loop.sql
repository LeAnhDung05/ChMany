-- ============================================================================
-- Migration 020: 5-Step Guided Learning Loop (Phase 0 Final Release Gate)
-- Additive & idempotent migration hardened to Migration 015 security standards:
--   1. P2-01: Extends public.user_settings with Guided/Hybrid preferences,
--      daily_goal_customized flag, daily_goal_migrated_from audit marker
--      (plus study_plans.daily_minutes_migrated_from), 20-min defaults, and
--      reversible backfill of ONLY untouched legacy 15-min defaults.
--   2. P1-02: Creates public.guided_learning_sessions enforcing 1 shared
--      20-minute Guided Session per (user_id, local_date) so language locks
--      once today's session starts.
--   3. Column-level INSERT/UPDATE privilege lockdown + RLS + BEFORE INSERT/UPDATE
--      trigger guard (guard_guided_learning_session_write):
--        - Learners CANNOT write xp_awarded, xp_reward_status, completed_at,
--          or transition status to 'completed' directly.
--        - Learners CANNOT mutate immutable session identity fields or revert
--          completed sessions via stale PATCH (P1-04).
--   4. P1-03: Hardened SECURITY DEFINER RPC complete_guided_learning_session()
--      owned by postgres, SET search_path = '' (Migration 015 standard),
--      strictly schema-qualified, calling Migration 015's explicit 6-argument
--      public.award_xp_and_update_streak(..., v_user_id) atomically inside a
--      single PostgreSQL transaction.
--   5. Forces PostgREST schema cache reload (`NOTIFY pgrst, 'reload schema';`).
-- ============================================================================

-- 1. Extend public.user_settings & public.study_plans with reversible 15m -> 20m backfill (P2-01)
ALTER TABLE public.user_settings
  ADD COLUMN IF NOT EXISTS learning_method TEXT NOT NULL DEFAULT 'five_step_loop',
  ADD COLUMN IF NOT EXISTS learning_mode TEXT NOT NULL DEFAULT 'hybrid',
  ADD COLUMN IF NOT EXISTS language_scope TEXT NOT NULL DEFAULT 'both',
  ADD COLUMN IF NOT EXISTS daily_goal_customized BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS daily_goal_migrated_from SMALLINT;

ALTER TABLE public.study_plans
  ADD COLUMN IF NOT EXISTS daily_minutes_migrated_from SMALLINT;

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
  AND daily_goal_migrated_from IS NULL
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
-- and record daily_goal_migrated_from = 15 so rollback restores ONLY auto-migrated rows
-- without touching explicit user choices.
UPDATE public.user_settings
SET
  daily_goal_minutes = 20,
  daily_goal_migrated_from = 15,
  updated_at = pg_catalog.timezone('utc'::text, pg_catalog.now())
WHERE daily_goal_minutes = 15
  AND daily_goal_customized = FALSE
  AND daily_goal_migrated_from IS NULL
  AND created_at = updated_at;

UPDATE public.study_plans sp
SET
  daily_minutes = 20,
  daily_minutes_migrated_from = 15,
  updated_at = pg_catalog.timezone('utc'::text, pg_catalog.now())
WHERE sp.daily_minutes = 15
  AND sp.daily_minutes_migrated_from IS NULL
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
    FROM pg_catalog.pg_constraint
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

-- 3. Trigger Guard (Migration 015 standard: SECURITY DEFINER + SET search_path = '')
--    Blocks client tampering with server-managed reward/completion columns on INSERT & UPDATE
--    and prevents stale PATCH writes from overwriting completed sessions (P1-04).
DROP TRIGGER IF EXISTS trg_guard_completed_guided_session ON public.guided_learning_sessions;
DROP FUNCTION IF EXISTS public.guard_completed_guided_session();

CREATE OR REPLACE FUNCTION public.guard_guided_learning_session_write()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role TEXT := COALESCE(pg_catalog.current_setting('role', TRUE), '');
  v_trusted_rpc TEXT := COALESCE(pg_catalog.current_setting('app.guided_session_rpc', TRUE), '');
BEGIN
  -- Allow trusted server paths: service_role or internal complete_guided_learning_session() RPC
  IF v_role = 'service_role' OR v_trusted_rpc = 'on' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'in_progress' THEN
      RAISE EXCEPTION 'FORBIDDEN_COLUMN_INSERT: status must start as in_progress'
        USING ERRCODE = '42501';
    END IF;
    IF NEW.xp_awarded <> 0 OR NEW.xp_reward_status <> 'pending' OR NEW.completed_at IS NOT NULL THEN
      RAISE EXCEPTION 'FORBIDDEN_COLUMN_INSERT: reward and completion fields are server-managed'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  -- TG_OP = 'UPDATE'
  IF OLD.status = 'completed' THEN
    RAISE EXCEPTION 'SESSION_ALREADY_COMPLETED'
      USING ERRCODE = 'P0001';
  END IF;

  IF NEW.xp_awarded IS DISTINCT FROM OLD.xp_awarded
     OR NEW.xp_reward_status IS DISTINCT FROM OLD.xp_reward_status
     OR NEW.completed_at IS DISTINCT FROM OLD.completed_at THEN
    RAISE EXCEPTION 'FORBIDDEN_COLUMN_UPDATE: xp_awarded, xp_reward_status, and completed_at are server-managed'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.status = 'completed' THEN
    RAISE EXCEPTION 'FORBIDDEN_STATUS_TRANSITION: sessions must be completed via complete_guided_learning_session()'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.local_date IS DISTINCT FROM OLD.local_date
     OR NEW.language_code IS DISTINCT FROM OLD.language_code
     OR NEW.content_type IS DISTINCT FROM OLD.content_type
     OR NEW.content_ref IS DISTINCT FROM OLD.content_ref
     OR NEW.idempotency_key IS DISTINCT FROM OLD.idempotency_key
     OR NEW.started_at IS DISTINCT FROM OLD.started_at
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'FORBIDDEN_COLUMN_UPDATE: immutable session metadata cannot be modified'
      USING ERRCODE = '42501';
  END IF;

  -- Enforce monotonic elapsed_seconds
  IF NEW.elapsed_seconds < OLD.elapsed_seconds THEN
    NEW.elapsed_seconds := OLD.elapsed_seconds;
  END IF;

  RETURN NEW;
END;
$$;

ALTER FUNCTION public.guard_guided_learning_session_write() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.guard_guided_learning_session_write() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_guided_learning_session_write
  ON public.guided_learning_sessions;

CREATE TRIGGER trg_guard_guided_learning_session_write
  BEFORE INSERT OR UPDATE ON public.guided_learning_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_guided_learning_session_write();

-- 4. Atomic Session Completion + Idempotent XP Reward RPC (P1-03)
--    Hardened to Migration 015 standard:
--      - Owned by postgres, SECURITY DEFINER, SET search_path = ''
--      - All schema objects and pg_catalog calls fully qualified
--      - Verifies auth.uid() & caller role
--      - Calls Migration 015's explicit 6-parameter overload:
--        public.award_xp_and_update_streak(INT, TEXT, TEXT, TEXT, JSONB, UUID)
--        passing v_user_id explicitly as the 6th argument (never ambiguous with Migration 013).
CREATE OR REPLACE FUNCTION public.complete_guided_learning_session(
  p_session_id UUID,
  p_elapsed_seconds INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_jwt_role TEXT := COALESCE(auth.role(), pg_catalog.current_setting('role', TRUE), '');
  v_now TIMESTAMPTZ := pg_catalog.timezone('utc'::text, pg_catalog.now());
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
  IF v_user_id IS NULL OR v_jwt_role NOT IN ('authenticated', 'service_role') THEN
    RAISE EXCEPTION 'UNAUTHORIZED' USING ERRCODE = 'P0001';
  END IF;

  IF p_session_id IS NULL THEN
    RAISE EXCEPTION 'SESSION_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;

  IF p_elapsed_seconds IS NOT NULL AND (p_elapsed_seconds < 0 OR p_elapsed_seconds > 14400) THEN
    RAISE EXCEPTION 'INVALID_ELAPSED_SECONDS' USING ERRCODE = 'P0001';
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
      v_unresolved := pg_catalog.array_append(v_unresolved, v_step_key);
    END IF;
  END LOOP;

  -- Strict idempotency: already completed AND XP already recorded
  IF v_session.status = 'completed' AND v_session.xp_reward_status = 'awarded' THEN
    RETURN pg_catalog.jsonb_build_object(
      'already_completed', TRUE,
      'xp_awarded', 0,
      'completed_count', v_completed_count,
      'skipped_count', v_skipped_count,
      'is_full_completion', (v_completed_count = 5),
      'session', pg_catalog.to_jsonb(v_session)
    );
  END IF;

  IF pg_catalog.array_length(v_unresolved, 1) IS NOT NULL OR v_completed_count = 0 THEN
    RAISE EXCEPTION 'SESSION_INCOMPLETE' USING ERRCODE = 'P0001';
  END IF;

  v_server_xp := CASE WHEN v_completed_count = 5 THEN 25 ELSE 15 END;

  -- Explicitly invoke Migration 015's 6-argument overload of award_xp_and_update_streak
  -- with v_user_id as the 6th argument inside the exact same transaction.
  -- If XP award fails for any reason, the entire transaction rolls back cleanly.
  v_xp_result := public.award_xp_and_update_streak(
    v_server_xp,
    'practice_activity'::text,
    ('Hoàn thành phiên 5-Step Learning Loop (' || pg_catalog.upper(v_session.language_code) || ')')::text,
    ('guided_loop:' || v_session.id::text)::text,
    pg_catalog.jsonb_build_object(
      'guidedSessionId', v_session.id,
      'languageCode', v_session.language_code,
      'contentType', v_session.content_type,
      'contentRef', v_session.content_ref,
      'completedSteps', v_completed_count,
      'skippedSteps', v_skipped_count
    ),
    v_user_id
  );

  v_xp_awarded := CASE
    WHEN COALESCE((v_xp_result ->> 'awarded')::BOOLEAN, FALSE) THEN v_server_xp
    ELSE 0
  END;

  v_next_elapsed := GREATEST(
    COALESCE(v_session.elapsed_seconds, 0),
    COALESCE(p_elapsed_seconds, 0)
  );

  -- Authorize only this transaction's trusted server update through the write-guard trigger
  PERFORM pg_catalog.set_config('app.guided_session_rpc', 'on', TRUE);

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

  RETURN pg_catalog.jsonb_build_object(
    'already_completed', FALSE,
    'xp_awarded', v_xp_awarded,
    'completed_count', v_completed_count,
    'skipped_count', v_skipped_count,
    'is_full_completion', (v_completed_count = 5),
    'xp_result', v_xp_result,
    'session', pg_catalog.to_jsonb(v_updated)
  );
END;
$$;

ALTER FUNCTION public.complete_guided_learning_session(UUID, INTEGER) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.complete_guided_learning_session(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_guided_learning_session(UUID, INTEGER) TO authenticated, service_role;

-- 5. Strict per-user RLS & column-level least-privilege grants
ALTER TABLE public.guided_learning_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own guided learning sessions"
  ON public.guided_learning_sessions;
DROP POLICY IF EXISTS "Users can insert own guided learning sessions"
  ON public.guided_learning_sessions;
DROP POLICY IF EXISTS "Users can update own guided learning sessions"
  ON public.guided_learning_sessions;

CREATE POLICY "Users can read own guided learning sessions"
  ON public.guided_learning_sessions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own guided learning sessions"
  ON public.guided_learning_sessions FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'in_progress'
    AND xp_awarded = 0
    AND xp_reward_status = 'pending'
    AND completed_at IS NULL
  );

CREATE POLICY "Users can update own guided learning sessions"
  ON public.guided_learning_sessions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status <> 'completed')
  WITH CHECK (
    auth.uid() = user_id
    AND status IN ('in_progress', 'abandoned')
    AND xp_awarded = 0
    AND xp_reward_status = 'pending'
    AND completed_at IS NULL
  );

-- Column-level privilege lockdown: authenticated CANNOT insert or update
-- server-managed columns (xp_awarded, xp_reward_status, completed_at) or
-- immutable session metadata (user_id, local_date, language_code, idempotency_key).
REVOKE ALL ON TABLE public.guided_learning_sessions FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.guided_learning_sessions TO authenticated;

GRANT INSERT (
  user_id,
  local_date,
  timezone,
  language_code,
  content_type,
  content_ref,
  target_minutes,
  elapsed_seconds,
  steps_json,
  idempotency_key,
  started_at,
  last_active_at,
  updated_at
) ON TABLE public.guided_learning_sessions TO authenticated;

GRANT UPDATE (
  steps_json,
  elapsed_seconds,
  status,
  last_active_at,
  updated_at
) ON TABLE public.guided_learning_sessions TO authenticated;

GRANT ALL ON TABLE public.guided_learning_sessions TO service_role;

-- 6. Force PostgREST to immediately reload its schema cache (prevents PGRST205)
NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK GUIDE & DATA PRESERVATION POLICY (Manual execution ONLY)
-- ============================================================================
-- A. REVERSIBLE SCHEMA & DEFAULT CHANGES:
--    - Trigger `trg_guard_guided_learning_session_write` & function `guard_guided_learning_session_write()`
--    - RPC `complete_guided_learning_session(UUID, INTEGER)`
--    - Table `public.guided_learning_sessions` (after backing up active rows if any)
--    - Columns `learning_method`, `learning_mode`, `language_scope`,
--      `daily_goal_customized`, `daily_goal_migrated_from` on `public.user_settings`
--    - Column `daily_minutes_migrated_from` on `public.study_plans`
--    - Column defaults `daily_goal_minutes` / `daily_minutes` restored from 20 -> 15
--    - Legacy 15 -> 20 backfilled rows restored SELECTIVELY using
--      `daily_goal_migrated_from = 15` / `daily_minutes_migrated_from = 15`,
--      preserving 100% of users who explicitly customized their daily goal!
--
-- B. NON-AUTO-RECOVERABLE / IRREVERSIBLE DATA NOTES:
--    1. Any learner rows inserted into `public.guided_learning_sessions` AFTER
--       go-live will be permanently removed if `DROP TABLE` is executed.
--       MANDATORY BEFORE DROPPING: export or archive them first:
--         CREATE TABLE IF NOT EXISTS public.guided_learning_sessions_archive AS
--           SELECT * FROM public.guided_learning_sessions;
--    2. XP transactions already written to `public.xp_transactions` with
--       `idempotency_key LIKE 'guided_loop:%'` and updated streaks in
--       `public.user_streaks` are intentionally NOT deleted during rollback so
--       earned learner XP/streaks are never silently wiped.
--    3. Any user who explicitly changed `daily_goal_minutes` after Migration 020
--       will have `daily_goal_customized = TRUE` (or `daily_goal_minutes <> 20`),
--       so step (1) below will NOT overwrite their choice.
--
-- C. VERIFIED ROLLBACK SQL SEQUENCE (run inside a transaction):
--   BEGIN;
--     -- 1. Archive guided_learning_sessions before dropping (zero data loss)
--     CREATE TABLE IF NOT EXISTS public.guided_learning_sessions_archive AS
--       SELECT * FROM public.guided_learning_sessions;
--
--     -- 2. Selectively restore ONLY untouched legacy 15m defaults (preserves user choices)
--     UPDATE public.user_settings
--     SET daily_goal_minutes = 15, updated_at = timezone('utc'::text, now())
--     WHERE daily_goal_migrated_from = 15
--       AND daily_goal_customized = FALSE
--       AND daily_goal_minutes = 20;
--
--     UPDATE public.study_plans
--     SET daily_minutes = 15, updated_at = timezone('utc'::text, now())
--     WHERE daily_minutes_migrated_from = 15
--       AND daily_minutes = 20;
--
--     -- 3. Restore legacy defaults (15 minutes)
--     ALTER TABLE public.user_settings ALTER COLUMN daily_goal_minutes SET DEFAULT 15;
--     ALTER TABLE public.study_plans ALTER COLUMN daily_minutes SET DEFAULT 15;
--
--     -- 4. Drop Migration 020 objects
--     DROP TRIGGER IF EXISTS trg_guard_guided_learning_session_write ON public.guided_learning_sessions;
--     DROP FUNCTION IF EXISTS public.guard_guided_learning_session_write();
--     DROP FUNCTION IF EXISTS public.complete_guided_learning_session(UUID, INTEGER);
--     DROP TABLE IF EXISTS public.guided_learning_sessions;
--
--     ALTER TABLE public.user_settings
--       DROP CONSTRAINT IF EXISTS user_settings_learning_method_check,
--       DROP CONSTRAINT IF EXISTS user_settings_learning_mode_check,
--       DROP CONSTRAINT IF EXISTS user_settings_language_scope_check;
--
--     ALTER TABLE public.user_settings
--       DROP COLUMN IF EXISTS learning_method,
--       DROP COLUMN IF EXISTS learning_mode,
--       DROP COLUMN IF EXISTS language_scope,
--       DROP COLUMN IF EXISTS daily_goal_customized,
--       DROP COLUMN IF EXISTS daily_goal_migrated_from;
--
--     ALTER TABLE public.study_plans
--       DROP COLUMN IF EXISTS daily_minutes_migrated_from;
--   COMMIT;
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
