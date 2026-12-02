-- ==============================================================================
-- Migration 018: Platform Runtime Settings (Admin-managed Payment & AI Config)
-- Stores VietQR bank account settings and AI provider configuration securely
-- in Supabase with strict admin-only RLS (zero public/student read access).
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.platform_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.platform_settings TO service_role;

CREATE POLICY "platform_settings_admin_only"
  ON public.platform_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

COMMENT ON TABLE public.platform_settings IS
  'Admin-only runtime configuration for ChMany payment (VietQR/PayOS) and AI (Gemini/OpenAI) providers.';
