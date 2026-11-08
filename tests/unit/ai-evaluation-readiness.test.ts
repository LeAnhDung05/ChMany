import { afterEach, describe, expect, it } from "vitest";
import { aiService } from "@/services/ai/ai-service";

const originalGeminiKey = process.env.GEMINI_API_KEY;

afterEach(() => {
  if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = originalGeminiKey;
});

describe("AI evaluation readiness", () => {
  it("does not invent writing scores when no provider is configured", async () => {
    delete process.env.GEMINI_API_KEY;
    expect(aiService.getProviderStatus().isConfigured).toBe(false);
    await expect(aiService.evaluateWriting({
      language: "de",
      targetLevel: "A1",
      prompt: "Schreibe eine kurze Nachricht.",
      studentContent: "Hallo, ich bin Lea.",
    })).rejects.toThrow("Đánh giá bài viết hiện chưa khả dụng");
  });

  it("does not return fabricated speech transcripts or scores", async () => {
    await expect(aiService.evaluateSpeaking({
      language: "zh",
      targetLevel: "HSK 1",
      prompt: "自我介绍",
      audioDurationSeconds: 30,
    })).rejects.toThrow("Đánh giá bài nói hiện chưa khả dụng");
  });
});
