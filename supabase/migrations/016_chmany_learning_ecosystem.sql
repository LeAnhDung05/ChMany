-- ============================================================================
-- Migration 016: CHmany Learning Ecosystem Extensions
-- Adds non-destructive tables for:
--   1. user_settings (daily goal minutes, leaderboard privacy, learning prefs)
--   2. study_plans (personalized language study plan & roadmap)
--   3. beginner_step_progress (Start From Zero 12-step mastery per language)
--   4. practice_sessions (Practice Center history, scoring & weak skill signals)
--   5. story_progress (Bilingual Stories reading & quiz tracking)
--   6. user_daily_stats (7-day calendar & daily challenge aggregation)
-- Strict Row Level Security (RLS) enabled on all user-scoped tables.
-- ============================================================================

-- 1. USER SETTINGS
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  daily_goal_minutes INTEGER NOT NULL DEFAULT 15 CHECK (daily_goal_minutes IN (10, 15, 20, 30, 45, 60)),
  daily_vocab_goal INTEGER NOT NULL DEFAULT 10 CHECK (daily_vocab_goal >= 5 AND daily_vocab_goal <= 100),
  daily_lesson_goal INTEGER NOT NULL DEFAULT 1 CHECK (daily_lesson_goal >= 1 AND daily_lesson_goal <= 10),
  show_on_leaderboard BOOLEAN NOT NULL DEFAULT TRUE,
  audio_playback_rate NUMERIC(3, 2) NOT NULL DEFAULT 1.00 CHECK (audio_playback_rate >= 0.50 AND audio_playback_rate <= 1.50),
  show_pinyin_default BOOLEAN NOT NULL DEFAULT TRUE,
  show_translation_default BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. STUDY PLANS
CREATE TABLE IF NOT EXISTS public.study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  target_framework TEXT NOT NULL DEFAULT 'cefr',
  current_level TEXT NOT NULL DEFAULT 'A1',
  target_level TEXT NOT NULL DEFAULT 'A2',
  daily_minutes INTEGER NOT NULL DEFAULT 15 CHECK (daily_minutes IN (10, 15, 20, 30, 45, 60)),
  target_date DATE,
  learning_purpose TEXT NOT NULL DEFAULT 'communication' CHECK (
    learning_purpose IN ('communication', 'study_abroad', 'exam_prep', 'work', 'travel')
  ),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, language_code)
);

CREATE INDEX IF NOT EXISTS idx_study_plans_user_lang ON public.study_plans(user_id, language_code);

-- 3. BEGINNER STEP PROGRESS ("Start From Zero")
CREATE TABLE IF NOT EXISTS public.beginner_step_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  step_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  quiz_score INTEGER NOT NULL DEFAULT 0 CHECK (quiz_score >= 0 AND quiz_score <= 100),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, step_id)
);

CREATE INDEX IF NOT EXISTS idx_beginner_step_user_lang ON public.beginner_step_progress(user_id, language_code);

-- 4. PRACTICE SESSIONS
CREATE TABLE IF NOT EXISTS public.practice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  framework_id TEXT NOT NULL DEFAULT 'cefr',
  level_code TEXT NOT NULL DEFAULT 'A1',
  skill TEXT NOT NULL,
  exercise_mode TEXT NOT NULL,
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  score_percent INTEGER NOT NULL DEFAULT 0 CHECK (score_percent >= 0 AND score_percent <= 100),
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  xp_awarded INTEGER NOT NULL DEFAULT 0 CHECK (xp_awarded >= 0),
  weak_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  answers_summary JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_sessions_user_created ON public.practice_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_user_lang ON public.practice_sessions(user_id, language_code);

-- 5. BILINGUAL STORY PROGRESS
CREATE TABLE IF NOT EXISTS public.story_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  story_id TEXT NOT NULL,
  language_code TEXT NOT NULL CHECK (language_code IN ('de', 'zh')),
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  quiz_score INTEGER NOT NULL DEFAULT 0 CHECK (quiz_score >= 0 AND quiz_score <= 100),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, story_id)
);

CREATE INDEX IF NOT EXISTS idx_story_progress_user_lang ON public.story_progress(user_id, language_code);

-- 6. USER DAILY STATS (Weekly Calendar & Daily Goals)
CREATE TABLE IF NOT EXISTS public.user_daily_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stat_date DATE NOT NULL,
  study_minutes INTEGER NOT NULL DEFAULT 0 CHECK (study_minutes >= 0),
  lessons_completed INTEGER NOT NULL DEFAULT 0 CHECK (lessons_completed >= 0),
  words_reviewed INTEGER NOT NULL DEFAULT 0 CHECK (words_reviewed >= 0),
  practice_completed INTEGER NOT NULL DEFAULT 0 CHECK (practice_completed >= 0),
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, stat_date)
);

CREATE INDEX IF NOT EXISTS idx_user_daily_stats_user_date ON public.user_daily_stats(user_id, stat_date DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beginner_step_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_daily_stats ENABLE ROW LEVEL SECURITY;

-- user_settings
DROP POLICY IF EXISTS "Users manage own settings" ON public.user_settings;
CREATE POLICY "Users manage own settings" ON public.user_settings
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- study_plans
DROP POLICY IF EXISTS "Users manage own study plans" ON public.study_plans;
CREATE POLICY "Users manage own study plans" ON public.study_plans
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- beginner_step_progress
DROP POLICY IF EXISTS "Users manage own beginner step progress" ON public.beginner_step_progress;
CREATE POLICY "Users manage own beginner step progress" ON public.beginner_step_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- practice_sessions
DROP POLICY IF EXISTS "Users manage own practice sessions" ON public.practice_sessions;
CREATE POLICY "Users manage own practice sessions" ON public.practice_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- story_progress
DROP POLICY IF EXISTS "Users manage own story progress" ON public.story_progress;
CREATE POLICY "Users manage own story progress" ON public.story_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- user_daily_stats
DROP POLICY IF EXISTS "Users manage own daily stats" ON public.user_daily_stats;
CREATE POLICY "Users manage own daily stats" ON public.user_daily_stats
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- GRANTS
-- ============================================================================
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_plans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.beginner_step_progress TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.practice_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.story_progress TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_daily_stats TO authenticated;
