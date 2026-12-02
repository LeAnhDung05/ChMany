import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kho từ vựng thông minh (SRS)",
  description: "Ôn tập từ vựng Tiếng Đức (der/die/das, IPA) và Tiếng Trung (Giản thể, Phồn thể, Pinyin thanh điệu) theo thuật toán lặp lại ngắt quãng SM-2.",
};

export default function VocabularyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
