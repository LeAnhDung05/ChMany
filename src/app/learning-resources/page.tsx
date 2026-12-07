"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BookOpen,
  Search,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  ShieldCheck,
  Award,
  Filter,
  Globe,
  ArrowRight,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { useAuthStore } from "@/stores/auth-store";
import { siteConfig } from "@/config/site";
import { DiscoveredResource, TrustTier, LicenseType } from "@/types/research";

function getSafeHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return rawUrl;
  }
}

const LEARNING_RESOURCES_PAUSED = false;
const LEARNING_RESOURCES_PAUSED_MESSAGE =
  "Kho tài nguyên đang cập nhật dữ liệu.";

function StudentLearningResourcesInner() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const { user } = useAuthStore();
  const [resources, setResources] = useState<(DiscoveredResource & { isBookmarked?: boolean })[]>([]);
  const [loading, setLoading] = useState(!LEARNING_RESOURCES_PAUSED);
  const [resourceError, setResourceError] = useState<string | null>(
    LEARNING_RESOURCES_PAUSED ? LEARNING_RESOURCES_PAUSED_MESSAGE : null
  );
  const [bookmarkNotice, setBookmarkNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [bookmarkingId, setBookmarkingId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLevel("all");
    setBookmarkNotice(null);
  }, [activeLanguage]);

  const fetchResources = useCallback(
    async (signal?: AbortSignal) => {
      if (LEARNING_RESOURCES_PAUSED) {
        setResources([]);
        setResourceError(LEARNING_RESOURCES_PAUSED_MESSAGE);
        setLoading(false);
        return;
      }
      if (onlyBookmarked && !user) {
        setResources([]);
        setResourceError(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setResourceError(null);
      setResources([]);
      try {
        const params = new URLSearchParams();
        if (activeLanguage) params.append("language", activeLanguage);
        if (searchQuery.trim()) params.append("search", searchQuery.trim());
        if (onlyBookmarked) params.append("bookmarked", "true");

        const res = await fetch(`/api/learning-resources?${params.toString()}`, {
          cache: "no-store",
          signal,
        });
        const data = await res.json();
        if (signal?.aborted) return;
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Không thể tải kho tài nguyên.");
        }
        setResources(data.resources || []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setResources([]);
        setResourceError(err instanceof Error ? err.message : "Không thể tải kho tài nguyên.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [activeLanguage, searchQuery, onlyBookmarked, user]
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchResources(controller.signal);
    return () => controller.abort();
  }, [fetchResources]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchResources();
  };

  const handleToggleBookmark = async (resourceId: string) => {
    if (!user) {
      setBookmarkNotice("Vui lòng đăng nhập để lưu tài nguyên học tập vào danh sách cá nhân.");
      return;
    }
    setBookmarkNotice(null);
    setBookmarkingId(resourceId);
    try {
      // Optimistic update
      setResources((prev) =>
        prev.map((r) => (r.id === resourceId ? { ...r, isBookmarked: !r.isBookmarked } : r))
      );

      const res = await fetch("/api/learning-resources/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        // Revert on error
        setResources((prev) =>
          prev.map((r) => (r.id === resourceId ? { ...r, isBookmarked: !r.isBookmarked } : r))
        );
        setBookmarkNotice(
          res.status === 401
            ? "Vui lòng đăng nhập để lưu tài nguyên học tập vào danh sách cá nhân."
            : data.error || "Không thể cập nhật trạng thái lưu tài nguyên."
        );
      }
    } catch {
      setResources((prev) =>
        prev.map((r) => (r.id === resourceId ? { ...r, isBookmarked: !r.isBookmarked } : r))
      );
      setBookmarkNotice("Không thể kết nối máy chủ để lưu tài nguyên lúc này.");
    } finally {
      setBookmarkingId(null);
    }
  };

  const filteredResources = resources.filter((r) => {
    if (selectedLevel === "all") return true;
    return r.levelMapping?.suggestedLevel?.toLowerCase() === selectedLevel.toLowerCase();
  });

  const getTierBadge = (tier: TrustTier) => {
    if (tier === "TIER_A") {
      return (
        <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] gap-1 shadow-sm">
          <ShieldCheck className="h-3 w-3" /> Cơ Quan Khảo Thí Chính Thức
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] gap-1 shadow-sm">
        <Award className="h-3 w-3" /> Học Viện Uy Tín
      </Badge>
    );
  };

  const getLicenseBadge = (license: LicenseType) => {
    return (
      <Badge variant="outline" className="border-indigo-300 text-indigo-700 font-mono text-[10px] uppercase">
        {license.replace(/_/g, " ")}
      </Badge>
    );
  };

  return (
    <div className="container max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-purple-200">
            <Compass className="h-3.5 w-3.5" />
            <span>Kho tài nguyên tham khảo</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
            Tài nguyên học tập
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Danh mục liên kết tham khảo chọn lọc dẫn trực tiếp tới các cổng học liệu và tổ chức khảo thí uy tín (chỉ gắn liên kết ngoài, không sao chép nội dung bên thứ ba).
          </p>

          {/* Language Switcher Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Button
              variant={activeLanguage === "de" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveLanguage("de")}
              className={`text-xs font-bold gap-2 ${
                activeLanguage === "de"
                  ? "bg-amber-500 hover:bg-amber-600 text-white border-transparent"
                  : "bg-white/10 text-white hover:bg-white/20 border-white/20"
              }`}
            >
              <span>🇩🇪</span>
              <span>Tiếng Đức (A1–B1)</span>
            </Button>

            <Button
              variant={activeLanguage === "zh" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveLanguage("zh")}
              className={`text-xs font-bold gap-2 ${
                activeLanguage === "zh"
                  ? "bg-rose-600 hover:bg-rose-700 text-white border-transparent"
                  : "bg-white/10 text-white hover:bg-white/20 border-white/20"
              }`}
            >
              <span>🇨🇳</span>
              <span>Tiếng Trung (HSK &amp; TOCFL)</span>
            </Button>
          </div>
        </div>
      </div>

      {bookmarkNotice && (
        <div
          role="status"
          className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs text-indigo-950 flex flex-wrap items-center justify-between gap-2"
        >
          <span>{bookmarkNotice}</span>
          <Link
            href="/login?next=/learning-resources"
            className="font-bold text-primary underline shrink-0"
          >
            Đăng nhập ngay →
          </Link>
        </div>
      )}

      {resourceError && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          {resourceError}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                disabled={Boolean(resourceError)}
                placeholder="Tìm tài liệu, chủ đề..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>
            <Button type="submit" disabled={Boolean(resourceError)} size="sm" className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold">
              Tìm kiếm
            </Button>
          </form>

          {/* Level Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap mr-1 flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" /> Cấp độ:
            </span>
            <Button
              disabled={Boolean(resourceError)}
              variant={selectedLevel === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedLevel("all")}
              className="text-xs h-8 px-2.5"
            >
              Tất cả
            </Button>
            {activeLanguage === "de" ? (
              <>
                {["A1", "A2", "B1"].map((lvl) => (
                  <Button
                    key={lvl}
                    disabled={Boolean(resourceError)}
                    variant={selectedLevel === lvl ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedLevel(lvl)}
                    className="text-xs h-8 px-2.5 font-bold"
                  >
                    {lvl}
                  </Button>
                ))}
              </>
            ) : (
              <>
                {["HSK 1", "HSK 2", "Band A"].map((lvl) => (
                  <Button
                    key={lvl}
                    disabled={Boolean(resourceError)}
                    variant={selectedLevel === lvl ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedLevel(lvl)}
                    className="text-xs h-8 px-2.5 font-bold"
                  >
                    {lvl}
                  </Button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Bookmarks Toggle Tab */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <button
              disabled={Boolean(resourceError)}
              onClick={() => setOnlyBookmarked(false)}
              className={`font-semibold pb-1 border-b-2 transition-all ${
                !onlyBookmarked
                  ? "border-purple-600 text-purple-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {resourceError ? "Tài liệu (kho tạm dừng)" : `Tất cả tài liệu (${resources.length})`}
            </button>
            <button
              disabled={Boolean(resourceError)}
              onClick={() => setOnlyBookmarked(true)}
              className={`font-semibold pb-1 border-b-2 transition-all flex items-center gap-1 ${
                onlyBookmarked
                  ? "border-purple-600 text-purple-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Bookmark className="h-3 w-3" />
              <span>Đã lưu của tôi</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-500">
            {resourceError
              ? "Kho tài nguyên đang tạm dừng xác minh"
              : loading
                ? "Đang tải tài liệu..."
                : (
                  <>
                    Hiển thị <strong>{filteredResources.length}</strong> tài liệu
                  </>
                )}
          </span>
        </div>
      </div>

      {/* Resources Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-slate-100 animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : resourceError ? null : filteredResources.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-base text-slate-900">Không tìm thấy tài liệu phù hợp</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Hãy thử tìm kiếm với từ khóa khác hoặc chuyển đổi ngôn ngữ/cấp độ học tập.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setSelectedLevel("all");
              setOnlyBookmarked(false);
              fetchResources();
            }}
            className="text-xs font-semibold"
          >
            Đặt lại bộ lọc
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredResources.map((resource) => (
            <Card
              key={resource.id}
              className="border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <CardHeader className="p-5 pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg">{resource.resourceLanguage === "de" ? "🇩🇪" : "🇨🇳"}</span>
                      {getTierBadge(resource.trustTier)}
                      {getLicenseBadge(resource.contentLicense)}
                    </div>
                    <CardTitle className="text-base font-bold text-slate-900 leading-snug pt-1">
                      {resource.title}
                    </CardTitle>
                    <span className="text-xs text-purple-700 font-semibold flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {resource.institution || resource.author || "Tổ chức Khảo thí Quốc tế"}
                    </span>
                  </div>

                  <button
                    onClick={() => handleToggleBookmark(resource.id)}
                    disabled={bookmarkingId === resource.id}
                    title={resource.isBookmarked ? "Bỏ lưu tài nguyên" : "Lưu vào bộ sưu tập"}
                    className={`p-2 rounded-xl transition-colors ${
                      resource.isBookmarked
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-100 text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    {resource.isBookmarked ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </CardHeader>

              <CardContent className="p-5 pt-0 space-y-4 text-xs">
                <p className="text-slate-600 line-clamp-3 leading-relaxed">
                  {resource.description}
                </p>

                {/* Topics & Level Badge */}
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="bg-slate-50 font-bold text-slate-800 text-[11px]">
                    Trình độ: {resource.levelMapping?.suggestedLevel || "A1"}
                  </Badge>

                  {resource.educationalTopics?.slice(0, 2).map((topic, tIdx) => (
                    <span key={tIdx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">
                      {topic}
                    </span>
                  ))}
                </div>

                {/* Footer Action Links */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={resource.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-purple-600 transition-colors"
                  >
                    <span>Xem nguồn gốc ({getSafeHostname(resource.originalUrl)})</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <Link href={`/learn?level=${resource.levelMapping?.suggestedLevel || "A1"}`}>
                    <Button size="sm" variant="ghost" className="text-xs font-bold text-purple-600 hover:text-purple-700 gap-1 p-0 h-auto">
                      Học cùng {siteConfig.name} <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StudentLearningResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="container max-w-6xl py-12 text-center text-xs text-slate-500">
          Đang tải kho học liệu tham khảo...
        </div>
      }
    >
      <StudentLearningResourcesInner />
    </Suspense>
  );
}
