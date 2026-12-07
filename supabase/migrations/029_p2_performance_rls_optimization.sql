-- ============================================================================
-- Migration 029: Phase 3 Performance, FK Index & RLS Optimization
-- ============================================================================
-- Addresses live Supabase Performance & Security Advisors:
--   1. Adds covering B-tree indexes for all 69 unindexed foreign keys.
--   2. Upgrades role-helper SECURITY DEFINER functions to STABLE using
--      (SELECT auth.uid()) and revokes EXECUTE from anon/PUBLIC so anonymous
--      callers cannot invoke them via PostgREST RPC.
--   3. Rewrites all auth.uid() calls in public RLS policies to
--      (SELECT auth.uid()) to resolve all auth_rls_initplan warnings.
--   4. Scopes user/staff RLS policies TO authenticated and splits catalog
--      read/write policies cleanly to eliminate multiple_permissive_policies
--      overlaps while preserving exact access semantics.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Covering Indexes for All 69 Unindexed Foreign Keys
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_acct_del_req_user_id ON public.account_deletion_requests (user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarked_res_resource_id ON public.bookmarked_resources (resource_id);
CREATE INDEX IF NOT EXISTS idx_cms_revisions_actor_id ON public.cms_content_revisions (actor_id);
CREATE INDEX IF NOT EXISTS idx_content_issue_reports_user_id ON public.content_issue_reports (user_id);
CREATE INDEX IF NOT EXISTS idx_content_prov_discovered_res_id ON public.content_provenance (discovered_resource_id);
CREATE INDEX IF NOT EXISTS idx_content_prov_generated_id ON public.content_provenance (generated_content_id);
CREATE INDEX IF NOT EXISTS idx_content_rev_rec_reviewer_id ON public.content_review_records (reviewer_id);
CREATE INDEX IF NOT EXISTS idx_content_rev_generated_id ON public.content_reviews (generated_content_id);
CREATE INDEX IF NOT EXISTS idx_content_rev_reviewer_id ON public.content_reviews (reviewer_id);
CREATE INDEX IF NOT EXISTS idx_courses_level_id ON public.courses (level_id);
CREATE INDEX IF NOT EXISTS idx_curr_plans_approved_by ON public.curriculum_content_plans (approved_by);
CREATE INDEX IF NOT EXISTS idx_curr_plans_gap_id ON public.curriculum_content_plans (gap_id);
CREATE INDEX IF NOT EXISTS idx_curr_coverage_objective_id ON public.curriculum_coverage (objective_id);
CREATE INDEX IF NOT EXISTS idx_curr_gap_hist_gap_id ON public.curriculum_gap_history (gap_id);
CREATE INDEX IF NOT EXISTS idx_curr_gaps_editor_id ON public.curriculum_gaps (assigned_editor_id);
CREATE INDEX IF NOT EXISTS idx_curr_gaps_objective_id ON public.curriculum_gaps (objective_id);
CREATE INDEX IF NOT EXISTS idx_curr_gaps_research_job_id ON public.curriculum_gaps (research_job_id);
CREATE INDEX IF NOT EXISTS idx_curr_gaps_resolved_by ON public.curriculum_gaps (resolved_by);
CREATE INDEX IF NOT EXISTS idx_curr_objectives_req_id ON public.curriculum_objectives (requirement_id);
CREATE INDEX IF NOT EXISTS idx_curr_recs_gap_id ON public.curriculum_recommendations (gap_id);
CREATE INDEX IF NOT EXISTS idx_disc_res_research_job_id ON public.discovered_resources (research_job_id);
CREATE INDEX IF NOT EXISTS idx_disc_res_source_id ON public.discovered_resources (source_id);
CREATE INDEX IF NOT EXISTS idx_exam_answers_question_id ON public.examination_answers (question_id);
CREATE INDEX IF NOT EXISTS idx_exam_questions_question_id ON public.examination_questions (question_id);
CREATE INDEX IF NOT EXISTS idx_game_answers_session_id ON public.game_answers (session_id);
CREATE INDEX IF NOT EXISTS idx_game_chal_assign_chal_id ON public.game_challenge_assignments (challenge_id);
CREATE INDEX IF NOT EXISTS idx_game_configs_game_id ON public.game_configurations (game_id);
CREATE INDEX IF NOT EXISTS idx_game_results_game_id ON public.game_results (game_id);
CREATE INDEX IF NOT EXISTS idx_game_results_user_id ON public.game_results (user_id);
CREATE INDEX IF NOT EXISTS idx_game_sess_q_session_id ON public.game_session_questions (session_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_game_id ON public.game_sessions (game_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_user_id ON public.game_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_game_skill_sig_session_id ON public.game_skill_signals (session_id);
CREATE INDEX IF NOT EXISTS idx_game_skill_sig_user_id ON public.game_skill_signals (user_id);
CREATE INDEX IF NOT EXISTS idx_game_user_ach_ach_id ON public.game_user_achievements (achievement_id);
CREATE INDEX IF NOT EXISTS idx_gen_content_research_job_id ON public.generated_learning_content (research_job_id);
CREATE INDEX IF NOT EXISTS idx_gen_content_reviewer_id ON public.generated_learning_content (reviewer_id);
CREATE INDEX IF NOT EXISTS idx_gen_content_course_id ON public.generated_learning_content (target_course_id);
CREATE INDEX IF NOT EXISTS idx_gen_content_lesson_id ON public.generated_learning_content (target_lesson_id);
CREATE INDEX IF NOT EXISTS idx_learn_fw_language_code ON public.learning_frameworks (language_code);
CREATE INDEX IF NOT EXISTS idx_lesson_grammar_topic_id ON public.lesson_grammar_topics (grammar_topic_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_course_id ON public.lesson_progress (course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_questions_q_id ON public.lesson_questions (question_id);
CREATE INDEX IF NOT EXISTS idx_lesson_vocab_vocab_id ON public.lesson_vocabulary (vocabulary_id);
CREATE INDEX IF NOT EXISTS idx_pay_tx_user_id ON public.payment_transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_platform_settings_updated_by ON public.platform_settings (updated_by);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_user_id ON public.practice_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_prof_levels_framework_id ON public.proficiency_levels (framework_id);
CREATE INDEX IF NOT EXISTS idx_question_bank_lesson_id ON public.question_bank (lesson_id);
CREATE INDEX IF NOT EXISTS idx_refund_records_order_id ON public.refund_records (order_id);
CREATE INDEX IF NOT EXISTS idx_refund_records_user_id ON public.refund_records (user_id);
CREATE INDEX IF NOT EXISTS idx_res_job_logs_job_id ON public.research_job_logs (research_job_id);
CREATE INDEX IF NOT EXISTS idx_res_jobs_created_by ON public.research_jobs (created_by);
CREATE INDEX IF NOT EXISTS idx_source_chg_hist_source_id ON public.source_change_history (source_id);
CREATE INDEX IF NOT EXISTS idx_speaking_sub_user_id ON public.speaking_submissions (user_id);
CREATE INDEX IF NOT EXISTS idx_user_dict_hist_vocab_id ON public.user_dictionary_history (matched_vocabulary_id);
CREATE INDEX IF NOT EXISTS idx_user_vocab_bm_vocab_id ON public.user_vocabulary_bookmarks (vocabulary_id);
CREATE INDEX IF NOT EXISTS idx_vocab_imp_batch_lang ON public.vocabulary_import_batches (language_code);
CREATE INDEX IF NOT EXISTS idx_vocab_imp_batch_doc_id ON public.vocabulary_import_batches (source_doc_id);
CREATE INDEX IF NOT EXISTS idx_vocab_items_batch_id ON public.vocabulary_items (source_batch_id);
CREATE INDEX IF NOT EXISTS idx_vocab_items_doc_id ON public.vocabulary_items (source_doc_id);
CREATE INDEX IF NOT EXISTS idx_vocab_rev_hist_vocab_id ON public.vocabulary_review_history (vocabulary_id);
CREATE INDEX IF NOT EXISTS idx_vocab_src_doc_lang ON public.vocabulary_source_documents (language_code);
CREATE INDEX IF NOT EXISTS idx_vocab_stg_batch_id ON public.vocabulary_staging_items (batch_id);
CREATE INDEX IF NOT EXISTS idx_vocab_stg_lang ON public.vocabulary_staging_items (language_code);
CREATE INDEX IF NOT EXISTS idx_vocab_stg_pub_vocab_id ON public.vocabulary_staging_items (published_vocabulary_id);
CREATE INDEX IF NOT EXISTS idx_vocab_stg_doc_id ON public.vocabulary_staging_items (source_doc_id);
CREATE INDEX IF NOT EXISTS idx_writing_sub_user_id ON public.writing_submissions (user_id);

-- ----------------------------------------------------------------------------
-- 2. Optimize Role Helper Functions (STABLE + InitPlan) & Revoke anon EXECUTE
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE public.user_roles.user_id = (SELECT auth.uid())
      AND public.user_roles.role IN ('admin', 'super_admin')
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_content_editor()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE public.user_roles.user_id = (SELECT auth.uid())
      AND public.user_roles.role IN ('content_editor', 'admin', 'super_admin')
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE public.user_roles.user_id = (SELECT auth.uid())
      AND public.user_roles.role = 'super_admin'
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE public.user_roles.user_id = (SELECT auth.uid())
      AND public.user_roles.role IN ('teacher', 'admin', 'super_admin')
  );
END;
$function$;

-- ----------------------------------------------------------------------------
-- 3. Public Catalog Policies (Clean anon vs authenticated split, no overlaps)
-- ----------------------------------------------------------------------------

-- courses
DROP POLICY IF EXISTS "wave1_editor_course_write" ON public.courses;
DROP POLICY IF EXISTS "wave1_published_course_read" ON public.courses;
DROP POLICY IF EXISTS "anon_published_course_read" ON public.courses;
DROP POLICY IF EXISTS "auth_published_course_read" ON public.courses;
DROP POLICY IF EXISTS "editor_course_insert" ON public.courses;
DROP POLICY IF EXISTS "editor_course_update" ON public.courses;
DROP POLICY IF EXISTS "editor_course_delete" ON public.courses;

CREATE POLICY "anon_published_course_read" ON public.courses
  FOR SELECT TO anon
  USING (is_published = true);

CREATE POLICY "auth_published_course_read" ON public.courses
  FOR SELECT TO authenticated
  USING (is_published = true OR public.is_content_editor());

CREATE POLICY "editor_course_insert" ON public.courses
  FOR INSERT TO authenticated
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_course_update" ON public.courses
  FOR UPDATE TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_course_delete" ON public.courses
  FOR DELETE TO authenticated
  USING (public.is_content_editor());

-- course_units
DROP POLICY IF EXISTS "wave1_editor_unit_write" ON public.course_units;
DROP POLICY IF EXISTS "wave1_published_unit_read" ON public.course_units;
DROP POLICY IF EXISTS "anon_published_unit_read" ON public.course_units;
DROP POLICY IF EXISTS "auth_published_unit_read" ON public.course_units;
DROP POLICY IF EXISTS "editor_unit_insert" ON public.course_units;
DROP POLICY IF EXISTS "editor_unit_update" ON public.course_units;
DROP POLICY IF EXISTS "editor_unit_delete" ON public.course_units;

CREATE POLICY "anon_published_unit_read" ON public.course_units
  FOR SELECT TO anon
  USING (EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = course_units.course_id AND c.is_published = true
  ));

CREATE POLICY "auth_published_unit_read" ON public.course_units
  FOR SELECT TO authenticated
  USING (
    public.is_content_editor()
    OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_units.course_id AND c.is_published = true
    )
  );

CREATE POLICY "editor_unit_insert" ON public.course_units
  FOR INSERT TO authenticated
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_unit_update" ON public.course_units
  FOR UPDATE TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_unit_delete" ON public.course_units
  FOR DELETE TO authenticated
  USING (public.is_content_editor());

-- lessons
DROP POLICY IF EXISTS "wave1_editor_lesson_write" ON public.lessons;
DROP POLICY IF EXISTS "wave1_published_lesson_read" ON public.lessons;
DROP POLICY IF EXISTS "anon_published_lesson_read" ON public.lessons;
DROP POLICY IF EXISTS "auth_published_lesson_read" ON public.lessons;
DROP POLICY IF EXISTS "editor_lesson_insert" ON public.lessons;
DROP POLICY IF EXISTS "editor_lesson_update" ON public.lessons;
DROP POLICY IF EXISTS "editor_lesson_delete" ON public.lessons;

CREATE POLICY "anon_published_lesson_read" ON public.lessons
  FOR SELECT TO anon
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM public.course_units u
      JOIN public.courses c ON c.id = u.course_id
      WHERE u.id = lessons.unit_id AND c.is_published = true
    )
  );

CREATE POLICY "auth_published_lesson_read" ON public.lessons
  FOR SELECT TO authenticated
  USING (
    public.is_content_editor()
    OR (
      is_published = true
      AND EXISTS (
        SELECT 1 FROM public.course_units u
        JOIN public.courses c ON c.id = u.course_id
        WHERE u.id = lessons.unit_id AND c.is_published = true
      )
    )
  );

CREATE POLICY "editor_lesson_insert" ON public.lessons
  FOR INSERT TO authenticated
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_lesson_update" ON public.lessons
  FOR UPDATE TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_lesson_delete" ON public.lessons
  FOR DELETE TO authenticated
  USING (public.is_content_editor());

-- lesson_blocks
DROP POLICY IF EXISTS "wave1_published_block_read" ON public.lesson_blocks;
DROP POLICY IF EXISTS "anon_published_block_read" ON public.lesson_blocks;
DROP POLICY IF EXISTS "auth_published_block_read" ON public.lesson_blocks;

CREATE POLICY "anon_published_block_read" ON public.lesson_blocks
  FOR SELECT TO anon
  USING (EXISTS (
    SELECT 1 FROM public.lessons l
    JOIN public.course_units u ON u.id = l.unit_id
    JOIN public.courses c ON c.id = u.course_id
    WHERE l.id = lesson_blocks.lesson_id
      AND l.is_published = true
      AND c.is_published = true
  ));

CREATE POLICY "auth_published_block_read" ON public.lesson_blocks
  FOR SELECT TO authenticated
  USING (
    public.is_content_editor()
    OR EXISTS (
      SELECT 1 FROM public.lessons l
      JOIN public.course_units u ON u.id = l.unit_id
      JOIN public.courses c ON c.id = u.course_id
      WHERE l.id = lesson_blocks.lesson_id
        AND l.is_published = true
        AND c.is_published = true
    )
  );

-- grammar_topics
DROP POLICY IF EXISTS "wave1_published_grammar_read" ON public.grammar_topics;
DROP POLICY IF EXISTS "anon_published_grammar_read" ON public.grammar_topics;
DROP POLICY IF EXISTS "auth_published_grammar_read" ON public.grammar_topics;

CREATE POLICY "anon_published_grammar_read" ON public.grammar_topics
  FOR SELECT TO anon
  USING (is_published = true);

CREATE POLICY "auth_published_grammar_read" ON public.grammar_topics
  FOR SELECT TO authenticated
  USING (is_published = true OR public.is_content_editor());

-- vocabulary_items
DROP POLICY IF EXISTS "wave1_editor_vocabulary_write" ON public.vocabulary_items;
DROP POLICY IF EXISTS "wave1_published_vocabulary_read" ON public.vocabulary_items;
DROP POLICY IF EXISTS "anon_published_vocabulary_read" ON public.vocabulary_items;
DROP POLICY IF EXISTS "auth_published_vocabulary_read" ON public.vocabulary_items;
DROP POLICY IF EXISTS "editor_vocabulary_insert" ON public.vocabulary_items;
DROP POLICY IF EXISTS "editor_vocabulary_update" ON public.vocabulary_items;
DROP POLICY IF EXISTS "editor_vocabulary_delete" ON public.vocabulary_items;

CREATE POLICY "anon_published_vocabulary_read" ON public.vocabulary_items
  FOR SELECT TO anon
  USING (is_published = true);

CREATE POLICY "auth_published_vocabulary_read" ON public.vocabulary_items
  FOR SELECT TO authenticated
  USING (is_published = true OR public.is_content_editor());

CREATE POLICY "editor_vocabulary_insert" ON public.vocabulary_items
  FOR INSERT TO authenticated
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_vocabulary_update" ON public.vocabulary_items
  FOR UPDATE TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_vocabulary_delete" ON public.vocabulary_items
  FOR DELETE TO authenticated
  USING (public.is_content_editor());

-- question_bank
DROP POLICY IF EXISTS "Content editors and admins can manage question bank" ON public.question_bank;
DROP POLICY IF EXISTS "Public can view published questions metadata" ON public.question_bank;
DROP POLICY IF EXISTS "anon_published_questions_read" ON public.question_bank;
DROP POLICY IF EXISTS "auth_published_questions_read" ON public.question_bank;
DROP POLICY IF EXISTS "editor_questions_insert" ON public.question_bank;
DROP POLICY IF EXISTS "editor_questions_update" ON public.question_bank;
DROP POLICY IF EXISTS "editor_questions_delete" ON public.question_bank;

CREATE POLICY "anon_published_questions_read" ON public.question_bank
  FOR SELECT TO anon
  USING (is_published = true);

CREATE POLICY "auth_published_questions_read" ON public.question_bank
  FOR SELECT TO authenticated
  USING (is_published = true OR public.is_content_editor());

CREATE POLICY "editor_questions_insert" ON public.question_bank
  FOR INSERT TO authenticated
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_questions_update" ON public.question_bank
  FOR UPDATE TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

CREATE POLICY "editor_questions_delete" ON public.question_bank
  FOR DELETE TO authenticated
  USING (public.is_content_editor());

-- examinations
DROP POLICY IF EXISTS "public_published_exams_read" ON public.examinations;
DROP POLICY IF EXISTS "anon_published_exams_read" ON public.examinations;
DROP POLICY IF EXISTS "auth_published_exams_read" ON public.examinations;

CREATE POLICY "anon_published_exams_read" ON public.examinations
  FOR SELECT TO anon
  USING (is_published = true);

CREATE POLICY "auth_published_exams_read" ON public.examinations
  FOR SELECT TO authenticated
  USING (is_published = true OR public.is_content_editor());

-- examination_sections
DROP POLICY IF EXISTS "public_published_exam_sections_read" ON public.examination_sections;
DROP POLICY IF EXISTS "anon_published_exam_sections_read" ON public.examination_sections;
DROP POLICY IF EXISTS "auth_published_exam_sections_read" ON public.examination_sections;

CREATE POLICY "anon_published_exam_sections_read" ON public.examination_sections
  FOR SELECT TO anon
  USING (EXISTS (
    SELECT 1 FROM public.examinations e
    WHERE e.id = examination_sections.examination_id AND e.is_published = true
  ));

CREATE POLICY "auth_published_exam_sections_read" ON public.examination_sections
  FOR SELECT TO authenticated
  USING (
    public.is_content_editor()
    OR EXISTS (
      SELECT 1 FROM public.examinations e
      WHERE e.id = examination_sections.examination_id AND e.is_published = true
    )
  );

-- examination_questions
DROP POLICY IF EXISTS "public_published_exam_questions_read" ON public.examination_questions;
DROP POLICY IF EXISTS "anon_published_exam_questions_read" ON public.examination_questions;
DROP POLICY IF EXISTS "auth_published_exam_questions_read" ON public.examination_questions;

CREATE POLICY "anon_published_exam_questions_read" ON public.examination_questions
  FOR SELECT TO anon
  USING (EXISTS (
    SELECT 1 FROM public.examination_sections s
    JOIN public.examinations e ON e.id = s.examination_id
    WHERE s.id = examination_questions.section_id AND e.is_published = true
  ));

CREATE POLICY "auth_published_exam_questions_read" ON public.examination_questions
  FOR SELECT TO authenticated
  USING (
    public.is_content_editor()
    OR EXISTS (
      SELECT 1 FROM public.examination_sections s
      JOIN public.examinations e ON e.id = s.examination_id
      WHERE s.id = examination_questions.section_id AND e.is_published = true
    )
  );

-- ----------------------------------------------------------------------------
-- 4. Authenticated User & Staff Policies (InitPlan + Consolidated Permissive)
-- ----------------------------------------------------------------------------

-- account_deletion_requests
DROP POLICY IF EXISTS "Admins manage all deletion requests" ON public.account_deletion_requests;
DROP POLICY IF EXISTS "Users create own deletion requests" ON public.account_deletion_requests;
DROP POLICY IF EXISTS "Users read own deletion requests" ON public.account_deletion_requests;
DROP POLICY IF EXISTS "Admins update deletion requests" ON public.account_deletion_requests;
DROP POLICY IF EXISTS "Admins delete deletion requests" ON public.account_deletion_requests;

CREATE POLICY "Users read own deletion requests" ON public.account_deletion_requests
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

CREATE POLICY "Users create own deletion requests" ON public.account_deletion_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    ((SELECT auth.uid()) = user_id AND status = 'pending'::text)
    OR public.is_admin()
  );

CREATE POLICY "Admins update deletion requests" ON public.account_deletion_requests
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins delete deletion requests" ON public.account_deletion_requests
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- audit_logs
DROP POLICY IF EXISTS "Only admins can insert audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Only admins can view audit logs" ON public.audit_logs;

CREATE POLICY "Only admins can view audit logs" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY "Only admins can insert audit logs" ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

-- beginner_step_progress
DROP POLICY IF EXISTS "Users manage own beginner step progress" ON public.beginner_step_progress;

CREATE POLICY "Users manage own beginner step progress" ON public.beginner_step_progress
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- cms_content_revisions
DROP POLICY IF EXISTS "Editorial staff can read CMS content revisions" ON public.cms_content_revisions;
DROP POLICY IF EXISTS "Editorial writers can insert CMS content revisions" ON public.cms_content_revisions;

CREATE POLICY "Editorial staff can read CMS content revisions" ON public.cms_content_revisions
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = ANY (ARRAY['content_editor'::text, 'teacher'::text, 'admin'::text, 'super_admin'::text])
  ));

CREATE POLICY "Editorial writers can insert CMS content revisions" ON public.cms_content_revisions
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = ANY (ARRAY['content_editor'::text, 'admin'::text, 'super_admin'::text])
  ));

-- content_issue_reports
DROP POLICY IF EXISTS "Staff manage all issue reports" ON public.content_issue_reports;
DROP POLICY IF EXISTS "Students insert issue reports" ON public.content_issue_reports;
DROP POLICY IF EXISTS "Students read own issue reports" ON public.content_issue_reports;
DROP POLICY IF EXISTS "Staff update issue reports" ON public.content_issue_reports;
DROP POLICY IF EXISTS "Staff delete issue reports" ON public.content_issue_reports;

CREATE POLICY "Students read own issue reports" ON public.content_issue_reports
  FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = (SELECT auth.uid())
        AND ur.role = ANY (ARRAY['admin'::text, 'super_admin'::text, 'teacher'::text, 'content_editor'::text])
    )
  );

CREATE POLICY "Students insert issue reports" ON public.content_issue_reports
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = (SELECT auth.uid())
        AND ur.role = ANY (ARRAY['admin'::text, 'super_admin'::text, 'teacher'::text, 'content_editor'::text])
    )
  );

CREATE POLICY "Staff update issue reports" ON public.content_issue_reports
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = ANY (ARRAY['admin'::text, 'super_admin'::text, 'teacher'::text, 'content_editor'::text])
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = ANY (ARRAY['admin'::text, 'super_admin'::text, 'teacher'::text, 'content_editor'::text])
  ));

CREATE POLICY "Staff delete issue reports" ON public.content_issue_reports
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = ANY (ARRAY['admin'::text, 'super_admin'::text, 'teacher'::text, 'content_editor'::text])
  ));

-- examination_answers
DROP POLICY IF EXISTS "Students can save answers only to own in_progress attempts" ON public.examination_answers;
DROP POLICY IF EXISTS "Students can view own attempt answers" ON public.examination_answers;
DROP POLICY IF EXISTS "Students can update answers only on active attempts" ON public.examination_answers;

CREATE POLICY "Students can view own attempt answers" ON public.examination_answers
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.examination_attempts ea
    WHERE ea.id = examination_answers.attempt_id
      AND (ea.user_id = (SELECT auth.uid()) OR public.is_teacher())
  ));

CREATE POLICY "Students can save answers only to own in_progress attempts" ON public.examination_answers
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.examination_attempts ea
    WHERE ea.id = examination_answers.attempt_id
      AND ea.user_id = (SELECT auth.uid())
      AND ea.status = 'in_progress'::text
      AND now() <= (ea.expires_at + '00:01:00'::interval)
  ));

CREATE POLICY "Students can update answers only on active attempts" ON public.examination_answers
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.examination_attempts ea
    WHERE ea.id = examination_answers.attempt_id
      AND ea.user_id = (SELECT auth.uid())
      AND ea.status = 'in_progress'::text
      AND now() <= (ea.expires_at + '00:01:00'::interval)
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.examination_attempts ea
    WHERE ea.id = examination_answers.attempt_id
      AND ea.user_id = (SELECT auth.uid())
      AND ea.status = 'in_progress'::text
      AND now() <= (ea.expires_at + '00:01:00'::interval)
  ));

-- examination_attempts
DROP POLICY IF EXISTS "Users can insert own attempts" ON public.examination_attempts;
DROP POLICY IF EXISTS "Teachers can view all attempts" ON public.examination_attempts;
DROP POLICY IF EXISTS "Users can view own attempts" ON public.examination_attempts;
DROP POLICY IF EXISTS "Users can update own attempts" ON public.examination_attempts;

CREATE POLICY "Users and teachers can view attempts" ON public.examination_attempts
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

CREATE POLICY "Users can insert own attempts" ON public.examination_attempts
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own attempts" ON public.examination_attempts
  FOR UPDATE TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    AND status = ANY (ARRAY['in_progress'::text, 'submitted'::text])
  )
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- examination_results
DROP POLICY IF EXISTS "Teachers and admins can view all results" ON public.examination_results;
DROP POLICY IF EXISTS "Users can view own results" ON public.examination_results;

CREATE POLICY "Users and teachers can view results" ON public.examination_results
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

-- game_user_achievements
DROP POLICY IF EXISTS "Learners can view their own achievements" ON public.game_user_achievements;

CREATE POLICY "Learners can view their own achievements" ON public.game_user_achievements
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- guided_learning_sessions
DROP POLICY IF EXISTS "Users can insert own guided learning sessions" ON public.guided_learning_sessions;
DROP POLICY IF EXISTS "Users can read own guided learning sessions" ON public.guided_learning_sessions;
DROP POLICY IF EXISTS "Users can update own guided learning sessions" ON public.guided_learning_sessions;

CREATE POLICY "Users can read own guided learning sessions" ON public.guided_learning_sessions
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own guided learning sessions" ON public.guided_learning_sessions
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND status = 'in_progress'::text
    AND xp_awarded = 0
    AND xp_reward_status = 'pending'::text
    AND completed_at IS NULL
  );

CREATE POLICY "Users can update own guided learning sessions" ON public.guided_learning_sessions
  FOR UPDATE TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    AND status <> 'completed'::text
  )
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND status = ANY (ARRAY['in_progress'::text, 'abandoned'::text])
    AND xp_awarded = 0
    AND xp_reward_status = 'pending'::text
    AND completed_at IS NULL
  );

-- lesson_progress
DROP POLICY IF EXISTS "Users can delete own lesson progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Users can insert own lesson progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Users can view own lesson progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Users can update own lesson progress" ON public.lesson_progress;

CREATE POLICY "Users can view own lesson progress" ON public.lesson_progress
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

CREATE POLICY "Users can insert own lesson progress" ON public.lesson_progress
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own lesson progress" ON public.lesson_progress
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own lesson progress" ON public.lesson_progress
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- payment_transactions
DROP POLICY IF EXISTS "Learners can view their own payment transactions" ON public.payment_transactions;

CREATE POLICY "Learners can view their own payment transactions" ON public.payment_transactions
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

-- practice_sessions
DROP POLICY IF EXISTS "Users manage own practice sessions" ON public.practice_sessions;

CREATE POLICY "Users manage own practice sessions" ON public.practice_sessions
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- profiles
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

CREATE POLICY "Users and staff can view profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin() OR public.is_teacher());

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- refund_records
DROP POLICY IF EXISTS "Admins manage all refund requests" ON public.refund_records;
DROP POLICY IF EXISTS "Learners create pending refund requests" ON public.refund_records;
DROP POLICY IF EXISTS "Learners read own refund requests" ON public.refund_records;
DROP POLICY IF EXISTS "Admins update refund requests" ON public.refund_records;
DROP POLICY IF EXISTS "Admins delete refund requests" ON public.refund_records;

CREATE POLICY "Learners read own refund requests" ON public.refund_records
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

CREATE POLICY "Learners create pending refund requests" ON public.refund_records
  FOR INSERT TO authenticated
  WITH CHECK (
    ((SELECT auth.uid()) = user_id AND status::text = 'pending'::text)
    OR public.is_admin()
  );

CREATE POLICY "Admins update refund requests" ON public.refund_records
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins delete refund requests" ON public.refund_records
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- speaking_submissions
DROP POLICY IF EXISTS "Students insert own speaking submissions" ON public.speaking_submissions;
DROP POLICY IF EXISTS "Students view own speaking submissions" ON public.speaking_submissions;
DROP POLICY IF EXISTS "Teachers evaluate speaking submissions" ON public.speaking_submissions;

CREATE POLICY "Students view own speaking submissions" ON public.speaking_submissions
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

CREATE POLICY "Students insert own speaking submissions" ON public.speaking_submissions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Teachers evaluate speaking submissions" ON public.speaking_submissions
  FOR UPDATE TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- story_progress
DROP POLICY IF EXISTS "Users manage own story progress" ON public.story_progress;

CREATE POLICY "Users manage own story progress" ON public.story_progress
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- study_plans
DROP POLICY IF EXISTS "Users manage own study plans" ON public.study_plans;

CREATE POLICY "Users manage own study plans" ON public.study_plans
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- subscription_orders
DROP POLICY IF EXISTS "Admins can view all subscription orders" ON public.subscription_orders;
DROP POLICY IF EXISTS "Learners can view their own subscription orders" ON public.subscription_orders;

CREATE POLICY "Learners and admins can view subscription orders" ON public.subscription_orders
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

-- user_daily_stats
DROP POLICY IF EXISTS "Users manage own daily stats" ON public.user_daily_stats;

CREATE POLICY "Users manage own daily stats" ON public.user_daily_stats
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- user_dictionary_history
DROP POLICY IF EXISTS "Users can delete own dictionary history" ON public.user_dictionary_history;
DROP POLICY IF EXISTS "Users can insert own dictionary history" ON public.user_dictionary_history;
DROP POLICY IF EXISTS "Users can read own dictionary history" ON public.user_dictionary_history;

CREATE POLICY "Users can read own dictionary history" ON public.user_dictionary_history
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own dictionary history" ON public.user_dictionary_history
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own dictionary history" ON public.user_dictionary_history
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- user_language_enrollments
DROP POLICY IF EXISTS "Users can delete own enrollments" ON public.user_language_enrollments;
DROP POLICY IF EXISTS "Users can create own enrollments" ON public.user_language_enrollments;
DROP POLICY IF EXISTS "Users can view own enrollments" ON public.user_language_enrollments;
DROP POLICY IF EXISTS "Users can update own enrollments" ON public.user_language_enrollments;

CREATE POLICY "Users can view own enrollments" ON public.user_language_enrollments
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create own enrollments" ON public.user_language_enrollments
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own enrollments" ON public.user_language_enrollments
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own enrollments" ON public.user_language_enrollments
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- user_resource_bookmarks
DROP POLICY IF EXISTS "Users manage own resource bookmarks" ON public.user_resource_bookmarks;

CREATE POLICY "Users manage own resource bookmarks" ON public.user_resource_bookmarks
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- user_roles
DROP POLICY IF EXISTS "Only admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins insert user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins update user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins delete user roles" ON public.user_roles;

CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

CREATE POLICY "Admins insert user roles" ON public.user_roles
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins update user roles" ON public.user_roles
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins delete user roles" ON public.user_roles
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- user_settings
DROP POLICY IF EXISTS "Users manage own settings" ON public.user_settings;

CREATE POLICY "Users manage own settings" ON public.user_settings
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- user_skill_practice_logs
DROP POLICY IF EXISTS "Users can delete own skill practice logs" ON public.user_skill_practice_logs;
DROP POLICY IF EXISTS "Users can insert own skill practice logs" ON public.user_skill_practice_logs;
DROP POLICY IF EXISTS "Users can read own skill practice logs" ON public.user_skill_practice_logs;

CREATE POLICY "Users can read own skill practice logs" ON public.user_skill_practice_logs
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own skill practice logs" ON public.user_skill_practice_logs
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own skill practice logs" ON public.user_skill_practice_logs
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- user_streaks
DROP POLICY IF EXISTS "Users can view own streak" ON public.user_streaks;

CREATE POLICY "Users can view own streak" ON public.user_streaks
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

-- user_vocabulary_bookmarks
DROP POLICY IF EXISTS "Users can delete own vocabulary bookmarks" ON public.user_vocabulary_bookmarks;
DROP POLICY IF EXISTS "Users can insert own vocabulary bookmarks" ON public.user_vocabulary_bookmarks;
DROP POLICY IF EXISTS "Users and teachers can view vocabulary bookmarks" ON public.user_vocabulary_bookmarks;
DROP POLICY IF EXISTS "Users can update own vocabulary bookmarks" ON public.user_vocabulary_bookmarks;

CREATE POLICY "Users and teachers can view vocabulary bookmarks" ON public.user_vocabulary_bookmarks
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

CREATE POLICY "Users can insert own vocabulary bookmarks" ON public.user_vocabulary_bookmarks
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own vocabulary bookmarks" ON public.user_vocabulary_bookmarks
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own vocabulary bookmarks" ON public.user_vocabulary_bookmarks
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- vocabulary_review_history
DROP POLICY IF EXISTS "Users can insert own vocab review history" ON public.vocabulary_review_history;
DROP POLICY IF EXISTS "Users can view own vocab review history" ON public.vocabulary_review_history;

CREATE POLICY "Users can view own vocab review history" ON public.vocabulary_review_history
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

CREATE POLICY "Users can insert own vocab review history" ON public.vocabulary_review_history
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- vocabulary_reviews
DROP POLICY IF EXISTS "Users can manage own SRS vocabulary reviews" ON public.vocabulary_reviews;
DROP POLICY IF EXISTS "Teachers can view vocabulary reviews" ON public.vocabulary_reviews;
DROP POLICY IF EXISTS "Users and teachers can view SRS reviews" ON public.vocabulary_reviews;
DROP POLICY IF EXISTS "Users can insert own SRS reviews" ON public.vocabulary_reviews;
DROP POLICY IF EXISTS "Users can update own SRS reviews" ON public.vocabulary_reviews;
DROP POLICY IF EXISTS "Users can delete own SRS reviews" ON public.vocabulary_reviews;

CREATE POLICY "Users and teachers can view SRS reviews" ON public.vocabulary_reviews
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

CREATE POLICY "Users can insert own SRS reviews" ON public.vocabulary_reviews
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id OR public.is_admin());

CREATE POLICY "Users can update own SRS reviews" ON public.vocabulary_reviews
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin())
  WITH CHECK ((SELECT auth.uid()) = user_id OR public.is_admin());

CREATE POLICY "Users can delete own SRS reviews" ON public.vocabulary_reviews
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

-- vocabulary_staging_items
DROP POLICY IF EXISTS "vocab_staging_staff_only" ON public.vocabulary_staging_items;

CREATE POLICY "vocab_staging_staff_only" ON public.vocabulary_staging_items
  FOR SELECT TO authenticated
  USING (public.is_content_editor());

-- writing_submissions
DROP POLICY IF EXISTS "Students insert own writing submissions" ON public.writing_submissions;
DROP POLICY IF EXISTS "Students view own writing submissions" ON public.writing_submissions;
DROP POLICY IF EXISTS "Teachers evaluate writing submissions" ON public.writing_submissions;

CREATE POLICY "Students view own writing submissions" ON public.writing_submissions
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

CREATE POLICY "Students insert own writing submissions" ON public.writing_submissions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Teachers evaluate writing submissions" ON public.writing_submissions
  FOR UPDATE TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- xp_transactions
DROP POLICY IF EXISTS "Users can view own XP transactions" ON public.xp_transactions;

CREATE POLICY "Users can view own XP transactions" ON public.xp_transactions
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_teacher());

-- ----------------------------------------------------------------------------
-- 5. Revoke anon/PUBLIC EXECUTE on Role-Helper SECURITY DEFINER Functions
--    (Now safe because no anon RLS policy invokes them)
-- ----------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_content_editor() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_teacher() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_super_admin() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_content_editor() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_teacher() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated, service_role;
