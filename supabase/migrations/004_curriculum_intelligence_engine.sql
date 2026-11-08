-- ==============================================================================
-- ChMany AI Curriculum Intelligence & Gap Analysis Engine Schema Migration
-- Migration: 004_curriculum_intelligence_engine.sql
-- ==============================================================================

-- 1. CURRICULUM REQUIREMENTS
CREATE TABLE IF NOT EXISTS curriculum_requirements (
    id TEXT PRIMARY KEY,
    framework TEXT NOT NULL CHECK (framework IN ('cefr', 'hsk_legacy', 'hsk_3_0', 'tocfl')),
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    level TEXT NOT NULL,
    title TEXT NOT NULL,
    framework_version TEXT NOT NULL,
    requirement_type TEXT NOT NULL CHECK (requirement_type IN (
        'officially_verified',
        'institutionally_recommended',
        'internal_target'
    )),
    official_source TEXT NOT NULL,
    source_url TEXT,
    total_target_vocabulary INT NOT NULL DEFAULT 0,
    total_target_grammar INT NOT NULL DEFAULT 0,
    min_study_hours INT NOT NULL DEFAULT 0,
    description_vi TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_curr_req_lang_framework ON curriculum_requirements(language, framework);
CREATE INDEX IF NOT EXISTS idx_curr_req_level ON curriculum_requirements(level);

-- 2. CURRICULUM OBJECTIVES
CREATE TABLE IF NOT EXISTS curriculum_objectives (
    id TEXT PRIMARY KEY,
    requirement_id TEXT REFERENCES curriculum_requirements(id) ON DELETE CASCADE,
    framework TEXT NOT NULL CHECK (framework IN ('cefr', 'hsk_legacy', 'hsk_3_0', 'tocfl')),
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    level TEXT NOT NULL,
    skill TEXT NOT NULL CHECK (skill IN (
        'vocabulary', 'grammar', 'listening', 'reading', 'writing',
        'speaking', 'pronunciation', 'communication', 'exam_prep', 'cultural'
    )),
    topic TEXT NOT NULL,
    objective_code TEXT NOT NULL UNIQUE,
    can_do_statement TEXT NOT NULL,
    importance TEXT NOT NULL CHECK (importance IN ('critical', 'high', 'medium', 'low')),
    exam_relevance BOOLEAN NOT NULL DEFAULT true,
    required_lessons_count INT NOT NULL DEFAULT 1,
    required_explanations_count INT NOT NULL DEFAULT 1,
    required_practice_count INT NOT NULL DEFAULT 3,
    required_assessments_count INT NOT NULL DEFAULT 1,
    keywords TEXT[] DEFAULT '{}',
    grammar_structures TEXT[] DEFAULT '{}',
    target_vocabulary TEXT[] DEFAULT '{}',
    learning_activities_description TEXT NOT NULL,
    assessment_activities_description TEXT NOT NULL,
    required_practice_types TEXT[] DEFAULT '{}',
    origin_type TEXT NOT NULL CHECK (origin_type IN ('officially_verified', 'institutionally_recommended', 'internal_target')),
    source_reference TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_curr_obj_lang_skill ON curriculum_objectives(language, skill);
CREATE INDEX IF NOT EXISTS idx_curr_obj_code ON curriculum_objectives(objective_code);

-- 3. CURRICULUM COVERAGE
CREATE TABLE IF NOT EXISTS curriculum_coverage (
    id TEXT PRIMARY KEY,
    objective_id TEXT REFERENCES curriculum_objectives(id) ON DELETE CASCADE,
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    framework TEXT NOT NULL,
    level TEXT NOT NULL,
    skill TEXT NOT NULL,
    topic TEXT NOT NULL,
    exists BOOLEAN NOT NULL DEFAULT false,
    is_complete BOOLEAN NOT NULL DEFAULT false,
    passed_quality_review BOOLEAN NOT NULL DEFAULT false,
    is_published BOOLEAN NOT NULL DEFAULT false,
    is_actively_used BOOLEAN NOT NULL DEFAULT false,
    lessons_count INT NOT NULL DEFAULT 0,
    explanations_count INT NOT NULL DEFAULT 0,
    practice_count INT NOT NULL DEFAULT 0,
    assessments_count INT NOT NULL DEFAULT 0,
    published_lessons_count INT NOT NULL DEFAULT 0,
    published_practice_count INT NOT NULL DEFAULT 0,
    published_assessments_count INT NOT NULL DEFAULT 0,
    coverage_score NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (coverage_score >= 0 AND coverage_score <= 100),
    is_fully_covered BOOLEAN NOT NULL DEFAULT false,
    evidence JSONB NOT NULL DEFAULT '{}',
    last_calculated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_curr_cov_lang_level ON curriculum_coverage(language, level);
CREATE INDEX IF NOT EXISTS idx_curr_cov_score ON curriculum_coverage(coverage_score);

-- 4. CURRICULUM GAPS
CREATE TABLE IF NOT EXISTS curriculum_gaps (
    id TEXT PRIMARY KEY,
    gap_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    framework TEXT NOT NULL,
    level TEXT NOT NULL,
    skill TEXT NOT NULL,
    topic TEXT NOT NULL,
    objective_id TEXT REFERENCES curriculum_objectives(id) ON DELETE SET NULL,
    gap_type TEXT NOT NULL,
    classification TEXT NOT NULL CHECK (classification IN ('curriculum_gap', 'learner_performance_gap')),
    status TEXT NOT NULL CHECK (status IN (
        'new', 'under_investigation', 'confirmed', 'proposed', 'approved',
        'in_development', 'awaiting_review', 'resolved', 'rejected', 'deferred'
    )),
    priority TEXT NOT NULL CHECK (priority IN ('critical', 'high', 'medium', 'low')),
    calculated_priority TEXT NOT NULL CHECK (calculated_priority IN ('critical', 'high', 'medium', 'low')),
    priority_justification TEXT NOT NULL,
    confidence NUMERIC(5, 2) NOT NULL DEFAULT 80.0 CHECK (confidence >= 0 AND confidence <= 100),
    importance TEXT NOT NULL CHECK (importance IN ('critical', 'high', 'medium', 'low')),
    description_vi TEXT NOT NULL,
    evidence JSONB NOT NULL DEFAULT '{}',
    recommended_new_content_vi TEXT NOT NULL,
    acceptance_criteria JSONB NOT NULL DEFAULT '{}',
    assigned_editor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    assigned_editor_name TEXT,
    research_job_id UUID REFERENCES research_jobs(id) ON DELETE SET NULL,
    content_plan_id TEXT,
    resolved_at TIMESTAMPTZ,
    resolved_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    resolution_notes TEXT,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_curr_gaps_lang_status ON curriculum_gaps(language, status);
CREATE INDEX IF NOT EXISTS idx_curr_gaps_priority ON curriculum_gaps(priority);
CREATE INDEX IF NOT EXISTS idx_curr_gaps_classification ON curriculum_gaps(classification);

-- 5. CURRICULUM RECOMMENDATIONS
CREATE TABLE IF NOT EXISTS curriculum_recommendations (
    id TEXT PRIMARY KEY,
    gap_id TEXT REFERENCES curriculum_gaps(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    recommendation_type TEXT NOT NULL CHECK (recommendation_type IN (
        'new_lesson_series',
        'additional_practice_bank',
        'remedial_grammar_guide',
        'audio_dialogue_pack',
        'assessment_quiz',
        'curriculum_reorganization'
    )),
    suggested_action_vi TEXT NOT NULL,
    rationale_vi TEXT NOT NULL,
    estimated_effort_hours INT NOT NULL DEFAULT 8,
    target_audience TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'modified', 'rejected', 'executed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. CURRICULUM CONTENT PLANS
CREATE TABLE IF NOT EXISTS curriculum_content_plans (
    id TEXT PRIMARY KEY,
    gap_id TEXT REFERENCES curriculum_gaps(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    framework TEXT NOT NULL,
    level TEXT NOT NULL,
    subject TEXT NOT NULL,
    learning_objectives TEXT[] NOT NULL DEFAULT '{}',
    reason_for_recommendation TEXT NOT NULL,
    supporting_evidence TEXT NOT NULL,
    recommended_content_types TEXT[] NOT NULL DEFAULT '{}',
    estimated_content_quantity JSONB NOT NULL DEFAULT '{}',
    suggested_learning_sequence JSONB NOT NULL DEFAULT '[]',
    suggested_examination_relevance TEXT NOT NULL,
    recommended_sources JSONB NOT NULL DEFAULT '[]',
    estimated_development_effort JSONB NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
        'draft', 'submitted', 'approved', 'in_development', 'completed', 'rejected'
    )),
    approved_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. CURRICULUM GAP HISTORY
CREATE TABLE IF NOT EXISTS curriculum_gap_history (
    id TEXT PRIMARY KEY,
    gap_id TEXT REFERENCES curriculum_gaps(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    previous_status TEXT NOT NULL,
    new_status TEXT NOT NULL,
    notes TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_curr_gap_hist_gap_id ON curriculum_gap_history(gap_id);

-- 8. CURRICULUM ANALYSIS RUNS
CREATE TABLE IF NOT EXISTS curriculum_analysis_runs (
    id TEXT PRIMARY KEY,
    triggered_by TEXT NOT NULL CHECK (triggered_by IN ('manual', 'weekly_schedule', 'monthly_audit', 'content_update_trigger')),
    run_type TEXT NOT NULL CHECK (run_type IN ('full_audit', 'quick_scan', 'single_level')),
    target_language TEXT NOT NULL DEFAULT 'all',
    target_framework TEXT NOT NULL DEFAULT 'all',
    status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed')),
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    summary JSONB NOT NULL DEFAULT '{}',
    error_message TEXT
);

-- 9. CURRICULUM SETTINGS
CREATE TABLE IF NOT EXISTS curriculum_intelligence_settings (
    id TEXT PRIMARY KEY DEFAULT 'global_settings',
    analysis_schedule TEXT NOT NULL DEFAULT 'weekly',
    auto_research_on_confirmed_gap BOOLEAN NOT NULL DEFAULT true,
    min_quality_threshold NUMERIC(5, 2) NOT NULL DEFAULT 85.0,
    min_confidence_threshold NUMERIC(5, 2) NOT NULL DEFAULT 75.0,
    weights JSONB NOT NULL DEFAULT '{"importanceWeight": 0.35, "coverageWeight": 0.30, "failureRateWeight": 0.20, "examRelevanceWeight": 0.15}',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Strict access control: public cannot view internal gap analysis;
-- only staff (content_editor, teacher, admin, super_admin) can inspect;
-- only admin and super_admin can modify status or approve content plans.
-- ==============================================================================
ALTER TABLE curriculum_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_coverage ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_content_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_gap_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_analysis_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_intelligence_settings ENABLE ROW LEVEL SECURITY;

-- Read policies for staff
CREATE POLICY "Staff can view curriculum requirements"
ON curriculum_requirements FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('student', 'teacher', 'content_editor', 'admin', 'super_admin')
));

CREATE POLICY "Staff can view curriculum objectives"
ON curriculum_objectives FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('teacher', 'content_editor', 'admin', 'super_admin')
));

CREATE POLICY "Staff can view curriculum coverage"
ON curriculum_coverage FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('teacher', 'content_editor', 'admin', 'super_admin')
));

CREATE POLICY "Staff can view curriculum gaps"
ON curriculum_gaps FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('teacher', 'content_editor', 'admin', 'super_admin')
));

CREATE POLICY "Admins can manage curriculum gaps"
ON curriculum_gaps FOR ALL
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('admin', 'super_admin')
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('admin', 'super_admin')
));

CREATE POLICY "Admins can manage content plans"
ON curriculum_content_plans FOR ALL
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('admin', 'super_admin', 'content_editor')
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('admin', 'super_admin', 'content_editor')
));

CREATE POLICY "Admins can manage curriculum analysis runs"
ON curriculum_analysis_runs FOR ALL
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('admin', 'super_admin')
));

