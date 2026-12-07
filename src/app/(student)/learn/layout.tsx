import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lộ trình học Tiếng Đức & Tiếng Trung",
  description: "Lộ trình học bài bản theo chuẩn CEFR A1–B2 (Goethe, telc) và HSK 2.0/3.0, TOCFL Đài Loan.",
};

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
