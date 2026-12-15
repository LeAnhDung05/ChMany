"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SpeakingLesson } from "@/components/lessons/SpeakingLesson";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Focus, Sparkles } from "lucide-react";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { PUBLIC_TRIAL_LESSON_IDS } from "@/lib/auth/public-learning-routes";
import { useAuthStore } from "@/stores/auth-store";
import { useLessonPlayer } from "@/hooks/use-lesson-player";
import { playSpeech, prefetchSpeech, prefetchSpeechBatch, stopSpeech } from "@/lib/speech";
import type { LessonBlock } from "@/types";
import {
  buildMasteryQuizItems,
  computeLessonProgressStats,
  extractDialogueBlocks,
  extractDialogueSpeakers,
  extractVocabSpotlightWords,
  resolveLessonLanguage,
  resolveSiblingNavigation,
  type DialogueLineItem,
  type StudyMode,
} from "@/lib/lessons/lesson-player-selectors";
import { Button } from "@/components/ui/button";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { AIPersonalTutorDrawer } from "@/components/ai/AIPersonalTutorDrawer";
import { LessonPlayerSkeleton } from "@/components/lessons/LessonPlayerSkeleton";
import { LessonAccessState } from "@/components/lessons/LessonAccessState";
import { LessonHeaderCard } from "@/components/lessons/LessonHeaderCard";
import { LessonStudyModeTabs } from "@/components/lessons/LessonStudyModeTabs";
import { LessonBlockRenderer } from "@/components/lessons/LessonBlockRenderer";
import { LessonRoleplayMode } from "@/components/lessons/LessonRoleplayMode";
import { LessonMasteryMode } from "@/components/lessons/LessonMasteryMode";
import { LessonToolSidebar } from "@/components/lessons/LessonToolSidebar";
import { LessonFooterBar } from "@/components/lessons/LessonFooterBar";

export default function LessonDetailPage() {
  const query = useSearchParams();
  const [full, setFull] = useState<boolean>();
  const params = useParams();
  const lessonId = String(params.lessonId ?? "");
  const trial = PUBLIC_TRIAL_LESSON_IDS.has(lessonId);
  const { user, activeLanguage, setActiveLanguage } = useAuthStore();

  const {
    outcome,
    loading,
    isCompleted,
    completedBlockIds,
    initialFocusIndex,
    notes,
    setNotes,
    notesSavedLabel,
    isSavingNotes,
    isMarkingComplete,
    masteryXpAwarded,
    isClaimingMasteryXp,
    persistenceStatus,
    reload,
    markBlockCompleted,
    toggleBlockCompleted,
    syncFocusStep,
    handleSaveNotes,
    handleMarkCompleted,
    handleClaimMasteryXp,
  } = useLessonPlayer({
    lessonId,
    user,
    onSyncLanguage: setActiveLanguage,
  });

  const shortMode = trial && !(full ?? (query.get("mode") === "full" || isCompleted || initialFocusIndex > 0));

  // UI Studio State — defaults to "focus" (step-by-step bite-sized cards per ChMany 2.0)
  const [studyMode, setStudyMode] = useState<StudyMode>("focus");
  const [focusIndex, setFocusIndex] = useState(0);
  const [checkedObjectives, setCheckedObjectives] = useState<Record<string, boolean>>({});
  const [showAITutor, setShowAITutor] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  // Interactive block controls
  const [hideVocabTranslations, setHideVocabTranslations] = useState(false);
  const [revealedWords, setRevealedWords] = useState<Record<string, boolean>>({});
  const [selectedRoleSpeaker, setSelectedRoleSpeaker] = useState<string>("all");
  const [revealedRoleLines, setRevealedRoleLines] = useState<Record<string, boolean>>({});
  const [showDialogueTranslation, setShowDialogueTranslation] = useState(true);
  const [activeSpeakingLineKey, setActiveSpeakingLineKey] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  // Reset per-lesson UI state when navigating between lessons
  useEffect(() => {
    setFull(undefined);
    setStudyMode("focus");
    setFocusIndex(0);
    setSelectedRoleSpeaker("all");
    setRevealedRoleLines({});
    setRevealedWords({});
    setQuizAnswers({});
    setQuizSubmitted({});
    setCheckedObjectives({});
    setMobileToolsOpen(false);
    stopSpeech();
    setActiveSpeakingLineKey(null);
  }, [lessonId]);

  useEffect(() => {
    setFocusIndex(initialFocusIndex);
  }, [initialFocusIndex]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const readyLesson = outcome?.status === "ready" ? outcome.lesson : null;
  const readyCourse = outcome?.status === "ready" ? outcome.course : null;
  const siblingLessons = useMemo(
    () => (outcome?.status === "ready" ? outcome.siblingLessons : []),
    [outcome]
  );

  const visibleBlocks = useMemo<LessonBlock[]>(
    () => readyLesson?.blocks ?? [],
    [readyLesson?.blocks]
  );
  const lessonLanguage = resolveLessonLanguage(readyLesson, readyCourse, activeLanguage);

  const dialogueBlocks = useMemo(() => extractDialogueBlocks(visibleBlocks), [visibleBlocks]);
  const allSpeakers = useMemo(() => extractDialogueSpeakers(dialogueBlocks), [dialogueBlocks]);
  const allVocabWords = useMemo(() => extractVocabSpotlightWords(visibleBlocks), [visibleBlocks]);
  const masteryQuizItems = useMemo(
    () => buildMasteryQuizItems(visibleBlocks, allVocabWords),
    [visibleBlocks, allVocabWords]
  );
  const grammarCount = useMemo(
    () => visibleBlocks.filter((b) => b.blockType === "grammar_breakdown").length,
    [visibleBlocks]
  );

  const { prevLesson, nextLesson } = useMemo(
    () => resolveSiblingNavigation(siblingLessons, lessonId),
    [siblingLessons, lessonId]
  );

  const progressStats = useMemo(
    () =>
      computeLessonProgressStats({
        blocks: visibleBlocks,
        completedBlockIds,
        isCompleted,
      }),
    [visibleBlocks, completedBlockIds, isCompleted]
  );

  // Pre-warm audio for the currently active Focus block (vocab words / dialogue lines)
  // so clicking play responds immediately without waiting for cold synthesis
  useEffect(() => {
    if (shortMode || visibleBlocks.length === 0) return;
    const activeBlock =
      studyMode === "focus"
        ? visibleBlocks[Math.min(focusIndex, visibleBlocks.length - 1)]
        : visibleBlocks.find(
            (b) => b.blockType === "vocabulary_spotlight" || b.blockType === "dialogue"
          );
    if (!activeBlock) return;

    const phrases: string[] = [];
    if (activeBlock.blockType === "vocabulary_spotlight") {
      const words = Array.isArray(activeBlock.content?.words)
        ? (activeBlock.content.words as Array<{ word?: string; example?: string }>)
        : [];
      for (const w of words.slice(0, 4)) {
        if (w.word) phrases.push(w.word);
      }
    } else if (activeBlock.blockType === "dialogue") {
      const lines = Array.isArray(activeBlock.content?.lines)
        ? (activeBlock.content.lines as DialogueLineItem[])
        : [];
      for (const line of lines.slice(0, 3)) {
        if (line.text) phrases.push(line.text);
      }
    }
    if (phrases.length > 0) {
      prefetchSpeechBatch(phrases, lessonLanguage);
    }
  }, [shortMode, studyMode, focusIndex, visibleBlocks, lessonLanguage]);

  // Keyboard navigation in Focus Mode (ArrowLeft / ArrowRight)
  useEffect(() => {
    if (shortMode || studyMode !== "focus" || visibleBlocks.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setFocusIndex((prev) => Math.min(visibleBlocks.length - 1, prev + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setFocusIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortMode, studyMode, visibleBlocks.length]);

  const handlePlayFullDialogue = useCallback(
    (blockId: string, lines: DialogueLineItem[]) => {
      if (typeof window === "undefined") return;

      if (activeSpeakingLineKey) {
        stopSpeech();
        setActiveSpeakingLineKey(null);
        return;
      }

      const speakerVoiceMap = new Map<string, "Kore" | "Aoede">();
      const resolveDialogueVoice = (index: number): "Kore" | "Aoede" => {
        const line = lines[index];
        const speakerKey = (line?.speaker || `speaker_${index % 2}`).trim().toLowerCase();
        if (!speakerVoiceMap.has(speakerKey)) {
          const firstVoice = lessonLanguage === "zh" ? "Aoede" : "Kore";
          const secondVoice = firstVoice === "Kore" ? "Aoede" : "Kore";
          speakerVoiceMap.set(
            speakerKey,
            speakerVoiceMap.size % 2 === 0 ? firstVoice : secondVoice
          );
        }
        return speakerVoiceMap.get(speakerKey) ?? (lessonLanguage === "zh" ? "Aoede" : "Kore");
      };

      const speakLineAt = (index: number) => {
        if (index >= lines.length) {
          setActiveSpeakingLineKey(null);
          return;
        }
        const line = lines[index];
        const lineVoice = resolveDialogueVoice(index);

        if (index + 1 < lines.length) {
          const nextLine = lines[index + 1];
          const nextVoice = resolveDialogueVoice(index + 1);
          prefetchSpeech(nextLine.text, lessonLanguage, { geminiVoice: nextVoice });
        }

        setActiveSpeakingLineKey(`${blockId}_${index}`);
        playSpeech(
          line.text,
          lessonLanguage,
          0.95,
          () => {
            speakLineAt(index + 1);
          },
          {
            geminiVoice: lineVoice,
            onError: () => {
              setActiveSpeakingLineKey(null);
            },
          }
        );
      };

      stopSpeech();
      speakLineAt(0);
    },
    [activeSpeakingLineKey, lessonLanguage]
  );

  const handleSelectQuizOption = useCallback(
    (blockId: string, option: string) => {
      setQuizAnswers((prev) => ({ ...prev, [blockId]: option }));
      setQuizSubmitted((prev) => ({ ...prev, [blockId]: true }));
      const exercise = visibleBlocks.find((b) => b.id === blockId && b.blockType === "exercise_embed");
      if (!exercise) return;
      const answer = exercise.content.correctAnswer;
      const prompt = exercise.content.prompt || exercise.content.question;
      const correct = answer === option;
      markBlockCompleted(blockId, correct);
      if (!correct && typeof answer === "string" && typeof prompt === "string") {
        const notebook = useMistakeNotebookStore.getState();
        notebook.hydrateFromStorage();
        notebook.recordMistake({
          languageCode: lessonLanguage, prompt, correctAnswer: answer,
          userWrongAnswer: option, explanationVi: exercise.content.explanationVi,
          source: "lesson_drill",
        });
      }
    },
    [markBlockCompleted, visibleBlocks, lessonLanguage]
  );

  const handleSelectOutlineBlock = useCallback(
    (index: number, blockId: string) => {
      setMobileToolsOpen(false);
      if (studyMode === "focus") {
        setFocusIndex(index);
        return;
      }
      if (studyMode !== "all") {
        setStudyMode("all");
      }
      setTimeout(() => {
        document.getElementById(`lesson-block-${blockId}`)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 40);
    },
    [studyMode]
  );

  if (loading) {
    return <LessonPlayerSkeleton />;
  }

  if (!outcome || outcome.status !== "ready" || !readyLesson) {
    return (
      <LessonAccessState
        lessonId={lessonId}
        outcome={
          outcome && outcome.status !== "ready"
            ? outcome
            : { status: "not_found", message: "Không tìm thấy bài học." }
        }
        onRetry={() => void reload()}
      />
    );
  }

  const safeFocusIndex = Math.min(focusIndex, Math.max(0, visibleBlocks.length - 1));

  const renderBlock = (block: LessonBlock, idx: number) => (
    <LessonBlockRenderer
      key={block.id}
      block={block}
      blockIndex={idx}
      totalBlocks={visibleBlocks.length}
      lessonLanguage={lessonLanguage}
      isBlockDone={Boolean(completedBlockIds[block.id]) || isCompleted}
      onToggleBlockCompleted={toggleBlockCompleted}
      activeSpeakingLineKey={activeSpeakingLineKey}
      selectedRoleSpeaker={selectedRoleSpeaker}
      revealedRoleLines={revealedRoleLines}
      showDialogueTranslation={showDialogueTranslation}
      onPlayFullDialogue={handlePlayFullDialogue}
      onEnterRoleplay={() => setStudyMode("roleplay")}
      onRevealRoleLine={(key) => setRevealedRoleLines((prev) => ({ ...prev, [key]: true }))}
      hideVocabTranslations={hideVocabTranslations}
      revealedWords={revealedWords}
      onToggleHideVocabTranslations={() => {
        setHideVocabTranslations((prev) => !prev);
        setRevealedWords({});
      }}
      onRevealWord={(key) => setRevealedWords((prev) => ({ ...prev, [key]: true }))}
      quizAnswer={quizAnswers[block.id]}
      quizSubmitted={Boolean(quizSubmitted[block.id])}
      onSelectQuizOption={handleSelectQuizOption}
    />
  );

  const sidebarNode = (
    <LessonToolSidebar
      lessonId={readyLesson.id}
      blocks={visibleBlocks}
      completedBlockIds={completedBlockIds}
      isCompleted={isCompleted}
      studyMode={studyMode}
      focusIndex={safeFocusIndex}
      siblingLessons={siblingLessons}
      notes={notes}
      notesSavedLabel={notesSavedLabel}
      isSavingNotes={isSavingNotes}
      user={user}
      onSelectBlock={handleSelectOutlineBlock}
      onNotesChange={setNotes}
      onSaveNotes={() => void handleSaveNotes()}
      onOpenAITutor={() => setShowAITutor(true)}
    />
  );

  if (shortMode) {
    return (
      <div className="mx-auto max-w-2xl space-y-3 pb-8">
        <h1 className="text-base font-bold">{readyLesson.titleVi}</h1>
        <SpeakingLesson language={lessonLanguage} contentRef={lessonId} traditional={user?.preferredChineseScript === "traditional"} onContinue={() => setFull(true)} />
        <button type="button" onClick={() => setFull(true)} className="w-full py-3 text-sm font-bold text-primary hover:underline">Bài đầy đủ và công cụ</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {trial && <button type="button" className="font-semibold text-primary" onClick={() => setFull(false)}>← Luyện hội thoại 3 phút</button>}
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 xl:grid-cols-[minmax(0,840px)_320px] gap-6 items-start">
        {/* MAIN READING & INTERACTIVE COLUMN (Optimal 760–840px reading measure) */}
        <div className="space-y-6 min-w-0">
          <LessonHeaderCard
            lesson={readyLesson}
            course={readyCourse}
            lessonLanguage={lessonLanguage}
            user={user}
            isCompleted={isCompleted}
            vocabCount={allVocabWords.length}
            grammarCount={grammarCount}
            dialogueCount={dialogueBlocks.length}
            completedBlocksCount={progressStats.completedBlocksCount}
            totalBlocksCount={progressStats.totalBlocksCount}
            progressPercent={progressStats.progressPercent}
            checkedObjectives={checkedObjectives}
            onToggleObjective={(obj) =>
              setCheckedObjectives((prev) => ({ ...prev, [obj]: !prev[obj] }))
            }
            onOpenAITutor={() => setShowAITutor(true)}
            onToggleMobileTools={() => setMobileToolsOpen((prev) => !prev)}
            mobileToolsOpen={mobileToolsOpen}
          />

          {/* Mobile/Tablet Collapsible Tool Panel */}
          {mobileToolsOpen && <div className="xl:hidden">{sidebarNode}</div>}

          {/* 4-Mode Studio Selector */}
          <LessonStudyModeTabs studyMode={studyMode} onChangeMode={setStudyMode} />

          {/* MODE 1: ALL BLOCKS (THEORY) */}
          {studyMode === "all" && (
            <div className="space-y-6">
              {visibleBlocks.length > 0 ? (
                visibleBlocks.map((block, idx) => renderBlock(block, idx))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  Nội dung chi tiết của bài học này đang được cập nhật.
                </div>
              )}
            </div>
          )}

          {/* MODE 2: FOCUS STEP-BY-STEP */}
          {studyMode === "focus" && visibleBlocks.length > 0 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-primary flex items-center gap-1.5">
                    <Focus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Chế độ Tập Trung — Bước {safeFocusIndex + 1} / {visibleBlocks.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Dùng phím mũi tên{" "}
                    <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px]">
                      ←
                    </kbd>{" "}
                    <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px]">
                      →
                    </kbd>{" "}
                    để chuyển nhanh giữa các phần kiến thức.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {visibleBlocks.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-current={i === safeFocusIndex ? "step" : undefined}
                      onClick={() => {
                        setFocusIndex(i);
                        syncFocusStep(i);
                      }}
                      className={`h-7 w-7 rounded-lg text-xs font-bold transition-colors ${
                        i === safeFocusIndex
                          ? "bg-primary text-white shadow-2xs"
                          : completedBlockIds[b.id] || isCompleted
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              {renderBlock(visibleBlocks[safeFocusIndex], safeFocusIndex)}

              <div className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safeFocusIndex === 0}
                  onClick={() => setFocusIndex((prev) => Math.max(0, prev - 1))}
                  className="gap-1.5 text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Bước trước</span>
                </Button>

                {safeFocusIndex < visibleBlocks.length - 1 ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const currentBlock = visibleBlocks[safeFocusIndex];
                      if (currentBlock && currentBlock.blockType !== "exercise_embed") markBlockCompleted(currentBlock.id, true);
                      const nextIdx = Math.min(visibleBlocks.length - 1, safeFocusIndex + 1);
                      setFocusIndex(nextIdx);
                      syncFocusStep(nextIdx);
                    }}
                    className="gap-1.5 text-xs font-bold"
                  >
                    <span>Tiếp tục đến phần {safeFocusIndex + 2}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const currentBlock = visibleBlocks[safeFocusIndex];
                      if (currentBlock && currentBlock.blockType !== "exercise_embed") markBlockCompleted(currentBlock.id, true);
                      setStudyMode("mastery");
                    }}
                    className="gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Chuyển sang Flashcard &amp; Quiz →</span>
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* MODE 3: ROLEPLAY & SHADOWING */}
          {studyMode === "roleplay" && (
            <LessonRoleplayMode
              lessonLanguage={lessonLanguage}
              lessonTitle={readyLesson.titleVi}
              lessonLevel={readyCourse?.levelCode}
              keyPhrases={allVocabWords.map((w) => w.word).filter(Boolean).slice(0, 5)}
              allSpeakers={allSpeakers}
              dialogueBlocks={dialogueBlocks}
              selectedRoleSpeaker={selectedRoleSpeaker}
              showDialogueTranslation={showDialogueTranslation}
              onSelectRoleSpeaker={(speaker) => {
                setSelectedRoleSpeaker(speaker);
                setRevealedRoleLines({});
              }}
              onToggleDialogueTranslation={() => setShowDialogueTranslation((prev) => !prev)}
              onSwitchToMastery={() => setStudyMode("mastery")}
              renderBlock={renderBlock}
            />
          )}

          {/* MODE 4: MASTERY FLASHCARDS & CHECKPOINT QUIZ */}
          {studyMode === "mastery" && (
            <LessonMasteryMode
              lessonLanguage={lessonLanguage}
              blocks={visibleBlocks}
              vocabWords={allVocabWords}
              quizItems={masteryQuizItems}
              user={user}
              masteryXpAwarded={masteryXpAwarded}
              isClaimingMasteryXp={isClaimingMasteryXp}
              onClaimMasteryXp={(count) => void handleClaimMasteryXp(count)}
            />
          )}

          {/* Persistence Feedback */}
          {persistenceStatus.state !== "idle" && (
            <PersistenceStatusBanner
              status={persistenceStatus}
              onRetry={() => void handleMarkCompleted()}
            />
          )}

          {/* Completion & Sibling Navigation Bar */}
          <LessonFooterBar
            lessonId={readyLesson.id}
            parentCourseId={readyCourse?.id ?? null}
            prevLesson={prevLesson}
            nextLesson={nextLesson}
            user={user}
            isCompleted={isCompleted}
            isMarkingComplete={isMarkingComplete}
            onMarkCompleted={() => void handleMarkCompleted()}
          />
        </div>

        {/* DESKTOP RIGHT TOOL PANEL (Outline + Sibling Lessons + Notes + AI Tutor) */}
        <div className="hidden xl:block min-w-0">{sidebarNode}</div>
      </div>

      <AIPersonalTutorDrawer
        isOpen={showAITutor}
        onClose={() => setShowAITutor(false)}
        lessonId={readyLesson.id}
      />
    </div>
  );
}
