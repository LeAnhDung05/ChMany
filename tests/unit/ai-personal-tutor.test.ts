import { describe, it, expect } from "vitest";
import { aiPersonalTutorService } from "@/services/ai/ai-personal-tutor";

describe("AI Personal Tutor Service (Step 7)", () => {
  it("explains German grammar in Vietnamese with grounded citations", async () => {
    const res = await aiPersonalTutorService.chatWithTutor({
      language: "de",
      currentLevel: "A1",
      userQuery: "Giải thích quán từ der die das trong tiếng Đức và cho ví dụ",
    });

    expect(res).toBeDefined();
    expect(res.reply.length).toBeGreaterThan(50);
    // Should mention German articles and Vietnamese explanation
    expect(res.reply).toMatch(/der|die|das|giống|quán từ/i);
    expect(res.citations.length).toBeGreaterThan(0);
    expect(res.suggestedFollowUps.length).toBeGreaterThan(0);
  });

  it("explains Chinese grammar in Vietnamese with grounded citations", async () => {
    const res = await aiPersonalTutorService.chatWithTutor({
      language: "zh",
      currentLevel: "HSK 1",
      userQuery: "Cách dùng cấu trúc câu chữ 是 trong tiếng Trung",
    });

    expect(res).toBeDefined();
    expect(res.reply.length).toBeGreaterThan(50);
    expect(res.reply).toMatch(/是|phán đoán|chủ ngữ|tiếng Trung/i);
    expect(res.citations.length).toBeGreaterThan(0);
  });

  it("provides vocabulary explanations and usage in Vietnamese", async () => {
    const res = await aiPersonalTutorService.chatWithTutor({
      language: "de",
      currentLevel: "A1",
      userQuery: "Từ vựng Tisch nghĩa là gì và thuộc giống nào?",
    });

    expect(res).toBeDefined();
    expect(res.reply).toMatch(/Tisch|cái bàn|der/i);
    expect(res.citations.some((c) => c.title.toLowerCase().includes("tisch"))).toBe(true);
  });

  it("identifies grammatical errors in German sentences and provides pedagogical suggestions", async () => {
    const res = await aiPersonalTutorService.correctSentence({
      language: "de",
      level: "A1",
      sentence: "Ich will lernen Deutsch",
    });

    expect(res.isCorrect).toBe(false);
    expect(res.suggested).toContain("Deutsch lernen");
    expect(res.detailedAnalysisVi).toContain("Modalverb");
    expect(res.ruleCitations.length).toBeGreaterThan(0);
  });

  it("identifies word usage errors in Chinese sentences and provides natural suggestions", async () => {
    const res = await aiPersonalTutorService.correctSentence({
      language: "zh",
      level: "HSK 1",
      sentence: "我很喜欢看很多书",
    });

    expect(res.isCorrect).toBe(false);
    expect(res.suggested).toContain("非常");
    expect(res.detailedAnalysisVi).toMatch(/phó từ|mức độ/i);
  });

  it("flags mixed German-Vietnamese sentences instead of falsely approving them", async () => {
    const res = await aiPersonalTutorService.correctSentence({
      language: "de",
      level: "A1",
      sentence: "Guten Tag, ich heiße Nam và tôi học tiếng Đức.",
    });

    expect(res.isCorrect).toBe(false);
    expect(res.detailedAnalysisVi).toContain("tiếng Việt");
  });

  it("confirms valid German sentences without false positives", async () => {
    const res = await aiPersonalTutorService.correctSentence({
      language: "de",
      level: "A1",
      sentence: "Guten Tag, ich heiße Nam und ich lerne Deutsch.",
    });

    expect(res.isCorrect).toBe(true);
    expect(res.detailedAnalysisVi).toContain("chính xác");
  });

  it("confirms correct Chinese sentences without false positives", async () => {
    const res = await aiPersonalTutorService.correctSentence({
      language: "zh",
      level: "HSK 1",
      sentence: "他是老师吗？",
    });

    expect(res.isCorrect).toBe(true);
    expect(res.detailedAnalysisVi).toContain("chính xác");
  });
});

