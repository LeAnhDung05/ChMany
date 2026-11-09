import { gameRegistry } from "./game-registry";
import { gameQuestionService } from "./game-question-service";
import { gameScoringService } from "./game-scoring-service";
import { gameRewardService } from "./game-reward-service";
import { repository } from "@/lib/db/repository";
import {
  GameSession,
  GameQuestion,
  GameAnswerRecord,
  GameEvaluationResult,
  GameSessionSummary,
  GameDifficulty,
} from "@/types/gamezone";
import { LanguageCode } from "@/types";

export class GameSessionService {
  private sessions: Map<string, GameSession> = new Map();
  private currentQuestionHintCounts: Map<string, number> = new Map();

  /**
   * Initializes a new stateful GameSession with an authoritative question queue.
   */
  async createSession(params: {
    userId: string;
    gameId: string;
    language: LanguageCode;
    frameworkId?: string;
    level?: string;
    difficulty?: GameDifficulty;
    questionCount?: number;
    modeId?: string;
  }): Promise<GameSession> {
    const {
      userId,
      gameId,
      language,
      frameworkId = language === "de" ? "cefr" : "hsk_legacy",
      level = "A1",
      difficulty = "adaptive",
      questionCount = 10,
      modeId,
    } = params;

    const gameDef = gameRegistry.getGameById(gameId);
    if (!gameDef || !gameDef.isActive) {
      throw new Error(`Trò chơi không tồn tại hoặc chưa kích hoạt: ${gameId}`);
    }

    const questions = await gameQuestionService.generateQuestionsForGame({
      gameId,
      language,
      frameworkId,
      level,
      difficulty,
      count: questionCount,
      modeId,
    });

    if (questions.length === 0) {
      throw new Error("Không thể tạo danh sách câu hỏi cho phiên chơi.");
    }

    const sessionId = `gs_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const newSession: GameSession = {
      id: sessionId,
      userId,
      gameId: gameDef.id,
      languageCode: language,
      frameworkId,
      targetLevel: level,
      difficulty,
      status: "active",
      totalQuestions: questions.length,
      currentQuestionIndex: 0,
      score: 0,
      totalXpAwarded: 0,
      accuracyRate: 0,
      streakCount: 0,
      maxStreak: 0,
      hintsUsed: 0,
      timeSpentSeconds: 0,
      questions,
      answers: [],
      startedAt: new Date().toISOString(),
      lastSavedAt: new Date().toISOString(),
    };

    this.sessions.set(sessionId, newSession);
    this.currentQuestionHintCounts.set(sessionId, 0);
    return newSession;
  }

  requestHint(sessionId: string, questionId: string): { hintVi: string; hintsUsed: number } {
    const session = this.sessions.get(sessionId);
    const currentQuestion = session?.questions[session.currentQuestionIndex];
    if (!session || session.status !== "active" || currentQuestion?.id !== questionId) {
      throw new Error("Câu hỏi hiện tại không tồn tại.");
    }
    if (!currentQuestion.hintVi) {
      throw new Error("Câu hỏi này chưa có gợi ý.");
    }
    const hintsUsed = this.currentQuestionHintCounts.get(sessionId) ?? 0;
    if (hintsUsed >= 1) {
      throw new Error("Gợi ý cho câu hỏi này đã được sử dụng.");
    }
    this.currentQuestionHintCounts.set(sessionId, hintsUsed + 1);
    return { hintVi: currentQuestion.hintVi, hintsUsed: hintsUsed + 1 };
  }

  /**
   * Retrieves a session by ID.
   * If `sanitizeForClient` is true, hides expected answers & solutions for upcoming questions.
   */
  getSession(sessionId: string, sanitizeForClient = false): GameSession | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    if (!sanitizeForClient) {
      return session;
    }

    // Hide answers for every question that has not been submitted yet.
    const sanitizedQuestions = session.questions.map((q, idx) => {
      if (idx >= session.currentQuestionIndex) {
        return {
          ...q,
          expectedAnswer: "",
          acceptableAnswers: undefined,
          grammarExplanationVi: "",
          hintAvailable: Boolean(q.hintVi),
          hintVi: "",
        };
      }
      return q;
    });

    return {
      ...session,
      questions: sanitizedQuestions,
    };
  }

  /**
   * Processes a student's answer submission server-authoritatively.
   */
  async submitAnswer(params: {
    sessionId: string;
    questionId: string;
    studentAnswer: string | string[];
    responseTimeMs?: number;
  }): Promise<{
    evaluation: GameEvaluationResult;
    updatedSession: GameSession;
    summary?: GameSessionSummary;
  }> {
    const { sessionId, questionId, studentAnswer, responseTimeMs = 0 } = params;

    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Phiên chơi không tồn tại.");
    }

    if (session.status !== "active") {
      throw new Error(`Phiên chơi đã ở trạng thái '${session.status}', không thể nộp thêm đáp án.`);
    }

    const currentQ = session.questions[session.currentQuestionIndex];
    if (!currentQ || currentQ.id !== questionId) {
      throw new Error("Câu hỏi nộp không khớp với lượt chơi hiện tại.");
    }

    const hintsUsed = this.currentQuestionHintCounts.get(sessionId) ?? 0;

    // 1. Evaluate with scoring service
    const evalResult = gameScoringService.evaluateAnswer({
      question: currentQ,
      studentAnswer,
      currentStreak: session.streakCount,
      maxStreak: session.maxStreak,
      hintsUsed,
      responseTimeMs,
    });

    // 2. Update session state
    session.score += evalResult.pointsEarned;
    session.totalXpAwarded += evalResult.xpEarned;
    session.streakCount = evalResult.streakCount;
    session.hintsUsed += hintsUsed;
    if (session.streakCount > session.maxStreak) {
      session.maxStreak = session.streakCount;
    }
    session.lastSavedAt = new Date().toISOString();

    const answerRecord: GameAnswerRecord = {
      id: `ans_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sessionId,
      questionId,
      studentAnswer,
      isCorrect: evalResult.isCorrect,
      isFirstAttempt: true,
      hintsUsed,
      responseTimeMs,
      feedbackVi: evalResult.feedbackVi,
      submittedAt: new Date().toISOString(),
    };
    session.answers.push(answerRecord);

    // If answer was wrong, register in weak topics / trigger SRS review
    if (!evalResult.isCorrect) {
      await this.registerMistakeToSrs(session.userId, currentQ);
    }

    // 3. Advance to next question or complete
    session.currentQuestionIndex += 1;
    this.currentQuestionHintCounts.set(sessionId, 0);

    let summary: GameSessionSummary | undefined;
    if (session.currentQuestionIndex >= session.totalQuestions) {
      session.status = "completed";
      session.completedAt = new Date().toISOString();
      summary = await this.finalizeSession(session);
      evalResult.isSessionCompleted = true;
    } else {
      evalResult.nextQuestionIndex = session.currentQuestionIndex;
    }

    return {
      evaluation: evalResult,
      updatedSession: session,
      summary,
    };
  }

  /**
   * Finalizes the session, computes analytics, awards XP and unlocks achievements.
   */
  private async finalizeSession(session: GameSession): Promise<GameSessionSummary> {
    const correctCount = session.answers.filter((a) => a.isCorrect).length;
    const totalCount = session.totalQuestions;
    const accuracy = totalCount > 0 ? correctCount / totalCount : 0;
    session.accuracyRate = accuracy;

    // Gather weak topics
    const weakTopicsSet = new Set<string>();
    for (const ans of session.answers) {
      if (!ans.isCorrect) {
        const q = session.questions.find((item) => item.id === ans.questionId);
        if (q && q.topic) {
          weakTopicsSet.add(q.topic);
        }
      }
    }
    const weakTopics = Array.from(weakTopicsSet);

    // Reward XP & Achievements
    const { awardedXp, unlockedAchievements } = await gameRewardService.awardSessionRewards(
      session,
      accuracy
    );

    const gameDef = gameRegistry.getGameById(session.gameId);
    const gameTitleVi = gameDef?.titleVi || "Trò Chơi";

    const durationSeconds = Math.round(
      (new Date(session.completedAt || session.lastSavedAt).getTime() -
        new Date(session.startedAt).getTime()) /
        1000
    );
    session.timeSpentSeconds = durationSeconds;

    // Pedagogical evaluation statement
    let performanceEvaluationVi = "Bạn đã hoàn thành phiên luyện tập!";
    if (accuracy >= 0.9) {
      performanceEvaluationVi = "Phong độ xuất sắc! Khả năng phản xạ và kiến thức của bạn rất vững vàng.";
    } else if (accuracy >= 0.7) {
      performanceEvaluationVi = "Kết quả rất tốt! Hãy tiếp tục duy trì để củng cố các câu còn phân vân.";
    } else {
      performanceEvaluationVi = "Đã ghi nhận các chủ điểm cần cải thiện vào lịch ôn tập ngắt quãng (SRS).";
    }

    return {
      sessionId: session.id,
      gameId: session.gameId,
      gameTitleVi,
      languageCode: session.languageCode,
      targetLevel: session.targetLevel,
      finalScore: session.score,
      totalXpAwarded: awardedXp,
      correctCount,
      totalCount,
      accuracyPercentage: Math.round(accuracy * 100),
      maxStreak: session.maxStreak,
      durationSeconds,
      weakTopics,
      recommendedReviewIds: session.answers.filter((a) => !a.isCorrect).map((a) => a.questionId),
      unlockedAchievements,
      performanceEvaluationVi,
    };
  }

  /**
   * Connects incorrect answers with the SRS Spaced Repetition queue.
   */
  private async registerMistakeToSrs(userId: string, question: GameQuestion): Promise<void> {
    try {
      // Find matching vocabulary item if applicable
      const vocab = await repository.getVocabulary({ language: question.language });
      const match = vocab.find(
        (v) =>
          v.id === question.questionId ||
          v.word.toLowerCase() === question.prompt.toLowerCase() ||
          v.translationVi.toLowerCase() === String(question.expectedAnswer).toLowerCase()
      );
      if (match) {
        // Schedule review with rating "again" to reinforce memory retention
        await repository.recordSrsReview(userId, match.id, "again");
      }
    } catch {
      // Non-fatal if SRS item not in standard vocabulary database
    }
  }

  /**
   * Retrieves player's completed sessions history.
   */
  getUserHistory(userId: string, limit = 20): GameSession[] {
    return Array.from(this.sessions.values())
      .filter((s) => s.userId === userId && s.status === "completed")
      .sort((a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime())
      .slice(0, limit);
  }

  /**
   * Aggregates telemetry and statistics for student dashboard & AI recommendations.
   */
  getUserStatistics(userId: string, language?: LanguageCode) {
    const userSessions = Array.from(this.sessions.values()).filter(
      (s) => s.userId === userId && s.status === "completed" && (!language || s.languageCode === language)
    );

    const totalGames = userSessions.length;
    const totalScore = userSessions.reduce((sum, s) => sum + s.score, 0);
    const totalXp = userSessions.reduce((sum, s) => sum + s.totalXpAwarded, 0);
    const totalCorrect = userSessions.reduce(
      (sum, s) => sum + s.answers.filter((a) => a.isCorrect).length,
      0
    );
    const totalQuestions = userSessions.reduce((sum, s) => sum + s.totalQuestions, 0);
    const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const bestStreak = userSessions.reduce((max, s) => Math.max(max, s.maxStreak), 0);

    return {
      totalGames,
      totalScore,
      totalXp,
      overallAccuracy,
      bestStreak,
      recentSessions: userSessions.slice(0, 5),
    };
  }
}

export const gameSessionService = new GameSessionService();
