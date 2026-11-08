-- LinguaLab Initial Schema Migration
-- Designed for PostgreSQL 15+ / Supabase

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Profiles
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    preferred_locale TEXT DEFAULT 'vi-VN',
    preferred_chinese_script TEXT DEFAULT 'simplified' CHECK (preferred_chinese_script IN ('simplified', 'traditional')),
    timezone TEXT DEFAULT 'Asia/Ho_Chi_Minh',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. User Roles
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('student', 'content_editor', 'teacher', 'admin', 'super_admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, role)
);

-- 4. User Language Enrollments
CREATE TABLE IF NOT EXISTS user_language_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
    target_framework TEXT NOT NULL, -- 'cefr', 'hsk', 'tocfl'
    target_level TEXT NOT NULL,
    learning_goal TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, language_code)
);

-- 5. Languages & Frameworks
CREATE TABLE IF NOT EXISTS languages (
    code TEXT PRIMARY KEY,
    name_vi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_native TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    icon_url TEXT
);

CREATE TABLE IF NOT EXISTS learning_frameworks (
    id TEXT PRIMARY KEY,
    language_code TEXT NOT NULL REFERENCES languages(code),
    title TEXT NOT NULL,
    description_vi TEXT
);

CREATE TABLE IF NOT EXISTS proficiency_levels (
    id TEXT PRIMARY KEY,
    framework_id TEXT NOT NULL REFERENCES learning_frameworks(id),
    level_code TEXT NOT NULL,
    title_vi TEXT NOT NULL,
    description_vi TEXT,
    order_index INT NOT NULL,
    estimated_study_hours INT DEFAULT 60
);

-- 6. Courses, Units & Lessons
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    level_id TEXT NOT NULL REFERENCES proficiency_levels(id),
    title_vi TEXT NOT NULL,
    description_vi TEXT,
    thumbnail_url TEXT,
    order_index INT DEFAULT 1,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title_vi TEXT NOT NULL,
    order_index INT DEFAULT 1
);

CREATE TABLE IF NOT EXISTS lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_id UUID NOT NULL REFERENCES course_units(id) ON DELETE CASCADE,
    title_vi TEXT NOT NULL,
    estimated_minutes INT DEFAULT 20,
    order_index INT DEFAULT 1,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lesson_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    block_type TEXT NOT NULL,
    content JSONB NOT NULL,
    order_index INT DEFAULT 1
);

-- 7. Vocabulary & Spaced Repetition (SM-2)
CREATE TABLE IF NOT EXISTS vocabulary_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    level_code TEXT NOT NULL,
    word TEXT NOT NULL,
    translation_vi TEXT NOT NULL,
    translation_en TEXT,
    pronunciation TEXT,
    audio_url TEXT,
    part_of_speech TEXT,
    topic TEXT,
    de_article TEXT CHECK (de_article IN ('der', 'die', 'das')),
    de_plural TEXT,
    zh_simplified TEXT,
    zh_traditional TEXT,
    zh_pinyin TEXT,
    zh_zhuyin TEXT,
    example_sentence TEXT,
    example_translation_vi TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vocabulary_reviews (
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

-- 8. Grammar Repository
CREATE TABLE IF NOT EXISTS grammar_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    level_code TEXT NOT NULL,
    title_vi TEXT NOT NULL,
    summary_vi TEXT,
    rule_explanation_vi TEXT NOT NULL,
    examples JSONB NOT NULL,
    exceptions_vi TEXT,
    order_index INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Question Bank (15 Question Types)
CREATE TABLE IF NOT EXISTS question_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    level_code TEXT NOT NULL,
    skill TEXT NOT NULL CHECK (skill IN ('listening', 'reading', 'writing', 'speaking', 'grammar', 'vocabulary')),
    question_type TEXT NOT NULL,
    difficulty TEXT DEFAULT 'medium',
    prompt_vi TEXT NOT NULL,
    passage_text TEXT,
    media_url TEXT,
    options JSONB,
    correct_answer JSONB NOT NULL,
    explanation_vi TEXT,
    default_points NUMERIC(5, 2) DEFAULT 1.0,
    tags TEXT[] DEFAULT '{}',
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Examinations
CREATE TABLE IF NOT EXISTS examinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code TEXT NOT NULL REFERENCES languages(code),
    exam_framework TEXT NOT NULL,
    level_code TEXT NOT NULL,
    title TEXT NOT NULL,
    description_vi TEXT,
    duration_minutes INT NOT NULL,
    passing_score NUMERIC(5, 2) NOT NULL,
    total_score NUMERIC(5, 2) NOT NULL,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS examination_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    examination_id UUID NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
    title_vi TEXT NOT NULL,
    skill TEXT NOT NULL,
    duration_minutes INT NOT NULL,
    section_order INT NOT NULL,
    weight_percentage NUMERIC(5, 2) DEFAULT 25.0
);

CREATE TABLE IF NOT EXISTS examination_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES examination_sections(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES question_bank(id) ON DELETE RESTRICT,
    order_index INT NOT NULL,
    points NUMERIC(5, 2) NOT NULL DEFAULT 1.0
);

-- 11. Student Exam Attempts & Results
CREATE TABLE IF NOT EXISTS examination_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    examination_id UUID NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'abandoned', 'graded')),
    started_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS examination_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES examination_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES question_bank(id) ON DELETE RESTRICT,
    student_answer JSONB,
    is_flagged BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS examination_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL UNIQUE REFERENCES examination_attempts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    examination_id UUID NOT NULL REFERENCES examinations(id),
    total_score NUMERIC(6, 2) NOT NULL,
    max_score NUMERIC(6, 2) NOT NULL,
    percentage NUMERIC(5, 2) NOT NULL,
    is_passed BOOLEAN NOT NULL,
    section_scores JSONB NOT NULL,
    correct_count INT NOT NULL,
    incorrect_count INT NOT NULL,
    unanswered_count INT NOT NULL,
    graded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Progress, Streaks & Gamification
CREATE TABLE IF NOT EXISTS lesson_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    is_completed BOOLEAN DEFAULT FALSE,
    last_block_index INT DEFAULT 0,
    completed_at TIMESTAMPTZ,
    UNIQUE(user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS user_streaks (
    user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    current_streak INT DEFAULT 1,
    longest_streak INT DEFAULT 1,
    last_active_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS xp_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    amount INT NOT NULL,
    source TEXT NOT NULL,
    description_vi TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Writing & Speaking Submissions
CREATE TABLE IF NOT EXISTS writing_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    prompt_id UUID,
    language_code TEXT NOT NULL,
    target_level TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    word_count INT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'evaluated', 'reviewed')),
    evaluation JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS speaking_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    prompt_id UUID,
    language_code TEXT NOT NULL,
    target_level TEXT NOT NULL,
    audio_url TEXT,
    duration_seconds INT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'evaluated', 'reviewed')),
    evaluation JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_language_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vocabulary_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE examination_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE examination_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE examination_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE writing_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE speaking_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Sample RLS Policies for Profiles
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Student attempts RLS
CREATE POLICY "Users can view own attempts" ON examination_attempts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own attempts" ON examination_attempts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own results" ON examination_results
    FOR SELECT USING (auth.uid() = user_id);

