import { LanguageCode } from "./index";

export type GameCategory =
  | "vocabulary"
  | "grammar"
  | "listening"
  | "character"
  | "quick"
  | "boss";

export type GameDifficulty = "beginner" | "intermediate" | "advanced" | "adaptive";

export type GameSessionStatus = "active" | "paused" | "completed" | "abandoned";

export interface GameDefinition {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  taglineVi: string;
  descriptionVi: string;
  category: GameCategory;
  supportedLanguages: LanguageCode[];
  supportedSkills: string[];
  minLevel: string;
  maxLevel: string;
  estimatedDurationMinutes: number;
  defaultQuestionCount: number;
  iconName: string;
  coverGradient: string;
  isActive: boolean;
  isProOnly: boolean;
  releaseWave: 1 | 2;
  modes: {
    id: string;
    titleVi: string;
    descriptionVi: string;
    supportedLanguages?: LanguageCode[];
  }[];
}

export interface GameQuestion {
  id: string;
  questionId: string;
  orderIndex: number;
  questionType:
    | "word_match"
    | "translation_match"
    | "audio_match"
    | "fill_blank"
    | "sentence_order"
    | "listening_detect"
    | "tone_match"
    | "character_build"
    | "boss_challenge";
  prompt: string;
  promptVi?: string;
  promptDetail?: string;
  options?: string[];
  scrambledWords?: string[];
  audioUrl?: string;
  audioDurationSeconds?: number;
  speakerName?: string;
  speakerRole?: string;
  transcriptVi?: string;
  transcriptOriginal?: string;
  allowReplay?: boolean;
  maxReplayCount?: number;
  hintVi?: string;
  hintAvailable?: boolean;
  grammarExplanationVi: string;
  expectedAnswer: string | string[];
  acceptableAnswers?: string[];
  topic: string;
  level: string;
  language: LanguageCode;
  points: number;
}

export interface GameSession {
  id: string;
  userId: string;
  gameId: string;
  languageCode: LanguageCode;
  frameworkId?: string;
  targetLevel: string;
  difficulty: GameDifficulty;
  status: GameSessionStatus;
  totalQuestions: number;
  currentQuestionIndex: number;
  score: number;
  totalXpAwarded: number;
  accuracyRate: number;
  streakCount: number;
  maxStreak: number;
  hintsUsed: number;
  timeSpentSeconds: number;
  questions: GameQuestion[];
  answers: GameAnswerRecord[];
  startedAt: string;
  lastSavedAt: string;
  completedAt?: string;
}

export interface GameAnswerRecord {
  id: string;
  sessionId: string;
  questionId: string;
  studentAnswer: string | string[];
  isCorrect: boolean;
  isFirstAttempt: boolean;
  hintsUsed: number;
  responseTimeMs: number;
  feedbackVi: string;
  submittedAt: string;
}

export interface GameEvaluationResult {
  isCorrect: boolean;
  pointsEarned: number;
  xpEarned: number;
  streakCount: number;
  isNewMaxStreak: boolean;
  correctAnswer: string | string[];
  studentAnswer: string | string[];
  feedbackVi: string;
  detailedExplanationVi: string;
  weakTopic?: string;
  isSessionCompleted: boolean;
  nextQuestionIndex?: number;
}

export interface GameSessionSummary {
  sessionId: string;
  gameId: string;
  gameTitleVi: string;
  languageCode: LanguageCode;
  targetLevel: string;
  finalScore: number;
  totalXpAwarded: number;
  correctCount: number;
  totalCount: number;
  accuracyPercentage: number;
  maxStreak: number;
  durationSeconds: number;
  weakTopics: string[];
  recommendedReviewIds: string[];
  unlockedAchievements: GameAchievement[];
  performanceEvaluationVi: string;
}

export interface DailyChallengeTask {
  gameId: string;
  gameTitleVi: string;
  requiredCount: number;
  currentProgress: number;
  isFinished: boolean;
}

export interface DailyChallenge {
  id: string;
  challengeDate: string;
  languageCode: LanguageCode;
  targetLevel: string;
  titleVi: string;
  descriptionVi: string;
  tasks: DailyChallengeTask[];
  bonusXp: number;
  isCompleted: boolean;
  progressPercentage: number;
  claimedAt?: string;
}

export interface GameAchievement {
  id: string;
  slug: string;
  titleVi: string;
  descriptionVi: string;
  category: "streak" | "accuracy" | "mastery" | "speed" | "special";
  iconName: string;
  badgeColor: string;
  requiredCount: number;
  rewardXp: number;
  isUnlocked?: boolean;
  unlockedAt?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  avatarUrl?: string;
  languageCode: LanguageCode;
  level: string;
  weeklyXp: number;
  gamesPlayed: number;
  accuracyPercentage: number;
  isCurrentStudent?: boolean;
}

