"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { findBlueprintForExam } from "@/lib/exams/exam-blueprints";
import {
  getExamFrameworkLabel,
  getExamSkillLabelVi,
  type PerExamLearnerStatus,
} from "@/lib/exams/exam-center-selectors";
import { formatVnd, LIFETIME_PRO_PRICE_VND } from "@/lib/subscription";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { cn } from "@/lib/utils";
import type { Examination } from "@/types";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";

interface ExamCatalogCardProps {
  exam: Examination;
  hasPro: boolean;
  learnerStatus?: PerExamLearnerStatus;
  onRequestUpgrade: (exam: Examination) => void;
}

export function ExamCatalogCard({
  exam,
  hasPro,
  learnerStatus,
  onRequestUpgrade,
}: ExamCatalogCardProps) {
  const isLocked = Boolean(exam.isPro && !hasPro);
  const blueprint = findBlueprintForExam(exam.examFramework, exam.levelCode);
  const totalQuestionCount = (exam.sections ?? []).reduce(
    (sum, sec) => sum + (sec.questions?.length ?? 0),
    0
  );
  const isMiniMock = totalQuestionCount > 0 && totalQuestionCount < 15;
  const frameworkLabel = getExamFrameworkLabel(exam.examFramework);
  const uniqueSkills = Array.from(new Set((exam.sections ?? []).map((s) => s.skill)));
  const passingPercent =
    exam.totalScore > 0 ? Math.round((exam.passingScore / exam.totalScore) * 100) : 60;

  return (
    <Card
      data-testid={`exam-card-${exam.id}`}
      className={cn(
        "border-slate-200 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between",
        isLocked ? "bg-slate-50/70" : "bg-white"
      )}
    >
      <CardHeader className="p-5 pb-3 space-y-2.5">
        {/* Clean 2-tier badge header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant={exam.languageCode === "de" ? "german" : "chinese"}>
              {frameworkLabel} • {exam.levelCode}
            </Badge>

            {exam.isPro && (
              <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-[10px] px-2 py-0.5 gap-1 border-amber-300">
                <Crown className="h-3 w-3 fill-white" />
                <span>Pro</span>
              </Badge>
            )}

            {isMiniMock ? (
              <Badge
                variant="outline"
                className="text-[10px] bg-amber-50 text-amber-800 border-amber-300 font-semibold"
              >
                Mini-Mock · {totalQuestionCount} câu
              </Badge>
            ) : exam.materialOrigin === "official_specification" ? (
              <Badge
                variant="outline"
                className="text-[10px] bg-blue-50 text-blue-700 border-blue-200 font-semibold"
              >
                Theo cấu trúc chuẩn
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="text-[10px] bg-slate-50 text-slate-700 border-slate-200 font-semibold"
              >
                Đề luyện tập
              </Badge>
            )}

            {/* Personal Learner Status Badge (only from real attempts/results) */}
            {learnerStatus?.hasInProgress ? (
              <Badge className="bg-indigo-100 text-primary border-indigo-200 text-[10px] font-bold gap-1">
                <PlayCircle className="h-3 w-3" />
                <span>Đang làm dở</span>
              </Badge>
            ) : learnerStatus?.hasPassed && learnerStatus.bestPercentage !== null ? (
              <Badge variant="success" className="text-[10px] font-bold gap-1 tabular-nums">
                <CheckCircle2 className="h-3 w-3" />
                <span>Đã đạt · {learnerStatus.bestPercentage}%</span>
              </Badge>
            ) : learnerStatus?.bestPercentage !== null && learnerStatus?.bestPercentage !== undefined ? (
              <Badge variant="outline" className="text-[10px] font-semibold bg-slate-50 tabular-nums">
                Cao nhất: {learnerStatus.bestPercentage}%
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-500 font-medium whitespace-nowrap shrink-0 tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{exam.durationMinutes} phút</span>
          </div>
        </div>

        <div>
          <CardTitle className="text-base font-bold text-slate-900 leading-snug">
            {exam.title}
          </CardTitle>
          <CardDescription className="text-xs mt-1.5 leading-relaxed text-slate-600">
            {exam.descriptionVi}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="p-5 pt-0 space-y-3.5">
        {/* Structured Specs Box */}
        <div className="rounded-xl bg-slate-50/90 p-3.5 border border-slate-100 text-xs space-y-1.5">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Thang điểm &amp; Ngưỡng đạt:</span>
            <span className="font-bold text-slate-900 tabular-nums">
              {exam.totalScore}đ ·{" "}
              <span className="text-emerald-700">
                Đạt ≥ {exam.passingScore}đ ({passingPercent}%)
              </span>
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Cấu trúc bài thi:</span>
            <span className="font-semibold text-slate-800 text-right">
              {exam.sections?.length || 2} phần · {totalQuestionCount || "—"} câu (
              {(exam.sections ?? []).map((s) => getExamSkillLabelVi(s.skill)).join(", ")})
            </span>
          </div>
          {(blueprint || exam.examCode) && (
            <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-200/70 text-[11px]">
              <span className="text-slate-500">
                {exam.examCode ? `Mã đề: ${exam.examCode}` : "Chuẩn cấu trúc:"}
              </span>
              <span className="font-semibold text-indigo-800 text-right">
                {blueprint?.versionLabel || (exam.isModular ? "Hỗ trợ thi Mô-đun" : frameworkLabel)}
              </span>
            </div>
          )}
        </div>

        {/* Modular Single-Skill Launch Pills */}
        {!isLocked && exam.isModular && uniqueSkills.length > 1 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-600">
              Hoặc thi tách riêng 1 kỹ năng (Chế độ Mô-đun):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {uniqueSkills.map((sk) => (
                <Link
                  key={sk}
                  href={`/exams/${exam.id}?skill=${sk}`}
                  className="inline-flex items-center rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100 transition-colors"
                >
                  Chỉ thi {getExamSkillLabelVi(sk)}
                </Link>
              ))}
            </div>
          </div>
        )}

        {exam.disclaimerVi && (
          <div className="text-[11px] text-slate-500 bg-amber-50/50 px-3 py-2 rounded-lg border border-amber-200/60 leading-relaxed">
            <span className="font-semibold text-slate-700">Lưu ý quy cách: </span>
            {exam.disclaimerVi}
          </div>
        )}

        {/* Footer CTA (Zero nested Link+Button) */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Chấm điểm tự động</span>
            </span>
            {learnerStatus?.latestAttemptId && !learnerStatus.hasInProgress && (
              <Link
                href={`/exam-attempts/${learnerStatus.latestAttemptId}`}
                className="text-[11px] font-semibold text-primary hover:underline whitespace-nowrap"
              >
                Xem bài gần nhất
              </Link>
            )}
          </div>

          {isLocked ? (
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={() => onRequestUpgrade(exam)}
              className="gap-1.5 text-xs font-bold border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 shrink-0"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Mở khóa Pro ({formatVnd(LIFETIME_PRO_PRICE_VND)})</span>
            </Button>
          ) : (
            <Link
              href={`/exams/${exam.id}`}
              className={cn(
                buttonVariants({ size: "sm" }),
                "gap-1.5 text-xs font-semibold shrink-0"
              )}
            >
              <span>
                {learnerStatus?.hasInProgress
                  ? "Tiếp tục bài thi"
                  : studentDataReadiness.durablePersistence
                    ? "Bắt đầu thi thử"
                    : "Luyện đề ngay"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
