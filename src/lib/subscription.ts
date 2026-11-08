import { Course, Examination, Profile, SubscriptionPlan } from "@/types";

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "plan_free",
    tier: "free",
    name: "Truy cập hiện có",
    tagline: "Sử dụng nội dung và bài tập đang được cung cấp trên nền tảng",
    priceVnd: 0,
    billingPeriod: "month",
    features: [
      "Mở nội dung và bài học đã được công bố.",
      "Luyện từ vựng, ngữ pháp, nghe, đọc và làm bài thi khi có dữ liệu.",
      "Tính năng và số lượng nội dung thay đổi theo ngôn ngữ và cấp độ.",
    ],
  },
];

/**
 * Check whether a user has active Pro / VIP privileges
 * Super admins, admins, and teachers automatically receive Pro privileges
 */
export function isUserPro(user?: Profile | null): boolean {
  if (!user) return false;
  if (
    user.roles?.includes("super_admin") ||
    user.roles?.includes("admin") ||
    user.roles?.includes("teacher")
  ) {
    return true;
  }
  if (user.isPremium === true) return true;
  if (user.subscriptionTier === "pro" || user.subscriptionTier === "vip") {
    // Check expiration date if specified
    if (user.subscriptionExpiresAt) {
      return new Date(user.subscriptionExpiresAt).getTime() > Date.now();
    }
    return true;
  }
  return false;
}

/**
 * Check if user can access a specific course
 */
export function canAccessCourse(course: Course, user?: Profile | null): boolean {
  if (!course.isPro) return true;
  return isUserPro(user);
}

/**
 * Check if user can access a specific examination
 */
export function canAccessExam(exam: Examination, user?: Profile | null): boolean {
  if (!exam.isPro) return true;
  return isUserPro(user);
}

