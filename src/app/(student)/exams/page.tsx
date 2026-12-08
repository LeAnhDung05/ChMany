"use client";

import { Suspense } from "react";
import { useExamCenter } from "@/hooks/use-exam-center";
import { WorkspaceHubTabs } from "@/components/layout/WorkspaceHubTabs";
import { ExamCenterHeader } from "@/components/exams/ExamCenterHeader";
import { ExamResumeBanner } from "@/components/exams/ExamResumeBanner";
import { ExamGuideAccordion } from "@/components/exams/ExamGuideAccordion";
import { ExamFilterBar } from "@/components/exams/ExamFilterBar";
import { ExamCatalogCard } from "@/components/exams/ExamCatalogCard";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { AI_EVALUATION_DISCLAIMER_VI } from "@/lib/exams/exam-blueprints";
import { formatVnd, LIFETIME_PRO_PRICE_VND } from "@/lib/subscription";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, ShieldCheck } from "lucide-react";

function ExamsCatalogContent() {
  const vm = useExamCenter();

  return (
    <div className="space-y-6 pb-10">
      <WorkspaceHubTabs
        ariaLabel="Điều hướng Kho đề thi và Lịch sử thi"
        activeLanguage={vm.activeLanguage}
        items={[
          { label: "Kho đề thi chuẩn", href: "/exams" },
          { label: "Lịch sử & Chữa bài", href: "/exam-history", preserveLang: false },
        ]}
      />

      <ExamCenterHeader
        activeLanguage={vm.activeLanguage}
        onSelectLanguage={vm.setActiveLanguage}
        overview={vm.statusIndex.overview}
        isAuthenticated={Boolean(vm.user)}
        isLoading={vm.isLoadingExams}
      />

      {/* Active In-Progress Exam Resume Banner (only when real non-expired attempt exists) */}
      <ExamResumeBanner items={vm.statusIndex.inProgressItems} />

      {/* Collapsible Official Exam Framework Guide */}
      <ExamGuideAccordion
        activeLanguage={vm.activeLanguage}
        isOpen={vm.showExamGuide}
        onToggle={() => vm.setShowExamGuide((prev) => !prev)}
      />

      {/* Separated Framework & Level Filter Bar */}
      <ExamFilterBar
        trackOptions={vm.trackFilterOptions}
        levelOptions={vm.levelFilterOptions}
        selectedTrack={vm.selectedTrack}
        selectedLevel={vm.selectedLevel}
        onSelectTrack={vm.handleSelectTrack}
        onSelectLevel={vm.setSelectedLevel}
        totalMatched={vm.filteredExams.length}
        totalExams={vm.exams.length}
      />

      {/* Compact Persistence & AI Grading Transparency Strip */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-[11px] text-slate-600 space-y-1.5 leading-relaxed">
        <div className="flex items-center gap-2 text-indigo-950 font-medium" role="status">
          <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>{studentDataReadiness.message}</span>
        </div>
        <p>{AI_EVALUATION_DISCLAIMER_VI}</p>
      </div>

      {/* Exam Cards Grid with Skeleton / Error / Empty States */}
      {vm.isLoadingExams ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          role="status"
          aria-label="Đang tải danh sách đề thi thử"
        >
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex justify-between gap-2">
                <div className="h-5 w-36 rounded-full bg-slate-200 animate-pulse" />
                <div className="h-4 w-16 rounded bg-slate-100 animate-pulse" />
              </div>
              <div className="h-5 w-3/4 rounded bg-slate-200 animate-pulse" />
              <div className="h-20 w-full rounded-xl bg-slate-50 animate-pulse" />
              <div className="h-9 w-36 rounded-lg bg-slate-200 animate-pulse ml-auto" />
            </div>
          ))}
        </div>
      ) : vm.loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center space-y-3"
        >
          <AlertTriangle className="h-5 w-5 text-rose-600 mx-auto" />
          <p className="text-sm font-semibold text-rose-900">{vm.loadError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={vm.retryLoad}
            className="gap-1.5 border-rose-300 bg-white text-rose-800 hover:bg-rose-100 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Thử tải lại</span>
          </Button>
        </div>
      ) : vm.filteredExams.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3"
          role="status"
        >
          <p className="text-sm text-slate-600">
            Không có đề thi phù hợp với bộ lọc đang chọn.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={vm.handleResetFilters}
            className="text-xs font-semibold"
          >
            Xem toàn bộ danh mục đề thi
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {vm.filteredExams.map((exam) => (
            <ExamCatalogCard
              key={exam.id}
              exam={exam}
              hasPro={vm.hasPro}
              learnerStatus={vm.statusIndex.statusByExamId.get(exam.id)}
              onRequestUpgrade={(lockedExam) =>
                vm.setUpgradePrompt({
                  open: true,
                  level: lockedExam.levelCode,
                  reason: `Nâng cấp gói Pro Vĩnh Viễn (${formatVnd(LIFETIME_PRO_PRICE_VND)}) để mở khóa đề thi "${lockedExam.title}" và toàn bộ kho đề thi nâng cao.`,
                })
              }
            />
          ))}
        </div>
      )}

      <UpgradeModal
        open={vm.upgradePrompt.open}
        onOpenChange={(open) => vm.setUpgradePrompt((prev) => ({ ...prev, open }))}
        reasonMessage={vm.upgradePrompt.reason}
        suggestedLevel={vm.upgradePrompt.level}
      />
    </div>
  );
}

function ExamsPageFallback() {
  return (
    <div className="space-y-6 pb-10" role="status" aria-label="Đang tải Kho đề thi thử">
      <div className="h-36 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      <div className="h-28 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-56 rounded-2xl border border-slate-200 bg-white animate-pulse" />
        <div className="h-56 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      </div>
    </div>
  );
}

export default function ExamsCatalogPage() {
  return (
    <Suspense fallback={<ExamsPageFallback />}>
      <ExamsCatalogContent />
    </Suspense>
  );
}
