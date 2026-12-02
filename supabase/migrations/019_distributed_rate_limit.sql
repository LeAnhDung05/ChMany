-- ============================================================================
-- Migration 019: Distributed Atomic Rate Limiting (PostgreSQL Backend)
-- Solves CM-007 on Vercel Serverless when Upstash Redis is not yet attached,
-- while remaining seamlessly compatible with Upstash Redis as Tier 1.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  hit_count INTEGER NOT NULL DEFAULT 1,
  reset_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_buckets_reset_at
  ON public.rate_limit_buckets (reset_at);

ALTER TABLE public.rate_limit_buckets ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.rate_limit_buckets FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.rate_limit_buckets TO service_role;

CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_bucket_key TEXT,
  p_limit INTEGER,
  p_window_ms BIGINT
)
RETURNS TABLE (
  allowed BOOLEAN,
  current_count INTEGER,
  reset_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_window INTERVAL := (GREATEST(p_window_ms, 1000)::TEXT || ' milliseconds')::INTERVAL;
  v_count INTEGER;
  v_reset TIMESTAMPTZ;
BEGIN
  DELETE FROM public.rate_limit_buckets
  WHERE bucket_key IN (
    SELECT b.bucket_key
    FROM public.rate_limit_buckets b
    WHERE b.reset_at < v_now - INTERVAL '5 minutes'
    LIMIT 100
  );

  INSERT INTO public.rate_limit_buckets AS r (bucket_key, hit_count, reset_at, updated_at)
  VALUES (p_bucket_key, 1, v_now + v_window, v_now)
  ON CONFLICT (bucket_key) DO UPDATE
  SET
    hit_count = CASE
      WHEN r.reset_at <= v_now THEN 1
      ELSE r.hit_count + 1
    END,
    reset_at = CASE
      WHEN r.reset_at <= v_now THEN v_now + v_window
      ELSE r.reset_at
    END,
    updated_at = v_now
  RETURNING r.hit_count, r.reset_at INTO v_count, v_reset;

  RETURN QUERY SELECT (v_count <= p_limit), v_count, v_reset;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, BIGINT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, BIGINT) TO service_role;
