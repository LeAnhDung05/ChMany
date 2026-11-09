export type LanguageCode = "de" | "zh";
export type ChineseScript = "simplified" | "traditional";
export type ContentEditorialStatus =
  | "draft"
  | "pending_review"
  | "needs_human_review"
  | "approved"
  | "published"
  | "rejected"
  | "archived"
  | "superseded";
export type ContentSourceOrigin = "original_chmany" | "official_syllabus_mapping" | "reference_mapping_pending_review" | "licensed" | "unknown";
export type UserRole = "student" | "content_editor" | "teacher" | "admin" | "super_admin";

export type SubscriptionTier = "free" | "pro" | "vip";
export type BillingCycle = "monthly" | "yearly" | "lifetime";

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  preferredLocale: string;
  preferredChineseScript: ChineseScript;
  timezone: string;
  roles: UserRole[];
  isPremium?: boolean;
  subscriptionTier?: SubscriptionTier;
  subscriptionExpiresAt?: string;
  billingCycle?: BillingCycle;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  tier: SubscriptionTier;
  name: string;
  tagline: string;
  priceVnd: number;
  originalPriceVnd?: number;
  billingPeriod: "month" | "year";
  discountBadge?: string;
  isPopular?: boolean;
  features: string[];
}

export interface UserLanguageEnrollment {
  id: string;
  userId: string;
  languageCode: LanguageCode;
  targetFramework: string;
  targetLevel: string;
  learningGoal?: string;
  isActive: boolean;
  createdAt: string;
}

export interface ProficiencyLevel {
  id: string;
  frameworkId: string;
  levelCode: string;
  titleVi: string;
  descriptionVi: string;
  orderIndex: number;
  estimatedStudyHours: number;
}

export interface Course {
  id: string;
  levelId: string;
  languageCode: LanguageCode;
  frameworkId?: string;
  levelCode?: string;
  titleVi: string;
  descriptionVi: string;
  learningObjectivesVi?: string[];
  sourceIds?: string[];
  sourceOrigin?: ContentSourceOrigin;
  rightsStatus?: string;
  editorialStatus?: ContentEditorialStatus;
  contentVersion?: string;
  thumbnailUrl?: string;
  orderIndex: number;
  isPublished: boolean;
  isPro?: boolean;
  totalLessons?: number;
  completedLessons?: number;
}

export interface CourseUnit {
  id: string;
  courseId: string;
  titleVi: string;
  orderIndex: number;
  frameworkId?: string;
  editorialStatus?: ContentEditorialStatus;
  lessons?: Lesson[];
}

export type LessonBlockType =
  | "rich_text"
  | "vocabulary_spotlight"
  | "grammar_breakdown"
  | "dialogue"
  | "audio"
  | "exercise_embed"
  | "flashcard"
  | "tip";

export interface LessonBlock {
  id: string;
  lessonId: string;
  blockType: LessonBlockType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
  orderIndex: number;
}

export interface Lesson {
  id: string;
  unitId: string;
  languageCode?: LanguageCode;
  frameworkId?: string;
  levelCode?: string;
  titleVi: string;
  objectives?: string[];
  estimatedMinutes: number;
  orderIndex: number;
  isPublished: boolean;
  editorialStatus?: ContentEditorialStatus;
  sourceOrigin?: ContentSourceOrigin;
  rightsStatus?: string;
  contentVersion?: string;
  blocks?: LessonBlock[];
  isCompleted?: boolean;
}

export interface VocabularyItem {
  id: string;
  languageCode: LanguageCode;
  levelCode: string;
  frameworkId?: string;
  word: string;
  translationVi: string;
  translationEn?: string;
  pronunciation?: string; // IPA or Pinyin
  pronunciationIpa?: string;
  pinyinNumber?: string;
  zhClassifier?: string;
  deCollocation?: string;
  audioUrl?: string;
  partOfSpeech?: string;
  topic?: string;
  // German
  deArticle?: "der" | "die" | "das";
  dePlural?: string;
  // Chinese
  zhSimplified?: string;
  zhTraditional?: string;
  zhPinyin?: string;
  zhZhuyin?: string;
  // Examples
  exampleSentence?: string;
  exampleTranslationVi?: string;
  sourceOrigin?: ContentSourceOrigin;
  rightsStatus?: string;
  editorialStatus?: ContentEditorialStatus;
  contentVersion?: string;
  isPublished?: boolean;
}

export type ReviewRating = "again" | "hard" | "good" | "easy";

export interface VocabularyReview {
  id: string;
  userId: string;
  vocabularyId: string;
  repetitionCount: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string;
  lastReviewedAt?: string;
  status: "new" | "learning" | "reviewing" | "mastered";
  vocabulary?: VocabularyItem;
}

export interface GrammarTopic {
  id: string;
  languageCode: LanguageCode;
  levelCode: string;
  frameworkId?: string;
  titleVi: string;
  summaryVi: string;
  ruleExplanationVi: string;
  examples: {
    source: string;
    translationVi: string;
    note?: string;
  }[];
  exceptionsVi?: string;
  formula?: string;
  commonErrorsVi?: string;
  practiceItem?: {
    title: string;
    prompt: string;
    options: string[];
    answer: string;
    explanation: string;
  };
  editorialStatus?: ContentEditorialStatus;
  sourceOrigin?: ContentSourceOrigin;
  rightsStatus?: string;
  contentVersion?: string;
  orderIndex: number;
}

export type QuestionSkill =
  | "listening"
  | "reading"
  | "writing"
  | "speaking"
  | "grammar"
  | "vocabulary";

export type QuestionType =
  | "single_choice"
  | "multiple_choice"
  | "true_false"
  | "fill_in_blank"
  | "text_input"
  | "matching"
  | "sentence_order"
  | "word_order"
  | "image_choice"
  | "audio_choice"
  | "reading_comprehension"
  | "cloze"
  | "short_response"
  | "essay"
  | "audio_recording";

export interface QuestionBankItem {
  id: string;
  languageCode: LanguageCode;
  levelCode: string;
  frameworkId?: string;
  lessonId?: string;
  skill: QuestionSkill;
  questionType: QuestionType;
  difficulty: "easy" | "medium" | "hard";
  promptVi: string;
  passageText?: string;
  mediaUrl?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  correctAnswer: any;
  explanationVi?: string;
  defaultPoints: number;
  tags?: string[];
  isPublished: boolean;
  editorialStatus?: ContentEditorialStatus;
  sourceOrigin?: ContentSourceOrigin;
  rightsStatus?: string;
  contentVersion?: string;
  materialOrigin?: "official_specification" | "original_practice";
  disclaimerVi?: string;
}

export interface Examination {
  id: string;
  languageCode: LanguageCode;
  examFramework: string;
  levelCode: string;
  title: string;
  descriptionVi: string;
  durationMinutes: number;
  passingScore: number;
  totalScore: number;
  isPublished: boolean;
  isPro?: boolean;
  sections?: ExaminationSection[];
  materialOrigin?: "official_specification" | "original_practice";
  disclaimerVi?: string;
}

export interface ExaminationSection {
  id: string;
  examinationId: string;
  titleVi: string;
  skill: QuestionSkill;
  durationMinutes: number;
  sectionOrder: number;
  weightPercentage: number;
  questions?: (QuestionBankItem & { points: number; orderIndex: number })[];
}

export interface ExamAttempt {
  id: string;
  userId: string;
  examinationId: string;
  status: "in_progress" | "submitted" | "abandoned" | "graded" | "expired" | "timed_out";
  startedAt: string;
  expiresAt: string;
  submittedAt?: string;
  answers?: Record<string, { studentAnswer: any; isFlagged: boolean }>;
}

export interface ExamResult {
  id: string;
  attemptId: string;
  userId: string;
  examinationId: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  isPassed: boolean | null;
  gradingStatus?: "complete" | "pending_review";
  pendingReviewCount?: number;
  sectionScores: Record<
    string,
    {
      titleVi: string;
      skill: string;
      score: number;
      maxScore: number;
      percentage: number;
    }
  >;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  gradedAt: string;
  examinationTitle?: string;
  languageCode?: LanguageCode;
  levelCode?: string;
}

export interface UserStreak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
}

export interface XpTransaction {
  id: string;
  userId: string;
  amount: number;
  source: string;
  descriptionVi: string;
  createdAt: string;
}

export interface WritingSubmission {
  id: string;
  userId: string;
  languageCode: LanguageCode;
  targetLevel: string;
  title: string;
  content: string;
  wordCount: number;
  status: "pending" | "evaluated" | "reviewed";
  evaluation?: {
    overallScore: number;
    maxScore: number;
    estimatedBand: string;
    taskAchievement: number;
    grammarAccuracy: number;
    vocabularyRange: number;
    coherence: number;
    feedbackVi: string;
    corrections: {
      original: string;
      suggested: string;
      explanationVi: string;
    }[];
  };
  createdAt: string;
}

export interface SpeakingSubmission {
  id: string;
  userId: string;
  languageCode: LanguageCode;
  targetLevel: string;
  audioUrl?: string;
  durationSeconds: number;
  status: "pending" | "evaluated" | "reviewed";
  evaluation?: {
    pronunciationScore: number;
    fluencyScore: number;
    grammarScore: number;
    coherenceScore: number;
    overallScore: number;
    transcription: string;
    feedbackVi: string;
    detectedIssues: string[];
  };
  createdAt: string;
}

export * from "./research";
export * from "./curriculum";
export * from "./gamezone";
export * from "./payment";
export * from "./support";
