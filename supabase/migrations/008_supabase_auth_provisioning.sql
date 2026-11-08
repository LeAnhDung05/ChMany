-- Provision a private profile, student role, and one language enrollment for Supabase Auth users.
-- Teacher/admin roles must be granted by a trusted administrative process.

CREATE OR REPLACE FUNCTION public.handle_auth_user_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requested_language TEXT := COALESCE(NEW.raw_user_meta_data ->> 'language', 'de');
  selected_language TEXT;
  selected_framework TEXT;
  selected_level TEXT;
BEGIN
  IF requested_language NOT IN ('de', 'zh') THEN
    requested_language := 'de';
  END IF;

  selected_language := requested_language;
  selected_framework := CASE WHEN selected_language = 'de' THEN 'cefr' ELSE 'hsk' END;
  selected_level := CASE WHEN selected_language = 'de' THEN 'A1' ELSE 'HSK 1' END;

  INSERT INTO public.profiles (id, email, full_name, preferred_locale, preferred_chinese_script, timezone)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), 'Học viên'),
    'vi-VN',
    'simplified',
    'Asia/Ho_Chi_Minh'
  )
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student')
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.user_language_enrollments (
    user_id, language_code, target_framework, target_level, learning_goal, is_active
  )
  VALUES (NEW.id, selected_language, selected_framework, selected_level, 'exam_prep', TRUE)
  ON CONFLICT (user_id, language_code) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_auth_user_created() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_created();

ALTER TABLE public.user_language_enrollments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own enrollments" ON public.user_language_enrollments;
CREATE POLICY "Users can view own enrollments" ON public.user_language_enrollments
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own enrollments" ON public.user_language_enrollments;
CREATE POLICY "Users can create own enrollments" ON public.user_language_enrollments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own enrollments" ON public.user_language_enrollments;
CREATE POLICY "Users can update own enrollments" ON public.user_language_enrollments
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own enrollments" ON public.user_language_enrollments;
CREATE POLICY "Users can delete own enrollments" ON public.user_language_enrollments
  FOR DELETE USING (auth.uid() = user_id);
