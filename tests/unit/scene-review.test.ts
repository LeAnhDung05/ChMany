import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  isPublicTrialTtsDialogue,
  isPublicTrialTtsPhrase,
  sceneFor,
  sceneReviewDate,
} from "@/lib/learning/scenes";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";

describe("Speaking scenes", () => {
  it("keeps the first three scenarios separate and supports traditional characters", () => {
    for (const language of ["de", "zh"] as const) {
      const steps = getBeginnerSteps(language);
      for (const step of steps.slice(0, 3)) {
        const scene = sceneFor(language, step.id);
        expect(scene?.language).toBe(language);
        expect(scene?.options[0]).not.toEqual(scene?.options[1]);
        expect(sceneFor(language === "de" ? "zh" : "de", step.id)).toBeUndefined();
      }
    }
    expect(sceneFor("zh", "lesson_zh_pinyin", true)?.question).toBe("你叫什麼名字？");
    expect(sceneFor("de", "lesson_de_hello")?.answer).toContain("heiße");
  });
  it("offers recall the next local day, then after three and seven days", () => {
    const now = new Date("2026-12-31T17:01:00Z");
    expect([0, 1, 2, 3].map(n => sceneReviewDate(n, now))).toEqual(["2027-01-02","2027-01-04","2027-01-08","2027-01-08"]);
  });
});

import { useSceneReviewStore, dueScene } from "@/stores/scene-review-store";
import { vi } from "vitest";
import { stepMinutes } from "@/lib/learning-loop/duration";

it("a hint resets spacing and no session belongs to a different user or language", () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2026-12-01T09:30:00Z"));
    const scene = sceneFor("de","lesson_de_hello")!;
    const store = useSceneReviewStore.getState;
    expect(store().practice("user-a", scene, false)).toBe(true);
    expect(dueScene(store(),"user-a","de")).toBeUndefined();
    vi.advanceTimersByTime(86400000);
    expect(dueScene(store(),"user-a","de")).toBe(scene.id);
    expect(dueScene(store(),"user-a","zh")).toBeUndefined();
    expect(dueScene(store(),"user-b","de")).toBeUndefined();
    store().practice("user-a", scene, true);
    vi.advanceTimersByTime(86400000 * 2);
    expect(dueScene(store(),"user-a","de")).toBeUndefined();
    vi.advanceTimersByTime(86400000);
    expect(dueScene(store(),"user-a","de")).toBe(scene.id);
    store().practice("user-a", scene, false);
    vi.advanceTimersByTime(86400000);
    expect(dueScene(store(),"user-a","de")).toBe(scene.id);
  } finally { vi.useRealTimers(); }
});

it("distributes the exact time budget even when not divisible by five", () => {
  for (let n=5; n<=90; n++) {
    const minutes = Object.values(stepMinutes(n));
    expect(Math.min(...minutes)).toBeGreaterThanOrEqual(1);
    expect(minutes.reduce((a,b) => a+b,0)).toBe(n);
  }
});

it("allowlists only fixed public trial phrases for guest Gemini TTS and blocks arbitrary text", async () => {
  expect(isPublicTrialTtsPhrase("de", "Hallo! Wie heißt du?")).toBe(true);
  expect(isPublicTrialTtsPhrase("de", "Ich heiße")).toBe(true);
  expect(isPublicTrialTtsPhrase("zh", "你叫什么名字？")).toBe(true);
  expect(isPublicTrialTtsPhrase("zh", "你叫什麼名字？")).toBe(true);
  expect(isPublicTrialTtsPhrase("de", "Guten Tag")).toBe(false);
  expect(isPublicTrialTtsPhrase("de", "Hallo")).toBe(false);
  expect(isPublicTrialTtsPhrase("zh", "Hallo! Wie heißt du?")).toBe(false);

  const authMod = await import("@/lib/auth/server-auth");
  const ttsService = await import("@/services/tts/gemini-tts-service");
  const authSpy = vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValue(null);
  const synthSpy = vi.spyOn(ttsService, "synthesizeWithGeminiTts").mockResolvedValue({
    audioUrl: "https://example.supabase.co/storage/v1/object/public/chmany-assets/tts-cache/v1/de-de/kore/test.wav",
    audioBase64: "UklGRigAAABXQVZF",
    mimeType: "audio/wav",
    voiceName: "Kore",
    cached: false,
    model: "gemini-3.8-flash-lite-tts",
  });

  try {
    const { POST } = await import("@/app/api/tts/route");
    const allowedRes = await POST(
      new NextRequest("http://localhost:3000/api/tts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: "Hallo! Wie heißt du?", language: "de" }),
      })
    );
    expect(allowedRes.status).toBe(200);
    expect(synthSpy).toHaveBeenCalledTimes(1);

    const blockedRes = await POST(
      new NextRequest("http://localhost:3000/api/tts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: "Arbitrary prompt text", language: "de" }),
      })
    );
    expect(blockedRes.status).toBe(401);

    // Public trial lesson dialogue (lesson_de_hello) is allowed in a single Kore/Aoede multi-speaker call
    const dialogueSynthSpy = vi
      .spyOn(ttsService, "synthesizeDialogueWithGeminiTts")
      .mockResolvedValue({
        audioUrl:
          "https://example.supabase.co/storage/v1/object/public/chmany-assets/tts-cache/v1/de-de/dialogue-kore-aoede/test.wav",
        audioBase64: "UklGRigAAABXQVZF",
        mimeType: "audio/wav",
        voiceName: "Kore",
        cached: false,
        model: "gemini-2.5-flash-preview-tts",
      });

    try {
      const trialDialogue = [
        { voiceName: "Kore" as const, text: "Guten Tag! Ich heiße Anna. Wie heißen Sie?" },
        { voiceName: "Aoede" as const, text: "Guten Tag! Mein Name ist Nam. Ich komme aus Vietnam." },
        { voiceName: "Kore" as const, text: "Freut mich, Nam! Sprechen Sie Deutsch?" },
        { voiceName: "Aoede" as const, text: "Ja, ein bisschen. Ich lerne gerade Deutsch A1." },
      ];
      expect(isPublicTrialTtsDialogue("de", trialDialogue)).toBe(true);
      expect(
        isPublicTrialTtsDialogue("de", [
          ...trialDialogue.map(({ text }) => ({ text })),
          { text: "Arbitrary unapproved line" },
        ])
      ).toBe(false);

      const allowedDialogueRes = await POST(
        new NextRequest("http://localhost:3000/api/tts", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ language: "de", dialogueLines: trialDialogue }),
        })
      );
      expect(allowedDialogueRes.status).toBe(200);
      expect(dialogueSynthSpy).toHaveBeenCalledTimes(1);

      const blockedDialogueRes = await POST(
        new NextRequest("http://localhost:3000/api/tts", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            language: "de",
            dialogueLines: [{ voiceName: "Kore", text: "Arbitrary dialogue text" }],
          }),
        })
      );
      expect(blockedDialogueRes.status).toBe(401);
    } finally {
      dialogueSynthSpy.mockRestore();
    }
  } finally {
    authSpy.mockRestore();
    synthSpy.mockRestore();
  }
});
