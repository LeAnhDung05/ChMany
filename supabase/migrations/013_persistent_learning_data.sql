-- ==============================================================================
-- Migration 013: Persistent Student Learning Data, Slug Resolution & Hardened RLS
-- ==============================================================================
-- Phase 01A: Converts ephemeral/in-memory learning states (Groups A-G) into
-- durable, RLS-enforced PostgreSQL persistence with atomic XP/streak RPCs.
-- Additive, idempotent, non-destructive.

-- 1. Catalog Slug Columns & Referential Support
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS slug TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'uq_courses_slug'
  ) THEN
    CREATE UNIQUE INDEX uq_courses_slug ON public.courses(slug) WHERE slug IS NOT NULL;
  END IF;
END;
$$;

ALTER TABLE public.course_units
  ADD COLUMN IF NOT EXISTS slug TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'uq_course_units_slug'
  ) THEN
    CREATE UNIQUE INDEX uq_course_units_slug ON public.course_units(slug) WHERE slug IS NOT NULL;
  END IF;
END;
$$;

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS program_id TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'uq_lessons_slug'
  ) THEN
    CREATE UNIQUE INDEX uq_lessons_slug ON public.lessons(slug) WHERE slug IS NOT NULL;
  END IF;
END;
$$;

ALTER TABLE public.vocabulary_items
  ADD COLUMN IF NOT EXISTS slug TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'uq_vocabulary_items_slug'
  ) THEN
    CREATE UNIQUE INDEX uq_vocabulary_items_slug ON public.vocabulary_items(slug) WHERE slug IS NOT NULL;
  END IF;
END;
$$;

ALTER TABLE public.examinations
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS program_id TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'uq_examinations_slug'
  ) THEN
    CREATE UNIQUE INDEX uq_examinations_slug ON public.examinations(slug) WHERE slug IS NOT NULL;
  END IF;
END;
$$;

ALTER TABLE public.question_bank
  ADD COLUMN IF NOT EXISTS slug TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'uq_question_bank_slug'
  ) THEN
    CREATE UNIQUE INDEX uq_question_bank_slug ON public.question_bank(slug) WHERE slug IS NOT NULL;
  END IF;
END;
$$;

ALTER TABLE public.user_language_enrollments
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

-- 2. Group A: Lesson Progress Enhancements
ALTER TABLE public.lesson_progress
  ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS lesson_slug TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (status IN ('not_started', 'in_progress', 'completed')),
  ADD COLUMN IF NOT EXISTS completion_percent INT NOT NULL DEFAULT 0
    CHECK (completion_percent >= 0 AND completion_percent <= 100),
  ADD COLUMN IF NOT EXISTS notes_text TEXT,
  ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

UPDATE public.lesson_progress
SET
  status = CASE WHEN is_completed THEN 'completed' ELSE 'in_progress' END,
  completion_percent = CASE WHEN is_completed THEN 100 ELSE GREATEST(completion_percent, 0) END
WHERE status = 'not_started' AND (is_completed = TRUE OR last_block_index > 0);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_updated
  ON public.lesson_progress(user_id, updated_at DESC);

-- 3. Groups B & C: SRS Review Queue, Review History & Vocabulary Bookmarks
ALTER TABLE public.vocabulary_reviews
  ADD COLUMN IF NOT EXISTS language_code TEXT,
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS level_code TEXT,
  ADD COLUMN IF NOT EXISTS vocabulary_slug TEXT,
  ADD COLUMN IF NOT EXISTS last_rating INT CHECK (last_rating BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

CREATE INDEX IF NOT EXISTS idx_vocabulary_reviews_due
  ON public.vocabulary_reviews(user_id, next_review_at);

CREATE TABLE IF NOT EXISTS public.vocabulary_review_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vocabulary_id UUID NOT NULL REFERENCES public.vocabulary_items(id) ON DELETE CASCADE,
  vocabulary_slug TEXT,
  language_code TEXT,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  previous_status TEXT,
  new_status TEXT NOT NULL,
  previous_interval_days INT DEFAULT 0,
  new_interval_days INT NOT NULL,
  previous_ease_factor NUMERIC(4, 2),
  new_ease_factor NUMERIC(4, 2) NOT NULL,
  idempotency_key TEXT,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_vocab_review_history_idempotency
  ON public.vocabulary_review_history(user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_vocab_review_history_user_time
  ON public.vocabulary_review_history(user_id, reviewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_vocab_review_history_user_vocab
  ON public.vocabulary_review_history(user_id, vocabulary_id, reviewed_at DESC);

CREATE TABLE IF NOT EXISTS public.user_vocabulary_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vocabulary_id UUID NOT NULL REFERENCES public.vocabulary_items(id) ON DELETE CASCADE,
  vocabulary_slug TEXT,
  language_code TEXT,
  is_bookmarked BOOLEAN NOT NULL DEFAULT TRUE,
  is_mastered BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(user_id, vocabulary_id)
);

-- 4. Groups D & E: Examination Attempts, Answers & Results
DO $$
DECLARE
  c RECORD;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.examination_attempts'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%status%'
  LOOP
    EXECUTE format('ALTER TABLE public.examination_attempts DROP CONSTRAINT IF EXISTS %I', c.conname);
  END LOOP;
END;
$$;

ALTER TABLE public.examination_attempts
  ADD CONSTRAINT examination_attempts_status_check
  CHECK (status IN ('in_progress', 'submitted', 'abandoned', 'graded', 'expired', 'timed_out'));

ALTER TABLE public.examination_attempts
  ADD COLUMN IF NOT EXISTS exam_slug TEXT,
  ADD COLUMN IF NOT EXISTS answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS last_autosaved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS duration_seconds INT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

-- Guarantee at most 1 active in_progress attempt per (user_id, examination_id)
CREATE UNIQUE INDEX IF NOT EXISTS uq_exam_attempt_active_per_user
  ON public.examination_attempts(user_id, examination_id)
  WHERE status = 'in_progress';

CREATE INDEX IF NOT EXISTS idx_exam_attempts_user_created
  ON public.examination_attempts(user_id, created_at DESC);

ALTER TABLE public.examination_results
  ALTER COLUMN is_passed DROP NOT NULL;

ALTER TABLE public.examination_results
  ADD COLUMN IF NOT EXISTS exam_slug TEXT,
  ADD COLUMN IF NOT EXISTS exam_title TEXT,
  ADD COLUMN IF NOT EXISTS language_code TEXT,
  ADD COLUMN IF NOT EXISTS level_code TEXT,
  ADD COLUMN IF NOT EXISTS grading_status TEXT NOT NULL DEFAULT 'complete',
  ADD COLUMN IF NOT EXISTS pending_review_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS duration_seconds INT;

CREATE INDEX IF NOT EXISTS idx_exam_results_user_graded
  ON public.examination_results(user_id, graded_at DESC);

-- 5. Groups F & G: XP Ledger Idempotency & User Streaks
ALTER TABLE public.xp_transactions
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE UNIQUE INDEX IF NOT EXISTS uq_xp_transactions_idempotency
  ON public.xp_transactions(user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_xp_transactions_user_created
  ON public.xp_transactions(user_id, created_at DESC);

ALTER TABLE public.user_streaks
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now());

-- 6. Grants & Tightened RLS Policies
GRANT SELECT, INSERT, DELETE ON TABLE public.lesson_progress TO authenticated;
GRANT UPDATE ON TABLE public.lesson_progress TO authenticated;

GRANT SELECT, INSERT ON TABLE public.vocabulary_review_history TO authenticated;
ALTER TABLE public.vocabulary_review_history ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_vocabulary_bookmarks TO authenticated;
ALTER TABLE public.user_vocabulary_bookmarks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can delete own lesson progress" ON public.lesson_progress;
CREATE POLICY "Users can delete own lesson progress" ON public.lesson_progress
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own vocab review history" ON public.vocabulary_review_history;
CREATE POLICY "Users can view own vocab review history" ON public.vocabulary_review_history
  FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

DROP POLICY IF EXISTS "Users can insert own vocab review history" ON public.vocabulary_review_history;
CREATE POLICY "Users can insert own vocab review history" ON public.vocabulary_review_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own vocabulary bookmarks" ON public.user_vocabulary_bookmarks;
CREATE POLICY "Users can manage own vocabulary bookmarks" ON public.user_vocabulary_bookmarks
  FOR ALL
  USING (auth.uid() = user_id OR public.is_teacher())
  WITH CHECK (auth.uid() = user_id);

-- Fix missing UPDATE policy on examination_attempts while protecting already graded attempts
DROP POLICY IF EXISTS "Users can update own attempts" ON public.examination_attempts;
CREATE POLICY "Users can update own attempts" ON public.examination_attempts
  FOR UPDATE
  USING (auth.uid() = user_id AND status IN ('in_progress', 'submitted'))
  WITH CHECK (auth.uid() = user_id);

-- Allow teachers/admins to view all attempts for grading oversight
DROP POLICY IF EXISTS "Teachers can view all attempts" ON public.examination_attempts;
CREATE POLICY "Teachers can view all attempts" ON public.examination_attempts
  FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

-- Allow 60s server grace window during final submission of answers on active attempts
DROP POLICY IF EXISTS "Students can save answers only to own in_progress attempts" ON public.examination_answers;
CREATE POLICY "Students can save answers only to own in_progress attempts" ON public.examination_answers
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.examination_attempts ea
      WHERE ea.id = attempt_id
        AND ea.user_id = auth.uid()
        AND ea.status = 'in_progress'
        AND NOW() <= ea.expires_at + INTERVAL '60 seconds'
    )
  );

DROP POLICY IF EXISTS "Students can update answers only on active attempts" ON public.examination_answers;
CREATE POLICY "Students can update answers only on active attempts" ON public.examination_answers
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.examination_attempts ea
      WHERE ea.id = attempt_id
        AND ea.user_id = auth.uid()
        AND ea.status = 'in_progress'
        AND NOW() <= ea.expires_at + INTERVAL '60 seconds'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.examination_attempts ea
      WHERE ea.id = attempt_id
        AND ea.user_id = auth.uid()
        AND ea.status = 'in_progress'
        AND NOW() <= ea.expires_at + INTERVAL '60 seconds'
    )
  );

-- Examination results: allow single immutable INSERT tied to own active attempt; disallow student UPDATE/DELETE
DROP POLICY IF EXISTS "Users can insert own result for active attempt" ON public.examination_results;
CREATE POLICY "Users can insert own result for active attempt" ON public.examination_results
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.examination_attempts ea
      WHERE ea.id = attempt_id
        AND ea.user_id = auth.uid()
        AND ea.status IN ('in_progress', 'submitted')
    )
  );

-- Bounds guard on direct XP ledger inserts (client cannot grant negative or arbitrary mega XP)
DROP POLICY IF EXISTS "Users can insert own XP transactions" ON public.xp_transactions;
CREATE POLICY "Users can insert own XP transactions" ON public.xp_transactions
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND amount > 0
    AND amount <= 1000
  );

-- 7. Atomic, Timezone-Aware, Idempotent RPCs (Derives user from auth.uid())
CREATE OR REPLACE FUNCTION public.award_xp_and_update_streak(
  p_amount INT,
  p_source TEXT,
  p_description_vi TEXT,
  p_idempotency_key TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_raw_tz TEXT;
  v_tz TEXT := 'Asia/Ho_Chi_Minh';
  v_local_date DATE;
  v_inserted_id UUID;
  v_prev_streak RECORD;
  v_new_current INT := 1;
  v_new_longest INT := 1;
  v_total_xp BIGINT := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 1000 THEN
    RAISE EXCEPTION 'INVALID_XP_AMOUNT';
  END IF;

  -- Serialize concurrent XP/streak updates for the same learner
  PERFORM pg_advisory_xact_lock(hashtext(v_user_id::text));

  SELECT timezone INTO v_raw_tz FROM public.profiles WHERE id = v_user_id;
  IF v_raw_tz IS NOT NULL AND EXISTS (SELECT 1 FROM pg_timezone_names WHERE name = v_raw_tz) THEN
    v_tz := v_raw_tz;
  END IF;
  v_local_date := (NOW() AT TIME ZONE v_tz)::date;

  IF p_idempotency_key IS NOT NULL AND length(trim(p_idempotency_key)) > 0 THEN
    INSERT INTO public.xp_transactions (user_id, amount, source, description_vi, idempotency_key, metadata)
    VALUES (v_user_id, p_amount, COALESCE(NULLIF(p_source, ''), 'learning_activity'), p_description_vi, p_idempotency_key, COALESCE(p_metadata, '{}'::jsonb))
    ON CONFLICT (user_id, idempotency_key) WHERE idempotency_key IS NOT NULL DO NOTHING
    RETURNING id INTO v_inserted_id;
  ELSE
    INSERT INTO public.xp_transactions (user_id, amount, source, description_vi, metadata)
    VALUES (v_user_id, p_amount, COALESCE(NULLIF(p_source, ''), 'learning_activity'), p_description_vi, COALESCE(p_metadata, '{}'::jsonb))
    RETURNING id INTO v_inserted_id;
  END IF;

  IF v_inserted_id IS NOT NULL THEN
    SELECT current_streak, longest_streak, last_active_date
    INTO v_prev_streak
    FROM public.user_streaks
    WHERE user_id = v_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
      v_new_current := 1;
      v_new_longest := 1;
      INSERT INTO public.user_streaks (user_id, current_streak, longest_streak, last_active_date, updated_at)
      VALUES (v_user_id, v_new_current, v_new_longest, v_local_date, NOW());
    ELSE
      IF v_prev_streak.last_active_date = v_local_date THEN
        v_new_current := GREATEST(COALESCE(v_prev_streak.current_streak, 1), 1);
      ELSIF v_prev_streak.last_active_date = (v_local_date - 1) THEN
        v_new_current := COALESCE(v_prev_streak.current_streak, 0) + 1;
      ELSE
        v_new_current := 1;
      END IF;
      v_new_longest := GREATEST(COALESCE(v_prev_streak.longest_streak, 0), v_new_current);

      UPDATE public.user_streaks
      SET
        current_streak = v_new_current,
        longest_streak = v_new_longest,
        last_active_date = v_local_date,
        updated_at = NOW()
      WHERE user_id = v_user_id;
    END IF;
  ELSE
    SELECT COALESCE(current_streak, 0), COALESCE(longest_streak, 0)
    INTO v_new_current, v_new_longest
    FROM public.user_streaks
    WHERE user_id = v_user_id;
  END IF;

  SELECT COALESCE(SUM(amount), 0) INTO v_total_xp
  FROM public.xp_transactions
  WHERE user_id = v_user_id;

  RETURN jsonb_build_object(
    'awarded', (v_inserted_id IS NOT NULL),
    'total_xp', v_total_xp,
    'current_streak', COALESCE(v_new_current, 0),
    'longest_streak', COALESCE(v_new_longest, 0),
    'last_active_date', v_local_date,
    'idempotency_key', p_idempotency_key
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.complete_lesson_progress(
  p_lesson_slug_or_id TEXT,
  p_is_completed BOOLEAN DEFAULT TRUE,
  p_last_block_index INT DEFAULT 0,
  p_completion_percent INT DEFAULT NULL,
  p_notes_text TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_lesson RECORD;
  v_existing RECORD;
  v_effective_completed BOOLEAN;
  v_effective_status TEXT;
  v_effective_percent INT;
  v_completed_at TIMESTAMPTZ;
  v_awarded_result JSONB := NULL;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  SELECT l.id, l.slug, l.title_vi, COALESCE(l.course_id, cu.course_id) AS resolved_course_id
  INTO v_lesson
  FROM public.lessons l
  LEFT JOIN public.course_units cu ON cu.id = l.unit_id
  WHERE l.id::text = p_lesson_slug_or_id OR l.slug = p_lesson_slug_or_id
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'LESSON_NOT_FOUND';
  END IF;

  SELECT * INTO v_existing
  FROM public.lesson_progress
  WHERE user_id = v_user_id AND lesson_id = v_lesson.id
  FOR UPDATE;

  v_effective_completed := COALESCE(v_existing.is_completed, FALSE) OR COALESCE(p_is_completed, FALSE);
  v_effective_status := CASE
    WHEN v_effective_completed THEN 'completed'
    ELSE 'in_progress'
  END;
  v_effective_percent := CASE
    WHEN v_effective_completed THEN 100
    WHEN p_completion_percent IS NOT NULL THEN LEAST(100, GREATEST(COALESCE(v_existing.completion_percent, 0), p_completion_percent))
    ELSE GREATEST(COALESCE(v_existing.completion_percent, 0), 10)
  END;
  v_completed_at := CASE
    WHEN v_effective_completed THEN COALESCE(v_existing.completed_at, NOW())
    ELSE NULL
  END;

  INSERT INTO public.lesson_progress (
    user_id,
    lesson_id,
    lesson_slug,
    course_id,
    is_completed,
    status,
    completion_percent,
    last_block_index,
    notes_text,
    completed_at,
    last_accessed_at,
    updated_at
  )
  VALUES (
    v_user_id,
    v_lesson.id,
    v_lesson.slug,
    v_lesson.resolved_course_id,
    v_effective_completed,
    v_effective_status,
    v_effective_percent,
    GREATEST(COALESCE(p_last_block_index, 0), 0),
    p_notes_text,
    v_completed_at,
    NOW(),
    NOW()
  )
  ON CONFLICT (user_id, lesson_id) DO UPDATE
  SET
    lesson_slug = COALESCE(EXCLUDED.lesson_slug, public.lesson_progress.lesson_slug),
    course_id = COALESCE(EXCLUDED.course_id, public.lesson_progress.course_id),
    is_completed = public.lesson_progress.is_completed OR EXCLUDED.is_completed,
    status = CASE
      WHEN public.lesson_progress.is_completed OR EXCLUDED.is_completed THEN 'completed'
      ELSE 'in_progress'
    END,
    completion_percent = GREATEST(public.lesson_progress.completion_percent, EXCLUDED.completion_percent),
    last_block_index = GREATEST(public.lesson_progress.last_block_index, EXCLUDED.last_block_index),
    notes_text = COALESCE(EXCLUDED.notes_text, public.lesson_progress.notes_text),
    completed_at = COALESCE(public.lesson_progress.completed_at, EXCLUDED.completed_at),
    last_accessed_at = NOW(),
    updated_at = NOW();

  IF v_effective_completed AND NOT COALESCE(v_existing.is_completed, FALSE) THEN
    v_awarded_result := public.award_xp_and_update_streak(
      30,
      'lesson_complete',
      'Hoàn thành bài học ' || v_lesson.title_vi,
      'lesson_complete:' || v_lesson.id::text,
      jsonb_build_object('lesson_id', v_lesson.id, 'lesson_slug', v_lesson.slug)
    );
  END IF;

  RETURN jsonb_build_object(
    'lesson_id', v_lesson.id,
    'lesson_slug', v_lesson.slug,
    'is_completed', v_effective_completed,
    'status', v_effective_status,
    'completion_percent', v_effective_percent,
    'xp_result', v_awarded_result
  );
END;
$$;

REVOKE ALL ON FUNCTION public.award_xp_and_update_streak(INT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.award_xp_and_update_streak(INT, TEXT, TEXT, TEXT, JSONB) TO authenticated;

REVOKE ALL ON FUNCTION public.complete_lesson_progress(TEXT, BOOLEAN, INT, INT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_lesson_progress(TEXT, BOOLEAN, INT, INT, TEXT) TO authenticated;