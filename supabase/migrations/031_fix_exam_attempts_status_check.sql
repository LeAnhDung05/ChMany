-- =============================================================================
-- Migration 031: Restore expired/timed_out statuses on examination_attempts
-- =============================================================================
-- Ensures production examination_attempts_status_check matches Migration 013
-- and supabase-learning-adapter.ts (which closes stale idle attempts with
-- status = 'expired' before creating a new exam attempt).
-- =============================================================================

SET LOCAL lock_timeout = '10s';

ALTER TABLE public.examination_attempts
  DROP CONSTRAINT IF EXISTS examination_attempts_status_check;

ALTER TABLE public.examination_attempts
  ADD CONSTRAINT examination_attempts_status_check
  CHECK (status IN ('in_progress', 'submitted', 'abandoned', 'graded', 'expired', 'timed_out'));
