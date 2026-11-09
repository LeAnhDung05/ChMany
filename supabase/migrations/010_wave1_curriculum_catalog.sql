-- Wave 1 curriculum catalog: additive, reversible metadata and content links.
-- New content is inserted as unpublished until a human editor approves it.

INSERT INTO public.languages (code, name_vi, name_en, name_native)
VALUES
  ('de', 'Tiếng Đức', 'German', 'Deutsch'),
  ('zh', 'Tiếng Trung', 'Chinese', '中文')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.learning_frameworks (id, language_code, title, description_vi)
VALUES
  ('cefr', 'de', 'CEFR', 'Khung tham chiếu chung châu Âu.'),
  ('hsk_legacy', 'zh', 'HSK Legacy 2.0', 'Khung HSK cũ được giữ riêng để tương thích dữ liệu lịch sử.'),
  ('hsk_3_0', 'zh', 'HSK 3.0', 'Khung HSK 3.0 theo đề cương công bố tháng 11/2025.'),
  ('tocfl', 'zh', 'TOCFL', 'Khung năng lực tiếng Hoa Đài Loan; Band A gồm Level 1 và Level 2.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.proficiency_levels (id, framework_id, level_code, title_vi, description_vi, order_index, estimated_study_hours)
VALUES
  ('de_a1', 'cefr', 'A1', 'Tiếng Đức A1', 'Mới bắt đầu theo CEFR.', 1, 80),
  ('de_a2', 'cefr', 'A2', 'Tiếng Đức A2', 'Sơ cấp theo CEFR.', 2, 120),
  ('zh_hsk3_1', 'hsk_3_0', '1', 'HSK 3.0 Level 1', 'Cấp độ 1 theo đề cương HSK 3.0.', 1, 0),
  ('zh_hsk3_2', 'hsk_3_0', '2', 'HSK 3.0 Level 2', 'Cấp độ 2 theo đề cương HSK 3.0.', 2, 0),
  ('zh_tocfl_level1', 'tocfl', '1', 'TOCFL Level 1 · Band A', 'Cấp độ 1 thuộc TOCFL Band A.', 1, 0),
  ('zh_tocfl_level2', 'tocfl', '2', 'TOCFL Level 2 · Band A', 'Cấp độ 2 thuộc TOCFL Band A.', 2, 0)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.proficiency_levels
  ADD COLUMN IF NOT EXISTS content_version TEXT;

ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS language_code TEXT,
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS level_code TEXT,
  ADD COLUMN IF NOT EXISTS learning_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS source_ids TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS source_origin TEXT,
  ADD COLUMN IF NOT EXISTS rights_status TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS content_version TEXT;

UPDATE public.courses AS c
SET language_code = COALESCE(c.language_code, f.language_code),
    framework_id = COALESCE(c.framework_id, CASE WHEN f.id = 'hsk' THEN 'hsk_legacy' ELSE f.id END),
    level_code = COALESCE(c.level_code, pl.level_code)
FROM public.proficiency_levels AS pl
JOIN public.learning_frameworks AS f ON f.id = pl.framework_id
WHERE c.level_id = pl.id
  AND (c.language_code IS NULL OR c.framework_id IS NULL OR c.level_code IS NULL);

ALTER TABLE public.course_units
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'approved';

UPDATE public.course_units AS u
SET framework_id = c.framework_id,
    editorial_status = c.editorial_status
FROM public.courses AS c
WHERE u.course_id = c.id AND u.framework_id IS NULL;

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS language_code TEXT,
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS level_code TEXT,
  ADD COLUMN IF NOT EXISTS learning_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS source_origin TEXT,
  ADD COLUMN IF NOT EXISTS rights_status TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS content_version TEXT;

UPDATE public.lessons AS l
SET language_code = c.language_code,
    framework_id = c.framework_id,
    level_code = c.level_code,
    editorial_status = c.editorial_status
FROM public.course_units AS u
JOIN public.courses AS c ON c.id = u.course_id
WHERE l.unit_id = u.id AND l.framework_id IS NULL;

ALTER TABLE public.lesson_blocks
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS content_version TEXT;

UPDATE public.lesson_blocks AS b
SET framework_id = l.framework_id,
    editorial_status = l.editorial_status,
    content_version = l.content_version
FROM public.lessons AS l
WHERE b.lesson_id = l.id AND b.framework_id IS NULL;

ALTER TABLE public.vocabulary_items
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS pronunciation_ipa TEXT,
  ADD COLUMN IF NOT EXISTS pinyin_number TEXT,
  ADD COLUMN IF NOT EXISTS zh_classifier TEXT,
  ADD COLUMN IF NOT EXISTS de_collocation TEXT,
  ADD COLUMN IF NOT EXISTS source_origin TEXT,
  ADD COLUMN IF NOT EXISTS rights_status TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS content_version TEXT,
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE public.vocabulary_items
SET framework_id = CASE
      WHEN language_code = 'de' THEN 'cefr'
      WHEN level_code ~* '^hsk\s*' THEN 'hsk_legacy'
      WHEN level_code ~* 'tocfl|band' THEN 'tocfl'
      ELSE framework_id
    END
WHERE framework_id IS NULL;

ALTER TABLE public.grammar_topics
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS formula TEXT,
  ADD COLUMN IF NOT EXISTS common_errors_vi TEXT,
  ADD COLUMN IF NOT EXISTS practice_item JSONB,
  ADD COLUMN IF NOT EXISTS source_origin TEXT,
  ADD COLUMN IF NOT EXISTS rights_status TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS content_version TEXT,
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE public.grammar_topics
SET framework_id = CASE
      WHEN language_code = 'de' THEN 'cefr'
      WHEN level_code ~* '^hsk\s*' THEN 'hsk_legacy'
      WHEN level_code ~* 'tocfl|band' THEN 'tocfl'
      ELSE framework_id
    END
WHERE framework_id IS NULL;

ALTER TABLE public.question_bank
  ADD COLUMN IF NOT EXISTS framework_id TEXT,
  ADD COLUMN IF NOT EXISTS lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS source_origin TEXT,
  ADD COLUMN IF NOT EXISTS rights_status TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS content_version TEXT;

UPDATE public.question_bank
SET framework_id = CASE
      WHEN language_code = 'de' THEN 'cefr'
      WHEN level_code ~* '^hsk\s*' THEN 'hsk_legacy'
      WHEN level_code ~* 'tocfl|band' THEN 'tocfl'
      ELSE framework_id
    END
WHERE framework_id IS NULL;

CREATE TABLE IF NOT EXISTS public.lesson_vocabulary (
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  vocabulary_id UUID NOT NULL REFERENCES public.vocabulary_items(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 1,
  is_review_item BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (lesson_id, vocabulary_id)
);

CREATE TABLE IF NOT EXISTS public.lesson_grammar_topics (
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  grammar_topic_id UUID NOT NULL REFERENCES public.grammar_topics(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (lesson_id, grammar_topic_id)
);

CREATE TABLE IF NOT EXISTS public.lesson_questions (
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.question_bank(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (lesson_id, question_id)
);

CREATE INDEX IF NOT EXISTS courses_language_framework_level_idx
  ON public.courses (language_code, framework_id, level_code, is_published);
CREATE INDEX IF NOT EXISTS lessons_framework_level_idx
  ON public.lessons (framework_id, level_code, is_published);
CREATE INDEX IF NOT EXISTS vocabulary_framework_level_idx
  ON public.vocabulary_items (language_code, framework_id, level_code, is_published);
CREATE INDEX IF NOT EXISTS grammar_framework_level_idx
  ON public.grammar_topics (language_code, framework_id, level_code, is_published);
CREATE INDEX IF NOT EXISTS questions_framework_level_idx
  ON public.question_bank (language_code, framework_id, level_code, skill, is_published);

ALTER TABLE public.learning_frameworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proficiency_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grammar_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_vocabulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_grammar_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS wave1_public_framework_read ON public.learning_frameworks;
CREATE POLICY wave1_public_framework_read ON public.learning_frameworks FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS wave1_public_level_read ON public.proficiency_levels;
CREATE POLICY wave1_public_level_read ON public.proficiency_levels FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS wave1_published_course_read ON public.courses;
CREATE POLICY wave1_published_course_read ON public.courses
  FOR SELECT USING (is_published = TRUE OR public.is_content_editor());
DROP POLICY IF EXISTS wave1_editor_course_write ON public.courses;
CREATE POLICY wave1_editor_course_write ON public.courses
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_published_unit_read ON public.course_units;
CREATE POLICY wave1_published_unit_read ON public.course_units FOR SELECT USING (
  public.is_content_editor() OR EXISTS (
    SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.is_published = TRUE
  )
);
DROP POLICY IF EXISTS wave1_editor_unit_write ON public.course_units;
CREATE POLICY wave1_editor_unit_write ON public.course_units
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_published_lesson_read ON public.lessons;
CREATE POLICY wave1_published_lesson_read ON public.lessons FOR SELECT USING (
  public.is_content_editor() OR (is_published = TRUE AND EXISTS (
    SELECT 1 FROM public.course_units u JOIN public.courses c ON c.id = u.course_id
    WHERE u.id = unit_id AND c.is_published = TRUE
  ))
);
DROP POLICY IF EXISTS wave1_editor_lesson_write ON public.lessons;
CREATE POLICY wave1_editor_lesson_write ON public.lessons
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_published_block_read ON public.lesson_blocks;
CREATE POLICY wave1_published_block_read ON public.lesson_blocks FOR SELECT USING (
  public.is_content_editor() OR EXISTS (
    SELECT 1 FROM public.lessons l JOIN public.course_units u ON u.id = l.unit_id
    JOIN public.courses c ON c.id = u.course_id
    WHERE l.id = lesson_id AND l.is_published = TRUE AND c.is_published = TRUE
  )
);
DROP POLICY IF EXISTS wave1_editor_block_write ON public.lesson_blocks;
CREATE POLICY wave1_editor_block_write ON public.lesson_blocks
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_published_vocabulary_read ON public.vocabulary_items;
CREATE POLICY wave1_published_vocabulary_read ON public.vocabulary_items
  FOR SELECT USING (is_published = TRUE OR public.is_content_editor());
DROP POLICY IF EXISTS wave1_editor_vocabulary_write ON public.vocabulary_items;
CREATE POLICY wave1_editor_vocabulary_write ON public.vocabulary_items
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_published_grammar_read ON public.grammar_topics;
CREATE POLICY wave1_published_grammar_read ON public.grammar_topics
  FOR SELECT USING (is_published = TRUE OR public.is_content_editor());
DROP POLICY IF EXISTS wave1_editor_grammar_write ON public.grammar_topics;
CREATE POLICY wave1_editor_grammar_write ON public.grammar_topics
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_published_question_read ON public.question_bank;
CREATE POLICY wave1_published_question_read ON public.question_bank
  FOR SELECT USING (is_published = TRUE OR public.is_content_editor());
DROP POLICY IF EXISTS wave1_editor_question_write ON public.question_bank;
CREATE POLICY wave1_editor_question_write ON public.question_bank
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_lesson_vocabulary_read ON public.lesson_vocabulary;
CREATE POLICY wave1_lesson_vocabulary_read ON public.lesson_vocabulary FOR SELECT USING (
  public.is_content_editor() OR EXISTS (
    SELECT 1 FROM public.lessons l JOIN public.course_units u ON u.id = l.unit_id
    JOIN public.courses c ON c.id = u.course_id JOIN public.vocabulary_items v ON v.id = vocabulary_id
    WHERE l.id = lesson_id AND l.is_published = TRUE AND c.is_published = TRUE AND v.is_published = TRUE
  )
);
DROP POLICY IF EXISTS wave1_editor_lesson_vocabulary_write ON public.lesson_vocabulary;
CREATE POLICY wave1_editor_lesson_vocabulary_write ON public.lesson_vocabulary
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_lesson_grammar_read ON public.lesson_grammar_topics;
CREATE POLICY wave1_lesson_grammar_read ON public.lesson_grammar_topics FOR SELECT USING (
  public.is_content_editor() OR EXISTS (
    SELECT 1 FROM public.lessons l JOIN public.course_units u ON u.id = l.unit_id
    JOIN public.courses c ON c.id = u.course_id JOIN public.grammar_topics g ON g.id = grammar_topic_id
    WHERE l.id = lesson_id AND l.is_published = TRUE AND c.is_published = TRUE AND g.is_published = TRUE
  )
);
DROP POLICY IF EXISTS wave1_editor_lesson_grammar_write ON public.lesson_grammar_topics;
CREATE POLICY wave1_editor_lesson_grammar_write ON public.lesson_grammar_topics
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS wave1_lesson_question_read ON public.lesson_questions;
CREATE POLICY wave1_lesson_question_read ON public.lesson_questions FOR SELECT USING (
  public.is_content_editor() OR EXISTS (
    SELECT 1 FROM public.lessons l JOIN public.course_units u ON u.id = l.unit_id
    JOIN public.courses c ON c.id = u.course_id JOIN public.question_bank q ON q.id = question_id
    WHERE l.id = lesson_id AND l.is_published = TRUE AND c.is_published = TRUE AND q.is_published = TRUE
  )
);
DROP POLICY IF EXISTS wave1_editor_lesson_question_write ON public.lesson_questions;
CREATE POLICY wave1_editor_lesson_question_write ON public.lesson_questions
  FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

GRANT SELECT ON public.learning_frameworks, public.proficiency_levels, public.courses,
  public.course_units, public.lessons, public.lesson_blocks, public.vocabulary_items,
  public.grammar_topics, public.question_bank, public.lesson_vocabulary,
  public.lesson_grammar_topics, public.lesson_questions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.courses, public.course_units, public.lessons,
  public.lesson_blocks, public.vocabulary_items, public.grammar_topics,
  public.question_bank, public.lesson_vocabulary, public.lesson_grammar_topics,
  public.lesson_questions TO authenticated;

-- No existing course or learning record is deleted or rewritten by this migration.
-- Apply only after reviewing the generated seed in a non-production project first.
