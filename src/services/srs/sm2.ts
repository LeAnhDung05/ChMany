import { ReviewRating } from "@/types";

const MS_PER_DAY = 86_400_000;

/**
 * SuperMemo SM-2 Algorithm Implementation with modern lapse handling & safe guards.
 * Quality ratings:
 * - 'again' -> 0 (Blackout / Complete failure)
 * - 'hard'  -> 3 (Correct response recalled with serious difficulty)
 * - 'good'  -> 4 (Correct response after a hesitation)
 * - 'easy'  -> 5 (Perfect response)
 */
export function calculateSM2(
  current: {
    repetitionCount: number;
    intervalDays: number;
    easeFactor: number;
  },
  rating: ReviewRating,
  now: Date = new Date()
): {
  repetitionCount: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: Date;
  status: "new" | "learning" | "reviewing" | "mastered";
} {
  const qualityMap: Record<ReviewRating, number> = {
    again: 0,
    hard: 3,
    good: 4,
    easy: 5,
  };

  const q = qualityMap[rating];
  const safeRep =
    Number.isFinite(current.repetitionCount) && current.repetitionCount > 0
      ? Math.floor(current.repetitionCount)
      : 0;
  const safeInterval =
    Number.isFinite(current.intervalDays) && current.intervalDays > 0
      ? current.intervalDays
      : 1;
  const safeEase =
    Number.isFinite(current.easeFactor) && current.easeFactor >= 1.3
      ? current.easeFactor
      : 2.5;

  let newEaseFactor: number;
  let newRepetitionCount: number;
  let newIntervalDays: number;

  if (q < 3) {
    // Lapse ('again'): reset repetition count & schedule next day.
    // Apply a moderate -0.20 ease penalty (Anki/SM-2 hybrid) instead of the -0.80 cliff,
    // while strictly enforcing the 1.3 floor.
    newEaseFactor = Math.max(1.3, parseFloat((safeEase - 0.2).toFixed(2)));
    newRepetitionCount = 0;
    newIntervalDays = 1;
  } else {
    // Standard SM-2 ease factor update for successful recall:
    // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    newEaseFactor = Math.max(
      1.3,
      parseFloat((safeEase + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
    );

    if (safeRep === 0) {
      newIntervalDays = rating === "easy" ? 3 : 1;
    } else if (safeRep === 1) {
      newIntervalDays = rating === "hard" ? 4 : 6;
    } else if (rating === "hard") {
      newIntervalDays = Math.max(1, Math.round(safeInterval * 1.2));
    } else if (rating === "easy") {
      newIntervalDays = Math.max(1, Math.round(safeInterval * newEaseFactor * 1.3));
    } else {
      newIntervalDays = Math.max(1, Math.round(safeInterval * newEaseFactor));
    }

    newRepetitionCount = safeRep + 1;
  }

  // DST-safe UTC millisecond addition
  const baseMs = Number.isFinite(now.getTime()) ? now.getTime() : Date.now();
  const nextReviewAt = new Date(baseMs + newIntervalDays * MS_PER_DAY);

  let status: "new" | "learning" | "reviewing" | "mastered" = "learning";
  if (newRepetitionCount >= 5 && newIntervalDays >= 21) {
    status = "mastered";
  } else if (newRepetitionCount >= 2) {
    status = "reviewing";
  }

  return {
    repetitionCount: newRepetitionCount,
    intervalDays: newIntervalDays,
    easeFactor: newEaseFactor,
    nextReviewAt,
    status,
  };
}

export function formatSm2IntervalVi(intervalDays: number): string {
  if (intervalDays <= 1) return "1 ngày";
  if (intervalDays < 30) return `${intervalDays} ngày`;
  const months = Math.round(intervalDays / 30);
  return `${months} tháng`;
}

/**
 * Computes exact SM-2 next-review interval previews for all 4 ratings of a card
 * so UI buttons never display hardcoded approximate intervals (PRD §8 & P1 #5).
 */
export function getSM2IntervalPreview(
  current: {
    repetitionCount: number;
    intervalDays: number;
    easeFactor: number;
  },
  now: Date = new Date()
): Record<ReviewRating, { intervalDays: number; labelVi: string }> {
  const ratings: ReviewRating[] = ["again", "hard", "good", "easy"];
  const result = {} as Record<ReviewRating, { intervalDays: number; labelVi: string }>;
  for (const rating of ratings) {
    const calc = calculateSM2(current, rating, now);
    result[rating] = {
      intervalDays: calc.intervalDays,
      labelVi: formatSm2IntervalVi(calc.intervalDays),
    };
  }
  return result;
}
