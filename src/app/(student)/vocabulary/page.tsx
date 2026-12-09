"use client";

import { Suspense, useMemo } from "react";
import { useVocabularySrs } from "@/hooks/use-vocabulary-srs";
import { selectDailyVocabulary } from "@/lib/dashboard/dashboard-selectors";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { VocabularyDetailDialog } from "@/components/vocabulary/VocabularyDetailDialog";
import { WorkspaceHubTabs } from "@/components/layout/WorkspaceHubTabs";
import { VocabularyHeaderBar } from "@/components/vocabulary/VocabularyHeaderBar";
import { DailyVocabularyCard } from "@/components/dashboard/DailyVocabularyCard";
import {
  SrsFlashcardSession,
  SrsFlashcardSkeleton,
  SrsLoadErrorBanner,
} from "@/components/vocabulary/SrsFlashcardSession";
import { SrsSessionSummary } from "@/components/vocabulary/SrsSessionSummary";
import { VocabularyDictionaryPanel } from "@/components/vocabulary/VocabularyDictionaryPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, BrainCircuit } from "lucide-react";

function VocabularySrsContent() {
  const vm = useVocabularySrs();
  const dailySpotlightItems = useMemo(
    () => selectDailyVocabulary(vm.items),
    [vm.items]
  );

  return (
    <div className="space-y-6 pb-10">
      <WorkspaceHubTabs
        ariaLabel="Điều hướng Từ vựng SRS và Công cụ tra cứu"
        activeLanguage={vm.activeLanguage}
        items={[
          { label: "Ôn tập SRS & Kho từ", href: "/vocabulary" },
          { label: "Từ điển & Công cụ (der/die/das · Pinyin)", href: "/tools" },
        ]}
      />

      <VocabularyHeaderBar
        activeLanguage={vm.activeLanguage}
        onSelectLanguage={vm.setActiveLanguage}
        selectedFramework={vm.selectedFramework}
        onSelectFramework={vm.handleSelectFramework}
        selectedLevelCode={vm.selectedLevelCode}
        onSelectLevel={vm.handleSelectLevel}
        levelOptions={vm.levelOptions}
        chineseScript={vm.chineseScript}
        onSelectChineseScript={vm.setChineseScript}
        hasPro={vm.hasPro}
        isLoading={vm.isLoading}
        isAuthenticated={Boolean(vm.user)}
        metrics={vm.overviewMetrics}
        onOpenBookmarkedDictionary={() => {
          vm.setCollectionFilter("bookmarked");
          vm.setActiveTab("dictionary");
        }}
      />

      <Tabs
        value={vm.activeTab}
        onValueChange={(value) => vm.setActiveTab(value === "dictionary" ? "dictionary" : "srs")}
        className="space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <TabsList className="bg-slate-100 p-1">
            <TabsTrigger value="srs" className="gap-2 text-xs">
              <BrainCircuit className="h-4 w-4" />
              <span>
                Phiên ôn tập SRS ({vm.isLoading ? "…" : vm.overviewMetrics.dueRemaining})
              </span>
            </TabsTrigger>
            <TabsTrigger value="dictionary" className="gap-2 text-xs">
              <BookOpen className="h-4 w-4" />
              <span>
                Kho từ vựng ({vm.isLoading ? "đang tải" : `${vm.items.length} từ`})
              </span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: SM-2 SPACED REPETITION FLASHCARD STUDIO */}
        <TabsContent value="srs">
          {vm.srsStatus.state !== "idle" && (
            <div className="mb-4 max-w-2xl mx-auto">
              <PersistenceStatusBanner status={vm.srsStatus} compact />
            </div>
          )}

          {vm.isLoading ? (
            <SrsFlashcardSkeleton />
          ) : vm.loadError ? (
            <SrsLoadErrorBanner message={vm.loadError} onRetry={vm.retryLoad} />
          ) : vm.currentReview && vm.currentIndex < vm.srsQueue.length ? (
            <SrsFlashcardSession
              activeLanguage={vm.activeLanguage}
              chineseScript={vm.chineseScript}
              isLoading={vm.isLoading}
              loadError={vm.loadError}
              onRetryLoad={vm.retryLoad}
              currentReview={vm.currentReview}
              currentIndex={vm.currentIndex}
              totalCards={vm.srsQueue.length}
              sessionNumber={vm.sessionNumber}
              missedCount={vm.missedVocabIds.length}
              flashcardMode={vm.flashcardMode}
              onChangeFlashcardMode={vm.setFlashcardMode}
              isFlipped={vm.isFlipped}
              onToggleFlip={vm.setIsFlipped}
              autoAdvanceEnabled={vm.autoAdvanceEnabled}
              onToggleAutoAdvance={() => vm.setAutoAdvanceEnabled((prev) => !prev)}
              autoAdvancePending={vm.autoAdvancePending}
              onCancelAutoAdvance={vm.clearAutoAdvanceTimer}
              meaningInput={vm.meaningInput}
              onChangeMeaningInput={vm.setMeaningInput}
              meaningHintStage={vm.meaningHintStage}
              meaningGrade={vm.meaningGrade}
              onRequestMeaningHint={vm.handleRequestMeaningHint}
              onCheckMeaning={vm.handleCheckMeaning}
              onRetryMeaning={vm.handleRetryMeaning}
              onNextCardAfterCorrect={vm.handleNextCardAfterCorrect}
              fillInput={vm.fillInput}
              onChangeFillInput={vm.setFillInput}
              hintStage={vm.hintStage}
              checkFeedback={vm.checkFeedback}
              onRequestHint={vm.handleRequestHint}
              onCheckFillIn={vm.handleCheckFillIn}
              onResetFillIn={() => {
                vm.setFillInput("");
                vm.setCheckFeedback(null);
              }}
              intervalPreviews={vm.intervalPreviews}
              isRecordingReview={vm.isRecordingReview}
              onRate={(rating) => void vm.handleRate(rating)}
              isBookmarked={Boolean(
                vm.currentReview.vocabulary &&
                  vm.bookmarkedIds.has(vm.currentReview.vocabulary.id)
              )}
              isMastered={Boolean(
                vm.currentReview.vocabulary &&
                  vm.masteredIds.has(vm.currentReview.vocabulary.id)
              )}
              onToggleBookmark={(id, e) => void vm.toggleBookmark(id, e)}
              onToggleMastered={(id, e) => void vm.toggleMastered(id, e)}
            />
          ) : (
            <SrsSessionSummary
              activeLanguage={vm.activeLanguage}
              sessionNumber={vm.sessionNumber}
              sessionsCompletedToday={vm.sessionsCompletedToday}
              sessionOutcome={vm.sessionOutcome}
              nextSessionPlan={vm.nextSessionPlan}
              hasAnyQueueCards={vm.srsQueue.length > 0}
              onReviewMissedNow={vm.handleReviewMissedNow}
              onStartNextSmartSession={vm.handleStartNextSmartSession}
              onReplayCurrentList={vm.handleReplayCurrentList}
            />
          )}
        </TabsContent>

        {/* TAB 2: COMPREHENSIVE VOCABULARY DICTIONARY */}
        <TabsContent value="dictionary">
          <VocabularyDictionaryPanel
            activeLanguage={vm.activeLanguage}
            chineseScript={vm.chineseScript}
            isLoading={vm.isLoading}
            loadError={vm.loadError}
            onRetryLoad={vm.retryLoad}
            items={vm.items}
            filteredItems={vm.filteredItems}
            inventoryStats={vm.inventoryStats}
            topics={vm.topics}
            posList={vm.posList}
            searchTerm={vm.searchTerm}
            onChangeSearchTerm={vm.setSearchTerm}
            selectedTopic={vm.selectedTopic}
            onSelectTopic={vm.setSelectedTopic}
            selectedDifficulty={vm.selectedDifficulty}
            onSelectDifficulty={vm.setSelectedDifficulty}
            selectedPos={vm.selectedPos}
            onSelectPos={vm.setSelectedPos}
            collectionFilter={vm.collectionFilter}
            onSelectCollectionFilter={vm.setCollectionFilter}
            hideMeanings={vm.hideMeanings}
            onToggleHideMeanings={() => vm.setHideMeanings((prev) => !prev)}
            revealedIds={vm.revealedIds}
            onToggleRevealMeaning={vm.toggleRevealMeaning}
            visibleLimit={vm.visibleLimit}
            onLoadMore={() => vm.setVisibleLimit((prev) => prev + 36)}
            bookmarkedIds={vm.bookmarkedIds}
            masteredIds={vm.masteredIds}
            onToggleBookmark={(id, e) => void vm.toggleBookmark(id, e)}
            onOpenDetail={vm.setSelectedDetailItem}
          />
        </TabsContent>
      </Tabs>

      {/* Daily Vocabulary Spotlight (Relocated from Dashboard 2.0) */}
      <DailyVocabularyCard
        activeLanguage={vm.activeLanguage}
        items={dailySpotlightItems}
        bookmarkedIds={vm.bookmarkedIds}
        isLoading={vm.isLoading}
        onToggleBookmark={(id) => void vm.toggleBookmark(id)}
      />

      {/* Rich Word Detail Modal */}
      <VocabularyDetailDialog
        item={vm.selectedDetailItem}
        activeLanguage={vm.activeLanguage}
        chineseScript={vm.chineseScript}
        isBookmarked={Boolean(
          vm.selectedDetailItem && vm.bookmarkedIds.has(vm.selectedDetailItem.id)
        )}
        isMastered={Boolean(
          vm.selectedDetailItem && vm.masteredIds.has(vm.selectedDetailItem.id)
        )}
        onClose={() => vm.setSelectedDetailItem(null)}
        onToggleBookmark={(id) => void vm.toggleBookmark(id)}
        onToggleMastered={(id) => void vm.toggleMastered(id)}
      />
    </div>
  );
}

function VocabularyPageFallback() {
  return (
    <div className="space-y-6 pb-10" role="status" aria-label="Đang tải Kho từ vựng SRS">
      <div className="h-36 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      <SrsFlashcardSkeleton />
    </div>
  );
}

export default function VocabularyPage() {
  return (
    <Suspense fallback={<VocabularyPageFallback />}>
      <VocabularySrsContent />
    </Suspense>
  );
}
