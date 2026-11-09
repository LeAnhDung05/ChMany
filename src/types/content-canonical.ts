/**
 * CANONICAL CONTENT DATA MODEL - LINGUALAB / CHMANY
 * 
 * Defines unified, strictly typed canonical entities for all educational content
 * across German (CEFR) and Chinese (HSK 3.0, Legacy HSK, TOCFL).
 */

import { LanguageCode } from "./index";

export type { LanguageCode };

export type LearningProgram = "cefr" | "hsk_3_0" | "hsk_legacy" | "tocfl";

export type StandardVersionCode =
  | "cefr_2020_companion"
  | "hsk_3_0_2025"
  | "hsk_legacy_2007"
  | "tocfl_coct_naer";

export type ContentEditorialStatus =
  | "draft"
  | "pending_review"
  | "needs_human_review"
  | "approved"
  | "published"
  | "rejected"
  | "archived"
  | "superseded";

export type ContentOrigin =
  | "official_standard_metadata"
  | "original_chmany"
  | "open_licensed_external"
  | "permission_required"
  | "reference_only"
  | "official_syllabus_mapping"
  | "reference_mapping_pending_review"
  | "licensed"
  | "unknown";

export type LicenseCategory =
  | "public_domain"
  | "cc0"
  | "cc_by"
  | "cc_by_sa"
  | "cc_by_nc"
  | "cc_by_nc_sa"
  | "permission_agreed"
  | "unverified"
  | "proprietary";

export interface LicenseMetadata {
  category: LicenseCategory;
  name: string;
  sourceUrl?: string;
  attributionRequired: boolean;
  attributionText?: string;
  commercialAllowed: boolean;
  derivativeAllowed: boolean;
  rightsVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface StandardVersion {
  id: string;
  program: LearningProgram;
  title: string;
  authority: string;
  versionString: string;
  publicationDate?: string;
  effectiveDate?: string;
  syllabusUrl: string;
  documentationUrl?: string;
  license: LicenseMetadata;
  allowedUseDescription: string;
}

export interface CanonicalCourse {
  id: string;
  languageCode: LanguageCode;
  program: LearningProgram;
  levelCode: string;
  standardVersionId: string;
  titleVi: string;
  descriptionVi: string;
  learningObjectivesVi: string[];
  sourceIds: string[];
  sourceOrigin: ContentOrigin;
  license: LicenseMetadata;
  editorialStatus: ContentEditorialStatus;
  isPublished: boolean;
  isPro?: boolean;
  orderIndex: number;
  totalLessons: number;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface CanonicalModule {
  id: string;
  courseId: string;
  titleVi: string;
  descriptionVi?: string;
  orderIndex: number;
  program: LearningProgram;
  levelCode: string;
  editorialStatus: ContentEditorialStatus;
  isPublished: boolean;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  pinyin?: string;
  translationVi: string;
  audioUrl?: string;
}

export interface CanonicalDialogue {
  id: string;
  titleVi: string;
  lines: DialogueLine[];
  audioUrl?: string;
}

export interface CanonicalReadingPassage {
  id: string;
  lessonId: string;
  titleVi: string;
  passageText: string;
  wordCount: number;
  topic?: string;
  vocabularyHighlights?: string[];
  sourceOrigin: ContentOrigin;
  license: LicenseMetadata;
}

export interface CanonicalListeningMaterial {
  id: string;
  lessonId: string;
  titleVi: string;
  audioUrl?: string;
  transcript: string;
  durationSeconds?: number;
  dialogue?: CanonicalDialogue;
  sourceOrigin: ContentOrigin;
  license: LicenseMetadata;
}

export interface CanonicalLesson {
  id: string;
  moduleId: string;
  courseId: string;
  languageCode: LanguageCode;
  program: LearningProgram;
  levelCode: string;
  titleVi: string;
  estimatedMinutes: number;
  objectives: string[];
  introVi: string;
  summaryVi: string;
  writingPromptVi?: string;
  speakingPromptVi?: string;
  reviewVocabularyIds: string[];
  dialogue?: CanonicalDialogue;
  reading?: CanonicalReadingPassage;
  listening?: CanonicalListeningMaterial;
  orderIndex: number;
  sourceOrigin: ContentOrigin;
  license: LicenseMetadata;
  editorialStatus: ContentEditorialStatus;
  isPublished: boolean;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface CanonicalVocabularyExample {
  id: string;
  vocabularyId: string;
  sentence: string;
  pinyin?: string;
  translationVi: string;
  audioUrl?: string;
  orderIndex: number;
}

export interface CanonicalVocabulary {
  id: string;
  languageCode: LanguageCode;
  program: LearningProgram;
  levelCode: string;
  word: string;
  translationVi: string;
  translationEn?: string;
  pronunciation?: string;
  pronunciationIpa?: string;
  pinyin?: string;
  pinyinNumber?: string;
  zhuyin?: string;
  simplified?: string;
  traditional?: string;
  partOfSpeech?: string;
  topic?: string;
  // German-specific
  deArticle?: "der" | "die" | "das";
  dePlural?: string;
  deCollocation?: string;
  deVerbPast?: string;
  deVerbPerfect?: string;
  // Chinese-specific
  zhClassifier?: string;
  // Examples
  exampleSentence?: string;
  exampleTranslationVi?: string;
  examples?: CanonicalVocabularyExample[];
  // Provenance & governance
  sourceIds: string[];
  sourceOrigin: ContentOrigin;
  license: LicenseMetadata;
  editorialStatus: ContentEditorialStatus;
  isPublished: boolean;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface CanonicalGrammarExample {
  source: string;
  pinyin?: string;
  translationVi: string;
  note?: string;
}

export interface CanonicalGrammarTopic {
  id: string;
  languageCode: LanguageCode;
  program: LearningProgram;
  levelCode: string;
  titleVi: string;
  summaryVi: string;
  ruleExplanationVi: string;
  formula?: string;
  commonErrorsVi?: string;
  exceptionsVi?: string;
  examples: CanonicalGrammarExample[];
  practiceQuestionId?: string;
  sourceIds: string[];
  sourceOrigin: ContentOrigin;
  license: LicenseMetadata;
  editorialStatus: ContentEditorialStatus;
  isPublished: boolean;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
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
  | "sentence_order"
  | "word_order"
  | "reading_comprehension"
  | "listening_detect"
  | "short_response";

export interface CanonicalQuestion {
  id: string;
  lessonId?: string;
  moduleId?: string;
  courseId?: string;
  languageCode: LanguageCode;
  program: LearningProgram;
  levelCode: string;
  skill: QuestionSkill;
  questionType: QuestionType;
  difficulty: "easy" | "medium" | "hard";
  promptVi: string;
  passageText?: string;
  audioUrl?: string;
  options: string[];
  correctAnswer: string | string[];
  explanationVi: string;
  defaultPoints: number;
  tags: string[];
  sourceOrigin: ContentOrigin;
  license: LicenseMetadata;
  editorialStatus: ContentEditorialStatus;
  isPublished: boolean;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentReviewRecord {
  id: string;
  entityType: "course" | "module" | "lesson" | "vocabulary" | "grammar" | "question";
  entityId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerRole: "content_editor" | "teacher" | "admin" | "super_admin";
  previousStatus: ContentEditorialStatus;
  newStatus: ContentEditorialStatus;
  reviewNotes: string;
  flaggedIssues: string[];
  technicalValidationPassed: boolean;
  linguisticReviewPassed: boolean;
  rightsVerified: boolean;
  reviewedAt: string;
}
