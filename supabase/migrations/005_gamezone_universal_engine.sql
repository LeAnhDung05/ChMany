-- ==============================================================================
-- ChMany Migration 005: Universal Game Engine & GameZone Schema
-- Dedicated Educational Game Ecosystem: "Learn. Play. Improve."
-- ==============================================================================

-- 1. Game Definitions
CREATE TABLE IF NOT EXISTS game_definitions (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(64) UNIQUE NOT NULL,
  title_vi VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NOT NULL,
  tagline_vi VARCHAR(500) NOT NULL,
  category VARCHAR(64) NOT NULL, -- 'vocabulary', 'grammar', 'listening', 'character', 'quick', 'boss'
  supported_languages TEXT[] NOT NULL DEFAULT '{"de", "zh"}',
  supported_skills TEXT[] NOT NULL, -- 'vocabulary', 'grammar', 'listening', 'reading', 'writing'
  min_level VARCHAR(32) NOT NULL DEFAULT 'A1',
  max_level VARCHAR(32) NOT NULL DEFAULT 'C2',
  estimated_duration_minutes INT NOT NULL DEFAULT 5,
  default_question_count INT NOT NULL DEFAULT 10,
  icon_name VARCHAR(64) NOT NULL DEFAULT 'Gamepad2',
  cover_gradient VARCHAR(128) NOT NULL DEFAULT 'from-indigo-600 to-purple-600',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_pro_only BOOLEAN NOT NULL DEFAULT false,
  release_wave INT NOT NULL DEFAULT 1, -- 1: Wave 1 MVP, 2: Wave 2 Beta
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Game Templates & Difficulty Configurations
CREATE TABLE IF NOT EXISTS game_configurations (
  id VARCHAR(64) PRIMARY KEY,
  game_id VARCHAR(64) NOT NULL REFERENCES game_definitions(id) ON DELETE CASCADE,
  difficulty_tier VARCHAR(32) NOT NULL DEFAULT 'adaptive', -- 'beginner', 'intermediate', 'advanced', 'adaptive'
  language_code VARCHAR(8) NOT NULL, -- 'de' | 'zh'
  target_level VARCHAR(32) NOT NULL, -- 'A1', 'A2', 'HSK 1', etc.
  time_limit_seconds INT, -- NULL for untimed mode
  allow_hints BOOLEAN NOT NULL DEFAULT true,
  max_hints INT NOT NULL DEFAULT 3,
  pass_threshold_accuracy FLOAT NOT NULL DEFAULT 0.70,
  base_xp_per_question INT NOT NULL DEFAULT 10,
  streak_bonus_multiplier FLOAT NOT NULL DEFAULT 1.2,
  config_json JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Game Sessions (Stateful gameplay tracking)
CREATE TABLE IF NOT EXISTS game_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  game_id VARCHAR(64) NOT NULL REFERENCES game_definitions(id) ON DELETE CASCADE,
  language_code VARCHAR(8) NOT NULL,
  target_level VARCHAR(32) NOT NULL,
  difficulty VARCHAR(32) NOT NULL DEFAULT 'adaptive',
  status VARCHAR(32) NOT NULL DEFAULT 'active', -- 'active', 'paused', 'completed', 'abandoned'
  total_questions INT NOT NULL DEFAULT 10,
  current_question_index INT NOT NULL DEFAULT 0,
  score INT NOT NULL DEFAULT 0,
  total_xp_awarded INT NOT NULL DEFAULT 0,
  accuracy_rate FLOAT NOT NULL DEFAULT 0.0,
  streak_count INT NOT NULL DEFAULT 0,
  max_streak INT NOT NULL DEFAULT 0,
  hints_used INT NOT NULL DEFAULT 0,
  time_spent_seconds INT NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 4. Game Session Question Items (Server-controlled question queue)
CREATE TABLE IF NOT EXISTS game_session_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  question_id VARCHAR(64) NOT NULL, -- Linked to question_bank or vocabulary_items
  order_index INT NOT NULL,
  question_type VARCHAR(64) NOT NULL, -- 'word_match', 'sentence_order', 'listening_detect', 'tone_match', etc.
  payload_json JSONB NOT NULL, -- Contains sanitized prompt without solution during play
  expected_solution JSONB NOT NULL, -- Evaluated strictly server-side
  points INT NOT NULL DEFAULT 10
);

-- 5. Game Answers (Audit trail of learner interactions)
CREATE TABLE IF NOT EXISTS game_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  question_id VARCHAR(64) NOT NULL,
  student_answer JSONB NOT NULL,
  is_correct BOOLEAN NOT NULL,
  is_first_attempt BOOLEAN NOT NULL DEFAULT true,
  hints_used INT NOT NULL DEFAULT 0,
  response_time_ms INT NOT NULL DEFAULT 0,
  feedback_vi TEXT NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Game Results & Summaries
CREATE TABLE IF NOT EXISTS game_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE UNIQUE,
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  game_id VARCHAR(64) NOT NULL REFERENCES game_definitions(id) ON DELETE CASCADE,
  language_code VARCHAR(8) NOT NULL,
  target_level VARCHAR(32) NOT NULL,
  final_score INT NOT NULL,
  xp_awarded INT NOT NULL,
  correct_count INT NOT NULL,
  total_count INT NOT NULL,
  accuracy_percentage FLOAT NOT NULL,
  max_streak INT NOT NULL,
  duration_seconds INT NOT NULL,
  weak_topics TEXT[] DEFAULT '{}',
  recommended_review_ids TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Game Skill Signals (Learning evidence bridging into AI Curriculum & Analytics)
CREATE TABLE IF NOT EXISTS game_skill_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  skill VARCHAR(32) NOT NULL, -- 'vocabulary', 'grammar', 'listening', 'tones', 'word_order'
  topic VARCHAR(128) NOT NULL,
  language_code VARCHAR(8) NOT NULL,
  target_level VARCHAR(32) NOT NULL,
  accuracy FLOAT NOT NULL,
  mistake_count INT NOT NULL DEFAULT 0,
  signal_type VARCHAR(32) NOT NULL DEFAULT 'gameplay_evidence', -- 'mastery_reinforced' | 'weakness_detected'
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Game Daily Challenges
CREATE TABLE IF NOT EXISTS game_daily_challenges (
  id VARCHAR(64) PRIMARY KEY,
  challenge_date DATE NOT NULL,
  language_code VARCHAR(8) NOT NULL,
  target_level VARCHAR(32) NOT NULL,
  title_vi VARCHAR(255) NOT NULL,
  description_vi TEXT NOT NULL,
  required_tasks JSONB NOT NULL, -- e.g. [{"gameId": "word-master", "count": 10}, {"gameId": "sentence-builder", "count": 5}]
  bonus_xp INT NOT NULL DEFAULT 50,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Game Challenge Assignments (User daily completion tracking)
CREATE TABLE IF NOT EXISTS game_challenge_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id VARCHAR(64) NOT NULL REFERENCES game_daily_challenges(id) ON DELETE CASCADE,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  progress_percentage FLOAT NOT NULL DEFAULT 0.0,
  completed_at TIMESTAMPTZ,
  claimed_xp INT NOT NULL DEFAULT 0,
  UNIQUE(user_id, challenge_id)
);

-- 10. Game Achievements & Badges
CREATE TABLE IF NOT EXISTS game_achievements (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(64) UNIQUE NOT NULL,
  title_vi VARCHAR(255) NOT NULL,
  description_vi TEXT NOT NULL,
  category VARCHAR(64) NOT NULL, -- 'streak', 'accuracy', 'mastery', 'speed', 'special'
  icon_name VARCHAR(64) NOT NULL,
  badge_color VARCHAR(64) NOT NULL,
  required_count INT NOT NULL DEFAULT 1,
  reward_xp INT NOT NULL DEFAULT 100,
  is_hidden BOOLEAN NOT NULL DEFAULT false
);

-- 11. User Unlocked Achievements
CREATE TABLE IF NOT EXISTS game_user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_id VARCHAR(64) NOT NULL REFERENCES game_achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- ==============================================================================
-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_game_sessions_user ON game_sessions(user_id, status);
CREATE INDEX IF NOT EXISTS idx_game_sessions_game ON game_sessions(game_id, language_code);
CREATE INDEX IF NOT EXISTS idx_game_results_user ON game_results(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_skill_signals_user ON game_skill_signals(user_id, skill);
CREATE INDEX IF NOT EXISTS idx_game_daily_challenges_date ON game_daily_challenges(challenge_date, language_code);

-- ==============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE game_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_session_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_skill_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_daily_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_challenge_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_user_achievements ENABLE ROW LEVEL SECURITY;

-- Game catalog readable by everyone, editable by admin
CREATE POLICY "Everyone can read active game definitions" ON game_definitions
  FOR SELECT USING (is_active = true);

-- Student owns their own sessions, results, answers, challenges
CREATE POLICY "Learners can view their own sessions" ON game_sessions
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Learners can insert and update their own sessions" ON game_sessions
  FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY "Learners can view their own game results" ON game_results
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Learners can view their own achievements" ON game_user_achievements
  FOR SELECT USING (auth.uid()::text = user_id);

