"use client";

import { Suspense } from "react";
import { usePracticeCenter } from "@/hooks/use-practice-center";
import { PracticeHeaderBanner } from "@/components/practice/PracticeHeaderBanner";
import { PracticeSetupWorkspace } from "@/components/practice/PracticeSetupWorkspace";
import { PracticeSessionRunner } from "@/components/practice/PracticeSessionRunner";
import { PracticeSessionSummary } from "@/components/practice/PracticeSessionSummary";

function PracticeCenterContent() {
  const vm = usePracticeCenter();

  return (
    <div className="space-y-6 pb-10">
      <PracticeHeaderBanner
        activeLanguage={vm.activeLanguage}
        onSelectLanguage={vm.setActiveLanguage}
        analytics={vm.analytics}
        isAuthenticated={Boolean(vm.user)}
      />

      {vm.phase === "setup" && (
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
