-- =============================================================================
-- Migration 033: Commercial Payment Atomicity, Legal Consent Proof & Deletion Audit
-- =============================================================================
-- 100% additive & idempotent migration. Zero destructive DDL/DML; preserves all
-- existing learner progress, SRS records, exams, and catalog content.
--
-- Addresses audit findings:
--   - CQ-02: Atomic PostgreSQL RPC `public.complete_subscription_order_atomic`
--            combining order completion, Pro activation, and payment transaction
--            logging inside a single ACID transaction with row-level locking.
--   - CR-02: Server-persisted Terms/Privacy consent proof on `public.profiles`
--            and immutable `public.user_legal_consents` ledger, wired into
--            `public.handle_auth_user_created()`.
--   - CR-03: Verifiable deletion execution proof on `public.account_deletion_requests`
--            with `ON DELETE SET NULL` so compliance proof survives `auth.users` deletion.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. CQ-02: Atomic Payment Completion & Entitlement Activation RPC
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.complete_subscription_order_atomic(
  p_order_code BIGINT,
  p_paid_amount_vnd INT,
  p_gateway TEXT,
  p_payment_reference TEXT DEFAULT NULL,
  p_gateway_transaction_id TEXT DEFAULT NULL,
  p_webhook_signature TEXT DEFAULT NULL,
  p_webhook_payload JSONB DEFAULT '{}'::jsonb,
  p_is_verified BOOLEAN DEFAULT FALSE,
  p_order_metadata JSONB DEFAULT '{}'::jsonb,
  p_enforce_expiry BOOLEAN DEFAULT TRUE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.subscription_orders%ROWTYPE;
  v_now TIMESTAMPTZ := NOW();
  v_current_expires TIMESTAMPTZ;
  v_new_expires TIMESTAMPTZ;
  v_profile_rows INT := 0;
  v_ref TEXT;
BEGIN
  -- Lock order row to serialize concurrent webhooks & manual approvals
  SELECT *
    INTO v_order
    FROM public.subscription_orders
   WHERE order_code = p_order_code
     FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'outcome', 'order_not_found',
      'order_code', p_order_code
    );
  END IF;

  IF v_order.status = 'completed' THEN
    RETURN jsonb_build_object(
      'outcome', 'already_completed',
      'order_id', v_order.id,
      'order_code', v_order.order_code,
      'user_id', v_order.user_id,
      'tier', v_order.tier,
      'billing_cycle', v_order.billing_cycle,
      'completed_at', v_order.completed_at
    );
  END IF;

  IF v_order.status NOT IN ('pending', 'activation_failed') THEN
    RETURN jsonb_build_object(
      'outcome', 'invalid_state',
      'order_id', v_order.id,
      'order_code', v_order.order_code,
      'current_status', v_order.status
    );
  END IF;

  IF p_enforce_expiry AND v_order.status = 'pending' AND v_order.expires_at < v_now THEN
    UPDATE public.subscription_orders
       SET status = 'cancelled',
           updated_at = v_now,
           metadata = COALESCE(metadata, '{}'::jsonb) ||
             jsonb_build_object('cancelReason', 'Hết thời gian thanh toán (30 phút)')
     WHERE id = v_order.id;

    RETURN jsonb_build_object(
      'outcome', 'expired',
      'order_id', v_order.id,
      'order_code', v_order.order_code
    );
  END IF;

  IF p_paid_amount_vnd IS NULL OR p_paid_amount_vnd < v_order.amount_vnd THEN
    UPDATE public.subscription_orders
       SET status = 'failed',
           updated_at = v_now,
           metadata = COALESCE(metadata, '{}'::jsonb) ||
             jsonb_build_object(
               'failureReason',
               format(
                 'Số tiền thanh toán (%sđ) không hợp lệ hoặc ít hơn giá trị đơn hàng (%sđ)',
                 COALESCE(p_paid_amount_vnd::text, 'null'),
                 v_order.amount_vnd::text
               )
             )
     WHERE id = v_order.id;

    RETURN jsonb_build_object(
      'outcome', 'insufficient_amount',
      'order_id', v_order.id,
      'order_code', v_order.order_code,
      'expected_amount_vnd', v_order.amount_vnd,
      'paid_amount_vnd', p_paid_amount_vnd
    );
  END IF;

  -- Compute deterministic server-side expiration (extends active timed plans seamlessly)
  IF v_order.billing_cycle = 'lifetime' THEN
    v_new_expires := NULL;
  ELSE
    SELECT subscription_expires_at
      INTO v_current_expires
      FROM public.profiles
     WHERE id = v_order.user_id
       FOR UPDATE;

    v_new_expires := GREATEST(v_now, COALESCE(v_current_expires, v_now)) +
      CASE
        WHEN v_order.billing_cycle = 'yearly' THEN INTERVAL '365 days'
        ELSE INTERVAL '30 days'
      END;
  END IF;

  -- Step A: Activate entitlement on profiles (rolls back everything if profile missing)
  UPDATE public.profiles
     SET is_premium = TRUE,
         subscription_tier = v_order.tier,
         billing_cycle = v_order.billing_cycle,
         subscription_expires_at = v_new_expires,
         updated_at = v_now
   WHERE id = v_order.user_id;

  GET DIAGNOSTICS v_profile_rows = ROW_COUNT;
  IF v_profile_rows = 0 THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND: user_id % does not exist', v_order.user_id
      USING ERRCODE = 'P0002';
  END IF;

  -- Step B: Record verifiable payment transaction (idempotent on order_id)
  v_ref := COALESCE(NULLIF(BTRIM(p_payment_reference), ''), NULLIF(BTRIM(p_gateway_transaction_id), ''));
  INSERT INTO public.payment_transactions (
    order_id,
    order_code,
    user_id,
    amount_vnd,
    gateway,
    gateway_transaction_id,
    webhook_signature,
    webhook_payload,
    is_verified,
    processed_at
  ) VALUES (
    v_order.id,
    v_order.order_code,
    v_order.user_id,
    p_paid_amount_vnd,
    COALESCE(NULLIF(BTRIM(p_gateway), ''), v_order.payment_method),
    NULLIF(BTRIM(p_gateway_transaction_id), ''),
    NULLIF(BTRIM(p_webhook_signature), ''),
    COALESCE(p_webhook_payload, '{}'::jsonb),
    COALESCE(p_is_verified, FALSE),
    v_now
  )
  ON CONFLICT (order_id) DO NOTHING;

  -- Step C: Finalize order as completed in the same ACID transaction
  UPDATE public.subscription_orders
     SET status = 'completed',
         completed_at = v_now,
         updated_at = v_now,
         payment_reference = COALESCE(v_ref, payment_reference),
         metadata = COALESCE(metadata, '{}'::jsonb) || COALESCE(p_order_metadata, '{}'::jsonb)
   WHERE id = v_order.id;

  RETURN jsonb_build_object(
    'outcome', 'completed',
    'order_id', v_order.id,
    'order_code', v_order.order_code,
    'user_id', v_order.user_id,
    'tier', v_order.tier,
    'billing_cycle', v_order.billing_cycle,
    'subscription_expires_at', v_new_expires,
    'completed_at', v_now
  );
END;
$$;

REVOKE ALL ON FUNCTION public.complete_subscription_order_atomic(
  BIGINT, INT, TEXT, TEXT, TEXT, TEXT, JSONB, BOOLEAN, JSONB, BOOLEAN
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.complete_subscription_order_atomic(
  BIGINT, INT, TEXT, TEXT, TEXT, TEXT, JSONB, BOOLEAN, JSONB, BOOLEAN
) TO service_role;

-- -----------------------------------------------------------------------------
-- 2. CR-02: Server-Recorded Legal Consent Proof (Terms & Privacy Versions)
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS terms_version TEXT,
  ADD COLUMN IF NOT EXISTS privacy_version TEXT,
  ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.user_legal_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  terms_version TEXT NOT NULL,
  privacy_version TEXT NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  consent_method TEXT NOT NULL DEFAULT 'registration_form',
  ip_hash TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_legal_consents_user_accepted
  ON public.user_legal_consents (user_id, accepted_at DESC);

ALTER TABLE public.user_legal_consents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own legal consents" ON public.user_legal_consents;
CREATE POLICY "Users read own legal consents"
  ON public.user_legal_consents
  FOR SELECT
  TO authenticated
  USING (((SELECT auth.uid()) = user_id) OR public.is_admin());

REVOKE ALL ON public.user_legal_consents FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.user_legal_consents TO authenticated;
GRANT ALL ON public.user_legal_consents TO service_role;

-- Update handle_auth_user_created() to persist consent version & timestamp on signup
CREATE OR REPLACE FUNCTION public.handle_auth_user_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requested_language TEXT := COALESCE(NEW.raw_user_meta_data ->> 'language', 'de');
  selected_language TEXT;
  selected_framework TEXT;
  selected_level TEXT;
  v_terms_version TEXT := NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'terms_version'), '');
  v_privacy_version TEXT := NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'privacy_version'), '');
  v_terms_accepted_raw TEXT := NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'terms_accepted_at'), '');
  v_terms_accepted_at TIMESTAMPTZ := NULL;
  v_consent_ip_hash TEXT := NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'consent_ip_hash'), '');
  v_consent_ua TEXT := NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'consent_user_agent'), '');
BEGIN
  IF requested_language NOT IN ('de', 'zh') THEN
    requested_language := 'de';
  END IF;

  IF v_terms_accepted_raw IS NOT NULL THEN
    BEGIN
      v_terms_accepted_at := v_terms_accepted_raw::timestamptz;
    EXCEPTION WHEN OTHERS THEN
      v_terms_accepted_at := NOW();
    END;
  END IF;

  selected_language := requested_language;
  selected_framework := CASE WHEN selected_language = 'de' THEN 'cefr' ELSE 'hsk' END;
  selected_level := CASE WHEN selected_language = 'de' THEN 'A1' ELSE 'HSK 1' END;

  INSERT INTO public.profiles (
    id, email, full_name, preferred_locale, preferred_chinese_script, timezone,
    terms_version, privacy_version, terms_accepted_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), 'Học viên'),
    'vi-VN',
    'simplified',
    'Asia/Ho_Chi_Minh',
    v_terms_version,
    v_privacy_version,
    v_terms_accepted_at
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    terms_version = COALESCE(EXCLUDED.terms_version, public.profiles.terms_version),
    privacy_version = COALESCE(EXCLUDED.privacy_version, public.profiles.privacy_version),
    terms_accepted_at = COALESCE(EXCLUDED.terms_accepted_at, public.profiles.terms_accepted_at);

  IF v_terms_version IS NOT NULL AND v_privacy_version IS NOT NULL THEN
    INSERT INTO public.user_legal_consents (
      user_id, terms_version, privacy_version, accepted_at, consent_method, ip_hash, user_agent
    )
    VALUES (
      NEW.id,
      v_terms_version,
      v_privacy_version,
      COALESCE(v_terms_accepted_at, NOW()),
      'registration_form',
      v_consent_ip_hash,
      v_consent_ua
    );
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student')
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.user_language_enrollments (
    user_id, language_code, target_framework, target_level, learning_goal, is_active
  )
  VALUES (NEW.id, selected_language, selected_framework, selected_level, 'exam_prep', TRUE)
  ON CONFLICT (user_id, language_code) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_auth_user_created() FROM PUBLIC, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. CR-03: Verifiable Account Deletion Fulfillment Proof
-- -----------------------------------------------------------------------------
ALTER TABLE public.account_deletion_requests
  ADD COLUMN IF NOT EXISTS processed_by UUID,
  ADD COLUMN IF NOT EXISTS target_user_id_hash TEXT,
  ADD COLUMN IF NOT EXISTS auth_user_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS legal_basis TEXT NOT NULL DEFAULT 'Luật 91/2025/QH15 & Nghị định 356/2025/NĐ-CP',
  ADD COLUMN IF NOT EXISTS execution_summary JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Allow user_id to become NULL when auth.users / profiles row is deleted so the
-- redacted compliance proof remains auditable instead of disappearing via CASCADE.
ALTER TABLE public.account_deletion_requests
  ALTER COLUMN user_id DROP NOT NULL;

DO $$
DECLARE
  v_conname TEXT;
BEGIN
  SELECT conname
    INTO v_conname
    FROM pg_constraint
   WHERE conrelid = 'public.account_deletion_requests'::regclass
     AND contype = 'f'
     AND confrelid = 'public.profiles'::regclass
   LIMIT 1;

  IF v_conname IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.account_deletion_requests DROP CONSTRAINT %I', v_conname);
  END IF;

  ALTER TABLE public.account_deletion_requests
    ADD CONSTRAINT account_deletion_requests_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
