import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PricingClient } from "@/components/subscription/PricingClient";

export const metadata: Metadata = {
  title: "Bảng giá & Nâng cấp Vĩnh viễn (259.000đ)",
  description: `So sánh gói Miễn phí và gói Nâng cấp vĩnh viễn 259.000đ trên ${siteConfig.name} — thanh toán 1 lần, mở khóa trọn đời toàn bộ lộ trình tiếng Đức & tiếng Trung.`,
};

export default function PricingPage() {
  return <PricingClient />;
}
