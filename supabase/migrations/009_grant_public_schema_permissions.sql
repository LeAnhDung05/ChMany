-- LinguaLab & ChMany Supabase Production Permissions & RLS Hardening
-- Migration: 009_grant_public_schema_permissions.sql
-- Idempotent schema grant ensuring table accessibility under Row Level Security (RLS)

-- 1. Grant schema usage to standard Supabase roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Service role has full administrative access
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO service_role;

-- 3. Public educational tables: readable by anon and authenticated
DO $$
DECLARE
  pub_tbl TEXT;
  public_tables TEXT[] := ARRAY[
    'languages',
    'learning_frameworks',
    'proficiency_levels',
    'courses',
    'course_units',
    'lessons',
    'lesson_blocks',
    'vocabulary_items',
    'grammar_topics',
    'examinations',
    'examination_sections',
    'examination_questions',
    'game_definitions',
    'game_configurations',
    'game_achievements',
    'game_daily_challenges'
  ];
BEGIN
  FOREACH pub_tbl IN ARRAY public_tables LOOP
    IF EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = pub_tbl
    ) THEN
      EXECUTE format('GRANT SELECT ON TABLE public.%I TO anon, authenticated', pub_tbl);
    END IF;
  END LOOP;
END;
$$;

-- 4. User-owned learning tables: accessible by authenticated users subject to RLS
DO $$
DECLARE
  usr_tbl TEXT;
  user_tables TEXT[] := ARRAY[
    'profiles',
    'user_roles',
    'user_language_enrollments',
    'lesson_progress',
    'user_streaks',
    'xp_transactions',
    'vocabulary_reviews',
    'examination_attempts',
    'examination_answers',
    'examination_results',
    'writing_submissions',
    'speaking_submissions',
    'game_sessions',
    'game_session_questions',
    'game_answers',
    'game_results',
    'game_user_achievements',
    'subscription_orders',
    'payment_transactions',
    'content_issue_reports'
  ];
BEGIN
  FOREACH usr_tbl IN ARRAY user_tables LOOP
    IF EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = usr_tbl
    ) THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated', usr_tbl);
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', usr_tbl);
    END IF;
  END LOOP;
END;
$$;

-- 5. Additional RLS hardening for student learning progress
DO $$
BEGIN
  -- Lesson Progress RLS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lesson_progress') THEN
    DROP POLICY IF EXISTS "Users can view own lesson progress" ON public.lesson_progress;
    CREATE POLICY "Users can view own lesson progress" ON public.lesson_progress
      FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

    DROP POLICY IF EXISTS "Users can insert own lesson progress" ON public.lesson_progress;
    CREATE POLICY "Users can insert own lesson progress" ON public.lesson_progress
      FOR INSERT WITH CHECK (auth.uid() = user_id);

    DROP POLICY IF EXISTS "Users can update own lesson progress" ON public.lesson_progress;
    CREATE POLICY "Users can update own lesson progress" ON public.lesson_progress
      FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;

  -- User Streaks RLS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_streaks') THEN
    DROP POLICY IF EXISTS "Users can view own streak" ON public.user_streaks;
    CREATE POLICY "Users can view own streak" ON public.user_streaks
      FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

    DROP POLICY IF EXISTS "Users can upsert own streak" ON public.user_streaks;
    CREATE POLICY "Users can upsert own streak" ON public.user_streaks
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;

  -- XP Transactions RLS (Read-only for student, inserted by system or self within limit)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'xp_transactions') THEN
    DROP POLICY IF EXISTS "Users can view own XP transactions" ON public.xp_transactions;
    CREATE POLICY "Users can view own XP transactions" ON public.xp_transactions
      FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

    DROP POLICY IF EXISTS "Users can insert own XP transactions" ON public.xp_transactions;
    CREATE POLICY "Users can insert own XP transactions" ON public.xp_transactions
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
END;
$$;

