import type { LanguageCode, QuestionSkill } from "./index";
export type { LanguageCode, QuestionSkill };

export type CurriculumFramework = "cefr" | "hsk_legacy" | "hsk_3_0" | "tocfl";

export type RequirementOrigin =
  | "officially_verified"
  | "institutionally_recommended"
  | "internal_target";

export type CurriculumSkill =
  | "vocabulary"
  | "grammar"
  | "listening"
  | "reading"
  | "writing"
  | "speaking"
  | "pronunciation"
  | "communication"
  | "exam_prep"
  | "cultural";

export type GapImportance = "critical" | "high" | "medium" | "low";
export type GapPriority = "critical" | "high" | "medium" | "low";

export type GapClassification =
  | "curriculum_gap"
  | "source_update"
  | "content_quality_issue"
  | "learner_performance_gap";

export type GapType =
  | "missing_topic"
  | "insufficient_lessons"
  | "missing_vocabulary"
  | "missing_grammar_explanation"
  | "missing_listening_material"
  | "missing_reading_material"
  | "missing_writing_exercises"
  | "missing_speaking_activities"
  | "missing_assessment"
  | "missing_exam_prep"
  | "outdated_information"
  | "duplicate_materials"
  | "incomplete_sequence"
  | "student_performance_deficit";

export type GapWorkflowStatus =
  | "new"
  | "under_investigation"
  | "confirmed"
  | "proposed"
  | "approved"
  | "in_development"
  | "awaiting_review"
  | "resolved"
  | "rejected"
  | "deferred";

/**
 * 1. CURRICULUM REQUIREMENTS SPECIFICATION
 * Represents the official framework version standard for a given level.
 */
export interface CurriculumRequirement {
  id: string;
  framework: CurriculumFramework;
  language: LanguageCode;
  level: string; // e.g. "A1", "A2", "B1", "B2", "C1", "C2", "HSK 1".."HSK 6", "HSK 3.0 Band 1", "TOCFL 1".."TOCFL 6"
  title: string;
  frameworkVersion: string; // e.g. "CEFR 2020 Companion Volume", "GF0025-2021", "TOCFL 8000 (2023)"
  requirementType: RequirementOrigin;
  officialSource: string; // e.g. "Goethe-Institut e.V. & telc GmbH", "Ministry of Education PRC / CTI", "SC-TOP Taiwan"
  sourceUrl?: string;
  /** Optional because frameworks such as CEFR do not prescribe universal word or grammar counts. */
  totalTargetVocabulary?: number;
  totalTargetGrammar?: number;
  minStudyHours?: number;
  descriptionVi: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 2. CURRICULUM LEARNING OBJECTIVES
 * Granular objectives defining can-do descriptors and required components.
 */
export interface CurriculumObjective {
  id: string;
  requirementId: string;
  framework: CurriculumFramework;
  language: LanguageCode;
  level: string;
  skill: CurriculumSkill;
  topic: string;
  objectiveCode: string; // e.g. "DE-B1-GRAM-KONJ2", "ZH-HSK2-LIST-SHOP"
  canDoStatement: string; // Vietnamese Can-Do statement
  importance: GapImportance;
  examRelevance: boolean;
  requiredLessonsCount: number;
  requiredExplanationsCount: number;
  requiredPracticeCount: number;
  requiredAssessmentsCount: number;
  keywords: string[];
  grammarStructures?: string[];
  targetVocabulary?: string[];
  learningActivitiesDescription: string;
  assessmentActivitiesDescription: string;
  requiredPracticeTypes: string[];
  originType: RequirementOrigin;
  sourceReference: string;
  createdAt: string;
}

/**
 * 3. CURRICULUM COVERAGE STATUS
 * Transparent coverage calculation for an objective or aggregated group.
 */
export interface CurriculumCoverageEvidence {
  matchedLessonIds: string[];
  matchedGrammarTopicIds: string[];
  matchedVocabularyIds: string[];
  matchedQuestionIds: string[];
  matchedExamIds: string[];
}

export interface CurriculumCoverage {
  id: string;
  objectiveId: string;
  language: LanguageCode;
  framework: CurriculumFramework;
  level: string;
  skill: CurriculumSkill;
  topic: string;
  // Rigorous status breakdown
  exists: boolean;
  isComplete: boolean;
  passedQualityReview: boolean;
  isPublished: boolean;
  isActivelyUsed: boolean;
  // Actual counts
  lessonsCount: number;
  explanationsCount: number;
  practiceCount: number;
  assessmentsCount: number;
  publishedLessonsCount: number;
  publishedPracticeCount: number;
  publishedAssessmentsCount: number;
  // Deterministic Coverage Score (0 - 100)
  coverageScore: number;
  isFullyCovered: boolean;
  evidence: CurriculumCoverageEvidence;
  lastCalculatedAt: string;
}

/**
 * 4. CURRICULUM GAP RECORD
 */
export interface CurriculumGapEvidence {
  missingLearningObjectives: string[];
  existingRelevantContent: {
    id: string;
    title: string;
    type: "lesson" | "grammar" | "vocabulary" | "question" | "exam";
    isPublished: boolean;
    status: string;
  }[];
  currentCoverageScore: number;
  studentPerformanceMetrics?: {
    totalAttempts: number;
    averageScore: number;
    abandonmentRate: number;
    failureRate: number;
    commonErrors: string[];
  };
  reasoning: string;
}

export interface GapAcceptanceCriteria {
  requiredLessonsPublished: number;
  requiredPracticePublished: number;
  requiredAssessmentPublished: number;
  minQualityScore: number;
  mustCoverObjectives: string[];
  currentStatus: {
    lessonsPublished: number;
    practicePublished: number;
    assessmentPublished: number;
    qualityScore: number;
    criteriaMet: boolean;
  };
}

export interface CurriculumGap {
  id: string;
  gapCode: string;
  title: string;
  language: LanguageCode;
  framework: CurriculumFramework;
  level: string;
  skill: CurriculumSkill;
  topic: string;
  objectiveId?: string;
  gapType: GapType;
  classification: GapClassification;
  status: GapWorkflowStatus;
  priority: GapPriority;
  calculatedPriority: GapPriority;
  priorityJustification: string;
  confidence: number; // 0 - 100%
  importance: GapImportance;
  descriptionVi: string;
  evidence: CurriculumGapEvidence;
  recommendedNewContentVi: string;
  acceptanceCriteria: GapAcceptanceCriteria;
  assignedEditorId?: string;
  assignedEditorName?: string;
  researchJobId?: string;
  contentPlanId?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNotes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 5. GAP RECOMMENDATIONS
 */
export interface CurriculumRecommendation {
  id: string;
  gapId: string;
  title: string;
  recommendationType:
    | "new_lesson_series"
    | "additional_practice_bank"
    | "remedial_grammar_guide"
    | "audio_dialogue_pack"
    | "assessment_quiz"
    | "curriculum_reorganization";
  suggestedActionVi: string;
  rationaleVi: string;
  estimatedEffortHours: number;
  targetAudience: string;
  status: "pending" | "accepted" | "modified" | "rejected" | "executed";
  createdAt: string;
}

/**
 * 6. INTELLIGENT CONTENT PLAN
 */
export interface ContentPlanLearningStep {
  stepOrder: number;
  title: string;
  type: string;
  descriptionVi: string;
  keyPoints: string[];
}

export interface ContentPlanSourceRef {
  sourceName: string;
  institution: string;
  trustTier: string;
  url: string;
}

export interface CurriculumContentPlan {
  id: string;
  gapId: string;
  title: string;
  language: LanguageCode;
  framework: CurriculumFramework;
  level: string;
  subject: string;
  learningObjectives: string[];
  reasonForRecommendation: string;
  supportingEvidence: string;
  recommendedContentTypes: string[];
  estimatedContentQuantity: {
    lessons: number;
    explanations: number;
    practiceQuestions: number;
    dialoguesOrPassages: number;
    assessments: number;
    flashcards: number;
  };
  suggestedLearningSequence: ContentPlanLearningStep[];
  suggestedExaminationRelevance: string;
  recommendedSources: ContentPlanSourceRef[];
  estimatedDevelopmentEffort: {
    hours: number;
    complexity: "low" | "medium" | "high";
    requiredRoles: string[];
  };
  status: "draft" | "submitted" | "approved" | "in_development" | "completed" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 7. GAP AUDIT HISTORY
 */
export interface CurriculumGapHistory {
  id: string;
  gapId: string;
  action: string;
  actorId: string;
  actorName: string;
  previousStatus: string;
  newStatus: string;
  notes: string;
  timestamp: string;
}

/**
 * 8. CURRICULUM ANALYSIS RUN RECORD
 */
export interface CurriculumAnalysisRun {
  id: string;
  triggeredBy: "manual" | "weekly_schedule" | "monthly_audit" | "content_update_trigger";
  runType: "full_audit" | "quick_scan" | "single_level";
  targetLanguage: LanguageCode | "all";
  targetFramework: CurriculumFramework | "all";
  status: "running" | "completed" | "failed";
  startedAt: string;
  completedAt?: string;
  summary: {
    totalObjectivesChecked: number;
    overallGermanCoverage: number;
    overallChineseCoverage: number;
    totalGapsDetected: number;
    criticalGapsCount: number;
    highGapsCount: number;
    performanceGapsCount: number;
    curriculumGapsCount: number;
  };
  errorMessage?: string;
}

/**
 * 9. CURRICULUM SETTINGS
 */
export interface CurriculumIntelligenceSettings {
  analysisSchedule: "weekly" | "monthly" | "manual";
  autoResearchOnConfirmedGap: boolean;
  minQualityThreshold: number;
  minConfidenceThreshold: number;
  weights: {
    importanceWeight: number;
    coverageWeight: number;
    failureRateWeight: number;
    examRelevanceWeight: number;
  };
}

/**
 * 10. STUDENT PERFORMANCE AGGREGATIONS
 */
export interface SkillPerformanceMetric {
  skill: CurriculumSkill;
  language: LanguageCode;
  level: string;
  attemptsCount: number;
  averageScore: number;
  failureRate: number;
  abandonmentRate: number;
  topProblemTopics: {
    topic: string;
    failureRate: number;
    hasCurriculumContent: boolean;
    diagnosis: GapClassification;
  }[];
}
