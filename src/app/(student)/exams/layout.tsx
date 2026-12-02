import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kho bài luyện & Đề thi thử",
  description: "Luyện tập theo định dạng đề thi Goethe, telc Deutsch, HSK và TOCFL Đài Loan có chấm trắc nghiệm tự động và giải thích đáp án.",
};

export default function ExamsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
