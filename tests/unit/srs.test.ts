import { describe, it, expect } from "vitest";
import { calculateSM2 } from "@/services/srs/sm2";

describe("SM-2 Spaced Repetition Engine", () => {
  it("initializes review with interval 1 day for first repetition", () => {
    const initial = {
      repetitionCount: 0,
      intervalDays: 0,
      easeFactor: 2.5,
    };

    const result = calculateSM2(initial, "good");
    expect(result.repetitionCount).toBe(1);
    expect(result.intervalDays).toBe(1);
    expect(result.easeFactor).toBeGreaterThanOrEqual(2.5);
    expect(result.status).toBe("learning");
  });

  it("sets interval to 6 days on second successful repetition", () => {
    const step1 = {
      repetitionCount: 1,
      intervalDays: 1,
      easeFactor: 2.5,
    };

    const result = calculateSM2(step1, "good");
    expect(result.repetitionCount).toBe(2);
    expect(result.intervalDays).toBe(6);
    expect(result.status).toBe("reviewing");
  });

  it("increases ease factor on 'easy' rating", () => {
    const current = {
      repetitionCount: 2,
      intervalDays: 6,
      easeFactor: 2.5,
    };

    const result = calculateSM2(current, "easy");
    expect(result.easeFactor).toBeGreaterThan(2.5);
    expect(result.intervalDays).toBeGreaterThan(6);
  });

  it("resets repetition count on 'again' rating and enforces ease factor floor of 1.3", () => {
    const difficultItem = {
      repetitionCount: 4,
      intervalDays: 15,
      easeFactor: 1.35,
    };

    const result = calculateSM2(difficultItem, "again");
    expect(result.repetitionCount).toBe(0);
    expect(result.intervalDays).toBe(1);
    expect(result.easeFactor).toBe(1.3); // Floor check
  });
});

