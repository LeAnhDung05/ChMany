/**
 * Single source of truth for student-area routes that guests (and search crawlers)
 * may browse without signing in — matching the homepage "Học thử" CTAs and public catalog.
 *
 * Shared by Next.js middleware, client StudentAuthGate, and catalog lesson access checks.
 */
export const PUBLIC_TRIAL_LESSON_IDS = new Set<string>([
  "lesson_de_hello",
  "lesson_zh_pinyin",
]);

export function isPublicGuestLearningPath(pathname: string): boolean {
  const normalized = pathname.split("?")[0].replace(/\/+$/, "") || "/";

  if (
    normalized === "/learn" ||
    normalized === "/learn/german" ||
    normalized === "/learn/chinese" ||
    normalized === "/courses" ||
    normalized.startsWith("/courses/")
  ) {
    return true;
  }

  if (normalized.startsWith("/lessons/")) {
    const lessonId = normalized.slice("/lessons/".length).split("/")[0];
    return PUBLIC_TRIAL_LESSON_IDS.has(lessonId);
  }

  return false;
}
