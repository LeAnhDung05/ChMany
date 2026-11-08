"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { Examination } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, Clock, ArrowRight, ShieldCheck, CheckCircle2, History, Lock, Crown, Sparkles } from "lucide-react";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { isUserPro } from "@/lib/subscription";
import { studentDataReadiness } from "@/config/student-data-readiness";

export default function ExamsCatalogPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [exams, setExams] = useState<Examination[]>([]);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedLockedExam, setSelectedLockedExam] = useState<Examination | null>(null);

  const hasPro = isUserPro(user);

  useEffect(() => {
    async function load() {
      const data = await repository.getExaminations(activeLanguage);
      setExams(data);
    }
    load();
  }, [activeLanguage]);

  const handleExamClick = (exam: Examination) => {
    if (exam.isPro && !hasPro) {
      setSelectedLockedExam(exam);
      setUpgradeModalOpen(true);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de"
              ? "Kho Đề Thi Thử Tiếng Đức (Goethe / telc)"
              : "Kho Đề Thi Thử Tiếng Trung (HSK / TOCFL)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Đề luyện tập độc lập. Phiên làm bài, tự lưu và kết quả chưa khả dụng khi chưa có lưu trữ bền vững.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/exam-history">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
              <History className="h-3.5 w-3.5" />
              <span>Lịch sử thi & Điểm số</span>
            </Button>
          </Link>

          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              onClick={() => setActiveLanguage("de")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
              }`}
            >
              🇩🇪 Tiếng Đức
            </button>
            <button
              onClick={() => setActiveLanguage("zh")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
              }`}
            >
              🇨🇳 Tiếng Trung
            </button>
          </div>
        </div>
      </div>

      <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
        {studentDataReadiness.message}
      </div>

      {/* Exam Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {exams.map((exam) => {
          const isLocked = exam.isPro && !hasPro;

          return (
            <Card
              key={exam.id}
              className={`border-slate-200 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between ${
                isLocked ? "bg-slate-50/60" : "bg-white"
              }`}
            >
              <CardHeader className="p-6 pb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={exam.languageCode === "de" ? "german" : "chinese"}>
                      {exam.examFramework.toUpperCase()} • {exam.levelCode}
                    </Badge>
                    {exam.isPro && (
                      <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-[10px] px-2 py-0.5 gap-1 shadow-xs border-amber-300">
                        <Crown className="h-3 w-3 fill-white" />
                        <span>PRO VIP</span>
                      </Badge>
                    )}
                    {exam.materialOrigin === "official_specification" ? (
                      <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200 font-semibold">
                        Quy cách chuẩn quốc tế
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 font-semibold">
                        Luyện tập độc quyền
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{exam.durationMinutes} phút</span>
                  </div>
                </div>

                <CardTitle className="text-base font-bold text-slate-900 leading-snug">
                  {exam.title}
                </CardTitle>
                <CardDescription className="text-xs mt-1.5 leading-relaxed">
                  {exam.descriptionVi}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 pt-0">
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs space-y-1 mb-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Điểm tối đa:</span>
                    <span className="font-bold text-slate-900">{exam.totalScore} điểm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Điểm đạt yêu cầu:</span>
                    <span className="font-bold text-emerald-700">{exam.passingScore} điểm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Số phần thi:</span>
                    <span className="font-bold text-slate-900">{exam.sections?.length || 3} phần (Nghe, Đọc, Viết)</span>
                  </div>
                </div>

                {exam.disclaimerVi && (
                  <div className="text-[11px] text-slate-500 italic bg-amber-50/40 p-2.5 rounded-lg border border-amber-200/50 leading-relaxed mb-4">
                    <span className="font-semibold text-slate-700 not-italic">Lưu ý bản quyền: </span>
                    {exam.disclaimerVi}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Phiên thi và điểm chưa lưu</span>
                  </span>

                  {isLocked ? (
                    <Button
                      size="sm"
                      onClick={() => handleExamClick(exam)}
                      className="gap-1.5 text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-xs"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Mở khóa đề Pro</span>
                    </Button>
                  ) : studentDataReadiness.durablePersistence ? (
                    <Link href={`/exams/${exam.id}`}>
                      <Button size="sm" className="gap-1.5 text-xs font-semibold">
                        <span>Bắt đầu thi thử</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  ) : (
                    <Button size="sm" disabled className="text-xs">Tạm thời chưa khả dụng</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <UpgradeModal
        open={upgradeModalOpen}
        onOpenChange={setUpgradeModalOpen}
        reasonMessage="Một số đề luyện tập bị giới hạn theo gói, nhưng hiện chưa có gói trả phí hoặc quyền lợi Pro/VIP nào đang được bán hay kích hoạt."
      />
    </div>
  );
}
