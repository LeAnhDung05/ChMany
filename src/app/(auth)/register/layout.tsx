import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản Học viên",
  description: "Tạo tài khoản học viên miễn phí trên ChMany để học Tiếng Đức CEFR và Tiếng Trung HSK/TOCFL.",
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
