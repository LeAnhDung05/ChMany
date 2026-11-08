/** Student sessions, reviews, and results still use an in-memory repository. */
export const studentDataReadiness = {
  durablePersistence: false,
  message: "Lưu trữ tiến độ học tập chưa được cấu hình. Bài làm và kết quả chưa khả dụng.",
} as const;
