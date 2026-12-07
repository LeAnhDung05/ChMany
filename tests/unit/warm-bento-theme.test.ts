import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { computeLearnerXpLevel } from "@/stores/learner-shell-store";

describe("Warm Minimalist Bento Theme & Shell Level Calculation", () => {
  it("computes learner XP level and progress cleanly without overflow or negatives", () => {
    expect(computeLearnerXpLevel(0)).toEqual({
      level: 1,
      xpIntoLevel: 0,
      xpPerLevel: 500,
      progressPercent: 0,
    });
    expect(computeLearnerXpLevel(-50)).toEqual({
      level: 1,
      xpIntoLevel: 0,
      xpPerLevel: 500,
      progressPercent: 0,
    });
    expect(computeLearnerXpLevel(250)).toEqual({
      level: 1,
      xpIntoLevel: 250,
      xpPerLevel: 500,
      progressPercent: 50,
    });
    expect(computeLearnerXpLevel(500)).toEqual({
      level: 2,
      xpIntoLevel: 0,
      xpPerLevel: 500,
      progressPercent: 0,
    });
    expect(computeLearnerXpLevel(1450)).toEqual({
      level: 3,
      xpIntoLevel: 450,
      xpPerLevel: 500,
      progressPercent: 90,
    });
  });

  it("defines Warm Paper & Deep Sage tokens and Night mode in globals.css without legacy cold hexes", () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8"
    );
    expect(css).toContain("--background: 42 29% 94%");
    expect(css).toContain("--primary: 170 37% 29%");
    expect(css).toContain(".dark");
    expect(css).toContain(".chmany-warm-workspace");
    expect(css).not.toContain("#3446C8");
    expect(css).not.toContain("#F7F8FC");
  });
});
