-- =============================================================================
-- Migration 034: Storage Bucket Hardening & Per-Account AI Quota / Usage Logs
-- =============================================================================
-- 100% additive & idempotent migration. Zero destructive DDL/DML; preserves all
-- existing learner progress, SRS records, exams, and catalog content.
--
-- Addresses 11/12/2026 external audit findings:
--   - Storage Hardening (Section 10): Enforce file_size_limit (15 MB) and
--     strict allowed_mime_types on storage bucket `chmany-assets` (excluding
--     SVG, HTML, scripts, and arbitrary executables at the Storage layer).
--   - AI Cost & Quota Controls (Section 6.2.B):
--       * `public.ai_daily_quota_usage`: atomic per-account, per-feature daily
--         usage counters (Free vs Pro/Staff tier enforcement).
--       * `public.ai_user_usage_logs`: per-call observability ledger recording
--         feature, language, tier, provider, status, character estimates, and
--         latency.
--       * `public.consume_ai_daily_quota(...)` & `public.record_ai_usage_event(...)`
--         SECURITY DEFINER RPCs restricted exclusively to `service_role`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Harden Supabase Storage Bucket (`chmany-assets`)
-- -----------------------------------------------------------------------------
UPDATE storage.buckets
   SET file_size_limit = 15728640, -- 15 MB ceiling matching upload-security.ts
       allowed_mime_types = ARRAY[
         'audio/mpeg',
         'audio/mp3',
         'audio/wav',
         'audio/wave',
         'audio/x-wav',
         'audio/webm',
         'audio/ogg',
         'image/jpeg',
         'image/jpg',
         'image/png',
         'image/webp'
       ]
 WHERE id = 'chmany-assets';

-- -----------------------------------------------------------------------------
-- 2. Per-User Daily AI Quota Usage Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_daily_quota_usage (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL,
  feature TEXT NOT NULL CHECK (feature IN ('tutor', 'writing_eval', 'speaking_eval', 'roleplay')),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, usage_date, feature)
);

CREATE INDEX IF NOT EXISTS idx_ai_daily_quota_usage_date_feature
  ON public.ai_daily_quota_usage (usage_date DESC, feature);

ALTER TABLE public.ai_daily_quota_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own ai daily quota" ON public.ai_daily_quota_usage;
CREATE POLICY "Users read own ai daily quota"
  ON public.ai_daily_quota_usage
  FOR SELECT
  TO authenticated
  USING (((SELECT auth.uid()) = user_id) OR public.is_admin());

REVOKE ALL ON public.ai_daily_quota_usage FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ai_daily_quota_usage TO authenticated;
GRANT ALL ON public.ai_daily_quota_usage TO service_role;

-- -----------------------------------------------------------------------------
-- 3. Per-Call AI Usage & Provider Error Observability Log Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_user_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  feature TEXT NOT NULL CHECK (feature IN ('tutor', 'writing_eval', 'speaking_eval', 'roleplay')),
  language_code TEXT CHECK (language_code IN ('de', 'zh')),
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'staff')),
  provider TEXT NOT NULL DEFAULT 'unknown',
  status TEXT NOT NULL CHECK (status IN ('success', 'provider_error', 'quota_blocked', 'unavailable')),
  estimated_input_chars INTEGER NOT NULL DEFAULT 0 CHECK (estimated_input_chars >= 0),
  estimated_output_chars INTEGER NOT NULL DEFAULT 0 CHECK (estimated_output_chars >= 0),
  latency_ms INTEGER NOT NULL DEFAULT 0 CHECK (latency_ms >= 0),
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_user_usage_logs_user_created
  ON public.ai_user_usage_logs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_user_usage_logs_date_feature_status
  ON public.ai_user_usage_logs (usage_date DESC, feature, status);

ALTER TABLE public.ai_user_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own ai usage logs" ON public.ai_user_usage_logs;
CREATE POLICY "Users read own ai usage logs"
  ON public.ai_user_usage_logs
  FOR SELECT
  TO authenticated
  USING (((SELECT auth.uid()) = user_id) OR public.is_admin());

REVOKE ALL ON public.ai_user_usage_logs FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ai_user_usage_logs TO authenticated;
GRANT ALL ON public.ai_user_usage_logs TO service_role;

-- -----------------------------------------------------------------------------
-- 4. Atomic RPC: public.consume_ai_daily_quota
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.consume_ai_daily_quota(
  p_user_id UUID,
  p_feature TEXT,
  p_daily_limit INTEGER,
  p_usage_date DATE DEFAULT CURRENT_DATE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_used INTEGER := 0;
  v_limit INTEGER := GREATEST(1, COALESCE(p_daily_limit, 1));
  v_date DATE := COALESCE(p_usage_date, CURRENT_DATE);
BEGIN
  IF p_feature NOT IN ('tutor', 'writing_eval', 'speaking_eval', 'roleplay') THEN
    RAISE EXCEPTION 'Invalid AI quota feature: %', p_feature;
  END IF;

  INSERT INTO public.ai_daily_quota_usage (user_id, usage_date, feature, used_count, updated_at)
  VALUES (p_user_id, v_date, p_feature, 0, NOW())
  ON CONFLICT (user_id, usage_date, feature) DO NOTHING;

  SELECT used_count
    INTO v_used
    FROM public.ai_daily_quota_usage
   WHERE user_id = p_user_id
     AND usage_date = v_date
     AND feature = p_feature
     FOR UPDATE;

  IF v_used >= v_limit THEN
    RETURN jsonb_build_object(
      'allowed', FALSE,
      'used', v_used,
      'limit', v_limit,
      'remaining', 0,
      'usage_date', v_date
    );
  END IF;

  v_used := v_used + 1;

  UPDATE public.ai_daily_quota_usage
     SET used_count = v_used,
         updated_at = NOW()
   WHERE user_id = p_user_id
     AND usage_date = v_date
     AND feature = p_feature;

  RETURN jsonb_build_object(
    'allowed', TRUE,
    'used', v_used,
    'limit', v_limit,
    'remaining', GREATEST(0, v_limit - v_used),
    'usage_date', v_date
  );
END;
$$;

REVOKE ALL ON FUNCTION public.consume_ai_daily_quota(UUID, TEXT, INTEGER, DATE)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_daily_quota(UUID, TEXT, INTEGER, DATE)
  TO service_role;

-- -----------------------------------------------------------------------------
-- 5. Observability RPC: public.record_ai_usage_event
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_ai_usage_event(
  p_user_id UUID,
  p_feature TEXT,
  p_language_code TEXT,
  p_tier TEXT,
  p_provider TEXT,
  p_status TEXT,
  p_estimated_input_chars INTEGER DEFAULT 0,
  p_estimated_output_chars INTEGER DEFAULT 0,
  p_latency_ms INTEGER DEFAULT 0,
  p_usage_date DATE DEFAULT CURRENT_DATE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_date DATE := COALESCE(p_usage_date, CURRENT_DATE);
  v_input INT := GREATEST(0, COALESCE(p_estimated_input_chars, 0));
  v_output INT := GREATEST(0, COALESCE(p_estimated_output_chars, 0));
  v_latency INT := GREATEST(0, COALESCE(p_latency_ms, 0));
  v_provider TEXT := COALESCE(NULLIF(BTRIM(p_provider), ''), 'unknown');
  v_est_tokens INT := GREATEST(1, (v_input + v_output) / 4);
BEGIN
  INSERT INTO public.ai_user_usage_logs (
    user_id,
    feature,
    language_code,
    tier,
    provider,
    status,
    estimated_input_chars,
    estimated_output_chars,
    latency_ms,
    usage_date
  )
  VALUES (
    p_user_id,
    p_feature,
    CASE WHEN p_language_code IN ('de', 'zh') THEN p_language_code ELSE NULL END,
    CASE WHEN p_tier IN ('free', 'pro', 'staff') THEN p_tier ELSE 'free' END,
    v_provider,
    p_status,
    v_input,
    v_output,
    v_latency,
    v_date
  );

  -- Aggregate successful AI calls into daily platform metrics table
  IF p_status = 'success' THEN
    INSERT INTO public.ai_usage_tracking (
      date,
      ai_calls_count,
      tokens_consumed,
      provider_breakdown
    )
    VALUES (
      v_date,
      1,
      v_est_tokens,
      jsonb_build_object(v_provider, 1)
    )
    ON CONFLICT (date) DO UPDATE
      SET ai_calls_count = COALESCE(public.ai_usage_tracking.ai_calls_count, 0) + 1,
          tokens_consumed = COALESCE(public.ai_usage_tracking.tokens_consumed, 0) + v_est_tokens,
          provider_breakdown = jsonb_set(
            COALESCE(public.ai_usage_tracking.provider_breakdown, '{}'::jsonb),
            ARRAY[v_provider],
            to_jsonb(
              CASE
                WHEN (public.ai_usage_tracking.provider_breakdown ->> v_provider) ~ '^[0-9]+$'
                THEN (public.ai_usage_tracking.provider_breakdown ->> v_provider)::INT
                ELSE 0
              END + 1
            ),
            TRUE
          );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.record_ai_usage_event(
  UUID, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, DATE
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_ai_usage_event(
  UUID, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, DATE
) TO service_role;
