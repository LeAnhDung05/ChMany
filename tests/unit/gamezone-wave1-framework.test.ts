import { describe, expect, it } from "vitest";
import { GameQuestionService } from "@/services/gamezone/game-question-service";
import { gameSessionService } from "@/services/gamezone/game-session-service";

describe("GameZone Wave 1 content isolation", () => {
  const questions = new GameQuestionService();

  it("selects Word Master vocabulary from one requested Chinese framework and level", async () => {
    const hskQuestions = await questions.generateQuestionsForGame({
      gameId: "word-master", language: "zh", frameworkId: "hsk_3_0", level: "1", count: 11,
    });
    const tocflQuestions = await questions.generateQuestionsForGame({
      gameId: "word-master", language: "zh", frameworkId: "tocfl", level: "1", count: 10,
    });

    expect(hskQuestions.length).toBe(11);
    expect(tocflQuestions.length).toBe(10);
    expect(hskQuestions.every((question) => question.questionId.startsWith("55000000"))).toBe(true);
    expect(tocflQuestions.every((question) => question.questionId.startsWith("55000000"))).toBe(true);
    expect(hskQuestions.map((question) => `${question.prompt} ${question.promptVi}`).join(" ")).toContain("名字");
    expect(tocflQuestions.map((question) => `${question.prompt} ${question.promptVi}`).join(" ")).toContain("爷爷");
  });

  it("builds Sentence Builder and Listening Detective from the selected course lessons", async () => {
    const sentenceQuestions = await questions.generateQuestionsForGame({
      gameId: "sentence-builder", language: "zh", frameworkId: "hsk_3_0", level: "1", count: 3,
    });
    const listeningQuestions = await questions.generateQuestionsForGame({
      gameId: "listening-detective", language: "zh", frameworkId: "tocfl", level: "1", count: 5,
    });

    expect(sentenceQuestions.length).toBe(3);
    expect(sentenceQuestions.every((question) => question.questionType === "sentence_order" && question.expectedAnswer)).toBe(true);
    expect(listeningQuestions).toHaveLength(3);
    expect(listeningQuestions.every((question) => question.questionType === "listening_detect" && question.transcriptOriginal)).toBe(true);
    expect(listeningQuestions.every((question) => question.questionId.startsWith("77000000"))).toBe(true);
  });

  it("creates a game session with the selected framework and hides current answers", async () => {
    const session = await gameSessionService.createSession({
      userId: "wave1-game-test-user",
      gameId: "word-master",
      language: "zh",
      frameworkId: "hsk_3_0",
      level: "1",
      questionCount: 3,
    });
    const sanitized = gameSessionService.getSession(session.id, true);

    expect(session.frameworkId).toBe("hsk_3_0");
    expect(session.questions.every((question) => question.questionId.startsWith("55000000"))).toBe(true);
    expect(sanitized?.questions[0].expectedAnswer).toBe("");
  });

  it("completes and records a Wave 1 TOCFL game round with score and XP", async () => {
    const userId = "wave1-tocfl-game-session-test-user";
    const session = await gameSessionService.createSession({
      userId,
      gameId: "word-master",
      language: "zh",
      frameworkId: "tocfl",
      level: "1",
      questionCount: 3,
    });
    let completion: Awaited<ReturnType<typeof gameSessionService.submitAnswer>> | undefined;

    for (const question of session.questions) {
      completion = await gameSessionService.submitAnswer({
        sessionId: session.id,
        questionId: question.id,
        studentAnswer: question.expectedAnswer,
      });
    }

    expect(completion?.updatedSession.status).toBe("completed");
    expect(completion?.summary?.totalCount).toBe(3);
    expect(completion?.summary?.accuracyPercentage).toBe(100);
    expect(completion?.summary?.totalXpAwarded).toBeGreaterThan(0);
    expect(gameSessionService.getUserHistory(userId).some((saved) => saved.id === session.id)).toBe(true);
  });
});
