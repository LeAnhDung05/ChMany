-- ==============================================================================
-- ChMany AI Learning Research & Content Enrichment Engine Schema Migration
-- Migration: 003_ai_learning_research_engine.sql
-- ==============================================================================

-- 1. CONTENT SOURCES REGISTRY
CREATE TABLE IF NOT EXISTS content_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    domain TEXT NOT NULL UNIQUE,
    base_url TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    institution TEXT NOT NULL,
    country TEXT NOT NULL,
    description TEXT,
    source_type TEXT NOT NULL CHECK (source_type IN (
        'official_authority',
        'university',
        'language_institute',
        'educational_portal',
        'grammar_reference',
        'dictionary',
        'podcast_media',
        'open_repository',
        'unverified'
    )),
    trust_tier TEXT NOT NULL CHECK (trust_tier IN ('TIER_A', 'TIER_B', 'TIER_C', 'TIER_D')),
    quality_score NUMERIC(5, 2) NOT NULL DEFAULT 80.0 CHECK (quality_score >= 0 AND quality_score <= 100),
    license_type TEXT NOT NULL CHECK (license_type IN (
        'public_domain',
        'cc0',
        'cc_by',
        'cc_by_sa',
        'cc_by_nc',
        'cc_by_nd',
        'all_rights_reserved',
        'permission_required',
        'unknown',
        'link_only'
    )),
    license_url TEXT,
    reuse_permission TEXT NOT NULL CHECK (reuse_permission IN (
        'full_reproduce',
        'attribution_required',
        'summary_only',
        'link_only',
        'prohibited'
    )),
    robots_status TEXT DEFAULT 'allowed' CHECK (robots_status IN ('allowed', 'restricted', 'disallowed', 'unknown')),
    source_status TEXT DEFAULT 'active' CHECK (source_status IN ('active', 'inactive', 'under_review', 'flagged')),
    target_frameworks TEXT[] DEFAULT '{}',
    target_levels TEXT[] DEFAULT '{}',
    target_categories TEXT[] DEFAULT '{}',
    last_checked_at TIMESTAMPTZ,
    last_successful_scan_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_sources_language ON content_sources(language);
CREATE INDEX IF NOT EXISTS idx_content_sources_trust_tier ON content_sources(trust_tier);
CREATE INDEX IF NOT EXISTS idx_content_sources_status ON content_sources(source_status);

-- 2. RESEARCH JOBS
CREATE TABLE IF NOT EXISTS research_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    job_name TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    framework TEXT NOT NULL CHECK (framework IN ('cefr', 'hsk_legacy', 'hsk_3_0', 'tocfl')),
    target_level TEXT NOT NULL,
    subject TEXT NOT NULL,
    skill TEXT NOT NULL,
    topic TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    source_categories TEXT[] DEFAULT '{}',
    keywords TEXT[] NOT NULL DEFAULT '{}',
    search_parameters JSONB NOT NULL DEFAULT '{}',
    job_status TEXT NOT NULL DEFAULT 'pending' CHECK (job_status IN (
        'pending',
        'searching',
        'analyzing',
        'extracting',
        'generating',
        'validating',
        'awaiting_review',
        'completed',
        'failed',
        'cancelled',
        'paused'
    )),
    discovered_count INT DEFAULT 0,
    generated_count INT DEFAULT 0,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_research_jobs_language ON research_jobs(language);
CREATE INDEX IF NOT EXISTS idx_research_jobs_status ON research_jobs(job_status);
CREATE INDEX IF NOT EXISTS idx_research_jobs_created_at ON research_jobs(created_at DESC);

-- 3. DISCOVERED RESOURCES
CREATE TABLE IF NOT EXISTS discovered_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    research_job_id UUID REFERENCES research_jobs(id) ON DELETE CASCADE,
    source_id UUID REFERENCES content_sources(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    original_url TEXT NOT NULL,
    canonical_url TEXT NOT NULL,
    author TEXT,
    institution TEXT,
    publication_date TIMESTAMPTZ,
    last_updated_date TIMESTAMPTZ,
    resource_language TEXT NOT NULL CHECK (resource_language IN ('de', 'zh')),
    resource_type TEXT NOT NULL,
    description TEXT,
    extracted_content TEXT,
    educational_topics TEXT[] DEFAULT '{}',
    level_mapping JSONB NOT NULL DEFAULT '{}',
    content_license TEXT NOT NULL,
    source_quality_score NUMERIC(5, 2) NOT NULL DEFAULT 75.0,
    trust_tier TEXT NOT NULL CHECK (trust_tier IN ('TIER_A', 'TIER_B', 'TIER_C', 'TIER_D')),
    discovery_status TEXT DEFAULT 'discovered' CHECK (discovery_status IN (
        'discovered',
        'analyzed',
        'content_extracted',
        'used_for_generation',
        'ignored',
        'flagged'
    )),
    is_permitted_for_reuse BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(canonical_url, research_job_id)
);

CREATE INDEX IF NOT EXISTS idx_discovered_resources_job ON discovered_resources(research_job_id);
CREATE INDEX IF NOT EXISTS idx_discovered_resources_lang ON discovered_resources(resource_language);
CREATE INDEX IF NOT EXISTS idx_discovered_resources_canonical ON discovered_resources(canonical_url);

-- 4. GENERATED LEARNING CONTENT
CREATE TABLE IF NOT EXISTS generated_learning_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    research_job_id UUID REFERENCES research_jobs(id) ON DELETE SET NULL,
    source_discovery_ids UUID[] DEFAULT '{}',
    title TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    framework TEXT NOT NULL,
    level TEXT NOT NULL,
    skill TEXT NOT NULL,
    content_type TEXT NOT NULL CHECK (content_type IN (
        'vocabulary_pack',
        'grammar_breakdown',
        'dialogue_listening',
        'reading_passage',
        'writing_rubric',
        'speaking_prompt',
        'exercise_bank',
        'integrated_lesson'
    )),
    structured_content JSONB NOT NULL,
    learning_objectives TEXT[] NOT NULL DEFAULT '{}',
    quality_scores JSONB NOT NULL,
    generation_model TEXT NOT NULL,
    generation_status TEXT NOT NULL DEFAULT 'draft' CHECK (generation_status IN (
        'draft',
        'validating',
        'validation_failed',
        'awaiting_approval',
        'approved',
        'rejected',
        'published',
        'archived'
    )),
    duplicate_check JSONB NOT NULL DEFAULT '{}',
    reviewer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    reviewer_name TEXT,
    review_notes TEXT,
    approved_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    target_lesson_id UUID REFERENCES lessons(id) ON DELETE SET NULL,
    target_course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generated_content_lang ON generated_learning_content(language);
CREATE INDEX IF NOT EXISTS idx_generated_content_status ON generated_learning_content(generation_status);
CREATE INDEX IF NOT EXISTS idx_generated_content_level ON generated_learning_content(level);

-- 5. CONTENT PROVENANCE
CREATE TABLE IF NOT EXISTS content_provenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    generated_content_id UUID NOT NULL REFERENCES generated_learning_content(id) ON DELETE CASCADE,
    discovered_resource_id UUID REFERENCES discovered_resources(id) ON DELETE SET NULL,
    source_url TEXT NOT NULL,
    source_title TEXT NOT NULL,
    author TEXT,
    institution TEXT,
    license TEXT NOT NULL,
    attribution TEXT NOT NULL,
    evidence_description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_provenance_content ON content_provenance(generated_content_id);

-- 6. CONTENT REVIEWS
CREATE TABLE IF NOT EXISTS content_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    generated_content_id UUID NOT NULL REFERENCES generated_learning_content(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reviewer_name TEXT NOT NULL,
    review_status TEXT NOT NULL CHECK (review_status IN ('approved', 'rejected', 'request_changes')),
    review_notes TEXT NOT NULL,
    accuracy_feedback TEXT,
    license_feedback TEXT,
    reviewed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_reviews_content ON content_reviews(generated_content_id);

-- 7. RESEARCH JOB LOGS
CREATE TABLE IF NOT EXISTS research_job_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    research_job_id UUID NOT NULL REFERENCES research_jobs(id) ON DELETE CASCADE,
    log_level TEXT NOT NULL CHECK (log_level IN ('info', 'warn', 'error', 'success')),
    event_type TEXT NOT NULL,
    message TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_research_logs_job ON research_job_logs(research_job_id);

-- 8. SOURCE CHANGE HISTORY
CREATE TABLE IF NOT EXISTS source_change_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES content_sources(id) ON DELETE CASCADE,
    old_version_hash TEXT NOT NULL,
    new_version_hash TEXT NOT NULL,
    detected_at TIMESTAMPTZ DEFAULT NOW(),
    change_summary TEXT NOT NULL
);

-- 9. BOOKMARKED RESOURCES (Student Facing)
CREATE TABLE IF NOT EXISTS bookmarked_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    resource_id UUID NOT NULL REFERENCES discovered_resources(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarked_resources_user ON bookmarked_resources(user_id);

-- 10. RESEARCH SCHEDULES
CREATE TABLE IF NOT EXISTS research_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('de', 'zh')),
    cron_expression TEXT NOT NULL,
    frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
    job_template JSONB NOT NULL,
    is_enabled BOOLEAN DEFAULT TRUE,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. AI USAGE TRACKING
CREATE TABLE IF NOT EXISTS ai_usage_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    search_queries_count INT DEFAULT 0,
    ai_calls_count INT DEFAULT 0,
    tokens_consumed INT DEFAULT 0,
    content_generated_count INT DEFAULT 0,
    estimated_cost_usd NUMERIC(8, 4) DEFAULT 0.0,
    provider_breakdown JSONB DEFAULT '{}',
    UNIQUE(date)
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE content_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovered_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_learning_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_provenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_job_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE source_change_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarked_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_tracking ENABLE ROW LEVEL SECURITY;

-- Admins and Content Editors have full control over research & sources
CREATE POLICY "Admins full access content_sources" ON content_sources
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role IN ('admin', 'super_admin', 'content_editor')
        )
    );

CREATE POLICY "Public / Students can read verified sources" ON content_sources
    FOR SELECT USING (source_status = 'active');

CREATE POLICY "Admins full access research_jobs" ON research_jobs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role IN ('admin', 'super_admin', 'content_editor')
        )
    );

CREATE POLICY "Admins full access discovered_resources" ON discovered_resources
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role IN ('admin', 'super_admin', 'content_editor')
        )
    );

CREATE POLICY "Students can read permitted discovered resources" ON discovered_resources
    FOR SELECT USING (is_permitted_for_reuse = TRUE AND discovery_status = 'content_extracted');

CREATE POLICY "Admins full access generated_learning_content" ON generated_learning_content
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role IN ('admin', 'super_admin', 'content_editor')
        )
    );

CREATE POLICY "Students can read published generated_content" ON generated_learning_content
    FOR SELECT USING (generation_status = 'published');

CREATE POLICY "Students can manage own bookmarks" ON bookmarked_resources
    FOR ALL USING (auth.uid() = user_id);
