import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đăng nhập",
  description: "Đăng nhập tài khoản học viên ChMany để đồng bộ tiến độ Tiếng Đức và Tiếng Trung.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
