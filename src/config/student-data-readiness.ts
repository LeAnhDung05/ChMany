import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Dynamic readiness check for student learning data persistence.
 * Evaluates to true when Supabase is configured, unlocking persistent
 * lesson progress, exam attempts, vocabulary reviews, and GameZone states.
 */
export const studentDataReadiness = {
  get durablePersistence(): boolean {
    return isSupabaseConfigured();
  },
  get message(): string {
    return isSupabaseConfigured()
      ? "Hệ thống lưu trữ tiến độ học tập và bài thi đã sẵn sàng."
      : "Lưu trữ tiến độ học tập chưa được cấu hình. Bài làm và kết quả chưa khả dụng.";
  },
};
