"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { useAuthStore } from "@/stores/auth-store";
import { Lesson, LessonBlock } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { playSpeech, prefetchSpeech, stopSpeech } from "@/lib/speech";
import confetti from "canvas-confetti";
import { AIPersonalTutorDrawer } from "@/components/ai/AIPersonalTutorDrawer";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Lock,
  FileEdit,
  Bot,
  Target,
  Check,
  X,
  Layers,
  Focus,
  Mic,
  Brain,
  Eye,
  EyeOff,
  Play,
  Square,
  RotateCcw,
  Trophy,
  BookOpen,
} from "lucide-react";

type StudyMode = "all" | "focus" | "roleplay" | "mastery";

interface DialogueLineItem {
  speaker: string;
  text: string;
  translationVi: string;
}

interface VocabSpotlightWord {
  word: string;
  pronunciation?: string;
  simplified?: string;
  traditional?: string;
  translation: string;
  example?: string;
}

interface GrammarTableRow {
  gender?: string;
  question?: string;
  article?: string;
  structure?: string;
  example?: string;
  plural?: string;
  note?: string;
}

interface MasteryQuizItem {
  id: string;
  title: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

export default function LessonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;
  const { user, activeLanguage, setActiveLanguage } = useAuthStore();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [prevLessonId, setPrevLessonId] = useState<string | null>(null);
  const [nextLessonId, setNextLessonId] = useState<string | null>(null);
  const [parentCourseId, setParentCourseId] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAITutor, setShowAITutor] = useState(false);

  // Multi-Mode Learning Studio State
  const [studyMode, setStudyMode] = useState<StudyMode>("all");
  const [focusIndex, setFocusIndex] = useState(0);
  const [completedBlockIds, setCompletedBlockIds] = useState<Record<string, boolean>>({});
  const [checkedObjectives, setCheckedObjectives] = useState<Record<string, boolean>>({});

  // Active Recall State for Vocabulary Spotlight
  const [hideVocabTranslations, setHideVocabTranslations] = useState(false);
  const [revealedWords, setRevealedWords] = useState<Record<string, boolean>>({});

  // Roleplay & Shadowing State
  const [selectedRoleSpeaker, setSelectedRoleSpeaker] = useState<string>("all");
  const [revealedRoleLines, setRevealedRoleLines] = useState<Record<string, boolean>>({});
  const [showDialogueTranslation, setShowDialogueTranslation] = useState(true);
  const [activeSpeakingLineKey, setActiveSpeakingLineKey] = useState<string | null>(null);

  // Mastery Mode (Flashcards + Checkpoint Quiz) State
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState(false);
  const [masteredFlashcards, setMasteredFlashcards] = useState<Record<string, boolean>>({});
  const [masteryQuizAnswers, setMasteryQuizAnswers] = useState<Record<string, string>>({});
  const [masteryXpAwarded, setMasteryXpAwarded] = useState(false);
  const [isClaimingMasteryXp, setIsClaimingMasteryXp] = useState(false);

  // Interactive Quiz State inside Lesson
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  // Student Notes & Persistence Status State
  const [notes, setNotes] = useState("");
  const [notesSavedLabel, setNotesSavedLabel] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(false);
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);

  const lessonLanguage = lesson?.languageCode ?? activeLanguage;

  const isLocked = false;

  const visibleBlocks = useMemo<LessonBlock[]>(() => {
    if (!lesson?.blocks) return [];
    return isLocked ? lesson.blocks.slice(0, 1) : lesson.blocks;
  }, [lesson?.blocks, isLocked]);

  const dialogueBlocks = useMemo<LessonBlock[]>(() => {
    return visibleBlocks.filter((b) => b.blockType === "dialogue");
  }, [visibleBlocks]);

  const allSpeakers = useMemo<string[]>(() => {
    const speakerSet = new Set<string>();
    dialogueBlocks.forEach((b) => {
      const lines = (b.content?.lines as DialogueLineItem[] | undefined) ?? [];
      lines.forEach((line) => {
        if (line.speaker) speakerSet.add(line.speaker);
      });
    });
    return Array.from(speakerSet);
  }, [dialogueBlocks]);

  const allVocabWords = useMemo<VocabSpotlightWord[]>(() => {
    const list: VocabSpotlightWord[] = [];
    visibleBlocks
      .filter((b) => b.blockType === "vocabulary_spotlight")
      .forEach((b) => {
        const words = (b.content?.words as VocabSpotlightWord[] | undefined) ?? [];
        words.forEach((w) => list.push(w));
      });
    return list;
  }, [visibleBlocks]);

  const masteryQuizItems = useMemo<MasteryQuizItem[]>(() => {
    const items: MasteryQuizItem[] = [];

    // 1. Include all exercise_embed blocks from the lesson
    visibleBlocks
      .filter((b) => b.blockType === "exercise_embed")
      .forEach((b, idx) => {
        const promptText = String(b.content?.prompt || b.content?.question || "");
        const options = Array.isArray(b.content?.options) ? (b.content.options as string[]) : [];
        const correctAnswer = String(b.content?.correctAnswer || "");
        const explanationVi = String(b.content?.explanationVi || "");
        if (promptText && options.length > 0 && correctAnswer) {
          items.push({
            id: `ex_${b.id}_${idx}`,
            title: String(b.content?.title || `Câu hỏi bài tập #${idx + 1}`),
            prompt: promptText,
            options,
            correctAnswer,
            explanationVi,
          });
        }
      });

    // 2. Auto-generate active-recall vocabulary questions from vocabulary_spotlight
    if (allVocabWords.length >= 2) {
      allVocabWords.slice(0, 4).forEach((targetWord, idx) => {
        const distractors = allVocabWords
          .filter((w) => w.word !== targetWord.word)
          .map((w) => w.translation)
          .slice(0, 3);
        const fallbackDistractors = [
          "tạm biệt / hẹn gặp lại",
          "nhà ga trung tâm",
          "hóa đơn thanh toán",
        ];
        while (distractors.length < 3) {
          const candidate = fallbackDistractors[distractors.length];
          if (candidate && candidate !== targetWord.translation && !distractors.includes(candidate)) {
            distractors.push(candidate);
          } else {
            break;
          }
        }
        // Deterministic option order based on index
        const options = [...distractors];
        const insertPos = idx % (options.length + 1);
        options.splice(insertPos, 0, targetWord.translation);

        items.push({
          id: `voc_recall_${idx}_${targetWord.word}`,
          title: `Phản xạ từ vựng #${idx + 1}`,
          prompt: `Từ/cụm từ "${targetWord.word}" có nghĩa tiếng Việt chính xác là gì?`,
          options,
          correctAnswer: targetWord.translation,
          explanationVi: `"${targetWord.word}" nghĩa là "${targetWord.translation}".${
            targetWord.example ? ` Ví dụ: ${targetWord.example}` : ""
          }`,
        });
      });
    }

    return items;
  }, [visibleBlocks, allVocabWords]);

  const loadLessonAndProgress = useCallback(async () => {
    setLoading(true);
    setStudyMode("all");
    setFocusIndex(0);
    setFlashcardIndex(0);
    setIsFlashcardFlipped(false);
    setSelectedRoleSpeaker("all");
    setMasteryQuizAnswers({});
    setMasteryXpAwarded(false);

    const fetched = await browserCatalogClient.getLessonById(lessonId);
    const data = fetched?.lesson ?? null;
    setLesson(data);
    if (data && fetched) {
      if (fetched.course) {
        setParentCourseId(fetched.course.id);
        if (fetched.course.languageCode === "de" || fetched.course.languageCode === "zh") {
          setActiveLanguage(fetched.course.languageCode);
        }
      }
      const allCourseLessons = fetched.siblingLessons ?? [];
      const currentIndex = allCourseLessons.findIndex((l) => l.id === lessonId);
      if (currentIndex > 0) {
        setPrevLessonId(allCourseLessons[currentIndex - 1].id);
      } else {
        setPrevLessonId(null);
      }
      if (currentIndex >= 0 && currentIndex < allCourseLessons.length - 1) {
        setNextLessonId(allCourseLessons[currentIndex + 1].id);
      } else {
        setNextLessonId(null);
      }
    }

    // Render lesson immediately once catalog content resolves; sync learner progress asynchronously
    setLoading(false);

    if (user && studentDataReadiness.durablePersistence) {
      setPersistenceStatus({
        state: "syncing",
        message: "Đang đồng bộ tiến độ bài học từ máy chủ...",
      });
      try {
        const detail = await browserLearningClient.getLessonProgressDetail(lessonId);
        setIsCompleted(Boolean(detail?.isCompleted));
        if (detail?.notesText) {
          setNotes(detail.notesText);
        } else {
          try {
            const legacyNote = localStorage.getItem(`lesson_notes_${lessonId}`);
            if (legacyNote) {
              setNotes(legacyNote);
              await browserLearningClient.migrateLocalLearningState({
                lessonNotes: { [lessonId]: legacyNote },
              });
              localStorage.removeItem(`lesson_notes_${lessonId}`);
            }
          } catch {}
        }
        setPersistenceStatus({ state: "idle" });
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
      }
    } else {
      try {
        const savedNotes = localStorage.getItem(`lesson_notes_${lessonId}`);
        if (savedNotes) setNotes(savedNotes);
      } catch {}
    }
  }, [lessonId, user, setActiveLanguage]);

  useEffect(() => {
    void loadLessonAndProgress();
  }, [loadLessonAndProgress]);

  // Keyboard navigation in Focus Mode (ArrowLeft / ArrowRight)
  useEffect(() => {
    if (studyMode !== "focus" || visibleBlocks.length === 0) return;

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
  }, [studyMode, visibleBlocks.length]);

  // Stop speech synthesis on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleSaveNotes = async () => {
    if (user && studentDataReadiness.durablePersistence && lesson) {
      setPersistenceStatus({
        state: "saving",
        message: "Đang lưu ghi chú bài học lên máy chủ...",
      });
      try {
        await browserLearningClient.saveLessonProgress(lesson.id, {
          isCompleted,
          notesText: notes,
        });
        setNotesSavedLabel("Đã lưu lên máy chủ");
        setPersistenceStatus({
          state: "saved",
          message: "Đã lưu ghi chú lên máy chủ.",
          updatedAt: new Date().toISOString(),
        });
        setTimeout(() => setNotesSavedLabel(null), 2500);
      } catch (err) {
        setNotesSavedLabel(null);
        setPersistenceStatus(classifyPersistenceError(err));
      }
      return;
    }

    try {
      localStorage.setItem(`lesson_notes_${lessonId}`, notes);
      setNotesSavedLabel("Đã lưu tạm trên trình duyệt (đăng nhập để đồng bộ)");
      setTimeout(() => setNotesSavedLabel(null), 2500);
    } catch {}
  };

  const handleSelectOption = (blockId: string, option: string) => {
    setQuizAnswers((prev) => ({ ...prev, [blockId]: option }));
    setQuizSubmitted((prev) => ({ ...prev, [blockId]: true }));
    setCompletedBlockIds((prev) => ({ ...prev, [blockId]: true }));
  };

  const toggleBlockCompleted = (blockId: string) => {
    setCompletedBlockIds((prev) => ({ ...prev, [blockId]: !prev[blockId] }));
  };

  const toggleObjectiveChecked = (objective: string) => {
    setCheckedObjectives((prev) => ({ ...prev, [objective]: !prev[objective] }));
  };

  const handlePlayFullDialogue = (blockId: string, lines: DialogueLineItem[]) => {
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
        speakerVoiceMap.set(speakerKey, speakerVoiceMap.size % 2 === 0 ? firstVoice : secondVoice);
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

      // Pre-warm the next dialogue line while this one plays so transitions have zero gap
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
  };

  const handleClaimMasteryXp = async () => {
    if (!user || !lesson || !studentDataReadiness.durablePersistence || masteryXpAwarded || isClaimingMasteryXp) {
      return;
    }
    setIsClaimingMasteryXp(true);
    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      await browserLearningClient.awardPracticeXp({
        amount: 15,
        source: "practice_activity",
        descriptionVi: `Hoàn thành Tổng ôn Phản xạ bài học: ${lesson.titleVi}`,
        idempotencyKey: `lesson_mastery:${lesson.id}:${todayIso}`,
        metadata: {
          lessonId: lesson.id,
          quizCount: masteryQuizItems.length,
        },
      });
      setMasteryXpAwarded(true);
      confetti({
        particleCount: 55,
        spread: 55,
        origin: { y: 0.75 },
      });
    } catch (err) {
      setPersistenceStatus(classifyPersistenceError(err));
    } finally {
      setIsClaimingMasteryXp(false);
    }
  };

  const handleMarkCompleted = async () => {
    if (!user || !lesson || !studentDataReadiness.durablePersistence || isMarkingComplete) return;

    setIsMarkingComplete(true);
    setPersistenceStatus({
      state: "saving",
      message: "Đang lưu tiến độ hoàn thành bài học lên máy chủ...",
    });

    try {
      await browserLearningClient.saveLessonProgress(lesson.id, {
        isCompleted: true,
        completionPercent: 100,
        lastBlockIndex: Math.max(0, (lesson.blocks?.length ?? 1) - 1),
        notesText: notes || undefined,
      });

      setIsCompleted(true);
      setPersistenceStatus({
        state: "saved",
        message: "Đã lưu hoàn thành bài học và cộng XP lên máy chủ.",
        updatedAt: new Date().toISOString(),
      });

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (err) {
      setPersistenceStatus(classifyPersistenceError(err));
    } finally {
      setIsMarkingComplete(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-slate-500">Đang tải nội dung bài học...</div>;
  }

  if (!lesson) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-lg font-bold text-slate-800">Không tìm thấy bài học</h2>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/courses")}>
          Quay lại khóa học
        </Button>
      </div>
    );
  }

  const completedBlocksCount = isCompleted
    ? visibleBlocks.length
    : visibleBlocks.filter((b) => completedBlockIds[b.id]).length;
  const blockProgressPercent = isCompleted
    ? 100
    : visibleBlocks.length > 0
      ? Math.round((completedBlocksCount / visibleBlocks.length) * 100)
      : 0;

  const renderLessonBlock = (block: LessonBlock, blockIndex: number) => {
    const isBlockDone = Boolean(completedBlockIds[block.id]) || isCompleted;
    const grammarRows = (block.content?.table as GrammarTableRow[] | undefined) ?? [];
    const usesQuestionTableSchema = grammarRows.some((r) => Boolean(r.question));

    return (
      <div key={block.id} className="transition-all space-y-2">
        {/* Block Header Meta Strip */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Phần {blockIndex + 1} / {visibleBlocks.length} •{" "}
            {block.blockType === "rich_text"
              ? "Kiến thức cốt lõi"
              : block.blockType === "dialogue"
                ? "Hội thoại tình huống"
                : block.blockType === "vocabulary_spotlight"
                  ? "Từ vựng trọng tâm"
                  : block.blockType === "grammar_breakdown"
                    ? "Phân tích ngữ pháp"
                    : block.blockType === "exercise_embed"
                      ? "Bài tập tương tác"
                      : "Mẹo ghi nhớ"}
          </span>

          <button
            type="button"
            onClick={() => toggleBlockCompleted(block.id)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
              isBlockDone
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <CheckCircle2 className={`h-3 w-3 ${isBlockDone ? "text-emerald-600" : "text-slate-400"}`} />
            <span>{isBlockDone ? "Đã nắm vững" : "Đánh dấu đã hiểu"}</span>
          </button>
        </div>

        {/* BLOCK TYPE: RICH TEXT */}
        {block.blockType === "rich_text" && (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="text-base font-bold text-slate-900">
                {block.content.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p>{block.content.body}</p>
              {block.content.contentType === "reading" && (
                <div className="mt-4 space-y-3">
                  {block.content.grammarNotes?.length > 0 && (
                    <section aria-label="Ghi chú ngữ pháp trong bài đọc">
                      <h3 className="font-semibold text-slate-900">Điểm ngữ pháp cần chú ý</h3>
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {block.content.grammarNotes.map((note: string, noteIdx: number) => (
                          <li key={noteIdx}>{note}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {block.content.translationVi && (
                    <details className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <summary className="cursor-pointer font-semibold text-slate-800">
                        Mở bản dịch tiếng Việt
                      </summary>
                      <p className="mt-2">{block.content.translationVi}</p>
                    </details>
                  )}
                </div>
              )}
              {(block.content.writingAssessment || block.content.speakingAssessment) && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {block.content.writingAssessment && (
                    <section aria-label="Tiêu chí tự kiểm tra bài viết">
                      <h3 className="font-semibold text-slate-900">Tự kiểm tra bài viết</h3>
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {block.content.writingAssessment.criteriaVi?.map(
                          (criterion: string, criterionIdx: number) => (
                            <li key={criterionIdx}>{criterion}</li>
                          )
                        )}
                      </ul>
                      {block.content.writingAssessment.sampleResponseVi && (
                        <p className="mt-2">
                          <span className="font-medium">Bài mẫu:</span>{" "}
                          {block.content.writingAssessment.sampleResponseVi}
                        </p>
                      )}
                    </section>
                  )}
                  {block.content.speakingAssessment && (
                    <section aria-label="Tiêu chí tự kiểm tra bài nói">
                      <h3 className="font-semibold text-slate-900">Tự kiểm tra bài nói</h3>
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {block.content.speakingAssessment.criteriaVi?.map(
                          (criterion: string, criterionIdx: number) => (
                            <li key={criterionIdx}>{criterion}</li>
                          )
                        )}
                      </ul>
                    </section>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* BLOCK TYPE: DIALOGUE */}
        {block.blockType === "dialogue" && (
          <Card className="border-indigo-100 bg-indigo-50/20 shadow-sm">
            <CardHeader className="p-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <MessageSquare className="h-4 w-4" />
                <span>{block.content.title}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handlePlayFullDialogue(
                      block.id,
                      (block.content.lines as DialogueLineItem[] | undefined) ?? []
                    )
                  }
                  className="h-7 text-[11px] gap-1 border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                >
                  {activeSpeakingLineKey?.startsWith(`${block.id}_`) ? (
                    <>
                      <Square className="h-3 w-3 fill-indigo-600" />
                      <span>Dừng đọc mẫu</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 fill-indigo-600" />
                      <span>Nghe toàn bộ hội thoại</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStudyMode("roleplay")}
                  className="h-7 text-[11px] gap-1 text-primary hover:bg-indigo-100/60"
                >
                  <Mic className="h-3 w-3" />
                  <span>Luyện nhập vai</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-3">
              {block.content.audioStatus === "audio_pending" && (
                <p
                  className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
                  role="status"
                >
                  Có transcript; bản thu âm chưa có. Nút phát dùng giọng tổng hợp của trình duyệt.
                </p>
              )}
              {((block.content.lines as DialogueLineItem[] | undefined) ?? []).map(
                (line, lIdx) => {
                  const lineKey = `${block.id}_${lIdx}`;
                  const isCurrentlySpeaking = activeSpeakingLineKey === lineKey;
                  const isRoleClozed =
                    selectedRoleSpeaker !== "all" &&
                    line.speaker === selectedRoleSpeaker &&
                    !revealedRoleLines[lineKey];

                  return (
                    <div
                      key={lIdx}
                      className={`rounded-xl border p-3.5 shadow-sm transition-all ${
                        isCurrentlySpeaking
                          ? "border-primary bg-indigo-50/80 ring-2 ring-primary/20"
                          : "border-indigo-100/70 bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-primary flex items-center gap-1.5">
                          <span>{line.speaker}</span>
                          {selectedRoleSpeaker === line.speaker && (
                            <Badge variant="default" className="text-[10px] py-0 px-1.5">
                              Vai của bạn
                            </Badge>
                          )}
                        </span>
                        <AudioPronounceButton
                          text={line.text}
                          language={lessonLanguage}
                          size="xs"
                        />
                      </div>

                      {isRoleClozed ? (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedRoleLines((prev) => ({ ...prev, [lineKey]: true }))
                          }
                          className="mt-1 w-full rounded-lg border border-dashed border-indigo-300 bg-indigo-50/60 p-2.5 text-left text-xs font-semibold text-indigo-800 hover:bg-indigo-100/70 transition-colors"
                        >
                          🎙️ Đến lượt bạn nói câu của <strong>{line.speaker}</strong>! (Gợi ý nghĩa:{" "}
                          <em>{line.translationVi}</em>) — Nhấn để hiện đáp án mẫu
                        </button>
                      ) : (
                        <p className="text-sm font-semibold text-slate-900">{line.text}</p>
                      )}

                      {showDialogueTranslation && (
                        <p className="text-xs text-slate-500 mt-1">{line.translationVi}</p>
                      )}
                    </div>
                  );
                }
              )}
            </CardContent>
          </Card>
        )}

        {/* BLOCK TYPE: VOCABULARY SPOTLIGHT */}
        {block.blockType === "vocabulary_spotlight" && (
          <Card className="border-amber-200/80 bg-amber-50/20 shadow-sm">
            <CardHeader className="p-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>{block.content.title}</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setHideVocabTranslations((prev) => !prev);
                  setRevealedWords({});
                }}
                className="h-7 text-[11px] gap-1.5 border-amber-300 bg-white text-amber-900 hover:bg-amber-100/60"
              >
                {hideVocabTranslations ? (
                  <>
                    <Eye className="h-3 w-3 text-amber-700" />
                    <span>Hiện toàn bộ nghĩa</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3 w-3 text-amber-700" />
                    <span>Chế độ tự nhớ nghĩa (Active Recall)</span>
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {((block.content.words as VocabSpotlightWord[] | undefined) ?? []).map(
                  (w, wIdx) => {
                    const wordKey = `${block.id}_${wIdx}`;
                    const isMeaningHidden = hideVocabTranslations && !revealedWords[wordKey];

                    return (
                      <div
                        key={wIdx}
                        className="rounded-xl border border-amber-200/60 bg-white p-3.5 transition-all hover:border-amber-300"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-amber-950">{w.word}</span>
                          <AudioPronounceButton
                            text={w.word}
                            language={lessonLanguage}
                            size="xs"
                          />
                        </div>
                        {w.pronunciation && (
                          <p className="mt-1 text-[11px] font-medium text-indigo-700">
                            {w.pronunciation}
                          </p>
                        )}
                        {(w.simplified || w.traditional) && w.simplified !== w.traditional && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            简体 {w.simplified || "—"} · 繁體 {w.traditional || "—"}
                          </p>
                        )}
                        {isMeaningHidden ? (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedWords((prev) => ({ ...prev, [wordKey]: true }))
                            }
                            className="mt-2 w-full rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-2.5 py-1.5 text-left text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            Nhấn để kiểm tra nghĩa tiếng Việt →
                          </button>
                        ) : (
                          <p className="text-xs text-slate-700 font-medium mt-1">
                            {w.translation}
                          </p>
                        )}
                        {w.example && (
                          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5">
                            <p className="text-[11px] text-slate-500 italic">Ví dụ: {w.example}</p>
                            <AudioPronounceButton
                              text={w.example}
                              language={lessonLanguage}
                              size="xs"
                            />
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* BLOCK TYPE: GRAMMAR BREAKDOWN */}
        {block.blockType === "grammar_breakdown" && (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span>{block.content.title}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-4 text-xs sm:text-sm text-slate-700">
              <p className="leading-relaxed">{block.content.explanation}</p>
              {grammarRows.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 mt-3">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                      <tr>
                        <th className="p-3 font-semibold">
                          {usesQuestionTableSchema ? "Ngữ cảnh / Câu hỏi" : "Hạng mục / Giống"}
                        </th>
                        {!usesQuestionTableSchema && (
                          <th className="p-3 font-semibold">Công thức / Quán từ</th>
                        )}
                        <th className="p-3 font-semibold">Ví dụ minh họa</th>
                        <th className="p-3 font-semibold">Ghi chú / Ý nghĩa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {grammarRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/50">
                          <td className="p-3 font-medium text-slate-900">
                            {row.gender ?? row.question ?? "—"}
                          </td>
                          {!usesQuestionTableSchema && (
                            <td className="p-3 font-bold text-primary">
                              {row.article ?? row.structure ?? "—"}
                            </td>
                          )}
                          <td className="p-3 text-slate-700 font-medium">{row.example ?? "—"}</td>
                          <td className="p-3 text-slate-500">
                            {row.plural ?? row.note ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* BLOCK TYPE: EXERCISE EMBED (Interactive Quiz inside Lesson) */}
        {block.blockType === "exercise_embed" && (
          <Card className="border-purple-200 bg-gradient-to-br from-purple-50/40 via-white to-purple-50/20 shadow-sm">
            <CardHeader className="p-6 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-800 font-bold text-sm">
                  <HelpCircle className="h-4 w-4 text-purple-600" />
                  <span>{block.content.title || "Bài tập củng cố tương tác"}</span>
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] bg-purple-50 text-purple-700 border-purple-200"
                >
                  Thực hành ngay
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <p className="font-bold text-sm text-slate-900">
                {block.content.prompt || block.content.question}
              </p>

              <div className="space-y-2">
                {block.content.options?.map((opt: string, optIdx: number) => {
                  const isSelected = quizAnswers[block.id] === opt;
                  const isSubmitted = quizSubmitted[block.id];
                  const isCorrect = opt === block.content.correctAnswer;

                  let style =
                    "border-slate-200 bg-white hover:border-purple-300 text-slate-800";
                  if (isSubmitted) {
                    if (isSelected && isCorrect) {
                      style =
                        "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-1 ring-emerald-500";
                    } else if (isSelected && !isCorrect) {
                      style = "border-rose-400 bg-rose-50 text-rose-900 font-bold";
                    } else if (isCorrect) {
                      style =
                        "border-emerald-500 bg-emerald-50/50 text-emerald-800 font-semibold";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(block.id, opt)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex items-center justify-between ${style}`}
                    >
                      <span>{opt}</span>
                      {isSubmitted && isSelected && isCorrect && (
                        <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      )}
                      {isSubmitted && isSelected && !isCorrect && (
                        <X className="h-4 w-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {quizSubmitted[block.id] && (
                <div
                  className={`p-4 rounded-xl text-xs leading-relaxed ${
                    quizAnswers[block.id] === block.content.correctAnswer
                      ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border border-amber-200 text-amber-900"
                  }`}
                >
                  <div className="font-bold mb-1 flex items-center gap-1.5">
                    {quizAnswers[block.id] === block.content.correctAnswer ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Chính xác! Giỏi lắm!</span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="h-4 w-4 text-amber-600" />
                        <span>Đáp án đúng là: {block.content.correctAnswer}</span>
                      </>
                    )}
                  </div>
                  <p>{block.content.explanationVi}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* BLOCK TYPE: TIP */}
        {block.blockType === "tip" && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-900 flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h5 className="font-bold text-xs mb-1 text-emerald-950">{block.content.title}</h5>
              <p className="leading-relaxed text-emerald-800">{block.content.text}</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const activeFlashcard = allVocabWords[flashcardIndex] ?? null;
  const masteryCorrectCount = masteryQuizItems.filter(
    (q) => masteryQuizAnswers[q.id] === q.correctAnswer
  ).length;
  const masteryAnsweredCount = masteryQuizItems.filter((q) =>
    Boolean(masteryQuizAnswers[q.id])
  ).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Link
          href={parentCourseId ? `/courses/${parentCourseId}` : "/courses"}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại khóa học</span>
        </Link>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAITutor(true)}
            className="text-xs gap-1.5 h-8 border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 font-bold"
          >
            <Bot className="h-3.5 w-3.5 text-indigo-600" />
            <span>Hỏi Gia Sư AI</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowNotes(!showNotes)}
            className="text-xs gap-1.5 h-8 border-slate-200 text-slate-700"
          >
            <FileEdit className="h-3.5 w-3.5 text-primary" />
            <span>{showNotes ? "Ẩn ghi chú" : "Ghi chú bài học"}</span>
          </Button>

          {isCompleted && (
            <Badge variant="success" className="gap-1 py-1 px-3 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Đã hoàn thành</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Lesson Title Banner & Progress Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Bài học tương tác {lessonLanguage === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl mt-1">
              {lesson.titleVi}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>Thời lượng: ~{lesson.estimatedMinutes} phút</span>
              <span>•</span>
              <span>{allVocabWords.length} từ vựng</span>
              <span>•</span>
              <span>
                {visibleBlocks.filter((b) => b.blockType === "grammar_breakdown").length} điểm ngữ pháp
              </span>
              <span>•</span>
              <span>{dialogueBlocks.length} hội thoại</span>
            </div>
          </div>
        </div>

        {/* Interactive Block Mastery Progress Bar */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700">
              Tiến độ làm chủ bài học ({completedBlocksCount}/{visibleBlocks.length} phần)
            </span>
            <span className="font-bold text-primary">{blockProgressPercent}%</span>
          </div>
          <Progress value={blockProgressPercent} className="h-2" />
        </div>

        {!lesson.isPublished && (
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <div>
              <span className="font-bold">Trạng thái bài học:</span> Bản xem trước đang thẩm định biên tập.
            </div>
            <Link
              href={`/admin/lessons/${lesson.id}`}
              className="inline-flex items-center gap-1 font-bold text-amber-900 hover:text-amber-950 underline shrink-0"
            >
              <span>Thẩm định bài này trong Admin CMS →</span>
            </Link>
          </div>
        )}

        {/* Measurable Objectives Interactive Checklist */}
        <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-primary">
              <Target className="h-4 w-4" />
              <span>MỤC TIÊU BÀI HỌC (CAN-DO OBJECTIVES)</span>
            </div>
            <span className="text-[11px] text-slate-500">Nhấn vào từng mục tiêu để tự đánh giá</span>
          </div>
          {lesson.objectives?.length ? (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
              {lesson.objectives.map((objective) => {
                const isChecked = Boolean(checkedObjectives[objective]) || isCompleted;
                return (
                  <li key={objective}>
                    <button
                      type="button"
                      onClick={() => toggleObjectiveChecked(objective)}
                      className={`w-full text-left flex items-start gap-2 rounded-lg p-1.5 transition-colors ${
                        isChecked ? "bg-emerald-50/80 text-emerald-950" : "hover:bg-white/70"
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
                          isChecked ? "text-emerald-600" : "text-slate-400"
                        }`}
                      />
                      <span className={isChecked ? "font-medium" : ""}>{objective}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-amber-800">Mục tiêu học tập cho bài này chưa được xác định.</p>
          )}
        </div>
      </div>

      {/* MULTI-MODE LEARNING STUDIO SELECTOR BAR */}
      {!isLocked && (
        <div className="rounded-2xl border border-indigo-100 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              4 Chế Độ Học Bài (Learn → Understand → Practice → Remember)
            </span>
            <span className="text-[11px] text-indigo-600 font-medium hidden sm:inline">
              Lý thuyết · Tập trung · Hội thoại · Flashcard & Quiz
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Chế độ học tập">
            <button
              type="button"
              role="tab"
              aria-selected={studyMode === "all"}
              onClick={() => setStudyMode("all")}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                studyMode === "all"
                  ? "border-primary bg-indigo-50/80 text-primary shadow-sm ring-1 ring-primary"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-slate-50"
              }`}
            >
              <Layers className="h-4 w-4 shrink-0 text-primary" />
              <div>
                <div className="text-xs font-bold">1. Lý Thuyết (Theory)</div>
                <div className="text-[10px] text-slate-500">Từ vựng, Ngữ pháp & Ví dụ</div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={studyMode === "focus"}
              onClick={() => setStudyMode("focus")}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                studyMode === "focus"
                  ? "border-primary bg-indigo-50/80 text-primary shadow-sm ring-1 ring-primary"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-slate-50"
              }`}
            >
              <Focus className="h-4 w-4 shrink-0 text-indigo-600" />
              <div>
                <div className="text-xs font-bold">2. Từng Bước Tập Trung</div>
                <div className="text-[10px] text-slate-500">Học chậm từng khối kiến thức</div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={studyMode === "roleplay"}
              onClick={() => setStudyMode("roleplay")}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                studyMode === "roleplay"
                  ? "border-primary bg-indigo-50/80 text-primary shadow-sm ring-1 ring-primary"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-slate-50"
              }`}
            >
              <Mic className="h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <div className="text-xs font-bold">3. Hội Thoại (Dialogue)</div>
                <div className="text-[10px] text-slate-500">Nghe, đóng vai & lặp lại</div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={studyMode === "mastery"}
              onClick={() => setStudyMode("mastery")}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                studyMode === "mastery"
                  ? "border-primary bg-indigo-50/80 text-primary shadow-sm ring-1 ring-primary"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-slate-50"
              }`}
            >
              <Brain className="h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <div className="text-xs font-bold">4. Flashcard & Quiz</div>
                <div className="text-[10px] text-slate-500">Thẻ nhớ + Kiểm tra (+15 XP)</div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* STUDENT NOTES COLLAPSIBLE DRAWER */}
      {showNotes && (
        <Card className="border-indigo-200 bg-indigo-50/30 shadow-sm animate-in fade-in">
          <CardHeader className="p-4 px-6 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileEdit className="h-4 w-4 text-primary" />
              <span>Sổ tay ghi chú cá nhân của bạn</span>
            </CardTitle>
            {notesSavedLabel && (
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> {notesSavedLabel}
              </span>
            )}
          </CardHeader>
          <CardContent className="p-4 px-6 space-y-3">
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ghi chú lại từ mới, ngữ pháp cần nhớ hoặc câu ví dụ bạn thích..."
              className="w-full rounded-xl border border-indigo-200 bg-white p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={handleSaveNotes}
                className="text-xs font-semibold h-8 bg-primary hover:bg-primary/90 text-white"
              >
                {user && studentDataReadiness.durablePersistence
                  ? "Lưu ghi chú lên máy chủ"
                  : "Lưu tạm trên thiết bị này"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* PRO LOCK WARNING BANNER */}
      {isLocked && (
        <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/90 via-white to-indigo-50/40 p-6 shadow-sm text-center space-y-3">
          <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Lock className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">
              Bài học chuyên sâu nâng cao (B1/B2 &amp; HSK 3–4 / TOCFL Band B)
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed mt-1">
              Bạn đang xem trước phần mở đầu của bài học nâng cao. Vui lòng xem trạng thái gói học và quyền truy cập mở rộng để mở toàn bộ nội dung và bài tập.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link href="/pricing">
              <Button
                type="button"
                className="font-bold text-xs bg-primary hover:bg-primary/90 text-white gap-1.5"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Xem thông tin gói học</span>
              </Button>
            </Link>
            <Link href="/courses">
              <Button type="button" variant="outline" className="text-xs font-semibold">
                Quay lại danh mục khóa học
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 1: ALL BLOCKS (HỌC TOÀN DIỆN) */}
      {/* ===================================================================== */}
      {studyMode === "all" && (
        <div className="space-y-6">
          {!lesson.isPublished && (
            <div
              className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
              role="status"
            >
              Bài học đang ở bản xem trước và cần biên tập viên duyệt trước khi phát hành.
            </div>
          )}
          {visibleBlocks.map((block, idx) => renderLessonBlock(block, idx))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 2: FOCUS STEP-BY-STEP (HỌC TỪNG BƯỚC TẬP TRUNG) */}
      {/* ===================================================================== */}
      {studyMode === "focus" && visibleBlocks.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-primary flex items-center gap-1.5">
                <Focus className="h-4 w-4" />
                <span>
                  Chế độ Tập Trung Từng Bước — Bước {focusIndex + 1} / {visibleBlocks.length}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Học từng đơn vị kiến thức nhỏ giúp não bộ ghi nhớ sâu hơn. Dùng phím mũi tên{" "}
                <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px]">
                  ←
                </kbd>{" "}
                <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px]">
                  →
                </kbd>{" "}
                để chuyển bước nhanh.
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {visibleBlocks.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setFocusIndex(i)}
                  className={`h-7 w-7 rounded-lg text-xs font-bold transition-all ${
                    i === focusIndex
                      ? "bg-primary text-white shadow-sm"
                      : completedBlockIds[b.id]
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          {renderLessonBlock(visibleBlocks[focusIndex], focusIndex)}

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={focusIndex === 0}
              onClick={() => setFocusIndex((prev) => Math.max(0, prev - 1))}
              className="gap-1.5 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Bước trước</span>
            </Button>

            {focusIndex < visibleBlocks.length - 1 ? (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const currentBlock = visibleBlocks[focusIndex];
                  if (currentBlock) {
                    setCompletedBlockIds((prev) => ({ ...prev, [currentBlock.id]: true }));
                  }
                  setFocusIndex((prev) => Math.min(visibleBlocks.length - 1, prev + 1));
                }}
                className="gap-1.5 text-xs bg-primary hover:bg-primary/90 text-white"
              >
                <span>Đã hiểu & Qua bước {focusIndex + 2}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const currentBlock = visibleBlocks[focusIndex];
                  if (currentBlock) {
                    setCompletedBlockIds((prev) => ({ ...prev, [currentBlock.id]: true }));
                  }
                  setStudyMode("mastery");
                }}
                className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Chuyển sang Tổng Ôn & Thẻ Nhớ →</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 3: ROLEPLAY & SHADOWING (NHẬP VAI HỘI THOẠI) */}
      {/* ===================================================================== */}
      {studyMode === "roleplay" && (
        <div className="space-y-5">
          <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/60 via-white to-indigo-50/30 shadow-sm">
            <CardHeader className="p-5 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Mic className="h-4 w-4 text-emerald-600" />
                <span>Phòng Luyện Nhập Vai Hội Thoại & Shadowing</span>
              </CardTitle>
              <p className="text-xs text-slate-600 mt-1">
                Chọn một nhân vật để ẩn lời thoại của nhân vật đó, tự nói to bằng{" "}
                {lessonLanguage === "de" ? "tiếng Đức" : "tiếng Trung"} dựa trên gợi ý tiếng Việt rồi
                nhấn mở để đối chiếu phát âm chuẩn.
              </p>
            </CardHeader>
            <CardContent className="p-5 pt-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-slate-700 mr-1">Chọn vai của bạn:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRoleSpeaker("all");
                      setRevealedRoleLines({});
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      selectedRoleSpeaker === "all"
                        ? "bg-primary text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Nghe tất cả (Shadowing)
                  </button>
                  {allSpeakers.map((speaker) => (
                    <button
                      key={speaker}
                      type="button"
                      onClick={() => {
                        setSelectedRoleSpeaker(speaker);
                        setRevealedRoleLines({});
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                        selectedRoleSpeaker === speaker
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Đóng vai: {speaker}
                    </button>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDialogueTranslation((prev) => !prev)}
                  className="h-8 text-xs gap-1.5"
                >
                  {showDialogueTranslation ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Ẩn dịch tiếng Việt</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Hiện dịch tiếng Việt</span>
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {dialogueBlocks.length > 0 ? (
            dialogueBlocks.map((block, idx) => renderLessonBlock(block, idx))
          ) : (
            <Card className="border-slate-200 p-8 text-center">
              <p className="text-xs text-slate-600">
                Bài học này tập trung vào ngữ pháp và từ vựng. Hãy chuyển sang chế độ{" "}
                <strong>Phản Xạ & Tổng Ôn</strong> để luyện thẻ nhớ và bài tập!
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStudyMode("mastery")}
                className="mt-3 text-xs"
              >
                Mở Phản Xạ & Tổng Ôn
              </Button>
            </Card>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 4: MASTERY STUDIO (FLASHCARDS + CHECKPOINT QUIZ) */}
      {/* ===================================================================== */}
      {studyMode === "mastery" && (
        <div className="space-y-6">
          {/* SECTION A: INTERACTIVE FLASHCARDS */}
          {activeFlashcard && (
            <Card className="border-amber-200 bg-gradient-to-br from-amber-50/50 via-white to-indigo-50/30 shadow-sm">
              <CardHeader className="p-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-600" />
                    <span>
                      Thẻ Nhớ Phản Xạ Từ Vựng ({flashcardIndex + 1} / {allVocabWords.length})
                    </span>
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Nhấn vào thẻ để lật mặt sau và kiểm tra trí nhớ chủ động của bạn.
                  </p>
                </div>
                <Badge variant="outline" className="text-xs border-amber-300 bg-amber-50 text-amber-900">
                  Đã thuộc: {Object.values(masteredFlashcards).filter(Boolean).length} /{" "}
                  {allVocabWords.length} từ
                </Badge>
              </CardHeader>
              <CardContent className="p-6 pt-2 space-y-4">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsFlashcardFlipped((prev) => !prev)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setIsFlashcardFlipped((prev) => !prev);
                    }
                  }}
                  className="cursor-pointer rounded-2xl border-2 border-amber-200 bg-white p-8 text-center shadow-sm transition-all hover:border-amber-400 min-h-[190px] flex flex-col items-center justify-center"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      {isFlashcardFlipped ? "Mặt sau: Nghĩa & Ví dụ" : "Mặt trước: Từ vựng mục tiêu"}
                    </span>
                    <div onClick={(e) => e.stopPropagation()}>
                      <AudioPronounceButton
                        text={activeFlashcard.word}
                        language={lessonLanguage}
                        size="xs"
                      />
                    </div>
                  </div>

                  {!isFlashcardFlipped ? (
                    <>
                      <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                        {activeFlashcard.word}
                      </div>
                      {activeFlashcard.pronunciation && (
                        <div className="text-xs font-medium text-indigo-600 mt-2">
                          {activeFlashcard.pronunciation}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-400 mt-4">
                        Nhấn vào thẻ để lật xem nghĩa tiếng Việt ↻
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-xl sm:text-2xl font-bold text-emerald-800">
                        {activeFlashcard.translation}
                      </div>
                      {(activeFlashcard.simplified || activeFlashcard.traditional) &&
                        activeFlashcard.simplified !== activeFlashcard.traditional && (
                          <div className="text-xs text-slate-500 mt-1">
                            简体: {activeFlashcard.simplified} · 繁體: {activeFlashcard.traditional}
                          </div>
                        )}
                      {activeFlashcard.example && (
                        <div className="mt-3 rounded-xl bg-slate-50 px-4 py-2 text-xs text-slate-700 italic">
                          Ví dụ: {activeFlashcard.example}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={flashcardIndex === 0}
                    onClick={() => {
                      setFlashcardIndex((prev) => Math.max(0, prev - 1));
                      setIsFlashcardFlipped(false);
                    }}
                    className="text-xs gap-1"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Từ trước</span>
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsFlashcardFlipped((prev) => !prev)}
                      className="text-xs gap-1"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Lật thẻ</span>
                    </Button>
                    <Button
                      type="button"
                      variant={masteredFlashcards[activeFlashcard.word] ? "success" : "outline"}
                      size="sm"
                      onClick={() =>
                        setMasteredFlashcards((prev) => ({
                          ...prev,
                          [activeFlashcard.word]: !prev[activeFlashcard.word],
                        }))
                      }
                      className="text-xs gap-1"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {masteredFlashcards[activeFlashcard.word] ? "Đã thuộc lòng" : "Đánh dấu đã thuộc"}
                      </span>
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={flashcardIndex >= allVocabWords.length - 1}
                    onClick={() => {
                      setFlashcardIndex((prev) => Math.min(allVocabWords.length - 1, prev + 1));
                      setIsFlashcardFlipped(false);
                    }}
                    className="text-xs gap-1"
                  >
                    <span>Từ tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* SECTION B: MASTERY CHECKPOINT QUIZ */}
          <Card className="border-purple-200 bg-white shadow-sm">
            <CardHeader className="p-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-purple-600" />
                  <span>Thử Thách Tổng Ôn Cuối Bài (Mastery Checkpoint)</span>
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kết hợp câu hỏi ngữ pháp và kiểm tra phản xạ từ vựng trong bài học.
                </p>
              </div>
              <Badge variant="outline" className="text-xs border-purple-200 bg-purple-50 text-purple-800">
                Điểm: {masteryCorrectCount} / {masteryQuizItems.length} câu đúng
              </Badge>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-5">
              {masteryQuizItems.map((qItem, qIdx) => {
                const selectedAns = masteryQuizAnswers[qItem.id];
                const isAnswered = Boolean(selectedAns);

                return (
                  <div
                    key={qItem.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                        Câu {qIdx + 1}: {qItem.title}
                      </span>
                      {isAnswered && (
                        <Badge
                          variant={selectedAns === qItem.correctAnswer ? "success" : "destructive"}
                          className="text-[10px]"
                        >
                          {selectedAns === qItem.correctAnswer ? "Chính xác" : "Cần xem lại"}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">{qItem.prompt}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {qItem.options.map((opt, optIdx) => {
                        const isSelected = selectedAns === opt;
                        const isCorrect = opt === qItem.correctAnswer;
                        let btnStyle =
                          "border-slate-200 bg-white hover:border-purple-300 text-slate-800";
                        if (isAnswered) {
                          if (isSelected && isCorrect) {
                            btnStyle =
                              "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-500";
                          } else if (isSelected && !isCorrect) {
                            btnStyle = "border-rose-400 bg-rose-50 text-rose-900 font-bold";
                          } else if (isCorrect) {
                            btnStyle =
                              "border-emerald-400 bg-emerald-50/50 text-emerald-800 font-semibold";
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setMasteryQuizAnswers((prev) => ({ ...prev, [qItem.id]: opt }))
                            }
                            className={`rounded-xl border p-3 text-left text-xs transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {isAnswered && isSelected && isCorrect && (
                              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                            {isAnswered && isSelected && !isCorrect && (
                              <X className="h-4 w-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                        <span className="font-bold text-slate-900">Giải thích: </span>
                        {qItem.explanationVi}
                      </div>
                    )}
                  </div>
                );
              })}

              {masteryQuizItems.length > 0 &&
                masteryAnsweredCount === masteryQuizItems.length && (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                      <h5 className="text-sm font-bold text-emerald-950">
                        Bạn đã hoàn thành toàn bộ câu hỏi Tổng ôn! ({masteryCorrectCount}/
                        {masteryQuizItems.length} câu đúng)
                      </h5>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        {masteryXpAwarded
                          ? "Đã cộng +15 XP thưởng phản xạ tổng ôn vào hồ sơ của bạn!"
                          : "Nhận ngay +15 XP thưởng luyện tập phản xạ và đánh dấu hoàn thành bài học."}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {user && studentDataReadiness.durablePersistence && !masteryXpAwarded && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isClaimingMasteryXp}
                          onClick={handleClaimMasteryXp}
                          className="text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white"
                        >
                          <Trophy className="h-3.5 w-3.5 mr-1" />
                          <span>
                            {isClaimingMasteryXp ? "Đang cộng XP..." : "Nhận +15 XP Tổng Ôn"}
                          </span>
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setMasteryQuizAnswers({})}
                        className="text-xs"
                      >
                        Làm lại Quiz
                      </Button>
                    </div>
                  </div>
                )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Persistence Status Feedback */}
      <PersistenceStatusBanner status={persistenceStatus} onRetry={handleMarkCompleted} />

      {/* Completion & Navigation Action Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-slate-900">Trạng thái bài học</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {!user
              ? "Đăng nhập tài khoản để lưu tiến độ bài học lên cơ sở dữ liệu."
              : studentDataReadiness.durablePersistence
                ? "Hoàn thành bài học để lưu tiến độ và nhận +30 XP trên máy chủ."
                : "Tiến độ bài học và XP chưa khả dụng vì chưa có lưu trữ bền vững."}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {prevLessonId && (
            <Link href={`/lessons/${prevLessonId}`}>
              <Button variant="outline" className="gap-1.5 text-xs font-semibold">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Bài trước</span>
              </Button>
            </Link>
          )}

          {!isCompleted && user && studentDataReadiness.durablePersistence ? (
            <Button
              onClick={handleMarkCompleted}
              disabled={isMarkingComplete}
              variant="success"
              className="gap-2 text-xs font-semibold"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isMarkingComplete ? "Đang lưu..." : "Đánh dấu hoàn thành"}</span>
            </Button>
          ) : isCompleted ? (
            <Button variant="outline" disabled className="gap-2 text-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Đã hoàn thành</span>
            </Button>
          ) : !user ? (
            <Link href="/login">
              <Button variant="outline" className="text-xs">
                Đăng nhập để lưu tiến độ
              </Button>
            </Link>
          ) : (
            <Button variant="outline" disabled className="text-xs">
              Hoàn thành chưa khả dụng
            </Button>
          )}

          {nextLessonId ? (
            <Link href={`/lessons/${nextLessonId}`}>
              <Button variant="default" className="gap-1.5 text-xs font-semibold">
                <span>Bài kế tiếp</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          ) : (
            <Link href={parentCourseId ? `/courses/${parentCourseId}` : "/courses"}>
              <Button
                variant="default"
                className="gap-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white"
              >
                <span>Về giáo trình khóa học</span>
                <CheckCircle2 className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      <AIPersonalTutorDrawer
        isOpen={showAITutor}
        onClose={() => setShowAITutor(false)}
        lessonId={lesson.id}
      />
    </div>
  );
}
