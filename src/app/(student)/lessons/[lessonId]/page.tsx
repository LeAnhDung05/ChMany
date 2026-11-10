"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { repository } from "@/lib/db/repository";
import { useAuthStore } from "@/stores/auth-store";
import { Lesson, LessonBlock } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { playSpeech } from "@/lib/speech";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import confetti from "canvas-confetti";
import { AIPersonalTutorDrawer } from "@/components/ai/AIPersonalTutorDrawer";
import { isUserPro } from "@/lib/subscription";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Volume2,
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
  Play,
  RotateCcw,
} from "lucide-react";

export default function LessonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;
  const { user, activeLanguage } = useAuthStore();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [prevLessonId, setPrevLessonId] = useState<string | null>(null);
  const [nextLessonId, setNextLessonId] = useState<string | null>(null);
  const [parentCourseId, setParentCourseId] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAITutor, setShowAITutor] = useState(false);

  // Interactive Quiz State inside Lesson
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  // Student Notes State
  const [notes, setNotes] = useState("");
  const [notesSaved, setNotesSaved] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  // Flashcard flip states
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const lessonLanguage = lesson?.languageCode ?? activeLanguage;

  const isLessonPro =
    lessonId.includes("_b1_") ||
    lessonId.includes("_b2_") ||
    lessonId.includes("_hsk3_") ||
    lessonId.includes("_hsk4_") ||
    lessonId.includes("_tocfl_campus");
  const isLocked = isLessonPro && !isUserPro(user);

  useEffect(() => {
    async function load() {
      const data = await repository.getLessonById(lessonId);
      setLesson(data);
      if (data) {
        const units = repository.getAllUnits();
        const parentUnit = units.find((u) => u.id === data.unitId);
        if (parentUnit) {
          setParentCourseId(parentUnit.courseId);
          const courseDetails = await repository.getCourseById(parentUnit.courseId);
          if (courseDetails) {
            const allCourseLessons = courseDetails.units.flatMap((u) => u.lessons || []);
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
        }
      }
      if (user && studentDataReadiness.durablePersistence) {
        const completed = await repository.getLessonProgress(user.id, lessonId);
        setIsCompleted(completed);
      }
      try {
        const savedNotes = localStorage.getItem(`lesson_notes_${lessonId}`);
        if (savedNotes) setNotes(savedNotes);
      } catch (e) {}
      setLoading(false);
    }
    load();
  }, [lessonId, user]);

  const handleSaveNotes = () => {
    try {
      localStorage.setItem(`lesson_notes_${lessonId}`, notes);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 2500);
    } catch (e) {}
  };

  const handleSelectOption = (blockId: string, option: string) => {
    setQuizAnswers((prev) => ({ ...prev, [blockId]: option }));
    setQuizSubmitted((prev) => ({ ...prev, [blockId]: true }));
  };

  const handleToggleCard = (cardId: string) => {
    setFlippedCards((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const handleMarkCompleted = async () => {
    if (!user || !lesson || !studentDataReadiness.durablePersistence) return;
    await repository.saveLessonProgress(user.id, lesson.id, true);
    setIsCompleted(true);

    // Trigger celebratory confetti!
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
    });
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

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between">
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại khóa học</span>
        </Link>

        <div className="flex items-center gap-2">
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

      {/* Lesson Title Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Bài học tương tác {lessonLanguage === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl mt-1">
              {lesson.titleVi}
            </h1>
            <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
              <span>Thời lượng: ~{lesson.estimatedMinutes} phút</span>
              <span>•</span>
              <span>{lesson.blocks?.length || 0} khối kiến thức & bài tập</span>
            </div>
          </div>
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

        {/* Measurable Objectives Checklist */}
        <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-primary mb-2">
            <Target className="h-4 w-4" />
            <span>MỤC TIÊU BÀI HỌC (LEARNING OBJECTIVES)</span>
          </div>
          {lesson.objectives?.length ? (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
              {lesson.objectives.map((objective) => (
                <li key={objective} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-amber-800">Mục tiêu học tập cho bài này chưa được xác định.</p>
          )}
        </div>
      </div>

      {/* STUDENT NOTES COLLAPSIBLE DRAWER */}
      {showNotes && (
        <Card className="border-indigo-200 bg-indigo-50/30 shadow-xs animate-in fade-in">
          <CardHeader className="p-4 px-6 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileEdit className="h-4 w-4 text-primary" />
              <span>Sổ tay ghi chú cá nhân của bạn</span>
            </CardTitle>
            {notesSaved && (
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> Đã lưu trên thiết bị này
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
              <Button size="sm" onClick={handleSaveNotes} className="text-xs font-semibold h-8 bg-primary hover:bg-primary/90 text-white">
                Lưu trên thiết bị này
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
              Nội dung bài học đang bị giới hạn
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed mt-1">
              Gói trả phí chưa mở bán nên toàn bộ nội dung bài học này hiện chưa khả dụng.
            </p>
          </div>
          <Button disabled variant="outline" className="font-semibold text-xs">
            Gói trả phí chưa khả dụng
          </Button>
        </div>
      )}

      {/* Content Blocks */}
      <div className="space-y-6">
        {!lesson.isPublished && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900" role="status">
            Bài học đang ở bản xem trước và cần biên tập viên duyệt trước khi phát hành.
          </div>
        )}
        {(isLocked ? lesson.blocks?.slice(0, 1) : lesson.blocks)?.map((block, idx) => {
          return (
            <div key={block.id} className="transition-all">
              {/* BLOCK TYPE: RICH TEXT */}
              {block.blockType === "rich_text" && (
                <Card className="border-slate-200 shadow-2xs">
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
                              {block.content.grammarNotes.map((note: string, noteIdx: number) => <li key={noteIdx}>{note}</li>)}
                            </ul>
                          </section>
                        )}
                        {block.content.translationVi && (
                          <details className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <summary className="cursor-pointer font-semibold text-slate-800">Mở bản dịch tiếng Việt</summary>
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
                              {block.content.writingAssessment.criteriaVi?.map((criterion: string, criterionIdx: number) => <li key={criterionIdx}>{criterion}</li>)}
                            </ul>
                            {block.content.writingAssessment.sampleResponseVi && <p className="mt-2"><span className="font-medium">Bài mẫu:</span> {block.content.writingAssessment.sampleResponseVi}</p>}
                          </section>
                        )}
                        {block.content.speakingAssessment && (
                          <section aria-label="Tiêu chí tự kiểm tra bài nói">
                            <h3 className="font-semibold text-slate-900">Tự kiểm tra bài nói</h3>
                            <ul className="mt-1 list-disc space-y-1 pl-5">
                              {block.content.speakingAssessment.criteriaVi?.map((criterion: string, criterionIdx: number) => <li key={criterionIdx}>{criterion}</li>)}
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
                <Card className="border-indigo-100 bg-indigo-50/20 shadow-2xs">
                  <CardHeader className="p-6 pb-3">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm">
                      <MessageSquare className="h-4 w-4" />
                      <span>{block.content.title}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 pt-0 space-y-3">
                    {block.content.audioStatus === "audio_pending" && (
                      <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900" role="status">
                        Có transcript; bản thu âm chưa có. Nút phát dùng giọng tổng hợp của trình duyệt.
                      </p>
                    )}
                    {block.content.lines.map((line: any, lIdx: number) => (
                      <div key={lIdx} className="rounded-xl border border-indigo-100/70 bg-white p-3.5 shadow-2xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-primary">{line.speaker}</span>
                          <AudioPronounceButton
                            text={line.text}
                            language={lessonLanguage}
                            size="xs"
                          />
                        </div>
                        <p className="text-sm font-semibold text-slate-900">{line.text}</p>
                        <p className="text-xs text-slate-500 mt-1">{line.translationVi}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* BLOCK TYPE: VOCABULARY SPOTLIGHT */}
              {block.blockType === "vocabulary_spotlight" && (
                <Card className="border-amber-200/80 bg-amber-50/20 shadow-2xs">
                  <CardHeader className="p-6 pb-3">
                    <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                      <Sparkles className="h-4 w-4 text-amber-600" />
                      <span>{block.content.title}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {block.content.words.map((w: any, wIdx: number) => (
                        <div key={wIdx} className="rounded-xl border border-amber-200/60 bg-white p-3.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-amber-900">{w.word}</span>
                            <AudioPronounceButton
                              text={w.word}
                              language={lessonLanguage}
                              size="xs"
                            />
                          </div>
                          {w.pronunciation && (
                            <p className="mt-1 text-[11px] font-medium text-indigo-700">{w.pronunciation}</p>
                          )}
                          {(w.simplified || w.traditional) && w.simplified !== w.traditional && (
                            <p className="mt-1 text-[11px] text-slate-500">
                              简体 {w.simplified || "—"} · 繁體 {w.traditional || "—"}
                            </p>
                          )}
                          <p className="text-xs text-slate-700 font-medium mt-1">{w.translation}</p>
                          {w.example && (
                            <p className="text-[11px] text-slate-400 italic mt-1">Ví dụ: {w.example}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* BLOCK TYPE: GRAMMAR BREAKDOWN */}
              {block.blockType === "grammar_breakdown" && (
                <Card className="border-slate-200 shadow-2xs">
                  <CardHeader className="p-6 pb-2">
                    <CardTitle className="text-base font-bold text-slate-900">
                      {block.content.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 pt-2 space-y-4 text-xs sm:text-sm text-slate-700">
                    <p className="leading-relaxed">{block.content.explanation}</p>
                    {block.content.table && (
                      <div className="overflow-x-auto rounded-xl border border-slate-200 mt-3">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                            <tr>
                              <th className="p-3 font-semibold">Giống ngữ pháp</th>
                              <th className="p-3 font-semibold">Quán từ</th>
                              <th className="p-3 font-semibold">Ví dụ minh họa</th>
                              <th className="p-3 font-semibold">Dạng số nhiều</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {block.content.table.map((row: any, rIdx: number) => (
                              <tr key={rIdx} className="hover:bg-slate-50/50">
                                <td className="p-3 font-medium text-slate-900">{row.gender}</td>
                                <td className="p-3 font-bold text-primary">{row.article}</td>
                                <td className="p-3 text-slate-700">{row.example}</td>
                                <td className="p-3 text-slate-500">{row.plural}</td>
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
                <Card className="border-purple-200 bg-gradient-to-br from-purple-50/40 via-white to-purple-50/20 shadow-2xs">
                  <CardHeader className="p-6 pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-purple-800 font-bold text-sm">
                        <HelpCircle className="h-4 w-4 text-purple-600" />
                        <span>{block.content.title || "Bài tập củng cố tương tác"}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] bg-purple-50 text-purple-700 border-purple-200">
                        Thực hành ngay
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 pt-0 space-y-4">
                    <p className="font-bold text-sm text-slate-900">{block.content.prompt}</p>

                    <div className="space-y-2">
                      {block.content.options?.map((opt: string, optIdx: number) => {
                        const isSelected = quizAnswers[block.id] === opt;
                        const isSubmitted = quizSubmitted[block.id];
                        const isCorrect = opt === block.content.correctAnswer;

                        let style = "border-slate-200 bg-white hover:border-purple-300 text-slate-800";
                        if (isSubmitted) {
                          if (isSelected && isCorrect) {
                            style = "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-1 ring-emerald-500";
                          } else if (isSelected && !isCorrect) {
                            style = "border-rose-400 bg-rose-50 text-rose-900 font-bold";
                          } else if (isCorrect) {
                            style = "border-emerald-500 bg-emerald-50/50 text-emerald-800 font-semibold";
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
                      <div className={`p-4 rounded-xl text-xs leading-relaxed ${
                        quizAnswers[block.id] === block.content.correctAnswer
                          ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                          : "bg-amber-50 border border-amber-200 text-amber-900"
                      }`}>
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
        })}
      </div>

      {/* Completion & Navigation Action Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
        <h4 className="font-bold text-sm text-slate-900">Trạng thái bài học</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {studentDataReadiness.durablePersistence
              ? "Hoàn thành bài học để lưu tiến độ của bạn."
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

          {!isCompleted && studentDataReadiness.durablePersistence ? (
            <Button onClick={handleMarkCompleted} variant="success" className="gap-2 text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              <span>Đánh dấu hoàn thành</span>
            </Button>
          ) : isCompleted ? (
            <Button variant="outline" disabled className="gap-2 text-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Đã hoàn thành</span>
            </Button>
          ) : (
            <Button variant="outline" disabled className="text-xs">Hoàn thành chưa khả dụng</Button>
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
              <Button variant="default" className="gap-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white">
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
