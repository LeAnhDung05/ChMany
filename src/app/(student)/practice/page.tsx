"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpenCheck, ListChecks } from "lucide-react";
import { usePracticeCenter } from "@/hooks/use-practice-center";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { buildLearnerAnalyticsReport } from "@/lib/analytics/learner-analytics-engine";
import { studentDataReadiness } from "@/config/student-data-readiness";
import type { SkillPracticeLogRecord } from "@/app/api/skills/practice-log/route";
import { WorkspaceHubTabs } from "@/components/layout/WorkspaceHubTabs";
import { QuickLearningModeBar } from "@/components/dashboard/QuickLearningModeBar";
import { SkillTrainingGrid } from "@/components/dashboard/SkillTrainingGrid";
import { PracticeHeaderBanner } from "@/components/practice/PracticeHeaderBanner";
import { PracticeSetupWorkspace } from "@/components/practice/PracticeSetupWorkspace";
import { PracticeSessionRunner } from "@/components/practice/PracticeSessionRunner";
import { PracticeSessionSummary } from "@/components/practice/PracticeSessionSummary";
import { MistakeNotebookPanel } from "@/components/practice/MistakeNotebookPanel";
import { cn } from "@/lib/utils";

function PracticeCenterContent() {
  const vm = usePracticeCenter();
  const searchParams = useSearchParams();
  const { mistakes, savedPhrases, hydrateFromStorage } = useMistakeNotebookStore();
  const [activeView, setActiveView] = useState<"hub" | "mistakes">(
    searchParams.get("view") === "mistakes" ? "mistakes" : "hub"
  );
  const [skillLogs, setSkillLogs] = useState<SkillPracticeLogRecord[]>([]);
  const [isLoadingSkillLogs, setIsLoadingSkillLogs] = useState(false);

  useEffect(() => {
    let active = true;
    if (!vm.user || !studentDataReadiness.durablePersistence) {
      setSkillLogs([]);
      setIsLoadingSkillLogs(false);
      return;
    }
    setIsLoadingSkillLogs(true);
    fetch(`/api/skills/practice-log?lang=${vm.activeLanguage}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { logs?: SkillPracticeLogRecord[] } | null) => {
        if (!active) return;
        setSkillLogs(Array.isArray(json?.logs) ? json.logs : []);
      })
      .catch(() => {
        if (active) setSkillLogs([]);
      })
      .finally(() => {
        if (active) setIsLoadingSkillLogs(false);
      });
    return () => {
      active = false;
    };
  }, [vm.user, vm.activeLanguage]);

  const skillAnalytics = useMemo(
    () =>
      buildLearnerAnalyticsReport({
        language: vm.activeLanguage,
        summary: null,
        skillLogs,
        dueSrsCount: 0,
      }),
    [vm.activeLanguage, skillLogs]
  );

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  useEffect(() => {
    if (searchParams.get("view") === "mistakes") {
      setActiveView("mistakes");
    }
  }, [searchParams]);

  const langMistakeCount = mistakes.filter((m) => m.languageCode === vm.activeLanguage).length;
  const langSavedCount = savedPhrases.filter((p) => p.languageCode === vm.activeLanguage).length;

  return (
    <div className="space-y-6 pb-10">
      <WorkspaceHubTabs
        ariaLabel="Điều hướng nhanh Trung tâm Luyện kỹ năng"
        activeLanguage={vm.activeLanguage}
        items={[
          { label: "Bài tập", href: "/practice" },
          { label: "Từ vựng", href: "/vocabulary" },
          { label: "Hội thoại", href: "/roleplay" },
          { label: "Thi thử", href: "/exams" },
          { label: "Trò chơi", href: "/gamezone" },
        ]}
      />

      <PracticeHeaderBanner
        activeLanguage={vm.activeLanguage}
        onSelectLanguage={vm.setActiveLanguage}
        analytics={vm.analytics}
        isAuthenticated={Boolean(vm.user)}
      />

      {vm.phase === "setup" && activeView === "hub" && (
        <details className="rounded-xl border bg-card p-3">
          <summary className="cursor-pointer font-semibold text-primary">Luyện thêm theo kỹ năng</summary>
          <QuickLearningModeBar activeLanguage={vm.activeLanguage} dueSrsWords={0} />
          <WorkspaceHubTabs ariaLabel="Bài luyện theo kỹ năng" activeLanguage={vm.activeLanguage} items={[
            { label: "Nghe", href: "/listening" }, { label: "Nói", href: "/speaking" },
            { label: "Đọc", href: "/reading" }, { label: "Viết", href: "/writing" },
            { label: "Truyện", href: "/stories" }, { label: "Nói theo", href: "/shadowing" },
            { label: "Phản xạ 60 giây", href: "/speed-quiz" },
          ]} />
        </details>
      )}

      {vm.phase === "setup" && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveView("hub")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-2xl border px-4 py-2 text-xs font-bold transition-colors",
              activeView === "hub"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>Bài luyện theo kỹ năng</span>
          </button>
          <button
            type="button"
            data-testid="practice-mistakes-tab"
            onClick={() => setActiveView("mistakes")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-2xl border px-4 py-2 text-xs font-bold transition-colors",
              activeView === "mistakes"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            <span>Sổ lỗi sai &amp; Cụm từ đã lưu</span>
            {(langMistakeCount > 0 || langSavedCount > 0) && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums",
                  activeView === "mistakes"
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-accent text-primary"
                )}
              >
                {langMistakeCount + langSavedCount}
              </span>
            )}
          </button>
        </div>
      )}

      {vm.phase === "setup" && activeView === "mistakes" && (
        <MistakeNotebookPanel activeLanguage={vm.activeLanguage} />
      )}

      {vm.phase === "setup" && activeView === "hub" && (
        <PracticeSetupWorkspace
          activeLanguage={vm.activeLanguage}
          isAuthenticated={Boolean(vm.user)}
          levelOptions={vm.levelOptions}
          selectedLevel={vm.selectedLevel}
          onSelectLevel={vm.setSelectedLevel}
          selectedTopic={vm.selectedTopic}
          onSelectTopic={vm.setSelectedTopic}
          selectedSkill={vm.selectedSkill}
          onSelectSkill={vm.setSelectedSkill}
          selectedDifficulty={vm.selectedDifficulty}
          onSelectDifficulty={vm.setSelectedDifficulty}
          statusFilter={vm.statusFilter}
          onSelectStatusFilter={vm.setStatusFilter}
          selectedMode={vm.selectedMode}
          onSelectMode={vm.setSelectedMode}
          questionCount={vm.questionCount}
          onSelectQuestionCount={vm.setQuestionCount}
          availableTopics={vm.availableTopics}
          isLoadingTopics={vm.isLoadingTopics}
          filteredModes={vm.filteredModes}
          analytics={vm.analytics}
          history={vm.history}
          isLoadingHistory={vm.isLoadingHistory}
          historyError={vm.historyError}
          onReloadHistory={() => void vm.reloadHistory()}
          startingSession={vm.startingSession}
          startError={vm.startError}
          onStartSession={(override) => void vm.startSession(override)}
        />
      )}

      {vm.phase === "setup" && activeView === "hub" && (
        <SkillTrainingGrid
          activeLanguage={vm.activeLanguage}
          currentLevel={
            vm.selectedLevel !== "all"
              ? vm.selectedLevel
              : vm.activeLanguage === "de"
                ? "A1"
                : "HSK 1"
          }
          skillMetrics={skillAnalytics.skillMetrics}
          weakestSkill={skillAnalytics.weakestSkill}
          isLoading={isLoadingSkillLogs}
        />
      )}

      {vm.phase === "running" && vm.currentQuestion && (
        <PracticeSessionRunner
          activeLanguage={vm.activeLanguage}
          currentQuestion={vm.currentQuestion}
          currentIndex={vm.currentIndex}
          totalQuestions={vm.questions.length}
          elapsedSeconds={vm.elapsedSeconds}
          textAnswer={vm.textAnswer}
          onChangeTextAnswer={vm.setTextAnswer}
          submittedAnswer={vm.submittedAnswer}
          isCurrentCorrect={vm.isCurrentCorrect}
          onSubmitAnswer={vm.submitAnswer}
          onNextQuestion={vm.handleNextQuestion}
          onExitSession={() => vm.setPhase("setup")}
        />
      )}

      {vm.phase === "summary" && (
        <PracticeSessionSummary
          activeLanguage={vm.activeLanguage}
          resultsLog={vm.resultsLog}
          summaryStats={vm.summaryStats}
          elapsedSeconds={vm.elapsedSeconds}
          savingResult={vm.savingResult}
          savedXpMessage={vm.savedXpMessage}
          saveError={vm.saveError}
          startingSession={vm.startingSession}
          onRetrySameMode={() => void vm.startSession()}
          onRetryMissedQuestions={vm.startMissedRetrySession}
          onBackToSetup={() => vm.setPhase("setup")}
        />
      )}
    </div>
  );
}

function PracticePageFallback() {
  return (
    <div className="space-y-6 pb-10" role="status" aria-label="Đang tải Trung tâm luyện tập">
      <div className="h-32 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 h-96 rounded-2xl border border-slate-200 bg-white animate-pulse" />
        <div className="lg:col-span-4 h-96 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      </div>
    </div>
  );
}

export default function PracticeCenterPage() {
  return (
    <Suspense fallback={<PracticePageFallback />}>
      <PracticeCenterContent />
    </Suspense>
  );
}
