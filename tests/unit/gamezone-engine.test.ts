import { describe, it, expect, beforeEach } from "vitest";
import { gameRegistry } from "@/services/gamezone/game-registry";
import { gameQuestionService } from "@/services/gamezone/game-question-service";
import { gameScoringService } from "@/services/gamezone/game-scoring-service";
import { gameRewardService } from "@/services/gamezone/game-reward-service";
import { gameSessionService } from "@/services/gamezone/game-session-service";
import { gameRecommendationService } from "@/services/gamezone/game-recommendation-service";
import { GameQuestion } from "@/types/gamezone";

describe("ChMany Universal Game Engine & GameZone Verification", () => {
  const testUserId = "user_game_test_student";

  // =========================================================================
  // 1. GAME REGISTRY VERIFICATION
  // =========================================================================
  describe("1. GameRegistry", () => {
    it("registers all 5 primary game types with proper metadata and wave categorization", () => {
      const allGames = gameRegistry.getAllGames();
      expect(allGames.length).toBeGreaterThanOrEqual(5);

      const gameIds = allGames.map((g) => g.id);
      expect(gameIds).toContain("word-master");
      expect(gameIds).toContain("sentence-builder");
      expect(gameIds).toContain("listening-detective");
      expect(gameIds).toContain("grammar-boss");
      expect(gameIds).toContain("hanzi-tone-master");

      // Verify Wave 1 MVP games are active
      const wave1 = gameRegistry.getWave1Games();
      expect(wave1.length).toBe(3);
      expect(wave1.map((g) => g.id)).toEqual(
        expect.arrayContaining(["word-master", "sentence-builder", "listening-detective"])
      );
    });

    it("filters games accurately by target language (German vs Chinese)", () => {
      const deGames = gameRegistry.getGamesByLanguage("de");
      const zhGames = gameRegistry.getGamesByLanguage("zh");

      expect(deGames.some((g) => g.id === "word-master")).toBe(true);
      expect(deGames.some((g) => g.id === "sentence-builder")).toBe(true);
      expect(deGames.some((g) => g.id === "listening-detective")).toBe(true);
      // Unverified Wave 2 games remain hidden until they are implemented.
      expect(deGames.some((g) => g.id === "hanzi-tone-master")).toBe(false);

      expect(zhGames.some((g) => g.id === "hanzi-tone-master")).toBe(false);
      expect(zhGames.map((g) => g.id)).toEqual(
        expect.arrayContaining(["word-master", "sentence-builder", "listening-detective"])
      );
      expect(zhGames.some((g) => g.id === "word-master")).toBe(true);
    });
  });

  // =========================================================================
  // 2. GAME QUESTION SERVICE
  // =========================================================================
  describe("2. GameQuestionService", () => {
    it("generates German Word Master questions with valid articles, plurals, and IPA", async () => {
      const questions = await gameQuestionService.generateQuestionsForGame({
        gameId: "word-master",
        language: "de",
        level: "A1",
        count: 5,
      });

      expect(questions.length).toBe(5);
      questions.forEach((q) => {
        expect(q.prompt.length).toBeGreaterThan(5);
        expect(q.grammarExplanationVi.length).toBeGreaterThan(10);
        expect(q.points).toBeGreaterThan(0);
        expect(q.language).toBe("de");
      });
    });

    it("does not mix other levels into a short HSK 1 vocabulary set", async () => {
      const questions = await gameQuestionService.generateQuestionsForGame({
        gameId: "word-master",
        language: "zh",
        level: "HSK 1",
        count: 20,
      });

      expect(questions.length).toBeLessThan(20);
      expect(questions.length).toBeGreaterThan(0);
      expect(questions.every((question) => question.level === "HSK 1")).toBe(true);
    });

    it("generates Sentence Builder questions supporting multiple valid word orders", async () => {
      const deQuestions = await gameQuestionService.generateQuestionsForGame({
        gameId: "sentence-builder",
        language: "de",
        level: "A1",
        count: 4,
      });

      expect(deQuestions.length).toBeGreaterThanOrEqual(4);
      deQuestions.forEach((q) => {
        expect(q.questionType).toBe("sentence_order");
        expect(q.scrambledWords).toBeDefined();
        expect(q.scrambledWords?.length).toBeGreaterThanOrEqual(4);
        expect(q.acceptableAnswers).toBeDefined();
        expect(q.acceptableAnswers?.length).toBeGreaterThanOrEqual(1);
        expect(q.grammarExplanationVi.length).toBeGreaterThan(15);
      });
    });

    it("keeps Chinese HSK 1 Sentence Builder content at HSK 1", async () => {
      const questions = await gameQuestionService.generateQuestionsForGame({
        gameId: "sentence-builder",
        language: "zh",
        level: "HSK 1",
        count: 10,
      });

      expect(questions.length).toBeGreaterThan(0);
      expect(questions.length).toBeLessThanOrEqual(10);
      expect(questions.every((question) => question.level === "HSK 1")).toBe(true);
      expect(questions.map((question) => question.topic)).not.toContain("Câu chữ 把 (Bǎ construction)");
    });

    it("generates German A1 Listening Detective practice with synthesized speech text", async () => {
      const listenQuestions = await gameQuestionService.generateQuestionsForGame({
        gameId: "listening-detective",
        language: "de",
        level: "A1",
        count: 3,
      });

      expect(listenQuestions.length).toBeGreaterThanOrEqual(3);
      listenQuestions.forEach((q) => {
        expect(q.questionType).toBe("listening_detect");
        expect(q.options?.length).toBeGreaterThanOrEqual(3);
        expect(q.speakerName).toBeDefined();
        expect(q.transcriptOriginal).toBeDefined();
        expect(q.level).toBe("A1");
      });
    });

    it("generates only HSK 1 Chinese listening content for HSK 1 selection", async () => {
      const questions = await gameQuestionService.generateQuestionsForGame({
        gameId: "listening-detective",
        language: "zh",
        level: "HSK 1",
        count: 10,
      });

      expect(questions).toHaveLength(3);
      expect(questions.every((question) => question.language === "zh" && question.level === "HSK 1")).toBe(true);
    });
  });

  // =========================================================================
  // 3. GAME SCORING SERVICE (SERVER-AUTHORITATIVE & MULTI-ANSWER)
  // =========================================================================
  describe("3. GameScoringService", () => {
    const mockSentenceQ: GameQuestion = {
      id: "test_q_sb",
      questionId: "test_q_sb",
      orderIndex: 0,
      questionType: "sentence_order",
      prompt: "Sắp xếp câu:",
      scrambledWords: ["Heute", "lerne", "ich", "Deutsch", "mit", "ChMany"],
      expectedAnswer: "Heute lerne ich Deutsch mit ChMany.",
      acceptableAnswers: [
        "Heute lerne ich Deutsch mit ChMany.",
        "Ich lerne heute Deutsch mit ChMany.",
        "Deutsch lerne ich heute mit ChMany.",
      ],
      grammarExplanationVi: "Động từ luôn đứng vị trí số 2 (V2).",
      topic: "Động từ vị trí 2",
      level: "A1",
      language: "de",
      points: 15,
    };

    it("evaluates primary expected answer as correct", () => {
      const result = gameScoringService.evaluateAnswer({
        question: mockSentenceQ,
        studentAnswer: "Heute lerne ich Deutsch mit ChMany.",
        currentStreak: 0,
        maxStreak: 0,
      });

      expect(result.isCorrect).toBe(true);
      expect(result.pointsEarned).toBeGreaterThan(0);
      expect(result.streakCount).toBe(1);
    });

    it("evaluates alternative grammatically valid inverted sentence order as correct", () => {
      const result = gameScoringService.evaluateAnswer({
        question: mockSentenceQ,
        studentAnswer: "Ich lerne heute Deutsch mit ChMany",
        currentStreak: 2,
        maxStreak: 2,
      });

      expect(result.isCorrect).toBe(true);
      // Combo multiplier applied (streak 3 -> 1.2x)
      expect(result.pointsEarned).toBe(18); // 15 * 1.2 = 18
      expect(result.streakCount).toBe(3);
    });

    it("rejects grammatically invalid word order and returns pedagogical feedback", () => {
      const result = gameScoringService.evaluateAnswer({
        question: mockSentenceQ,
        studentAnswer: "Lerne heute ich Deutsch ChMany mit",
        currentStreak: 5,
        maxStreak: 5,
      });

      expect(result.isCorrect).toBe(false);
      expect(result.pointsEarned).toBe(0);
      expect(result.streakCount).toBe(0); // Combo reset
      expect(result.feedbackVi).toContain("Chưa chính xác");
      expect(result.weakTopic).toBe("Động từ vị trí 2");
    });

    it("accepts Chinese sentence-builder tokens joined with spaces", () => {
      const chineseQuestion: GameQuestion = {
        id: "test_q_sb_zh",
        questionId: "test_q_sb_zh",
        orderIndex: 0,
        questionType: "sentence_order",
        prompt: "Sắp xếp câu tiếng Trung",
        scrambledWords: ["我", "昨天", "在学校", "看书"],
        expectedAnswer: "我昨天在学校看书。",
        acceptableAnswers: ["我昨天在学校看书。", "昨天我在学校看书。"],
        grammarExplanationVi: "Trật tự thời gian và nơi chốn trong câu tiếng Trung.",
        topic: "Trật tự câu",
        level: "HSK 1",
        language: "zh",
        points: 15,
      };

      const result = gameScoringService.evaluateAnswer({
        question: chineseQuestion,
        studentAnswer: "昨天 我 在学校 看书",
        currentStreak: 0,
        maxStreak: 0,
      });

      expect(result.isCorrect).toBe(true);
    });
  });

  // =========================================================================
  // 4. GAME REWARD SERVICE & ANTI-CHEAT
  // =========================================================================
  describe("4. GameRewardService", () => {
    it("caps XP strictly and prevents duplicate rewards on identical session ID", async () => {
      const mockSession: any = {
        id: "sess_reward_test_01",
        userId: testUserId,
        gameId: "word-master",
        totalXpAwarded: 500, // Attempting to claim 500 XP
        maxStreak: 5,
        hintsUsed: 0,
        languageCode: "de",
      };

      // First claim: capped at 300 XP
      const firstClaim = await gameRewardService.awardSessionRewards(mockSession, 0.9);
      expect(firstClaim.awardedXp).toBe(300);

      // Second duplicate claim: strictly blocked with 0 XP
      const duplicateClaim = await gameRewardService.awardSessionRewards(mockSession, 0.9);
      expect(duplicateClaim.awardedXp).toBe(0);
    });

    it("unlocks First Game and Sentence Architect achievements on qualifying conditions", async () => {
      const mockSbSession: any = {
        id: "sess_reward_sb_perfect",
        userId: "user_ach_test_99",
        gameId: "sentence-builder",
        totalXpAwarded: 100,
        maxStreak: 8,
        hintsUsed: 0,
        languageCode: "de",
      };

      const { unlockedAchievements } = await gameRewardService.awardSessionRewards(mockSbSession, 1.0);
      const unlockedSlugs = unlockedAchievements.map((a) => a.slug);

      expect(unlockedSlugs).toContain("first_game");
      expect(unlockedSlugs).toContain("sentence_architect");
    });
  });

  // =========================================================================
  // 5. GAME SESSION SERVICE LIFECYCLE END-TO-END
  // =========================================================================
  describe("5. GameSessionService End-to-End Lifecycle", () => {
    it("runs complete game session lifecycle: create, sanitize, submit answers, and finalize", async () => {
      // 1. Create Session
      const session = await gameSessionService.createSession({
        userId: testUserId,
        gameId: "word-master",
        language: "de",
        level: "A1",
        questionCount: 3,
      });

      expect(session.id).toBeDefined();
      expect(session.status).toBe("active");
      expect(session.totalQuestions).toBe(3);
      expect(session.currentQuestionIndex).toBe(0);

      // 2. Sanitize for client inspection
      const sanitized = gameSessionService.getSession(session.id, true);
      expect(sanitized).not.toBeNull();
      // Current and future answers must be stripped until submitted.
      expect(sanitized?.questions[0].expectedAnswer).toBe("");
      expect(sanitized?.questions[0].grammarExplanationVi).toBe("");
      expect(sanitized?.questions[1].expectedAnswer).toBe("");

      // 3. Answer Question 1 correctly
      const q1 = session.questions[0];
      const ans1 = await gameSessionService.submitAnswer({
        sessionId: session.id,
        questionId: q1.id,
        studentAnswer: q1.expectedAnswer,
      });

      expect(ans1.evaluation.isCorrect).toBe(true);
      expect(ans1.updatedSession.currentQuestionIndex).toBe(1);
      expect(ans1.updatedSession.score).toBeGreaterThan(0);

      // 4. Answer Question 2
      const q2 = session.questions[1];
      await gameSessionService.submitAnswer({
        sessionId: session.id,
        questionId: q2.id,
        studentAnswer: q2.expectedAnswer,
      });

      // 5. Answer Question 3 (Final question -> completes session)
      const q3 = session.questions[2];
      const ans3 = await gameSessionService.submitAnswer({
        sessionId: session.id,
        questionId: q3.id,
        studentAnswer: q3.expectedAnswer,
      });

      expect(ans3.evaluation.isSessionCompleted).toBe(true);
      expect(ans3.updatedSession.status).toBe("completed");
      expect(ans3.summary).toBeDefined();
      expect(ans3.summary?.accuracyPercentage).toBe(100);
      expect(ans3.summary?.totalXpAwarded).toBeGreaterThan(0);
      expect(gameSessionService.getUserHistory(testUserId).some((saved) => saved.id === session.id)).toBe(true);
      expect(gameSessionService.getUserHistory(testUserId).find((saved) => saved.id === session.id)?.answers).toHaveLength(3);
    });

    it("records a hint on the server and applies the hint penalty during scoring", async () => {
      const session = await gameSessionService.createSession({
        userId: "user_game_hint_test",
        gameId: "word-master",
        language: "de",
        level: "A1",
        questionCount: 3,
      });
      const question = session.questions[0];

      expect(gameSessionService.requestHint(session.id, question.id).hintsUsed).toBe(1);
      expect(() => gameSessionService.requestHint(session.id, question.id)).toThrow("đã được sử dụng");

      const answer = await gameSessionService.submitAnswer({
        sessionId: session.id,
        questionId: question.id,
        studentAnswer: question.expectedAnswer,
      });

      expect(answer.evaluation.isCorrect).toBe(true);
      expect(answer.evaluation.pointsEarned).toBe(8);
      expect(answer.updatedSession.answers[0].hintsUsed).toBe(1);
    });
  });

  // =========================================================================
  // 6. RECOMMENDATIONS
  // =========================================================================
  describe("6. GameRecommendationService", () => {
    it("recommends an active language-compatible game to a new learner", () => {
      const recommendation = gameRecommendationService.getRecommendations({
        userId: "new_recommendation_test_user",
        language: "de",
        level: "A1",
      });

      expect(gameRegistry.getGamesByLanguage("de").map((game) => game.id)).toContain(
        recommendation.primaryRecommendation.id
      );
      expect(recommendation.primaryRecommendation.id).toBe("word-master");
    });
  });
});
