import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GameZone - Học qua trò chơi tương tác",
  description: "Khám phá các mini-game luyện từ vựng, ngữ pháp và nghe hiểu Tiếng Đức & Tiếng Trung trên ChMany GameZone.",
};

export default function GameZoneLayout({ children }: { children: React.ReactNode }) {
  return children;
}
