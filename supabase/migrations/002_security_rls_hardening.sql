-- LinguaLab Security RLS Hardening Migration
-- Migration: 002_security_rls_hardening.sql

-- 1. Helper security functions for Role-Based Access Control in PostgreSQL
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE public.user_roles.user_id = auth.uid()
    AND public.user_roles.role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE public.user_roles.user_id = auth.uid()
    AND public.user_roles.role IN ('teacher', 'admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION public.is_content_editor()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE public.user_roles.user_id = auth.uid()
    AND public.user_roles.role IN ('content_editor', 'admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_teacher() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_content_editor() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_teacher() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_content_editor() TO anon, authenticated;

-- 2. Hardening User Roles (Prevent Privilege Escalation)
DROP POLICY IF EXISTS "Users can view own roles" ON user_roles;
CREATE POLICY "Users can view own roles" ON user_roles
    FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can manage roles" ON user_roles;
CREATE POLICY "Only admins can manage roles" ON user_roles
    FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 3. Hardening Profiles (Student Privacy Protection)
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
CREATE POLICY "Admins can view all profiles" ON profiles
    FOR SELECT USING (public.is_admin() OR public.is_teacher());

-- 4. Hardening Question Bank & Concealing Solutions
ALTER TABLE question_bank ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published questions metadata" ON question_bank;
CREATE POLICY "Public can view published questions metadata" ON question_bank
    FOR SELECT USING (is_published = TRUE OR public.is_content_editor());

DROP POLICY IF EXISTS "Content editors and admins can manage question bank" ON question_bank;
CREATE POLICY "Content editors and admins can manage question bank" ON question_bank
    FOR ALL USING (public.is_content_editor()) WITH CHECK (public.is_content_editor());

-- 5. Hardening Examination Answers (IDOR Prevention)
ALTER TABLE examination_answers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can view own attempt answers" ON examination_answers;
CREATE POLICY "Students can view own attempt answers" ON examination_answers
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM examination_attempts ea
            WHERE ea.id = attempt_id AND (ea.user_id = auth.uid() OR public.is_teacher())
        )
    );

DROP POLICY IF EXISTS "Students can save answers only to own in_progress attempts" ON examination_answers;
CREATE POLICY "Students can save answers only to own in_progress attempts" ON examination_answers
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM examination_attempts ea
            WHERE ea.id = attempt_id
            AND ea.user_id = auth.uid()
            AND ea.status = 'in_progress'
            AND NOW() < ea.expires_at
        )
    );

DROP POLICY IF EXISTS "Students can update answers only on active attempts" ON examination_answers;
CREATE POLICY "Students can update answers only on active attempts" ON examination_answers
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM examination_attempts ea
            WHERE ea.id = attempt_id
            AND ea.user_id = auth.uid()
            AND ea.status = 'in_progress'
            AND NOW() < ea.expires_at
        )
    );

-- 6. Hardening Examination Results
DROP POLICY IF EXISTS "Teachers and admins can view all results" ON examination_results;
CREATE POLICY "Teachers and admins can view all results" ON examination_results
    FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

-- 7. Hardening Vocabulary Reviews (SRS Student Privacy)
DROP POLICY IF EXISTS "Users can manage own SRS vocabulary reviews" ON vocabulary_reviews;
CREATE POLICY "Users can manage own SRS vocabulary reviews" ON vocabulary_reviews
    FOR ALL USING (auth.uid() = user_id OR public.is_admin())
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- 8. Hardening Writing and Speaking Submissions
DROP POLICY IF EXISTS "Students view own writing submissions" ON writing_submissions;
CREATE POLICY "Students view own writing submissions" ON writing_submissions
    FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

DROP POLICY IF EXISTS "Students insert own writing submissions" ON writing_submissions;
CREATE POLICY "Students insert own writing submissions" ON writing_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Teachers evaluate writing submissions" ON writing_submissions;
CREATE POLICY "Teachers evaluate writing submissions" ON writing_submissions
    FOR UPDATE USING (public.is_teacher()) WITH CHECK (public.is_teacher());

DROP POLICY IF EXISTS "Students view own speaking submissions" ON speaking_submissions;
CREATE POLICY "Students view own speaking submissions" ON speaking_submissions
    FOR SELECT USING (auth.uid() = user_id OR public.is_teacher());

DROP POLICY IF EXISTS "Students insert own speaking submissions" ON speaking_submissions;
CREATE POLICY "Students insert own speaking submissions" ON speaking_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Teachers evaluate speaking submissions" ON speaking_submissions;
CREATE POLICY "Teachers evaluate speaking submissions" ON speaking_submissions
    FOR UPDATE USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- 9. Hardening Audit Logs (Strict Admin Only)
DROP POLICY IF EXISTS "Only admins can view audit logs" ON audit_logs;
CREATE POLICY "Only admins can view audit logs" ON audit_logs
    FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "System can insert audit logs" ON audit_logs;
CREATE POLICY "System can insert audit logs" ON audit_logs
    FOR INSERT WITH CHECK (TRUE);

