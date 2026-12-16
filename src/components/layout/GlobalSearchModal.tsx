"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  BrainCircuit,
  Headphones,
  Library,
  MessageSquare,
  Mic,
  PenTool,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { Course, LanguageCode, VocabularyItem } from "@/types";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  activeLanguage: LanguageCode;
}

interface QuickDestination {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: string;
  keywords: string;
  icon: typeof BookOpen;
  tone: string;
}

export function GlobalSearchModal({
  open,
  onClose,
  activeLanguage,
}: GlobalSearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [vocab, setVocab] = useState<VocabularyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const loadedLangRef = useRef<LanguageCode | null>(null);

  const isGerman = activeLanguage === "de";

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    if (loadedLangRef.current === activeLanguage && (courses.length > 0 || vocab.length > 0)) {
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all([
      browserCatalogClient.getCourses(activeLanguage).catch(() => [] as Course[]),
      browserCatalogClient
        .getVocabulary({
          language: activeLanguage,
          frameworkId: isGerman ? "cefr" : "hsk_legacy",
        })
        .catch(() => [] as VocabularyItem[]),
    ]).then(([c, v]) => {
      if (!active) return;
      setCourses(c);
      setVocab(v.slice(0, 120));
      loadedLangRef.current = activeLanguage;
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [open, activeLanguage, isGerman, courses.length, vocab.length]);

  const quickDestinations: QuickDestination[] = useMemo(
    () => [
      {
        id: "today",
        title: "Học bài mới hôm nay (Guided Loop 5 bước)",
        subtitle: "Học → Nghe → Hiểu → Luyện → Nhớ lại",
        href: `/learning-loop?lang=${activeLanguage}`,
        category: "Chế độ học",
        keywords: "hoc hom nay guided loop bai moi",
        icon: Sparkles,
        tone: "bg-primary/12 text-primary",
      },
      {
        id: "srs",
        title: "Thẻ nhớ Flashcard & Ôn tập SRS",
        subtitle: "Thuật toán lặp lại ngắt quãng SM-2",
        href: `/vocabulary?lang=${activeLanguage}`,
        category: "Từ vựng",
        keywords: "flashcard the nho tu vung srs on tap",
        icon: BrainCircuit,
        tone: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300",
      },
      {
        id: "listening",
        title: "Luyện Nghe hiểu & Shadowing",
        subtitle: "Nghe hội thoại chậm & tốc độ tự nhiên",
        href: `/listening?lang=${activeLanguage}`,
        category: "Kỹ năng",
        keywords: "nghe hieu listening audio shadowing",
        icon: Headphones,
        tone: "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300",
      },
      {
        id: "speaking",
        title: "Luyện nói với AI & Hội thoại thực chiến",
        subtitle: "Nhập vai tình huống đời sống, đi làm, du lịch",
        href: `/roleplay?lang=${activeLanguage}`,
        category: "Thực chiến",
        keywords: "noi speaking roleplay ai hoi thoai giao tiep",
        icon: Mic,
        tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300",
      },
      {
        id: "writing",
        title: isGerman ? "Luyện viết câu & Email tiếng Đức" : "Luyện viết chữ Hán & Đặt câu",
        subtitle: "Sắp xếp câu, viết đoạn ngắn có chấm điểm",
        href: `/writing?lang=${activeLanguage}`,
        category: "Kỹ năng",
        keywords: "viet writing chu han dat cau email",
        icon: PenTool,
        tone: "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300",
      },
      {
        id: "grammar",
        title: isGerman ? "Ngữ pháp tiếng Đức (V2 · der/die/das)" : "Ngữ pháp tiếng Trung & Liên từ",
        subtitle: "Giải thích trực quan kèm ví dụ thực tế",
        href: `/grammar?lang=${activeLanguage}`,
        category: "Kho tri thức",
        keywords: "ngu phap grammar der die das v2 cau truc",
        icon: Library,
        tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
      },
      {
        id: "mistakes",
        title: "Sổ tay lỗi sai & Bài tập tổng hợp",
        subtitle: "Ôn lại các lỗi thường gặp và luyện tập 10 dạng bài",
        href: `/practice?view=mistakes&lang=${activeLanguage}`,
        category: "Luyện tập",
        keywords: "loi sai mistake notebook luyen tap tong hop",
        icon: MessageSquare,
        tone: "bg-pink-50 text-pink-600 dark:bg-pink-950/40 dark:text-pink-300",
      },
      {
        id: "exams",
        title: isGerman ? "Phòng thi thử Goethe & telc" : "Phòng thi thử HSK & TOCFL",
        subtitle: "Đề thi mô phỏng bấm giờ chuẩn chứng chỉ",
        href: `/exams?lang=${activeLanguage}`,
        category: "Khảo thí",
        keywords: "thi thu exam goethe telc hsk tocfl chung chi",
        icon: Award,
        tone: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300",
      },
    ],
    [activeLanguage, isGerman]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filteredModes = useMemo(() => {
    if (!normalizedQuery) return quickDestinations.slice(0, 6);
    return quickDestinations.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.subtitle.toLowerCase().includes(normalizedQuery) ||
        item.keywords.includes(normalizedQuery)
    );
  }, [quickDestinations, normalizedQuery]);

  const filteredCourses = useMemo(() => {
    if (!normalizedQuery) return courses.slice(0, 3);
    return courses
      .filter(
        (c) =>
          c.titleVi.toLowerCase().includes(normalizedQuery) ||
          (c.levelCode ?? "").toLowerCase().includes(normalizedQuery) ||
          (c.descriptionVi ?? "").toLowerCase().includes(normalizedQuery)
      )
      .slice(0, 4);
  }, [courses, normalizedQuery]);

  const filteredVocab = useMemo(() => {
    if (!normalizedQuery) return [];
    return vocab
      .filter(
        (v) =>
          v.word.toLowerCase().includes(normalizedQuery) ||
          v.translationVi.toLowerCase().includes(normalizedQuery) ||
          (v.zhPinyin ?? "").toLowerCase().includes(normalizedQuery) ||
          (v.pronunciation ?? "").toLowerCase().includes(normalizedQuery)
      )
      .slice(0, 5);
  }, [vocab, normalizedQuery]);

  if (!open) return null;

  const navigateTo = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 p-4 pt-[10vh] backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm bài học, từ vựng và ngữ pháp"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[24px] border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isGerman
                ? "Tìm bài học tiếng Đức, từ vựng der/die/das, ngữ pháp..."
                : "Tìm bài học HSK/TOCFL, từ vựng Hán tự, Pinyin, ngữ pháp..."
            }
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {filteredVocab.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Từ vựng ({isGerman ? "Tiếng Đức" : "Tiếng Trung"})
              </p>
              {filteredVocab.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    navigateTo(
                      `/vocabulary?lang=${activeLanguage}&q=${encodeURIComponent(item.word)}`
                    )
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-accent/70"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        lang={activeLanguage}
                        className="font-bold text-sm text-foreground"
                      >
                        {item.deArticle ? `${item.deArticle} ${item.word}` : item.word}
                      </span>
                      {(item.zhPinyin || item.pronunciation) && (
                        <span className="text-xs text-primary font-medium">
                          {item.zhPinyin || item.pronunciation}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.translationVi}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          )}

          {filteredCourses.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Khóa học {isGerman ? "Tiếng Đức" : "Tiếng Trung"}
              </p>
              {filteredCourses.map((course) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => navigateTo(`/courses/${course.id}`)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-accent/70"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {course.titleVi}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {course.levelCode} · {course.totalLessons ?? 0} bài học
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          )}

          {filteredModes.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Chế độ &amp; Công cụ học tập
              </p>
              {filteredModes.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.href)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-accent/70"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground shrink-0">
                      {item.category}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!loading &&
            filteredModes.length === 0 &&
            filteredCourses.length === 0 &&
            filteredVocab.length === 0 && (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-foreground">
                  Không tìm thấy kết quả phù hợp cho &ldquo;{query}&rdquo;
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Thử từ khóa khác như HSK, A1, Flashcard, Ngữ pháp hoặc Hội thoại.
                </p>
              </div>
            )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
          <span>Nhấn ESC để đóng</span>
          <span>Đang tìm trong {isGerman ? "Tiếng Đức (DE)" : "Tiếng Trung (ZH)"}</span>
        </div>
      </div>
    </div>
  );
}
