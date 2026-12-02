import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Danh mục khóa học Tiếng Đức & Tiếng Trung",
  description: "Khám phá các khóa học Tiếng Đức CEFR A1–B2 và Tiếng Trung HSK 2.0, HSK 3.0 & TOCFL Đài Loan tích hợp bài học tương tác.",
};

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
