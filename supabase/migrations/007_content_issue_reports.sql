-- ==============================================================================
-- ChMany Migration 007: Content Issue Reporting & Learner Support System
-- Allows students to flag incorrect answers, audio bugs, grammar typos
-- Provides resolution workflow for EdTech content editors and teachers
-- ==============================================================================

CREATE TABLE IF NOT EXISTS content_issue_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_email VARCHAR(255) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  category VARCHAR(32) NOT NULL DEFAULT 'wrong_answer', 
  -- 'wrong_answer', 'audio_issue', 'typo_grammar', 'ui_bug', 'feedback'
  language VARCHAR(8) NOT NULL DEFAULT 'de', -- 'de', 'zh'
  target_level VARCHAR(16),
  context_type VARCHAR(32) NOT NULL DEFAULT 'general', 
  -- 'question', 'lesson', 'exam', 'game', 'general'
  context_id VARCHAR(128),
  context_title VARCHAR(255),
  page_url TEXT,
  description TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending', 
  -- 'pending', 'in_review', 'resolved', 'rejected'
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Indexes for efficient triage
CREATE INDEX IF NOT EXISTS idx_issue_reports_status ON content_issue_reports(status);
CREATE INDEX IF NOT EXISTS idx_issue_reports_lang ON content_issue_reports(language);
CREATE INDEX IF NOT EXISTS idx_issue_reports_created ON content_issue_reports(created_at DESC);

-- Enable RLS
ALTER TABLE content_issue_reports ENABLE ROW LEVEL SECURITY;

-- Students can read their own reports
CREATE POLICY "Students read own issue reports"
  ON content_issue_reports FOR SELECT
  USING (auth.uid()::text = user_id);

-- Students can create issue reports
CREATE POLICY "Students insert issue reports"
  ON content_issue_reports FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

-- Admins and teachers have full management access
CREATE POLICY "Staff manage all issue reports"
  ON content_issue_reports FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()::text
      AND (roles ? 'admin' OR roles ? 'super_admin' OR roles ? 'teacher' OR roles ? 'content_editor')
    )
  );

