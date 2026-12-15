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
  billingPeriod: "month" | "year" | "lifetime";
  billingCycle?: BillingCycle;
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
  topicSlug?: string;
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
  topicSlug?: string;
  objectives?: string[];
  learningObjectivesVi?: string[];
  skillTags?: string[];
  reviewSummaryVi?: string;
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

export type VocabularyVerificationStatus =
  | "extracted"
  | "needs_review"
  | "verified"
  | "rejected"
  | "published";

export interface VocabularySourceDocument {
  id: string;
  title: string;
  fileName: string;
  fileHash?: string;
  languageCode: LanguageCode;
  program: string;
  totalPages?: number;
  extractedCount?: number;
  verifiedCount?: number;
  publishedCount?: number;
  licenseCategory: string;
  attributionText?: string;
  notes?: string;
  sourceUrl?: string;
  licenseUrl?: string;
  licenseVersion?: string;
  commercialUseAllowed?: boolean;
  shareAlikeRequired?: boolean;
  rightsVerified?: boolean;
  attributionRequired?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VocabularyImportBatch {
  id: string;
  sourceDocId?: string;
  batchName: string;
  importMode: "dry_run" | "staging" | "publish";
  languageCode: LanguageCode;
  frameworkId: string;
  totalRecords: number;
  validRecords: number;
  duplicateRecords: number;
  rejectedRecords: number;
  publishedRecords: number;
  metadata?: Record<string, unknown>;
  importedBy?: string;
  createdAt: string;
}

export interface VocabularyStagingItem {
  id: string;
  batchId?: string;
  sourceDocId?: string;
  sourcePage?: number;
  sourceRowIndex?: number;
  languageCode: LanguageCode;
  frameworkId: string;
  levelCode: string;
  word: string;
  lemma?: string;
  rawOcrText?: string;
  translationVi: string;
  additionalMeanings?: string[];
  partOfSpeech?: string;
  topic?: string;
  topicId?: string;
  deArticle?: "der" | "die" | "das";
  dePlural?: string;
  deCollocation?: string;
  pronunciationIpa?: string;
  zhSimplified?: string;
  zhTraditional?: string;
  zhPinyin?: string;
  zhClassifier?: string;
  zhHskOrder?: number;
  zhLevelTag?: string;
  zhStage?: "elementary" | "intermediate" | "advanced";
  exampleSentence?: string;
  exampleSentenceVi?: string;
  audioUrl?: string;
  ocrConfidence?: number;
  verificationStatus: VocabularyVerificationStatus;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  publishedVocabularyId?: string;
  // Migration 032 open-vocabulary provenance, licensing & translation workflow
  glossReview?: { suggested?: string };
  enrichment?: import("@/lib/vocabulary/enrichment").VocabularyEnrichment;
  reviewSuggestion?: import("@/lib/vocabulary/review-queue").ReviewSuggestion;
  stagingPool?: "open_vocabulary" | "legacy_staging" | "supabase";
  externalSourceKey?: string;
  sourceRecordId?: string;
  sourceGlossEn?: string;
  sourceExampleEn?: string;
  sourceLicenseCategory?: string;
  licenseName?: string;
  sourceUrl?: string;
  licenseUrl?: string;
  attributionText?: string;
  commercialUseAllowed?: boolean;
  shareAlikeRequired?: boolean;
  translationStatus?: "pending" | "machine_translated" | "human_reviewed" | "approved" | "rejected";
  translationModel?: string;
  frequencyRank?: number;
  frequencyPerMillion?: number;
  zhPinyinNumbered?: string;
  zhHskBand?: string;
  zhHskSequence?: number;
  zhHsk2Level?: string;
  zhExamplePinyin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type VocabularyDifficultyTier = "easy" | "medium" | "hard" | "advanced";

export interface GermanVerbForms {
  present3rd?: string;
  preterite?: string;
  partizip2?: string;
  auxiliary?: "haben" | "sein";
  separablePrefix?: string;
  prepositionCase?: string;
}

export interface VocabularyRelatedWords {
  synonyms?: string[];
  antonyms?: string[];
  collocations?: string[];
}

export interface VocabularyItem {
  id: string;
  languageCode: LanguageCode;
  levelCode: string;
  frameworkId?: string;
  word: string;
  lemma?: string;
  translationVi: string;
  translationEn?: string;
  additionalMeanings?: string[];
  acceptedMeaningsVi?: string[];
  difficultyTier?: VocabularyDifficultyTier;
  pronunciation?: string; // IPA or Pinyin
  pronunciationIpa?: string;
  pinyinNumber?: string;
  zhClassifier?: string;
  zhHskOrder?: number;
  zhLevelTag?: string;
  zhStage?: "elementary" | "intermediate" | "advanced";
  deCollocation?: string;
  deVerbForms?: GermanVerbForms;
  audioUrl?: string;
  partOfSpeech?: string;
  topic?: string;
  topicId?: string;
  // German
  deArticle?: "der" | "die" | "das";
  dePlural?: string;
  // Chinese
  zhSimplified?: string;
  zhTraditional?: string;
  zhPinyin?: string;
  zhZhuyin?: string;
  zhExamplePinyin?: string;
  // Related words & semantic network
  relatedWords?: VocabularyRelatedWords;
  // Examples
  exampleSentence?: string;
  exampleTranslationVi?: string;
  // Provenance & Source
  sourceDocId?: string;
  sourcePage?: number;
  sourceBatchId?: string;
  sourceOrigin?: ContentSourceOrigin;
  rightsStatus?: string;
  editorialStatus?: ContentEditorialStatus;
  verificationStatus?: VocabularyVerificationStatus;
  ocrConfidence?: number;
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
  rubricCriteria?: { criterionVi: string; maxPoints: number; descriptionVi: string }[];
  maxListenCount?: number;
}

export interface ExamRubricCriterion {
  id: string;
  titleVi: string;
  descriptionVi: string;
  weightPercentage: number;
}

export interface Examination {
  id: string;
  languageCode: LanguageCode;
  examFramework: string;
  levelCode: string;
  examCode?: string;
  blueprintVersion?: string;
  structureVersion?: string;
  isModular?: boolean;
  supportsModular?: boolean;
  passingRulesVi?: string;
  rubricConfig?: {
    writing?: ExamRubricCriterion[];
    speaking?: ExamRubricCriterion[];
    aiReferenceDisclaimerVi?: string;
  };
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
  editorialStatus?: ContentEditorialStatus;
  contentVersion?: string;
  sourceOrigin?: string;
  updatedAt?: string;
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
  isPassed: boolean;
  passingScore?: number;
  gradingStatus?: "complete" | "pending_review";
  pendingReviewCount?: number;
  durationSeconds?: number;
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
  examFramework?: string;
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
export type {
  GuidedStepKey,
  GuidedStepStatus,
  GuidedContentType,
  GuidedSessionStatus,
  GuidedStepState,
  GuidedStepsMap,
  GuidedLearningSession,
  LanguageRotationRecommendation,
  ResolvedGuidedContentSummary,
  TodayLearningPlanResponse,
} from "@/lib/learning-loop/types";
