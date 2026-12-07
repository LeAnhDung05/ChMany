import crypto from "crypto";
import { gameRegistry } from "./game-registry";
import { gameQuestionService } from "./game-question-service";
import { gameScoringService } from "./game-scoring-service";
import { gameRewardService } from "./game-reward-service";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  GameSession,
  GameQuestion,
  GameAnswerRecord,
  GameEvaluationResult,
  GameSessionSummary,
  GameDifficulty,
} from "@/types/gamezone";
import { LanguageCode } from "@/types";

interface PersistedSessionPayload {
  questions: GameQuestion[];
  answers: GameAnswerRecord[];
  currentQuestionHintsUsed: number;
}

function sanitizeSessionQuestions(session: GameSession): GameSession {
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

function mapRowToSession(row: Record<string, unknown>): {
  session: GameSession;
  currentQuestionHintsUsed: number;
} {
  const payload = (row.session_payload ?? {}) as Partial<PersistedSessionPayload>;
  const session: GameSession = {
    id: String(row.id),
    userId: String(row.user_id),
    gameId: String(row.game_id),
    languageCode: (row.language_code === "zh" ? "zh" : "de") as LanguageCode,
    frameworkId: row.framework_id ? String(row.framework_id) : undefined,
    targetLevel: String(row.target_level ?? "A1"),
    difficulty: (row.difficulty as GameDifficulty) || "adaptive",
    status: (row.status as GameSession["status"]) || "active",
    totalQuestions: Number(row.total_questions ?? 0),
    currentQuestionIndex: Number(row.current_question_index ?? 0),
    score: Number(row.score ?? 0),
    totalXpAwarded: Number(row.total_xp_awarded ?? 0),
    accuracyRate: Number(row.accuracy_rate ?? 0),
    streakCount: Number(row.streak_count ?? 0),
    maxStreak: Number(row.max_streak ?? 0),
    hintsUsed: Number(row.hints_used ?? 0),
    timeSpentSeconds: Number(row.time_spent_seconds ?? 0),
    questions: Array.isArray(payload.questions) ? payload.questions : [],
    answers: Array.isArray(payload.answers) ? payload.answers : [],
    startedAt: String(row.started_at ?? new Date().toISOString()),
    lastSavedAt: String(row.last_saved_at ?? new Date().toISOString()),
    completedAt: row.completed_at ? String(row.completed_at) : undefined,
  };

  return {
    session,
    currentQuestionHintsUsed: Number(payload.currentQuestionHintsUsed ?? 0),
  };
}

export class GameSessionService {
  private sessions: Map<string, GameSession> = new Map();
  private currentQuestionHintCounts: Map<string, number> = new Map();

  private useSupabasePersistence(): boolean {
    return !shouldUseInMemoryRepository() && isSupabaseConfigured();
  }

  /**
   * Uses service_role for server-authoritative game_sessions/game_results writes & reads
   * (after API routes have verified authUser.id), so session_payload answers stay locked
   * away from direct PostgREST access.
   */
  private getDbClient() {
    return process.env.NODE_ENV !== "test" && hasAdminSecretConfigured()
      ? createAdminClient()
      : createClient();
  }

  private async saveSessionToDb(session: GameSession, currentQuestionHintsUsed: number): Promise<void> {
    if (!this.useSupabasePersistence()) return;
    const supabase = this.getDbClient();
    const payload: PersistedSessionPayload = {
      questions: session.questions,
      answers: session.answers,
      currentQuestionHintsUsed,
    };

    const { error } = await supabase.from("game_sessions").upsert(
      {
        id: session.id,
        user_id: session.userId,
        game_id: session.gameId,
        language_code: session.languageCode,
        framework_id: session.frameworkId ?? (session.languageCode === "de" ? "cefr" : "hsk_legacy"),
        target_level: session.targetLevel,
        difficulty: session.difficulty,
        status: session.status,
        total_questions: session.totalQuestions,
        current_question_index: session.currentQuestionIndex,
        score: session.score,
        total_xp_awarded: session.totalXpAwarded,
        accuracy_rate: session.accuracyRate,
        streak_count: session.streakCount,
        max_streak: session.maxStreak,
        hints_used: session.hintsUsed,
        time_spent_seconds: session.timeSpentSeconds,
        started_at: session.startedAt,
        last_saved_at: session.lastSavedAt,
        completed_at: session.completedAt ?? null,
        session_payload: payload,
      },
      { onConflict: "id" }
    );

    if (error) {
      throw new Error(error.message || "Không thể lưu phiên chơi vào cơ sở dữ liệu.");
    }
  }

  private async loadSessionFromDb(sessionId: string): Promise<{
    session: GameSession;
    currentQuestionHintsUsed: number;
  } | null> {
    if (!this.useSupabasePersistence()) return null;
    const supabase = this.getDbClient();
    const { data, error } = await supabase
      .from("game_sessions")
      .select("*")
      .eq("id", sessionId)
      .maybeSingle();

    if (error || !data) return null;
    return mapRowToSession(data as Record<string, unknown>);
  }

  private async saveResultToDb(session: GameSession, summary: GameSessionSummary): Promise<void> {
    if (!this.useSupabasePersistence()) return;
    try {
      const supabase = this.getDbClient();
      await supabase.from("game_results").upsert(
        {
          session_id: session.id,
          user_id: session.userId,
          game_id: session.gameId,
          language_code: session.languageCode,
          target_level: session.targetLevel,
          final_score: summary.finalScore,
          xp_awarded: summary.totalXpAwarded,
          correct_count: summary.correctCount,
          total_count: summary.totalCount,
          accuracy_percentage: summary.accuracyPercentage,
          max_streak: summary.maxStreak,
          duration_seconds: summary.durationSeconds,
          weak_topics: summary.weakTopics,
          recommended_review_ids: summary.recommendedReviewIds,
        },
        { onConflict: "session_id" }
      );
    } catch {
      // Non-fatal if game_results table hasn't been migrated yet; game_sessions already stores completion
    }
  }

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
      level = language === "zh" ? "HSK 1" : "A1",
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

    const sessionId = this.useSupabasePersistence()
      ? crypto.randomUUID()
      : `gs_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const nowIso = new Date().toISOString();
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
      startedAt: nowIso,
      lastSavedAt: nowIso,
    };

    if (this.useSupabasePersistence()) {
      await this.saveSessionToDb(newSession, 0);
    } else {
      this.sessions.set(sessionId, newSession);
      this.currentQuestionHintCounts.set(sessionId, 0);
    }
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

  async requestHintAsync(
    sessionId: string,
    questionId: string
  ): Promise<{ hintVi: string; hintsUsed: number }> {
    if (!this.useSupabasePersistence()) {
      return this.requestHint(sessionId, questionId);
    }

    const loaded = await this.loadSessionFromDb(sessionId);
    if (!loaded) {
      throw new Error("Phiên chơi không tồn tại.");
    }

    const { session, currentQuestionHintsUsed } = loaded;
    const currentQuestion = session.questions[session.currentQuestionIndex];
    if (session.status !== "active" || currentQuestion?.id !== questionId) {
      throw new Error("Câu hỏi hiện tại không tồn tại.");
    }
    if (!currentQuestion.hintVi) {
      throw new Error("Câu hỏi này chưa có gợi ý.");
    }
    if (currentQuestionHintsUsed >= 1) {
      throw new Error("Gợi ý cho câu hỏi này đã được sử dụng.");
    }

    const nextHints = currentQuestionHintsUsed + 1;
    session.lastSavedAt = new Date().toISOString();
    await this.saveSessionToDb(session, nextHints);
    return { hintVi: currentQuestion.hintVi, hintsUsed: nextHints };
  }

  /**
   * Synchronous retrieval for in-memory / test sessions.
   */
  getSession(sessionId: string, sanitizeForClient = false): GameSession | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;
    return sanitizeForClient ? sanitizeSessionQuestions(session) : session;
  }

  /**
   * Async retrieval supporting Supabase PostgreSQL persistence in production.
   */
  async getSessionAsync(sessionId: string, sanitizeForClient = false): Promise<GameSession | null> {
    if (!this.useSupabasePersistence()) {
      return this.getSession(sessionId, sanitizeForClient);
    }
    const loaded = await this.loadSessionFromDb(sessionId);
    if (!loaded) return null;
    return sanitizeForClient ? sanitizeSessionQuestions(loaded.session) : loaded.session;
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

    let session: GameSession | undefined;
    let hintsUsed = 0;

    if (this.useSupabasePersistence()) {
      const loaded = await this.loadSessionFromDb(sessionId);
      if (loaded) {
        session = loaded.session;
        hintsUsed = loaded.currentQuestionHintsUsed;
      }
    } else {
      session = this.sessions.get(sessionId);
      hintsUsed = this.currentQuestionHintCounts.get(sessionId) ?? 0;
    }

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

    if (!evalResult.isCorrect) {
      await this.registerMistakeToSrs(session.userId, currentQ);
    }

    // 3. Advance to next question or complete
    session.currentQuestionIndex += 1;
    if (!this.useSupabasePersistence()) {
      this.currentQuestionHintCounts.set(sessionId, 0);
    }

    let summary: GameSessionSummary | undefined;
    if (session.currentQuestionIndex >= session.totalQuestions) {
      session.status = "completed";
      session.completedAt = new Date().toISOString();
      summary = await this.finalizeSession(session);
      evalResult.isSessionCompleted = true;
    } else {
      evalResult.nextQuestionIndex = session.currentQuestionIndex;
    }

    if (this.useSupabasePersistence()) {
      await this.saveSessionToDb(session, 0);
      if (summary) {
        await this.saveResultToDb(session, summary);
      }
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
      const vocab = await repository.getVocabulary({ language: question.language });
      const match = vocab.find(
        (v) =>
          v.id === question.questionId ||
          v.word.toLowerCase() === question.prompt.toLowerCase() ||
          v.translationVi.toLowerCase() === String(question.expectedAnswer).toLowerCase()
      );
      if (match) {
        await repository.recordSrsReview(userId, match.id, "again");
      }
    } catch {
      // Non-fatal if SRS item not in standard vocabulary database
    }
  }

  /**
   * Retrieves player's completed sessions history (in-memory / test mode).
   */
  getUserHistory(userId: string, limit = 20): GameSession[] {
    return Array.from(this.sessions.values())
      .filter((s) => s.userId === userId && s.status === "completed")
      .sort((a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime())
      .slice(0, limit);
  }

  /**
   * Async completed sessions history from Supabase PostgreSQL.
   */
  async getUserHistoryAsync(userId: string, limit = 20): Promise<GameSession[]> {
    if (!this.useSupabasePersistence()) {
      return this.getUserHistory(userId, limit);
    }
    const supabase = this.getDbClient();
    const { data, error } = await supabase
      .from("game_sessions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data.map((row) => mapRowToSession(row as Record<string, unknown>).session);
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
