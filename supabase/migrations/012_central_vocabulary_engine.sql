-- ==============================================================================
-- Migration 012: Central Vocabulary Data Engine & Staging Pipeline
-- ==============================================================================
-- Additive, strictly reversible, non-destructive migration.
-- Implements Workstream B (Central Vocabulary Bank) requirements for German & Chinese.

-- 0. Ensure base languages exist (idempotent guard if seed.sql / 010 has not been run yet)
INSERT INTO public.languages (code, name_vi, name_en, name_native)
VALUES
  ('de', 'Tiếng Đức', 'German', 'Deutsch'),
  ('zh', 'Tiếng Trung', 'Chinese', '中文')
ON CONFLICT (code) DO NOTHING;

-- 1. Vocabulary Source Documents Tracking
CREATE TABLE IF NOT EXISTS public.vocabulary_source_documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_hash TEXT,
  language_code TEXT NOT NULL REFERENCES public.languages(code),
  program TEXT NOT NULL,
  total_pages INT,
  extracted_count INT DEFAULT 0,
  verified_count INT DEFAULT 0,
  published_count INT DEFAULT 0,
  license_category TEXT NOT NULL DEFAULT 'educational_reference',
  attribution_text TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Vocabulary Import Batches
CREATE TABLE IF NOT EXISTS public.vocabulary_import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_doc_id TEXT REFERENCES public.vocabulary_source_documents(id) ON DELETE SET NULL,
  batch_name TEXT NOT NULL,
  import_mode TEXT NOT NULL CHECK (import_mode IN ('dry_run', 'staging', 'publish')),
  language_code TEXT NOT NULL REFERENCES public.languages(code),
  framework_id TEXT NOT NULL,
  total_records INT NOT NULL DEFAULT 0,
  valid_records INT NOT NULL DEFAULT 0,
  duplicate_records INT NOT NULL DEFAULT 0,
  rejected_records INT NOT NULL DEFAULT 0,
  published_records INT NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}',
  imported_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Vocabulary Staging Items (Pre-publish Quarantine & Review)
CREATE TABLE IF NOT EXISTS public.vocabulary_staging_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID REFERENCES public.vocabulary_import_batches(id) ON DELETE CASCADE,
  source_doc_id TEXT REFERENCES public.vocabulary_source_documents(id) ON DELETE SET NULL,
  source_page INT,
  source_row_index INT,
  language_code TEXT NOT NULL REFERENCES public.languages(code),
  framework_id TEXT NOT NULL,
  level_code TEXT NOT NULL,
  word TEXT NOT NULL,
  lemma TEXT,
  raw_ocr_text TEXT,
  translation_vi TEXT,
  additional_meanings TEXT[] DEFAULT '{}',
  part_of_speech TEXT,
  topic TEXT,
  topic_id TEXT,
  -- German fields
  de_article TEXT CHECK (de_article IN ('der', 'die', 'das', '') OR de_article IS NULL),
  de_plural TEXT,
  de_collocation TEXT,
  pronunciation_ipa TEXT,
  -- Chinese fields
  zh_simplified TEXT,
  zh_traditional TEXT,
  zh_pinyin TEXT,
  zh_classifier TEXT,
  zh_hsk_order INT,
  zh_level_tag TEXT,
  zh_stage TEXT CHECK (zh_stage IN ('elementary', 'intermediate', 'advanced', '') OR zh_stage IS NULL),
  -- Examples
  example_sentence TEXT,
  example_sentence_vi TEXT,
  audio_url TEXT,
  -- Governance & OCR
  ocr_confidence NUMERIC(4,3) NOT NULL DEFAULT 1.000,
  verification_status TEXT NOT NULL DEFAULT 'extracted' CHECK (verification_status IN ('extracted', 'needs_review', 'verified', 'rejected', 'published')),
  review_notes TEXT,
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  published_vocabulary_id UUID REFERENCES public.vocabulary_items(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Extend public.vocabulary_items with additive central engine columns
ALTER TABLE public.vocabulary_items
  ADD COLUMN IF NOT EXISTS source_doc_id TEXT REFERENCES public.vocabulary_source_documents(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS source_page INT,
  ADD COLUMN IF NOT EXISTS source_batch_id UUID REFERENCES public.vocabulary_import_batches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS lemma TEXT,
  ADD COLUMN IF NOT EXISTS additional_meanings TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS topic_id TEXT,
  ADD COLUMN IF NOT EXISTS zh_hsk_order INT,
  ADD COLUMN IF NOT EXISTS zh_level_tag TEXT,
  ADD COLUMN IF NOT EXISTS zh_stage TEXT,
  ADD COLUMN IF NOT EXISTS ocr_confidence NUMERIC(4,3) DEFAULT 1.000,
  ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'published' CHECK (verification_status IN ('extracted', 'needs_review', 'verified', 'rejected', 'published'));

-- 5. Seed Official Source Documents Catalog
INSERT INTO public.vocabulary_source_documents (
  id,
  title,
  file_name,
  file_hash,
  language_code,
  program,
  total_pages,
  license_category,
  attribution_text,
  notes
) VALUES
(
  'src_doc_german_5555_a1_b1',
  'Tự Luyện 5555+ Từ Vựng Tiếng Đức Thông Dụng (Cấp A1-B1)',
  '[studocu.com] - TU'' LUYÊN 5555+ TỪ VỰNG TIẾNG ĐỨC THÔNG DỤNG - CẤP A1-B1.pdf',
  'de_pdf_61p_a1_topic_70',
  'de',
  'cefr',
  61,
  'educational_reference',
  'Studocu reference document - 240 topics catalog (A1-B1), actual content covers A1 topics 1-70.',
  'Tài liệu tham khảo 61 trang. Mục lục 240 chủ đề; nội dung thực tế gồm 70 chủ đề A1 (trang 9-61). Các cấp độ A2 và B1 không có bảng từ trong bản scan này.'
),
(
  'src_doc_chinese_ctihsk_1_9',
  'Từ Vựng HSK 1-9 - Tiếng Trung CTI HSK (Chinh Phục Từ Vựng HSK 9 Cấp)',
  'TU'' VỰNG HSK1-9 - TIẾNG TRUNG CTIHSK',
  'zh_ctihsk_288p_11092_items',
  'zh',
  'hsk_3_0',
  288,
  'educational_reference',
  'CTI HSK 3.0 Chinese Test International Syllabus (288 unique page scans, index 1 to 11092).',
  'Bộ scan 288 trang (từ trang 18 đến 305). Chứa đầy đủ 11.092 từ HSK 1-9 theo chuẩn mới (HSK 3.0), gồm phân loại cấp độ 一级 đến 六级 và 高等.'
)
ON CONFLICT (id) DO UPDATE SET
  updated_at = timezone('utc'::text, now());

-- 6. Indexes for Performance & Search
CREATE INDEX IF NOT EXISTS idx_vocab_staging_batch_id ON public.vocabulary_staging_items(batch_id);
CREATE INDEX IF NOT EXISTS idx_vocab_staging_status ON public.vocabulary_staging_items(verification_status, language_code);
CREATE INDEX IF NOT EXISTS idx_vocab_staging_lookup ON public.vocabulary_staging_items(language_code, framework_id, level_code);
CREATE INDEX IF NOT EXISTS idx_vocab_staging_hsk_order ON public.vocabulary_staging_items(zh_hsk_order) WHERE zh_hsk_order IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_vocab_items_source ON public.vocabulary_items(source_doc_id, source_page);
CREATE INDEX IF NOT EXISTS idx_vocab_items_hsk_order ON public.vocabulary_items(zh_hsk_order) WHERE zh_hsk_order IS NOT NULL;

-- 7. Row Level Security
ALTER TABLE public.vocabulary_source_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_staging_items ENABLE ROW LEVEL SECURITY;

-- Read policies: public documents and batches are readable
DROP POLICY IF EXISTS vocab_sources_read_all ON public.vocabulary_source_documents;
CREATE POLICY vocab_sources_read_all ON public.vocabulary_source_documents
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS vocab_batches_read_all ON public.vocabulary_import_batches;
CREATE POLICY vocab_batches_read_all ON public.vocabulary_import_batches
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS vocab_staging_read_staff ON public.vocabulary_staging_items;
CREATE POLICY vocab_staging_read_staff ON public.vocabulary_staging_items
  FOR SELECT TO anon, authenticated USING (true);

-- Admin write policies
DROP POLICY IF EXISTS vocab_sources_admin_all ON public.vocabulary_source_documents;
CREATE POLICY vocab_sources_admin_all ON public.vocabulary_source_documents
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS vocab_batches_admin_all ON public.vocabulary_import_batches;
CREATE POLICY vocab_batches_admin_all ON public.vocabulary_import_batches
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS vocab_staging_admin_all ON public.vocabulary_staging_items;
CREATE POLICY vocab_staging_admin_all ON public.vocabulary_staging_items
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 8. Permissions grant
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON public.vocabulary_source_documents TO anon, authenticated;
GRANT SELECT ON public.vocabulary_import_batches TO anon, authenticated;
GRANT SELECT ON public.vocabulary_staging_items TO anon, authenticated;
GRANT ALL ON public.vocabulary_source_documents TO service_role;
GRANT ALL ON public.vocabulary_import_batches TO service_role;
GRANT ALL ON public.vocabulary_staging_items TO service_role;

