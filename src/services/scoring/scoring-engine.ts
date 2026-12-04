import { Examination, ExamResult, QuestionBankItem } from "@/types";
import { validateSentenceOrderAnswer } from "@/lib/grammar/german-word-order";

export interface QuestionGradingInput {
  question: QuestionBankItem;
  studentAnswer: unknown;
  points: number;
}

export interface QuestionGradingResult {
  questionId: string;
  isCorrect: boolean;
  scoreEarned: number;
  maxScore: number;
  studentAnswer: unknown;
  correctAnswer: unknown;
  explanationVi?: string;
  isUnanswered: boolean;
  reviewStatus: "graded" | "pending_review";
}

export function normalizeText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:()"'“”‘’„«»。，！？；：（）《》「」【】、]/g, "")
    .replace(/\s+/g, " ");
}

export function normalizeUmlauts(text: string): string {
  return normalizeText(text)
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

export function matchesTextAnswer(student: string, correct: string): boolean {
  const normS = normalizeText(student);
  const normC = normalizeText(correct);
  if (normS === normC) return true;
  return normalizeUmlauts(normS) === normalizeUmlauts(normC);
}

function isAnswerEmpty(studentAnswer: unknown): boolean {
  if (studentAnswer === undefined || studentAnswer === null) return true;
  if (typeof studentAnswer === "string") return studentAnswer.trim().length === 0;
  if (Array.isArray(studentAnswer)) {
    return studentAnswer.length === 0 || studentAnswer.every((item) => isAnswerEmpty(item));
  }
  if (typeof studentAnswer === "object") {
    const values = Object.values(studentAnswer as Record<string, unknown>);
    return values.length === 0 || values.every((v) => isAnswerEmpty(v));
  }
  return false;
}

/**
 * Deterministic single-question evaluation engine.
 * Security: deduplicates multiple_choice answers and clamps partial-credit ratios to [0, 1].
 */
export function gradeSingleQuestion(input: QuestionGradingInput): QuestionGradingResult {
  const { question, studentAnswer, points } = input;
  const safePoints = Number.isFinite(points) && points >= 0 ? points : 0;

  if (isAnswerEmpty(studentAnswer)) {
    return {
      questionId: question.id,
      isCorrect: false,
      scoreEarned: 0,
      maxScore: safePoints,
      studentAnswer: null,
      correctAnswer: question.correctAnswer,
      explanationVi: question.explanationVi,
      isUnanswered: true,
      reviewStatus: "graded",
    };
  }

  let isCorrect = false;
  let scoreEarned = 0;

  switch (question.questionType) {
    case "single_choice":
    case "true_false":
    case "audio_choice":
    case "image_choice":
    case "reading_comprehension": {
      const correctStr = String(question.correctAnswer).trim().toLowerCase();
      const studentStr = String(studentAnswer).trim().toLowerCase();
      isCorrect = correctStr === studentStr;
      scoreEarned = isCorrect ? safePoints : 0;
      break;
    }

    case "multiple_choice": {
      // Deduplicate both correct and student choices to block duplicate-pick score inflation
      const correctSet = new Set(
        (Array.isArray(question.correctAnswer)
          ? question.correctAnswer
          : [question.correctAnswer]
        )
          .map((s) => String(s).trim().toLowerCase())
          .filter(Boolean)
      );

      const studentSet = new Set(
        (Array.isArray(studentAnswer) ? studentAnswer : [studentAnswer])
          .map((s) => String(s).trim().toLowerCase())
          .filter(Boolean)
      );

      const correctArr = Array.from(correctSet);
      const studentArr = Array.from(studentSet);

      const allCorrectMatched =
        correctArr.length > 0 &&
        correctArr.length === studentArr.length &&
        correctArr.every((ans) => studentSet.has(ans));

      if (allCorrectMatched) {
        isCorrect = true;
        scoreEarned = safePoints;
      } else if (correctArr.length > 0) {
        const correctPicks = studentArr.filter((ans) => correctSet.has(ans)).length;
        const incorrectPicks = studentArr.filter((ans) => !correctSet.has(ans)).length;
        const ratio = Math.min(1, Math.max(0, (correctPicks - incorrectPicks) / correctArr.length));
        scoreEarned = parseFloat((safePoints * ratio).toFixed(2));
        isCorrect = ratio >= 0.99 && incorrectPicks === 0 && correctPicks === correctArr.length;
      }
      break;
    }

    case "text_input":
    case "fill_in_blank": {
      const studentStr = String(studentAnswer);
      if (Array.isArray(question.correctAnswer)) {
        isCorrect = question.correctAnswer.some((ans) =>
          matchesTextAnswer(studentStr, String(ans))
        );
      } else {
        isCorrect = matchesTextAnswer(studentStr, String(question.correctAnswer));
      }
      scoreEarned = isCorrect ? safePoints : 0;
      break;
    }

    case "sentence_order":
    case "word_order": {
      const normalizedStudent = Array.isArray(studentAnswer)
        ? studentAnswer.map((s) => String(s))
        : String(studentAnswer);
      const normalizedCorrect = Array.isArray(question.correctAnswer)
        ? question.correctAnswer.map((s) => String(s))
        : String(question.correctAnswer);

      const validation = validateSentenceOrderAnswer({
        studentAnswer: normalizedStudent,
        correctAnswer: normalizedCorrect,
        languageCode: question.languageCode,
      });

      isCorrect = validation.isCorrect;
      scoreEarned = isCorrect ? safePoints : 0;
      break;
    }

    case "matching": {
      if (
        typeof question.correctAnswer === "object" &&
        typeof studentAnswer === "object" &&
        question.correctAnswer !== null &&
        studentAnswer !== null &&
        !Array.isArray(question.correctAnswer) &&
        !Array.isArray(studentAnswer)
      ) {
        const correctObj = question.correctAnswer as Record<string, unknown>;
        const studentObj = studentAnswer as Record<string, unknown>;
        const correctKeys = Object.keys(correctObj);
        let correctMatches = 0;
        for (const key of correctKeys) {
          const studentVal = String(studentObj[key] ?? "").trim().toLowerCase();
          const correctVal = String(correctObj[key] ?? "").trim().toLowerCase();
          if (studentVal && studentVal === correctVal) {
            correctMatches++;
          }
        }
        const ratio = correctKeys.length > 0 ? Math.min(1, correctMatches / correctKeys.length) : 0;
        scoreEarned = parseFloat((safePoints * ratio).toFixed(2));
        isCorrect = ratio >= 0.99;
      }
      break;
    }

    case "cloze": {
      if (typeof question.correctAnswer === "object" && question.correctAnswer !== null) {
        if (Array.isArray(question.correctAnswer)) {
          const correctArr = question.correctAnswer.map((a) => String(a));
          const studentArr = Array.isArray(studentAnswer)
            ? studentAnswer.map((a) => String(a))
            : [];
          let matchCount = 0;
          correctArr.forEach((cVal, idx) => {
            if (studentArr[idx] && matchesTextAnswer(studentArr[idx], cVal)) {
              matchCount++;
            }
          });
          const ratio = correctArr.length > 0 ? Math.min(1, matchCount / correctArr.length) : 0;
          scoreEarned = parseFloat((safePoints * ratio).toFixed(2));
          isCorrect = ratio >= 0.99;
        } else {
          const correctObj = question.correctAnswer as Record<string, unknown>;
          const studentObj =
            typeof studentAnswer === "object" && studentAnswer !== null
              ? (studentAnswer as Record<string, unknown>)
              : {};
          const blankKeys = Object.keys(correctObj);
          let matchCount = 0;
          for (const key of blankKeys) {
            const studentVal = String(studentObj[key] ?? "");
            const correctVal = String(correctObj[key] ?? "");
            if (studentVal.trim() && matchesTextAnswer(studentVal, correctVal)) {
              matchCount++;
            }
          }
          const ratio = blankKeys.length > 0 ? Math.min(1, matchCount / blankKeys.length) : 0;
          scoreEarned = parseFloat((safePoints * ratio).toFixed(2));
          isCorrect = ratio >= 0.99;
        }
      }
      break;
    }

    case "audio_recording":
    case "short_response":
    case "essay": {
      return {
        questionId: question.id,
        isCorrect: false,
        scoreEarned: 0,
        maxScore: safePoints,
        studentAnswer,
        correctAnswer: question.correctAnswer,
        explanationVi: question.explanationVi,
        isUnanswered: false,
        reviewStatus: "pending_review",
      };
    }

    default: {
      isCorrect = matchesTextAnswer(String(studentAnswer), String(question.correctAnswer));
      scoreEarned = isCorrect ? safePoints : 0;
    }
  }

  return {
    questionId: question.id,
    isCorrect,
    scoreEarned: Math.min(safePoints, Math.max(0, scoreEarned)),
    maxScore: safePoints,
    studentAnswer,
    correctAnswer: question.correctAnswer,
    explanationVi: question.explanationVi,
    isUnanswered: false,
    reviewStatus: "graded",
  };
}

/**
 * Per-exam-framework and per-level passing threshold ratios.
 * German (CEFR / Goethe / telc / TestDaF) and Chinese (HSK 2.0 / HSK 3.0 / TOCFL)
 * are strictly configured by framework and level code without mixing rules.
 */
export const EXAM_FRAMEWORK_PASSING_RATIOS: Record<string, number> = {
  goethe: 0.6,
  telc: 0.6,
  testdaf: 0.65,
  cefr: 0.6,
  hsk: 0.6,
  hsk2: 0.6,
  hsk_legacy: 0.6,
  hsk3: 0.6,
  hsk_3_0: 0.6,
  tocfl: 0.6,
};

export const EXAM_LEVEL_PASSING_RATIOS: Record<string, Record<string, number>> = {
  goethe: {
    A1: 0.6,
    A2: 0.6,
    B1: 0.6,
    B2: 0.6,
    C1: 0.6,
    C2: 0.6,
  },
  telc: {
    A1: 0.6,
    A2: 0.6,
    B1: 0.6,
    B2: 0.6,
    C1: 0.6,
  },
  testdaf: {
    B2: 0.6,
    TDN3: 0.6,
    C1: 0.7,
    TDN4: 0.7,
    TDN5: 0.8,
  },
  cefr: {
    A1: 0.6,
    A2: 0.6,
    B1: 0.6,
    B2: 0.6,
    C1: 0.6,
    C2: 0.6,
  },
  hsk: {
    "HSK 1": 0.6,
    "HSK 2": 0.6,
    "HSK 3": 0.6,
    "HSK 4": 0.6,
    "HSK 5": 0.6,
    "HSK 6": 0.6,
  },
  hsk_legacy: {
    "HSK 1": 0.6,
    "HSK 2": 0.6,
    "HSK 3": 0.6,
    "HSK 4": 0.6,
    "HSK 5": 0.6,
    "HSK 6": 0.6,
  },
  hsk3: {
    "HSK 1": 0.6,
    "HSK 2": 0.6,
    "HSK 3": 0.6,
    "HSK 4": 0.6,
    "HSK 5": 0.6,
    "HSK 6": 0.6,
    "HSK 7-9": 0.65,
  },
  hsk_3_0: {
    "1": 0.6,
    "2": 0.6,
    "3": 0.6,
    "4": 0.6,
    "5": 0.6,
    "6": 0.6,
    "7-9": 0.65,
    "HSK 1": 0.6,
    "HSK 2": 0.6,
    "HSK 3": 0.6,
    "HSK 4": 0.6,
    "HSK 5": 0.6,
    "HSK 6": 0.6,
    "HSK 7-9": 0.65,
  },
  tocfl: {
    "BAND A": 0.6,
    "A1": 0.6,
    "A2": 0.6,
    "BAND B": 0.625,
    "B1": 0.625,
    "B2": 0.625,
    "BAND C": 0.65,
    "C1": 0.65,
    "C2": 0.65,
  },
};

/**
 * Resolves a deterministic numeric passing threshold for an examination using
 * explicit exam.passingScore when valid, or the per-framework + per-level ratio.
 * Never returns NaN or an impossible score > maxScore.
 */
export function resolveExamPassingThreshold(
  exam: Pick<Examination, "passingScore" | "totalScore" | "examFramework"> & {
    levelCode?: string;
  },
  computedMaxScore: number
): number {
  const effectiveMax =
    Number.isFinite(computedMaxScore) && computedMaxScore > 0
      ? computedMaxScore
      : Number.isFinite(exam.totalScore) && exam.totalScore > 0
        ? exam.totalScore
        : 0;

  if (effectiveMax <= 0) {
    return 0;
  }

  if (
    typeof exam.passingScore === "number" &&
    Number.isFinite(exam.passingScore) &&
    exam.passingScore > 0 &&
    exam.passingScore <= effectiveMax
  ) {
    return parseFloat(exam.passingScore.toFixed(2));
  }

  const frameworkKey = (exam.examFramework || "").trim().toLowerCase();
  const levelKey = (exam.levelCode || "").trim().toUpperCase().replace(/\s+/g, " ");
  const levelMap = EXAM_LEVEL_PASSING_RATIOS[frameworkKey];
  const ratio =
    (levelMap && levelKey ? levelMap[levelKey] : undefined) ??
    EXAM_FRAMEWORK_PASSING_RATIOS[frameworkKey] ??
    0.6;
  return parseFloat((effectiveMax * ratio).toFixed(2));
}

/**
 * Full Examination Grading Orchestrator
 */
export function gradeExaminationAttempt(
  exam: Examination,
  studentAnswers: Record<string, { studentAnswer: unknown; isFlagged?: boolean }>,
  attemptId: string,
  userId: string
): {
  result: ExamResult;
  questionResults: QuestionGradingResult[];
} {
  if (!exam || typeof exam.id !== "string" || exam.id.trim().length === 0) {
    throw new Error("INVALID_EXAM_DATA: Thiếu thông tin đề thi hợp lệ để chấm điểm.");
  }

  const safeAnswers = studentAnswers && typeof studentAnswers === "object" ? studentAnswers : {};
  const sections = Array.isArray(exam.sections) ? exam.sections : [];

  let totalScoreEarned = 0;
  let totalMaxScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let pendingReviewCount = 0;

  const sectionScores: ExamResult["sectionScores"] = {};
  const questionResults: QuestionGradingResult[] = [];

  for (const section of sections) {
    let sectionEarned = 0;
    let sectionMax = 0;

    for (const q of section.questions || []) {
      const answerRecord = safeAnswers[q.id];
      const studentAns = answerRecord ? answerRecord.studentAnswer : null;

      const rawPoints = Number(q.points || q.defaultPoints || 1.0);
      const safeQuestionPoints = Number.isFinite(rawPoints) && rawPoints > 0 ? rawPoints : 1.0;

      const graded = gradeSingleQuestion({
        question: q,
        studentAnswer: studentAns,
        points: safeQuestionPoints,
      });

      questionResults.push(graded);
      sectionEarned += graded.scoreEarned;
      sectionMax += graded.maxScore;

      if (graded.reviewStatus === "pending_review") {
        pendingReviewCount++;
      } else if (graded.isUnanswered) {
        unansweredCount++;
      } else if (graded.isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    }

    totalScoreEarned += sectionEarned;
    totalMaxScore += sectionMax;

    sectionScores[section.id] = {
      titleVi: section.titleVi,
      skill: section.skill,
      score: parseFloat(sectionEarned.toFixed(2)),
      maxScore: parseFloat(sectionMax.toFixed(2)),
      percentage: sectionMax > 0 ? parseFloat(((sectionEarned / sectionMax) * 100).toFixed(1)) : 0,
    };
  }

  const finalTotal =
    Number.isFinite(totalScoreEarned) && totalMaxScore > 0
      ? parseFloat(Math.min(totalMaxScore, Math.max(0, totalScoreEarned)).toFixed(2))
      : 0;
  const safeMaxScore =
    Number.isFinite(totalMaxScore) && totalMaxScore > 0
      ? parseFloat(totalMaxScore.toFixed(2))
      : 0;
  const percentage =
    safeMaxScore > 0 ? parseFloat(((finalTotal / safeMaxScore) * 100).toFixed(1)) : 0;
  const gradingStatus: "complete" | "pending_review" =
    pendingReviewCount > 0 ? "pending_review" : "complete";
  const effectivePassingScore = resolveExamPassingThreshold(exam, safeMaxScore);

  // P0-2: Always compute a deterministic boolean isPassed (never null) so
  // `examination_results.is_passed NOT NULL` is always satisfied truthfully.
  // For pending_review exams, `isPassed` reflects whether confirmed auto-graded
  // points have already reached `effectivePassingScore`, while `gradingStatus`
  // clearly indicates manual review is still pending.
  const isPassed: boolean =
    safeMaxScore > 0 && effectivePassingScore > 0
      ? finalTotal >= effectivePassingScore
      : false;

  const result: ExamResult = {
    id: `result_${attemptId}`,
    attemptId,
    userId,
    examinationId: exam.id,
    totalScore: finalTotal,
    maxScore: safeMaxScore,
    percentage,
    isPassed,
    passingScore: effectivePassingScore,
    gradingStatus,
    pendingReviewCount,
    sectionScores,
    correctCount,
    incorrectCount,
    unansweredCount,
    gradedAt: new Date().toISOString(),
    examinationTitle: exam.title,
    examFramework: exam.examFramework,
    languageCode: exam.languageCode,
    levelCode: exam.levelCode,
  };

  return { result, questionResults };
}
