import { ReviewRating, VocabularyReview } from "@/types";

/**
 * SuperMemo SM-2 Algorithm Implementation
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
  rating: ReviewRating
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
  let { repetitionCount, intervalDays, easeFactor } = current;

  // New Ease Factor calculation according to SM-2 formula:
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const newEaseFactor = Math.max(
    1.3,
    parseFloat((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
  );

  let newRepetitionCount: number;
  let newIntervalDays: number;

  if (q < 3) {
    // If response was incorrect ('again'), restart repetitions
    newRepetitionCount = 0;
    newIntervalDays = 1;
  } else {
    // Correct response
    if (repetitionCount === 0) {
      newIntervalDays = 1;
    } else if (repetitionCount === 1) {
      newIntervalDays = 6;
    } else {
      newIntervalDays = Math.round(intervalDays * newEaseFactor);
    }
    newRepetitionCount = repetitionCount + 1;
  }

  // Calculate next review timestamp
  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + newIntervalDays);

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

