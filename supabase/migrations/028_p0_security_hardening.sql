-- =============================================================================
-- Migration 028: P0 Production Security Hardening & Privilege Reconciliation
-- =============================================================================
-- Closes production security gaps identified in full-project audit:
--   1. Re-enforces column-level SELECT concealment on public.question_bank
--      (revokes correct_answer & explanation_vi from anon/authenticated).
--   2. Re-enforces REVOKE EXECUTE on public.award_xp_and_update_streak from
--      PUBLIC, anon, authenticated (service_role / SECURITY DEFINER RPCs only).
--   3. Upgrades examination_attempts & profiles guard triggers to BEFORE INSERT OR UPDATE
--      so direct PostgREST INSERTs cannot forge expires_at, status='submitted', or is_premium.
--   4. Protects super_admin rows on public.user_roles from modification/demotion by regular admins.
--   5. Locks down game_sessions & game_results (revokes direct student writes and hides
--      session_payload containing expectedAnswer from authenticated PostgREST reads),
--      and seeds missing active game_definitions ('word-master', 'grammar-boss', 'hanzi-tone-master').
--   6. Enforces least-privilege grants & idempotency unique indexes on commercial payment tables.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. public.question_bank — Conceal correct_answer & explanation_vi from clients
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.question_bank FROM PUBLIC, anon, authenticated;

GRANT SELECT (
  id,
  slug,
  language_code,
  framework_id,
  level_code,
  lesson_id,
  skill,
  question_type,
  difficulty,
  prompt_vi,
  passage_text,
  media_url,
  options,
  default_points,
  tags,
  is_published,
  source_origin,
  rights_status,
  editorial_status,
  content_version,
  created_at,
  updated_at
) ON public.question_bank TO anon, authenticated;

GRANT ALL ON public.question_bank TO service_role;

-- -----------------------------------------------------------------------------
-- 2. public.award_xp_and_update_streak — Service-role / internal RPC only
-- -----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.award_xp_and_update_streak(INTEGER, TEXT, TEXT, TEXT, JSONB, UUID)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.award_xp_and_update_streak(INTEGER, TEXT, TEXT, TEXT, JSONB, UUID)
  TO service_role;

-- -----------------------------------------------------------------------------
-- 3. public.examination_attempts — Enforce BEFORE INSERT OR UPDATE server guard
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_exam_attempt_student_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_exam RECORD;
BEGIN
  IF current_setting('role', TRUE) = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.user_id IS NULL OR NEW.user_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'FORBIDDEN_ATTEMPT_INSERT: user_id must match authenticated user'
        USING ERRCODE = '42501';
    END IF;

    IF COALESCE(NEW.status, 'in_progress') <> 'in_progress' OR NEW.submitted_at IS NOT NULL THEN
      RAISE EXCEPTION 'FORBIDDEN_ATTEMPT_INSERT: new attempts must start in_progress without submitted_at'
        USING ERRCODE = '42501';
    END IF;

    SELECT id, duration_minutes, is_published
      INTO v_exam
      FROM public.examinations
     WHERE id = NEW.examination_id;

    IF NOT FOUND OR COALESCE(v_exam.is_published, FALSE) = FALSE THEN
      RAISE EXCEPTION 'FORBIDDEN_ATTEMPT_INSERT: examination not found or unpublished'
        USING ERRCODE = '42501';
    END IF;

    -- Server-authoritative timer: prevent client-supplied expires_at forgery
    NEW.status := 'in_progress';
    NEW.submitted_at := NULL;
    NEW.started_at := NOW();
    NEW.expires_at := NOW() + make_interval(mins => GREATEST(1, COALESCE(v_exam.duration_minutes, 30)));
    RETURN NEW;
  END IF;

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.examination_id IS DISTINCT FROM OLD.examination_id
     OR NEW.started_at IS DISTINCT FROM OLD.started_at
     OR NEW.expires_at IS DISTINCT FROM OLD.expires_at THEN
    RAISE EXCEPTION 'FORBIDDEN_ATTEMPT_MUTATION: attempt metadata and deadline are server-managed'
      USING ERRCODE = '42501';
  END IF;

  IF OLD.status <> 'in_progress' THEN
    RAISE EXCEPTION 'FORBIDDEN_ATTEMPT_MUTATION: closed attempt cannot be modified'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_exam_attempt_student_columns ON public.examination_attempts;
CREATE TRIGGER trg_guard_exam_attempt_student_columns
  BEFORE INSERT OR UPDATE ON public.examination_attempts
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_exam_attempt_student_columns();

-- -----------------------------------------------------------------------------
-- 4. public.profiles — Enforce BEFORE INSERT OR UPDATE subscription guard
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_profiles_sensitive_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF current_setting('role', TRUE) = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF COALESCE(NEW.is_premium, FALSE) = TRUE
       OR COALESCE(NEW.subscription_tier, 'free') <> 'free'
       OR NEW.subscription_expires_at IS NOT NULL
       OR NEW.billing_cycle IS NOT NULL THEN
      RAISE EXCEPTION 'FORBIDDEN_COLUMN_INSERT: subscription fields are server-managed'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'FORBIDDEN_COLUMN_UPDATE: email cannot be modified directly'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.is_premium IS DISTINCT FROM OLD.is_premium
     OR NEW.subscription_tier IS DISTINCT FROM OLD.subscription_tier
     OR NEW.subscription_expires_at IS DISTINCT FROM OLD.subscription_expires_at
     OR NEW.billing_cycle IS DISTINCT FROM OLD.billing_cycle THEN
    RAISE EXCEPTION 'FORBIDDEN_COLUMN_UPDATE: subscription fields are server-managed'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profiles_sensitive_columns ON public.profiles;
CREATE TRIGGER trg_guard_profiles_sensitive_columns
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profiles_sensitive_columns();

-- -----------------------------------------------------------------------------
-- 5. public.user_roles — Block regular admin from escalating/demoting super_admin
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
      FROM public.user_roles
     WHERE public.user_roles.user_id = auth.uid()
       AND public.user_roles.role = 'super_admin'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.guard_user_roles_super_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF current_setting('role', TRUE) = 'service_role' OR public.is_super_admin() THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF (TG_OP IN ('INSERT', 'UPDATE') AND NEW.role = 'super_admin')
     OR (TG_OP IN ('UPDATE', 'DELETE') AND OLD.role = 'super_admin') THEN
    RAISE EXCEPTION 'FORBIDDEN_ROLE_MUTATION: only super_admin can grant, modify, or revoke super_admin role'
      USING ERRCODE = '42501';
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_user_roles_super_admin ON public.user_roles;
CREATE TRIGGER trg_guard_user_roles_super_admin
  BEFORE INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_user_roles_super_admin();

REVOKE ALL ON FUNCTION public.guard_user_roles_super_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.guard_user_roles_super_admin() TO service_role;

-- -----------------------------------------------------------------------------
-- 6. GameZone — Seed missing game_definitions & lock down game_sessions/results
-- -----------------------------------------------------------------------------
INSERT INTO public.game_definitions (
  id, slug, title_vi, title_en, tagline_vi, category,
  supported_languages, supported_skills, min_level, max_level,
  estimated_duration_minutes, default_question_count, icon_name,
  cover_gradient, is_active, is_pro_only, release_wave
)
VALUES
  (
    'word-master', 'word-master', 'Bậc Thầy Từ Vựng', 'Word Master',
    'Luyện nghĩa từ vựng, mạo từ tiếng Đức và Pinyin tiếng Trung.', 'vocabulary',
    ARRAY['de', 'zh'], ARRAY['vocabulary', 'pronunciation', 'reading'], 'A1', 'A2',
    4, 10, 'Sparkles', 'from-blue-600 via-indigo-600 to-indigo-800', TRUE, FALSE, 1
  ),
  (
    'grammar-boss', 'grammar-boss', 'Đấu Trường Trùm Ngữ Pháp', 'Grammar Boss',
    'Hạ gục các chủ điểm ngữ pháp trọng điểm.', 'boss',
    ARRAY['de', 'zh'], ARRAY['grammar', 'accuracy'], 'A1', 'B2',
    6, 8, 'Swords', 'from-rose-600 via-red-600 to-rose-800', FALSE, FALSE, 2
  ),
  (
    'hanzi-tone-master', 'hanzi-tone-master', 'Bậc Thầy Chữ Hán & Thanh Điệu', 'Hanzi & Tone Master',
    'Phân biệt 4 thanh điệu, chiết tự bộ thủ và đối chiếu Giản - Phồn thể.', 'character',
    ARRAY['zh'], ARRAY['character', 'tones', 'pinyin', 'reading'], 'HSK 1', 'HSK 4',
    5, 10, 'Languages', 'from-amber-600 via-orange-600 to-red-700', FALSE, FALSE, 2
  )
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users manage own game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Learners can manage their own game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Learners view own game sessions" ON public.game_sessions;
CREATE POLICY "Learners view own game sessions"
  ON public.game_sessions
  FOR SELECT
  TO authenticated
  USING (((SELECT auth.uid()) = user_id) OR public.is_admin());

DROP POLICY IF EXISTS "Users manage own game results" ON public.game_results;
DROP POLICY IF EXISTS "Learners can view their own game results" ON public.game_results;
DROP POLICY IF EXISTS "Learners view own game results" ON public.game_results;
CREATE POLICY "Learners view own game results"
  ON public.game_results
  FOR SELECT
  TO authenticated
  USING (((SELECT auth.uid()) = user_id) OR public.is_admin());

REVOKE ALL ON public.game_sessions, public.game_results FROM PUBLIC, anon, authenticated;

-- Hide session_payload (which stores plaintext expectedAnswer / acceptableAnswers) from clients
GRANT SELECT (
  id,
  user_id,
  game_id,
  language_code,
  framework_id,
  target_level,
  difficulty,
  status,
  total_questions,
  current_question_index,
  score,
  total_xp_awarded,
  accuracy_rate,
  streak_count,
  max_streak,
  hints_used,
  time_spent_seconds,
  started_at,
  last_saved_at,
  completed_at
) ON public.game_sessions TO authenticated;

GRANT SELECT ON public.game_results TO authenticated;
GRANT ALL ON public.game_sessions, public.game_results TO service_role;

-- -----------------------------------------------------------------------------
-- 7. Commercial Payment Tables — Least-privilege grants & idempotency indexes
-- -----------------------------------------------------------------------------
REVOKE INSERT, UPDATE, DELETE ON public.subscription_orders, public.payment_transactions
  FROM PUBLIC, anon, authenticated;

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_transactions_order_id_unique
  ON public.payment_transactions (order_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_transactions_gateway_tx_unique
  ON public.payment_transactions (gateway_transaction_id)
  WHERE gateway_transaction_id IS NOT NULL;
