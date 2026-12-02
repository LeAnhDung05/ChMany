import { GameQuestion, GameEvaluationResult } from "@/types/gamezone";

export class GameScoringService {
  /**
   * Evaluates student's answer against expected & acceptable solutions.
   * Deterministic, server-authoritative, supporting multiple valid word orders.
   */
  evaluateAnswer(params: {
    question: GameQuestion;
    studentAnswer: string | string[];
    currentStreak: number;
    maxStreak: number;
    hintsUsed?: number;
    responseTimeMs?: number;
  }): GameEvaluationResult {
    const {
      question,
      studentAnswer,
      currentStreak,
      maxStreak,
      hintsUsed = 0,
    } = params;

    let isCorrect = false;

    if (question.questionType === "sentence_order") {
      isCorrect = this.matchesSentenceOrder(
        studentAnswer,
        question.expectedAnswer,
        question.acceptableAnswers,
        question.language
      );
    } else if (Array.isArray(studentAnswer)) {
      isCorrect = this.matchesArrayAnswer(studentAnswer, question.expectedAnswer);
    } else {
      isCorrect = this.matchesTextAnswer(studentAnswer, question.expectedAnswer);
    }

    let pointsEarned = 0;
    let xpEarned = 0;
    let newStreak = currentStreak;
    let isNewMaxStreak = false;

    if (isCorrect) {
      newStreak = currentStreak + 1;
      if (newStreak > maxStreak) {
        isNewMaxStreak = true;
      }

      // Base points from question
      const basePoints = question.points || 10;

      // Streak Multiplier
      let multiplier = 1.0;
      if (newStreak >= 8) multiplier = 1.8;
      else if (newStreak >= 5) multiplier = 1.5;
      else if (newStreak >= 3) multiplier = 1.2;

      // Hint Penalty
      let hintPenaltyFactor = 1.0;
      if (hintsUsed > 0) {
        hintPenaltyFactor = Math.max(0.5, 1.0 - hintsUsed * 0.2); // max 50% penalty
      }

      pointsEarned = Math.round(basePoints * multiplier * hintPenaltyFactor);

      // Server-authoritative anti-cheat XP calculation (5 to 25 XP per question)
      xpEarned = Math.min(25, Math.max(5, Math.round(pointsEarned * 0.8)));
    } else {
      newStreak = 0;
      pointsEarned = 0;
      xpEarned = 0;
    }

    // Pedagogical feedback in Vietnamese
    const feedbackVi = isCorrect
      ? newStreak >= 5
        ? `🔥 Xuất sắc! Chuỗi liên tiếp ${newStreak} câu đúng! (+${xpEarned} XP)`
        : `✅ Chính xác! Bạn nhận được +${pointsEarned} điểm (+${xpEarned} XP)`
      : `❌ Chưa chính xác. Hãy xem kỹ giải thích ngữ pháp bên dưới để ghi nhớ nhé!`;

    return {
      isCorrect,
      pointsEarned,
      xpEarned,
      streakCount: newStreak,
      isNewMaxStreak,
      correctAnswer: question.expectedAnswer,
      studentAnswer,
      feedbackVi,
      detailedExplanationVi: question.grammarExplanationVi,
      weakTopic: isCorrect ? undefined : question.topic,
      isSessionCompleted: false,
    };
  }

  /**
   * Normalizes sentence text for comparison:
   * Strips extra spaces, internal/trailing punctuation (. , ! ? ; 。 ， ！ ？ ； 、), and lowercases for Latin text.
   */
  private normalizeSentence(str: string, language: GameQuestion["language"]): string {
    const normalized = str
      .trim()
      .replace(/[.,!?;:。，！？；：、]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    return language === "zh" ? normalized.replace(/\s+/g, "") : normalized;
  }

  private matchesSentenceOrder(
    student: string | string[],
    expected: string | string[],
    acceptable: string[] | undefined,
    language: GameQuestion["language"]
  ): boolean {
    const studentStr = Array.isArray(student) ? student.join(" ") : student;
    const normStudent = this.normalizeSentence(studentStr, language);

    // 1. Check primary expected answer
    const expectedStr = Array.isArray(expected) ? expected.join(" ") : expected;
    if (this.normalizeSentence(expectedStr, language) === normStudent) {
      return true;
    }

    // 2. Check all acceptable alternative answers (e.g., German inverted word order, Chinese time-first)
    if (acceptable && acceptable.length > 0) {
      for (const alt of acceptable) {
        if (this.normalizeSentence(alt, language) === normStudent) {
          return true;
        }
      }
    }

    return false;
  }

  private matchesTextAnswer(student: string, expected: string | string[]): boolean {
    if (!student || !expected) return false;
    if (Array.isArray(expected)) {
      return expected.some((exp) => exp && exp.trim().toLowerCase() === String(student).trim().toLowerCase());
    }
    return String(student).trim().toLowerCase() === String(expected).trim().toLowerCase();
  }

  private matchesArrayAnswer(student: string[], expected: string | string[]): boolean {
    const normStudent = student.map((s) => s.trim().toLowerCase()).join(",");
    if (Array.isArray(expected)) {
      const normExpected = expected.map((s) => s.trim().toLowerCase()).join(",");
      return normStudent === normExpected;
    }
    return normStudent === expected.trim().toLowerCase();
  }
}

export const gameScoringService = new GameScoringService();

