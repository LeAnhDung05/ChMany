import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  computeCurrentWeekActiveDays,
  computeLearnerXpLevel,
} from "@/stores/learner-shell-store";

describe("Lavender Cloud Bento Theme & Shell Level Calculation", () => {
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

  it("computes weekly Mon-Sun active flags accurately from real activity logs", () => {
    // Wednesday 2026-12-16
    const wednesday = new Date(2026, 11, 16, 12, 0, 0);
    const mondayIso = new Date(2026, 11, 14, 9, 0, 0).toISOString();
    const wedIso = new Date(2026, 11, 16, 10, 0, 0).toISOString();

    const flags = computeCurrentWeekActiveDays(
      {
        recentXpTransactions: [{ createdAt: mondayIso }, { createdAt: wedIso }],
        srsHistory: [],
        currentStreak: 1,
      },
      wednesday
    );

    expect(flags).toEqual([true, false, true, false, false, false, false]);
  });

  it("defines Soft Lavender Cloud & Royal Violet tokens and Midnight Night mode in globals.css", () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8"
    );
    expect(css).toContain("--background: 250 56% 97%");
    expect(css).toContain("--primary: 256 96% 62%");
    expect(css).toContain(".dark");
    expect(css).toContain(".chmany-warm-workspace");
    expect(css).toContain(".chmany-violet-gradient");
    expect(css).toContain(".chmany-cloud-backdrop");
  });
});
