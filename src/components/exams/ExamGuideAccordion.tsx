"use client";

import { siteConfig } from "@/config/site";
import type { LanguageCode } from "@/types";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";

interface ExamGuideAccordionProps {
  activeLanguage: LanguageCode;
  isOpen: boolean;
  onToggle: () => void;
}

export function ExamGuideAccordion({
  activeLanguage,
  isOpen,
  onToggle,
}: ExamGuideAccordionProps) {
  const isGerman = activeLanguage === "de";

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 p-4 sm:p-5 shadow-2xs space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-amber-600 shrink-0" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Cẩm Nang &amp; So Sánh Khung Đề Thi Chuẩn Quốc Tế
          </h3>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={onToggle}
          className="text-xs font-semibold text-amber-700 hover:text-amber-900 inline-flex items-center gap-1 self-start sm:self-auto"
        >
          <span>
            {isOpen ? "Thu gọn cẩm nang" : "Xem phân tích khung đề thi & cách chấm điểm"}
          </span>
          {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-4 pt-2 text-xs leading-relaxed text-slate-700 animate-in fade-in">
          {isGerman ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-900 font-bold">
                    <span className="text-base">🏛️</span>
                    <span>Kỳ thi Goethe-Zertifikat (Viện Goethe)</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Cấu trúc:</strong> Khung CEFR A1–C2 gồm 4 kỹ năng độc lập: Nghe
                    (Hören), Đọc (Lesen), Viết (Schreiben), Nói (Sprechen).
                  </p>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Cơ chế thi &amp; Bảo lưu:</strong> Hỗ trợ thi từng Module riêng lẻ; kỹ
                    năng đã đạt được bảo lưu kết quả.
                  </p>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Tiêu chí đỗ:</strong> Đạt từ <strong>60 / 100 điểm</strong> cho mỗi
                    kỹ năng (60%).
                  </p>
                </div>

                <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-900 font-bold">
                    <span className="text-base">📋</span>
                    <span>Kỳ thi telc Deutsch (telc gGmbH)</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Cấu trúc:</strong> Chuẩn châu Âu ALTE chia thành 2 khối:{" "}
                    <em>Khối viết</em> (Nghe + Đọc + Ngữ pháp/Từ vựng + Viết) và <em>Khối nói</em>.
                  </p>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Đặc điểm:</strong> Chú trọng giao tiếp đời sống, công việc và thủ tục
                    định cư tại Đức.
                  </p>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Tiêu chí đỗ:</strong> Tối thiểu <strong>60% khối viết</strong> VÀ{" "}
                    <strong>60% khối nói</strong>.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-amber-100/50 p-3 text-[11px] text-amber-950 border border-amber-200">
                💡 <strong>Khuyên dùng:</strong> Cả chứng chỉ Goethe và telc đều có giá trị pháp lý
                tương đương khi nộp hồ sơ Đức. Trên {siteConfig.name}, bạn có thể luyện đề cả hai hệ
                thống một cách tách bạch.
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-900 font-bold">
                    <span className="text-base">🇨🇳</span>
                    <span>HSK 2.0 (6 cấp truyền thống)</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Cấp độ:</strong> HSK 1 đến HSK 6.
                  </p>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Thang điểm:</strong> HSK 1–2 thang 200 (đỗ 120, Nghe + Đọc); HSK 3–6
                    thang 300 (đỗ 180, Nghe + Đọc + Viết).
                  </p>
                </div>

                <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-900 font-bold">
                    <span className="text-base">🚀</span>
                    <span>HSK 3.0 (Chuẩn mới 9 cấp)</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Mô hình:</strong> Tam đẳng cửu cấp (Sơ đẳng 1–3, Trung đẳng 4–6, Cao
                    đẳng 7–9).
                  </p>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Mở rộng:</strong> Lượng từ vựng tăng mạnh (HSK 1 mới 500 từ), bổ sung
                    dịch thuật &amp; viết tay ở cấp cao.
                  </p>
                </div>

                <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-900 font-bold">
                    <span className="text-base">🇹🇼</span>
                    <span>TOCFL (Đài Loan · SC-TOP)</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Cấu trúc:</strong> 3 Band (A, B, C) tương ứng Level 1 đến Level 6.
                  </p>
                  <p className="text-[11px] text-slate-600">
                    • <strong>Chữ viết:</strong> Chữ Hán <strong>Phồn thể</strong>, từ vựng và ngữ
                    cảnh Đài Loan (xin học bổng MOE / du học).
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-amber-100/50 p-3 text-[11px] text-amber-950 border border-amber-200">
                💡 <strong>Phân biệt rõ ràng:</strong> {siteConfig.name} tách biệt hoàn toàn đề HSK
                (Giản thể) và TOCFL (Phồn thể Đài Loan) để không lẫn lộn chữ viết và ngữ cảnh.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
