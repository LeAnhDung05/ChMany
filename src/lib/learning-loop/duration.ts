import type { GuidedStepKey } from "./types";

export function stepMinutes(target: number): Record<GuidedStepKey, number> {
  const base = Math.floor(target / 5);
  const remainder = target % 5;
  return {
    learn: base + Number(remainder >= 4),
    listen: base + Number(remainder >= 2),
    understand: base,
    practice: base + Number(remainder >= 1),
    recall: base + Number(remainder >= 3),
  };
}
