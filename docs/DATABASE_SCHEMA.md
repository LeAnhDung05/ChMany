# Database Schema Specification - ChMany

All tables are designed for PostgreSQL 17 running on Supabase with UUID primary keys, timestamps, atomic SECURITY DEFINER RPCs (`service_role`-only), and Row Level Security (RLS) enabled. See `docs/CHMANY_DATABASE_MIGRATION.md` for the live reconciliation matrix (`001` → `034`).

---

## 1. Authentication, Users & Profiles

```sql
-- Profiles extending Supabase auth.users
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    preferred_locale TEXT DEFAULT 'vi-VN',
    preferred_chinese_script TEXT DEFAULT 'simplified' CHECK (preferred_chinese_script IN ('simplified', 'traditional')),
    timezone TEXT DEFAULT 'Asia/Ho_Chi_Minh',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Roles for RBAC
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('student', 'content_editor', 'teacher', 'admin', 'super_admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, role)
);

-- User Language Enrollments
CREATE TABLE user_language_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
    target_framework TEXT NOT NULL, -- 'cefr', 'hsk', 'tocfl'
    target_level TEXT NOT NULL,     -- 'A1', 'B1', 'HSK3', 'TOCFL_B1'
    learning_goal TEXT,             -- 'study_abroad', 'work', 'exam_prep', 'general'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, language_code)
);
```

---

## 2. Curriculum, Courses & Lessons

```sql
-- Languages
CREATE TABLE languages (
    code TEXT PRIMARY KEY, -- 'de', 'zh'
    name_vi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_native TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    icon_url TEXT
);

-- Frameworks & Levels
CREATE TABLE learning_frameworks (
    id TEXT PRIMARY KEY, -- 'cefr', 'hsk', 'tocfl'
    language_code TEXT NOT NULL REFERENCES languages(code),
    title TEXT NOT NULL,
    description_vi TEXT
);

CREATE TABLE proficiency_levels (
    id TEXT PRIMARY KEY, -- 'de_a1', 'de_b1', 'zh_hsk1', 'zh_tocfl1'
    framework_id TEXT NOT NULL REFERENCES learning_frameworks(id),
    level_code TEXT NOT NULL, -- 'A1', 'HSK1', etc.
    title_vi TEXT NOT NULL,
    description_vi TEXT,
    order_index INT NOT NULL,
    estimated_study_hours INT DEFAULT 60
);

-- Courses, Units, Lessons
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    level_id TEXT NOT NULL REFERENCES proficiency_levels(id),
    title_vi TEXT NOT NULL,
    description_vi TEXT,
    thumbnail_url TEXT,
    order_index INT DEFAULT 1,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE course_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title_vi TEXT NOT NULL,
    order_index INT DEFAULT 1
);

CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_id UUID NOT NULL REFERENCES course_units(id) ON DELETE CASCADE,
    title_vi TEXT NOT NULL,
    estimated_minutes INT DEFAULT 20,
    order_index INT DEFAULT 1,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lesson_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    block_type TEXT NOT NULL CHECK (block_type IN (
        'rich_text', 'vocabulary_spotlight', 'grammar_breakdown', 
        'dialogue', 'audio', 'exercise_embed', 'flashcard', 'tip'
    )),
    content JSONB NOT NULL,
    order_index INT DEFAULT 1
);
```

---

## 3. Vocabulary & Spaced Repetition (SM-2)

```sql
CREATE TABLE vocabulary_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    level_code TEXT NOT NULL,
    word TEXT NOT NULL,
    translation_vi TEXT NOT NULL,
    translation_en TEXT,
    pronunciation TEXT, -- IPA for German, Pinyin for Chinese
    audio_url TEXT,
    part_of_speech TEXT,
    topic TEXT,
    -- German specific
    de_article TEXT CHECK (de_article IN ('der', 'die', 'das')),
    de_plural TEXT,
    -- Chinese specific
    zh_simplified TEXT,
    zh_traditional TEXT,
    zh_pinyin TEXT,
    zh_zhuyin TEXT,
    zh_tone_marks TEXT,
    -- Examples
    example_sentence TEXT,
    example_translation_vi TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spaced Repetition State (SM-2 Algorithm)
CREATE TABLE vocabulary_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    vocabulary_id UUID NOT NULL REFERENCES vocabulary_items(id) ON DELETE CASCADE,
    repetition_count INT DEFAULT 0,
    interval_days INT DEFAULT 0,
    ease_factor NUMERIC(4, 2) DEFAULT 2.50,
    next_review_at TIMESTAMPTZ DEFAULT NOW(),
    last_reviewed_at TIMESTAMPTZ,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'learning', 'reviewing', 'mastered')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, vocabulary_id)
);
```

---

## 4. Grammar Repository

```sql
CREATE TABLE grammar_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    level_code TEXT NOT NULL,
    title_vi TEXT NOT NULL,
    summary_vi TEXT,
    rule_explanation_vi TEXT NOT NULL,
    examples JSONB NOT NULL, -- Array of { source, translation, note }
    exceptions_vi TEXT,
    related_vocab_ids UUID[] DEFAULT '{}',
    order_index INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 5. Question Bank & Exercises (15 Question Types)

```sql
CREATE TABLE question_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    level_code TEXT NOT NULL,
    skill TEXT NOT NULL CHECK (skill IN ('listening', 'reading', 'writing', 'speaking', 'grammar', 'vocabulary')),
    question_type TEXT NOT NULL CHECK (question_type IN (
        'single_choice', 'multiple_choice', 'true_false', 'fill_in_blank',
        'text_input', 'matching', 'sentence_order', 'word_order',
        'image_choice', 'audio_choice', 'reading_comprehension', 'cloze',
        'short_response', 'essay', 'audio_recording'
    )),
    difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    prompt_vi TEXT NOT NULL,
    passage_text TEXT,
    media_url TEXT,
    options JSONB, -- Array of choice options where applicable
    correct_answer JSONB NOT NULL, -- Stored securely on server
    explanation_vi TEXT,
    default_points NUMERIC(5, 2) DEFAULT 1.0,
    tags TEXT[] DEFAULT '{}',
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 6. Mock Examination System

```sql
CREATE TABLE examinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    exam_framework TEXT NOT NULL, -- 'goethe', 'telc', 'osd', 'testdaf', 'hsk', 'tocfl'
    level_code TEXT NOT NULL,
    title TEXT NOT NULL,
    description_vi TEXT,
    duration_minutes INT NOT NULL,
    passing_score NUMERIC(5, 2) NOT NULL,
    total_score NUMERIC(5, 2) NOT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE examination_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    examination_id UUID NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
    title_vi TEXT NOT NULL, -- 'Listening (Hören)', 'Reading (Lesen)'
    skill TEXT NOT NULL,
    duration_minutes INT NOT NULL,
    section_order INT NOT NULL,
    weight_percentage NUMERIC(5, 2) DEFAULT 25.0
);

CREATE TABLE examination_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES examination_sections(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES question_bank(id) ON DELETE RESTRICT,
    order_index INT NOT NULL,
    points NUMERIC(5, 2) NOT NULL DEFAULT 1.0
);

-- Student Exam Attempts & Deterministic Results
CREATE TABLE examination_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    examination_id UUID NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'abandoned', 'graded')),
    started_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE examination_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES examination_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES question_bank(id) ON DELETE RESTRICT,
    student_answer JSONB,
    is_flagged BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(attempt_id, question_id)
);

CREATE TABLE examination_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL UNIQUE REFERENCES examination_attempts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    examination_id UUID NOT NULL REFERENCES examinations(id),
    total_score NUMERIC(6, 2) NOT NULL,
    max_score NUMERIC(6, 2) NOT NULL,
    percentage NUMERIC(5, 2) NOT NULL,
    is_passed BOOLEAN NOT NULL,
    section_scores JSONB NOT NULL, -- breakdown by section
    correct_count INT NOT NULL,
    incorrect_count INT NOT NULL,
    unanswered_count INT NOT NULL,
    graded_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 7. Gamification, Progress & Logs

```sql
CREATE TABLE lesson_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    is_completed BOOLEAN DEFAULT FALSE,
    last_block_index INT DEFAULT 0,
    completed_at TIMESTAMPTZ,
    UNIQUE(user_id, lesson_id)
);

CREATE TABLE user_streaks (
    user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    current_streak INT DEFAULT 0,
    longest_streak INT DEFAULT 0,
    last_active_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE xp_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    amount INT NOT NULL,
    source TEXT NOT NULL, -- 'lesson_completed', 'exam_passed', 'srs_review'
    description_vi TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

