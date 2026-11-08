import { Examination, ExamResult, QuestionBankItem } from "@/types";

export interface QuestionGradingInput {
  question: QuestionBankItem;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  studentAnswer: any;
  points: number;
}

export interface QuestionGradingResult {
  questionId: string;
  isCorrect: boolean;
  scoreEarned: number;
  maxScore: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  studentAnswer: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  correctAnswer: any;
  explanationVi?: string;
  isUnanswered: boolean;
}

export function normalizeText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:()""'']/g, "")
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

/**
 * Deterministic single-question evaluation engine
 */
export function gradeSingleQuestion(input: QuestionGradingInput): QuestionGradingResult {
  const { question, studentAnswer, points } = input;
  const isUnanswered =
    studentAnswer === undefined ||
    studentAnswer === null ||
    studentAnswer === "" ||
    (Array.isArray(studentAnswer) && studentAnswer.length === 0);

  if (isUnanswered) {
    return {
      questionId: question.id,
      isCorrect: false,
      scoreEarned: 0,
      maxScore: points,
      studentAnswer: null,
      correctAnswer: question.correctAnswer,
      explanationVi: question.explanationVi,
      isUnanswered: true,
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
      const correctStr = String(question.correctAnswer).trim();
      const studentStr = String(studentAnswer).trim();
      isCorrect = correctStr.toLowerCase() === studentStr.toLowerCase();
      scoreEarned = isCorrect ? points : 0;
      break;
    }

    case "multiple_choice": {
      // Expect array of answers
      const correctArr = Array.isArray(question.correctAnswer)
        ? question.correctAnswer.map((s: any) => String(s).trim().toLowerCase())
        : [String(question.correctAnswer).trim().toLowerCase()];

      const studentArr = Array.isArray(studentAnswer)
        ? studentAnswer.map((s: any) => String(s).trim().toLowerCase())
        : [String(studentAnswer).trim().toLowerCase()];

      // Check match
      const allCorrectMatched =
        correctArr.length === studentArr.length &&
        correctArr.every((ans) => studentArr.includes(ans));

      if (allCorrectMatched) {
        isCorrect = true;
        scoreEarned = points;
      } else {
        // Partial credit: calculate ratio of correct choices minus incorrect penalties
        const correctPicks = studentArr.filter((ans) => correctArr.includes(ans)).length;
        const incorrectPicks = studentArr.filter((ans) => !correctArr.includes(ans)).length;
        const ratio = Math.max(0, (correctPicks - incorrectPicks) / correctArr.length);
        scoreEarned = parseFloat((points * ratio).toFixed(2));
        isCorrect = ratio >= 0.99;
      }
      break;
    }

    case "text_input":
    case "fill_in_blank": {
      const studentStr = String(studentAnswer);
      if (Array.isArray(question.correctAnswer)) {
        isCorrect = question.correctAnswer.some(
          (ans: string) => matchesTextAnswer(studentStr, String(ans))
        );
      } else {
        isCorrect = matchesTextAnswer(studentStr, String(question.correctAnswer));
      }
      scoreEarned = isCorrect ? points : 0;
      break;
    }

    case "sentence_order":
    case "word_order": {
      const studentStr = Array.isArray(studentAnswer)
        ? studentAnswer.join(" ").trim().toLowerCase()
        : String(studentAnswer).trim().toLowerCase();
      const correctStr = Array.isArray(question.correctAnswer)
        ? question.correctAnswer.join(" ").trim().toLowerCase()
        : String(question.correctAnswer).trim().toLowerCase();

      isCorrect = studentStr === correctStr;
      scoreEarned = isCorrect ? points : 0;
      break;
    }

    case "matching": {
      // matching maps key -> value
      if (typeof question.correctAnswer === "object" && typeof studentAnswer === "object" && question.correctAnswer && studentAnswer) {
        const correctKeys = Object.keys(question.correctAnswer);
        let correctMatches = 0;
        for (const key of correctKeys) {
          const studentVal = String(studentAnswer[key] || "").trim().toLowerCase();
          const correctVal = String(question.correctAnswer[key] || "").trim().toLowerCase();
          if (studentVal === correctVal) {
            correctMatches++;
          }
        }
        const ratio = correctKeys.length > 0 ? correctMatches / correctKeys.length : 0;
        scoreEarned = parseFloat((points * ratio).toFixed(2));
        isCorrect = ratio >= 0.99;
      }
      break;
    }

    case "cloze": {
      // Cloze can have an object of blanks { [blankId: string]: string } or an array of string answers
      if (typeof question.correctAnswer === "object" && question.correctAnswer !== null) {
        if (Array.isArray(question.correctAnswer)) {
          const correctArr = question.correctAnswer.map((a: any) => String(a).trim().toLowerCase());
          const studentArr = Array.isArray(studentAnswer)
            ? studentAnswer.map((a: any) => String(a).trim().toLowerCase())
            : [];
          let matchCount = 0;
          correctArr.forEach((cVal, idx) => {
            if (studentArr[idx] && studentArr[idx] === cVal) {
              matchCount++;
            }
          });
          const ratio = correctArr.length > 0 ? matchCount / correctArr.length : 0;
          scoreEarned = parseFloat((points * ratio).toFixed(2));
          isCorrect = ratio >= 0.99;
        } else {
          // Object format: { blank_1: "val", blank_2: "val" }
          const blankKeys = Object.keys(question.correctAnswer);
          let matchCount = 0;
          for (const key of blankKeys) {
            const studentVal = String(studentAnswer?.[key] || "").trim().toLowerCase();
            const correctVal = String(question.correctAnswer[key] || "").trim().toLowerCase();
            if (studentVal === correctVal) {
              matchCount++;
            }
          }
          const ratio = blankKeys.length > 0 ? matchCount / blankKeys.length : 0;
          scoreEarned = parseFloat((points * ratio).toFixed(2));
          isCorrect = ratio >= 0.99;
        }
      }
      break;
    }

    case "audio_recording": {
      // Audio speaking submissions in timed exams
      const audioStr = String(studentAnswer || "").trim();
      if (audioStr.length > 10) {
        scoreEarned = parseFloat((points * 0.85).toFixed(2));
        isCorrect = true;
      } else {
        scoreEarned = 0;
        isCorrect = false;
      }
      break;
    }

    case "short_response":
    case "essay": {
      // For subjective questions without immediate AI, assign baseline credit if meets word requirement
      const wordCount = String(studentAnswer).trim().split(/\s+/).filter(Boolean).length;
      if (wordCount >= 20) {
        // Assigned initial provisional score pending teacher/AI evaluation
        scoreEarned = parseFloat((points * 0.8).toFixed(2));
        isCorrect = true;
      } else if (wordCount >= 5) {
        scoreEarned = parseFloat((points * 0.4).toFixed(2));
        isCorrect = false;
      } else {
        scoreEarned = 0;
        isCorrect = false;
      }
      break;
    }

    default: {
      const c = String(question.correctAnswer).trim().toLowerCase();
      const s = String(studentAnswer).trim().toLowerCase();
      isCorrect = c === s;
      scoreEarned = isCorrect ? points : 0;
    }
  }

  return {
    questionId: question.id,
    isCorrect,
    scoreEarned,
    maxScore: points,
    studentAnswer,
    correctAnswer: question.correctAnswer,
    explanationVi: question.explanationVi,
    isUnanswered: false,
  };
}

/**
 * Full Examination Grading Orchestrator
 */
export function gradeExaminationAttempt(
  exam: Examination,
  studentAnswers: Record<string, { studentAnswer: any; isFlagged?: boolean }>,
  attemptId: string,
  userId: string
): {
  result: ExamResult;
  questionResults: QuestionGradingResult[];
} {
  let totalScoreEarned = 0;
  let totalMaxScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const sectionScores: ExamResult["sectionScores"] = {};
  const questionResults: QuestionGradingResult[] = [];

  for (const section of exam.sections || []) {
    let sectionEarned = 0;
    let sectionMax = 0;

    for (const q of section.questions || []) {
      const answerRecord = studentAnswers[q.id];
      const studentAns = answerRecord ? answerRecord.studentAnswer : null;

      const graded = gradeSingleQuestion({
        question: q,
        studentAnswer: studentAns,
        points: q.points || q.defaultPoints || 1.0,
      });

      questionResults.push(graded);
      sectionEarned += graded.scoreEarned;
      sectionMax += graded.maxScore;

      if (graded.isUnanswered) {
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
      maxScore: sectionMax,
      percentage: sectionMax > 0 ? parseFloat(((sectionEarned / sectionMax) * 100).toFixed(1)) : 0,
    };
  }

  const finalTotal = parseFloat(totalScoreEarned.toFixed(2));
  const percentage =
    totalMaxScore > 0 ? parseFloat(((finalTotal / totalMaxScore) * 100).toFixed(1)) : 0;
  const isPassed = finalTotal >= exam.passingScore;

  const result: ExamResult = {
    id: `result_${attemptId}`,
    attemptId,
    userId,
    examinationId: exam.id,
    totalScore: finalTotal,
    maxScore: totalMaxScore,
    percentage,
    isPassed,
    sectionScores,
    correctCount,
    incorrectCount,
    unansweredCount,
    gradedAt: new Date().toISOString(),
    examinationTitle: exam.title,
    languageCode: exam.languageCode,
    levelCode: exam.levelCode,
  };

  return { result, questionResults };
}

