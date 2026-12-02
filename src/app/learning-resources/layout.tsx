import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tài nguyên học tập",
  description: "Trạng thái kho tài nguyên học tập tham khảo Tiếng Đức và Tiếng Trung trên ChMany.",
};

export default function LearningResourcesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
