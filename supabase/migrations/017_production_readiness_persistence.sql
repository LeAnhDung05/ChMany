-- ==============================================================================
-- ChMany Migration 017: Production Readiness Persistence Tables & Grants
-- Covers:
--   1. GameZone persistent JSON session state + seeded game_definitions
--   2. Account deletion requests (Decree 13 / Law 91/2025 compliance)
--   3. Curated learning resource bookmarks
--   4. Schema grants & RLS alignment for payments, support, and staging
-- 100% additive and idempotent.
-- ==============================================================================

-- 1. GAMEZONE: Persist full stateful session payload & seed core game definitions
ALTER TABLE IF EXISTS public.game_sessions
  ADD COLUMN IF NOT EXISTS framework_id VARCHAR(32) DEFAULT 'cefr',
  ADD COLUMN IF NOT EXISTS session_payload JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Seed the 5 core GameZone definitions so game_sessions FK never fails on fresh DBs
INSERT INTO public.game_definitions (
  id, slug, title_vi, title_en, tagline_vi, category,
  supported_languages, supported_skills, min_level, max_level,
  estimated_duration_minutes, default_question_count, icon_name,
  cover_gradient, is_active, is_pro_only, release_wave
)
VALUES
  (
    'word-sprint', 'word-sprint',
    'Chạy Đua Từ Vựng (Word Sprint)', 'Word Sprint',
    'Phản xạ nhanh nghĩa từ vựng tiếng Đức & tiếng Trung theo cấp độ.',
    'vocabulary', ARRAY['de', 'zh'], ARRAY['vocabulary'], 'A1', 'C2',
    5, 10, 'Zap', 'from-indigo-600 to-blue-600', true, false, 1
  ),
  (
    'article-hunter', 'article-hunter',
    'Săn Mạo Từ Der / Die / Das', 'Article Hunter',
    'Luyện phản xạ giống danh từ tiếng Đức chính xác tuyệt đối.',
    'grammar', ARRAY['de'], ARRAY['grammar', 'vocabulary'], 'A1', 'B2',
    5, 10, 'Target', 'from-amber-600 to-orange-600', true, false, 1
  ),
  (
    'tone-master', 'tone-master',
    'Bậc Thầy Thanh Điệu & Pinyin', 'Tone Master',
    'Nhận diện Pinyin, 4 thanh điệu và chữ Hán Giản thể / Phồn thể.',
    'character', ARRAY['zh'], ARRAY['listening', 'vocabulary'], 'HSK 1', 'HSK 6',
    5, 10, 'Music', 'from-rose-600 to-red-600', true, false, 1
  ),
  (
    'sentence-builder', 'sentence-builder',
    'Ghép Câu Chuẩn Ngữ Pháp', 'Sentence Builder',
    'Sắp xếp trật tự từ chuẩn xác cho câu tiếng Đức và tiếng Trung.',
    'grammar', ARRAY['de', 'zh'], ARRAY['grammar', 'writing'], 'A1', 'B2',
    6, 8, 'Puzzle', 'from-emerald-600 to-teal-600', true, false, 1
  ),
  (
    'listening-detective', 'listening-detective',
    'Thám Tử Nghe Hiểu', 'Listening Detective',
    'Nghe câu mẫu và chọn đáp án đúng trong tình huống giao tiếp thực tế.',
    'listening', ARRAY['de', 'zh'], ARRAY['listening'], 'A1', 'B2',
    6, 8, 'Headphones', 'from-violet-600 to-purple-600', true, false, 1
  )
ON CONFLICT (id) DO NOTHING;

-- Ensure GameZone RLS policies allow authenticated learners to manage their own sessions
ALTER TABLE IF EXISTS public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.game_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own game sessions" ON public.game_sessions;
CREATE POLICY "Users manage own game sessions" ON public.game_sessions
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own game results" ON public.game_results;
CREATE POLICY "Users manage own game results" ON public.game_results
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. ACCOUNT DELETION REQUESTS (Decree 13/2023/ND-CP & Law 91/2025/QH15)
CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_email TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_review', 'completed', 'cancelled')),
  admin_note TEXT,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_account_deletion_user
  ON public.account_deletion_requests(user_id, status);

ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own deletion requests" ON public.account_deletion_requests;
CREATE POLICY "Users read own deletion requests" ON public.account_deletion_requests
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users create own deletion requests" ON public.account_deletion_requests;
CREATE POLICY "Users create own deletion requests" ON public.account_deletion_requests
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND status = 'pending');

DROP POLICY IF EXISTS "Admins manage all deletion requests" ON public.account_deletion_requests;
CREATE POLICY "Admins manage all deletion requests" ON public.account_deletion_requests
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
        AND user_roles.role IN ('admin', 'super_admin')
    )
  );

-- 3. CURATED LEARNING RESOURCE BOOKMARKS
CREATE TABLE IF NOT EXISTS public.user_resource_bookmarks (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resource_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_user_resource_bookmarks_user
  ON public.user_resource_bookmarks(user_id, created_at DESC);

ALTER TABLE public.user_resource_bookmarks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own resource bookmarks" ON public.user_resource_bookmarks;
CREATE POLICY "Users manage own resource bookmarks" ON public.user_resource_bookmarks
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. GRANTS FOR NEW & COMMERCIAL TABLES
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'game_definitions',
    'game_sessions',
    'game_results',
    'account_deletion_requests',
    'user_resource_bookmarks',
    'content_issue_reports',
    'subscription_orders',
    'payment_transactions',
    'refund_records'
  ]
  LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated, service_role;', tbl);
    END IF;
  END LOOP;
END $$;

GRANT SELECT ON public.game_definitions TO anon;
