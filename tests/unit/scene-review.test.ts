import { describe, expect, it } from "vitest";
import { sceneFor, sceneReviewDate } from "@/lib/learning/scenes";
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
