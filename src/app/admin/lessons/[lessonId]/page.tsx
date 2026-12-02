"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { browserAdminClient } from "@/lib/db/browser-admin-client";
import { Lesson, LessonBlock, ContentEditorialStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  FileText,
  Layers,
  MessageSquare,
  HelpCircle,
  Save,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { ContentQualityValidator } from "@/services/content/content-quality-validator";

export default function AdminLessonEditorPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Form states
  const [titleVi, setTitleVi] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState(25);
  const [objectivesText, setObjectivesText] = useState("");
  const [editorialStatus, setEditorialStatus] = useState<ContentEditorialStatus>("pending_review");
  const [isPublished, setIsPublished] = useState(false);

  // Section blocks state
  const [introText, setIntroText] = useState("");
  const [dialogueTitle, setDialogueTitle] = useState("");
  const [dialogueLines, setDialogueLines] = useState<{ speaker: string; text: string; translationVi: string }[]>([]);
  const [readingTitle, setReadingTitle] = useState("");
  const [readingBody, setReadingBody] = useState("");
  const [grammarTitle, setGrammarTitle] = useState("");
  const [grammarExplanation, setGrammarExplanation] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { lesson: data } = await browserAdminClient.getLessonById(lessonId);
        if (data) {
          setLesson(data);
          setTitleVi(data.titleVi);
          setEstimatedMinutes(data.estimatedMinutes);
          setObjectivesText((data.objectives || []).join("\n"));
          setEditorialStatus(data.editorialStatus || "pending_review");
          setIsPublished(data.isPublished);

          // Extract from blocks
          const introBlock = data.blocks?.find((b) => b.orderIndex === 1);
          if (introBlock?.content?.body) setIntroText(introBlock.content.body);

          const dialogueBlock = data.blocks?.find((b) => b.blockType === "dialogue");
          if (dialogueBlock?.content) {
            setDialogueTitle(dialogueBlock.content.title || "");
            setDialogueLines(dialogueBlock.content.lines || []);
          }

          const readingBlock = data.blocks?.find((b) => b.orderIndex === 6 || b.content?.body?.length > 150);
          if (readingBlock?.content) {
            setReadingTitle(readingBlock.content.title || "Đọc hiểu");
            setReadingBody(readingBlock.content.body || "");
          }

          const grammarBlock = data.blocks?.find((b) => b.blockType === "grammar_breakdown");
          if (grammarBlock?.content) {
            setGrammarTitle(grammarBlock.content.title || "");
            setGrammarExplanation(grammarBlock.content.explanation || "");
          }
        }
      } catch {
        setLesson(null);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [lessonId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson) return;

    const objectives = objectivesText
      .split("\n")
      .map((o) => o.trim())
      .filter(Boolean);

    // Update blocks
    const updatedBlocks: LessonBlock[] = (lesson.blocks || []).map((block) => {
      if (block.orderIndex === 1) {
        return { ...block, content: { ...block.content, body: introText } };
      }
      if (block.blockType === "dialogue") {
        return {
          ...block,
          content: { ...block.content, title: dialogueTitle, lines: dialogueLines },
        };
      }
      if (block.orderIndex === 6) {
        return {
          ...block,
          content: { ...block.content, title: readingTitle, body: readingBody },
        };
      }
      if (block.blockType === "grammar_breakdown") {
        return {
          ...block,
          content: { ...block.content, title: grammarTitle, explanation: grammarExplanation },
        };
      }
      return block;
    });

    const updatedLesson: Lesson = {
      ...lesson,
      titleVi: titleVi.trim(),
      estimatedMinutes: Number(estimatedMinutes) || 25,
      objectives,
      editorialStatus,
      isPublished,
      blocks: updatedBlocks,
    };

    const validation = ContentQualityValidator.validateLesson(updatedLesson as any);
    if (!validation.canImport) {
      alert(`Lỗi kiểm tra chất lượng bài học:\n${validation.issues.map((i) => `• ${i.messageVi}`).join("\n")}`);
      return;
    }

    await browserAdminClient.updateLesson(lesson.id, updatedLesson);
    setNotice("Đã lưu bài học và các khối nội dung thành công!");
    setLesson(updatedLesson);
    setTimeout(() => setNotice(null), 5000);
  };

  const handleStatusChange = async (newStatus: ContentEditorialStatus) => {
    if (!lesson) return;
    try {
      await browserAdminClient.updateEditorialStatus("lesson", lesson.id, newStatus);
      setEditorialStatus(newStatus);
      setIsPublished(newStatus === "published");
      setNotice(`Đã chuyển trạng thái biên tập thành '${newStatus}'.`);
    } catch (err: unknown) {
      alert(`Lỗi phân quyền: ${err instanceof Error ? err.message : "Không thể đổi trạng thái"}`);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-slate-500">Đang tải bài học...</div>;
  }

  if (!lesson) {
    return (
      <div className="py-12 text-center space-y-4">
        <h2 className="text-base font-bold text-slate-800">Không tìm thấy bài học</h2>
        <Button variant="outline" size="sm" onClick={() => router.push("/admin/courses")}>
          Quay lại quản lý khóa học
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button & Header */}
      <div>
        <Link
          href="/admin/courses"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại Quản lý Khóa học</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Biên Tập Bài Học: {lesson.titleVi}
              </h1>
              <Badge variant={lesson.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                {lesson.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"}
              </Badge>
              <Badge
                className={`text-[10px] ${
                  editorialStatus === "published"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : editorialStatus === "approved"
                    ? "bg-blue-100 text-blue-800 border-blue-300"
                    : "bg-amber-100 text-amber-800 border-amber-300"
                }`}
              >
                {editorialStatus}
              </Badge>
            </div>
            <p className="text-xs text-slate-500">Mã bài học: <code className="font-mono">{lesson.id}</code></p>
          </div>

          <div className="flex items-center gap-2">
            <Link href={`/lessons/${lesson.id}`} target="_blank">
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Xem giao diện học viên</span>
              </Button>
            </Link>

            <Button
              onClick={handleSave}
              size="sm"
              className="h-8 text-xs gap-1.5 bg-primary text-white hover:bg-primary/90 font-semibold"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Lưu thay đổi</span>
            </Button>
          </div>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-slate-600 text-xs">
            ✕
          </button>
        </div>
      )}

      {/* EDITORIAL WORKFLOW ACTION BAR */}
      <Card className="border-slate-200 bg-slate-50/70 shadow-sm">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <span className="font-bold text-slate-800">Quy trình kiểm duyệt học liệu:</span>
            <span className="text-slate-500">Chỉ vai trò Editor hoặc Admin được duyệt & xuất bản</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange("draft")}
              className={`h-7 text-xs ${editorialStatus === "draft" ? "border-slate-800 bg-slate-100 font-bold" : ""}`}
            >
              Bản nháp
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange("pending_review")}
              className={`h-7 text-xs ${editorialStatus === "pending_review" ? "border-amber-600 bg-amber-50 font-bold text-amber-800" : ""}`}
            >
              Chờ duyệt
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange("approved")}
              className={`h-7 text-xs ${editorialStatus === "approved" ? "border-blue-600 bg-blue-50 font-bold text-blue-800" : ""}`}
            >
              Phê duyệt
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange("published")}
              className={`h-7 text-xs ${editorialStatus === "published" ? "border-emerald-600 bg-emerald-50 font-bold text-emerald-800" : ""}`}
            >
              Xuất bản
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* LESSON SECTIONS TABS */}
      <Tabs defaultValue="meta" className="space-y-6">
        <TabsList className="bg-slate-100 p-1">
          <TabsTrigger value="meta" className="text-xs gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span>Thông tin chung</span>
          </TabsTrigger>
          <TabsTrigger value="dialogue" className="text-xs gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Hội thoại ({dialogueLines.length})</span>
          </TabsTrigger>
          <TabsTrigger value="reading" className="text-xs gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Bài đọc</span>
          </TabsTrigger>
          <TabsTrigger value="grammar" className="text-xs gap-1.5">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Ngữ pháp</span>
          </TabsTrigger>
          <TabsTrigger value="blocks" className="text-xs gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            <span>Các khối ({lesson.blocks?.length || 0})</span>
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: METADATA & INTRO */}
        <TabsContent value="meta">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="p-4 px-6 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">Thông Tin Tổng Quan Bài Học</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Tên bài học</label>
                  <Input
                    value={titleVi}
                    onChange={(e) => setTitleVi(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Thời lượng ước tính (phút)
                  </label>
                  <Input
                    type="number"
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                    className="text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Mục tiêu học tập (mỗi dòng một mục tiêu)
                </label>
                <textarea
                  rows={3}
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Đoạn giới thiệu nhập đề (Intro)
                </label>
                <textarea
                  rows={3}
                  value={introText}
                  onChange={(e) => setIntroText(e.target.value)}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: DIALOGUE */}
        <TabsContent value="dialogue">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="p-4 px-6 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">Nội Dung Hội Thoại Gốc</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tiêu đề hội thoại</label>
                <Input
                  value={dialogueTitle}
                  onChange={(e) => setDialogueTitle(e.target.value)}
                  placeholder="Ví dụ: Buổi gặp đầu tiên..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-700 block">Các lượt thoại ({dialogueLines.length})</label>
                {dialogueLines.map((line, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-700">Người nói:</span>
                      <Input
                        value={line.speaker}
                        onChange={(e) => {
                          const updated = [...dialogueLines];
                          updated[idx].speaker = e.target.value;
                          setDialogueLines(updated);
                        }}
                        className="h-7 text-xs w-36"
                      />
                    </div>
                    <div>
                      <Input
                        value={line.text}
                        onChange={(e) => {
                          const updated = [...dialogueLines];
                          updated[idx].text = e.target.value;
                          setDialogueLines(updated);
                        }}
                        placeholder="Câu nói..."
                        className="text-xs"
                      />
                    </div>
                    <div>
                      <Input
                        value={line.translationVi}
                        onChange={(e) => {
                          const updated = [...dialogueLines];
                          updated[idx].translationVi = e.target.value;
                          setDialogueLines(updated);
                        }}
                        placeholder="Dịch tiếng Việt..."
                        className="text-xs"
                      />
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setDialogueLines([...dialogueLines, { speaker: "A", text: "", translationVi: "" }])
                  }
                  className="text-xs"
                >
                  + Thêm lượt thoại
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: READING */}
        <TabsContent value="reading">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="p-4 px-6 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">Đoạn Văn Đọc Hiểu</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tiêu đề đoạn văn</label>
                <Input
                  value={readingTitle}
                  onChange={(e) => setReadingTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nội dung đoạn văn</label>
                <textarea
                  rows={8}
                  value={readingBody}
                  onChange={(e) => setReadingBody(e.target.value)}
                  className="w-full rounded-md border border-input p-3 text-xs leading-relaxed"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: GRAMMAR */}
        <TabsContent value="grammar">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="p-4 px-6 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">Chủ Điểm Ngữ Pháp Bài Học</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tiêu đề ngữ pháp</label>
                <Input
                  value={grammarTitle}
                  onChange={(e) => setGrammarTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Quy tắc & Giải thích</label>
                <textarea
                  rows={6}
                  value={grammarExplanation}
                  onChange={(e) => setGrammarExplanation(e.target.value)}
                  className="w-full rounded-md border border-input p-3 text-xs leading-relaxed"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 5: BLOCKS */}
        <TabsContent value="blocks">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="p-4 px-6 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">
                Cấu Trúc Các Khối Khảo Thí & Nội Dung ({lesson.blocks?.length || 0} blocks)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2">
                {(lesson.blocks || []).map((block, idx) => (
                  <div
                    key={block.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-5 w-5 rounded bg-slate-200 font-bold flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-slate-800">{block.blockType}</span>
                      <span className="text-slate-400">
                        {block.content?.title || block.content?.prompt || "Nội dung đa khối"}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-[10px]">
                      {block.id.slice(0, 8)}...
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

