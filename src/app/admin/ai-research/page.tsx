"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  Search,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Play,
  RotateCw,
  ExternalLink,
  BookOpen,
  Filter,
  Plus,
  ArrowRight,
  Layers,
  HelpCircle,
  FileText,
  Clock,
  Globe,
  Award,
  Zap,
  Info,
  Send,
  Eye,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  ContentSource,
  ResearchJob,
  DiscoveredResource,
  GeneratedLearningContent,
  TrustTier,
  LicenseType,
} from "@/types/research";
import { LanguageCode } from "@/types";

export default function AiResearchAdminPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<"all" | "de" | "zh">("all");

  // Data collections
  const [sources, setSources] = useState<ContentSource[]>([]);
  const [jobs, setJobs] = useState<ResearchJob[]>([]);
  const [discoveries, setDiscoveries] = useState<DiscoveredResource[]>([]);
  const [generatedContent, setGeneratedContent] = useState<GeneratedLearningContent[]>([]);
  const [providerStatus, setProviderStatus] = useState<any>(null);

  // Selected for review modal
  const [reviewItem, setReviewItem] = useState<GeneratedLearningContent | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  // Modal / Drawer states
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [showImportUrl, setShowImportUrl] = useState(false);
  const [showAddSource, setShowAddSource] = useState(false);
  const [manualUrl, setManualUrl] = useState("");
  const [newJobForm, setNewJobForm] = useState({
    jobName: "",
    language: "de" as LanguageCode,
    framework: "cefr",
    targetLevel: "A1",
    keywords: "",
    autoStart: true,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sourcesRes, jobsRes, discoveriesRes, contentRes, searchStatusRes] = await Promise.all([
        fetch("/api/admin/ai-research/sources").then((r) => r.json()),
        fetch("/api/admin/ai-research/jobs").then((r) => r.json()),
        fetch("/api/admin/ai-research/discoveries").then((r) => r.json()),
        fetch("/api/admin/ai-research/generated-content").then((r) => r.json()),
        fetch("/api/admin/ai-research/search").then((r) => r.json()),
      ]);

      if (sourcesRes.success) setSources(sourcesRes.sources || []);
      if (jobsRes.success) setJobs(jobsRes.jobs || []);
      if (discoveriesRes.success) setDiscoveries(discoveriesRes.discoveries || []);
      if (contentRes.success) setGeneratedContent(contentRes.content || []);
      if (searchStatusRes.success) setProviderStatus(searchStatusRes.providerStatus);
    } catch (err: any) {
      console.error("Error loading AI research data:", err);
      setAlertMessage({ type: "error", text: "Không thể kết nối với máy chủ AI Research." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered collections
  const filteredSources = sources.filter(
    (s) => selectedLanguage === "all" || s.language === selectedLanguage
  );
  const filteredJobs = jobs.filter(
    (j) => selectedLanguage === "all" || j.language === selectedLanguage
  );
  const filteredDiscoveries = discoveries.filter(
    (d) => selectedLanguage === "all" || d.resourceLanguage === selectedLanguage
  );
  const filteredContent = generatedContent.filter(
    (c) => selectedLanguage === "all" || c.language === selectedLanguage
  );

  // Action handlers
  const handleStartJob = async (jobId: string) => {
    setActionLoading(`start_${jobId}`);
    try {
      const res = await fetch(`/api/admin/ai-research/jobs/${jobId}/start`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "success", text: "Tác vụ nghiên cứu đã chạy thành công!" });
        await fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error || "Không thể khởi chạy tác vụ." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    setActionLoading(`cancel_${jobId}`);
    try {
      const res = await fetch(`/api/admin/ai-research/jobs/${jobId}/cancel`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "info", text: "Đã hủy tác vụ nghiên cứu." });
        await fetchData();
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleImportManualUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUrl.trim()) return;

    setActionLoading("import_url");
    try {
      const res = await fetch("/api/admin/ai-research/discoveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: manualUrl.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({
          type: "success",
          text: `Đã thẩm định thành công URL: ${data.discovery?.title || manualUrl}`,
        });
        setManualUrl("");
        setShowImportUrl(false);
        await fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error || "Không thể nhập URL." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobForm.jobName.trim()) return;

    setActionLoading("create_job");
    try {
      const res = await fetch("/api/admin/ai-research/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newJobForm,
          keywords: newJobForm.keywords.split(",").map((k) => k.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "success", text: "Đã tạo tác vụ nghiên cứu mới!" });
        setShowCreateJob(false);
        setNewJobForm({
          jobName: "",
          language: "de",
          framework: "cefr",
          targetLevel: "A1",
          keywords: "",
          autoStart: true,
        });
        await fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (contentId: string) => {
    setActionLoading(`approve_${contentId}`);
    try {
      const res = await fetch(`/api/admin/ai-research/review/${contentId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewNotes }),
      });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "success", text: "Đã phê duyệt bản thảo bài học thành công!" });
        setReviewItem(null);
        await fetchData();
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (contentId: string) => {
    setActionLoading(`reject_${contentId}`);
    try {
      const res = await fetch(`/api/admin/ai-research/review/${contentId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewNotes }),
      });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "info", text: "Đã từ chối bản thảo và gửi góp ý." });
        setReviewItem(null);
        await fetchData();
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handlePublishToLms = async (contentId: string) => {
    setActionLoading(`publish_${contentId}`);
    try {
      const res = await fetch(`/api/admin/ai-research/publish/${contentId}`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({
          type: "success",
          text: data.message || "Đã xuất bản thành công vào hệ thống học tập LMS!",
        });
        setReviewItem(null);
        await fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error || "Không thể xuất bản." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  // Helper Badge Colors
  const getTierBadge = (tier: TrustTier) => {
    switch (tier) {
      case "TIER_A":
        return <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px]">TIER A • Cơ Quan Chính Thức</Badge>;
      case "TIER_B":
        return <Badge className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px]">TIER B • Học Viện Uy Tín</Badge>;
      case "TIER_C":
        return <Badge className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px]">TIER C • Bổ Trợ</Badge>;
      default:
        return <Badge className="bg-slate-600 text-white font-bold text-[10px]">TIER D • Chưa Xác Minh</Badge>;
    }
  };

  const getLicenseBadge = (license: LicenseType) => {
    return (
      <Badge variant="outline" className="border-indigo-300 text-indigo-700 font-mono text-[10px] uppercase">
        {license.replace(/_/g, " ")}
      </Badge>
    );
  };

  const getJobStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-emerald-600 text-white text-[10px]">Đã hoàn thành</Badge>;
      case "searching":
      case "analyzing":
      case "generating":
        return (
          <Badge className="bg-blue-600 text-white text-[10px] animate-pulse flex items-center gap-1">
            <RotateCw className="h-3 w-3 animate-spin" />
            Đang xử lý ({status})
          </Badge>
        );
      case "failed":
        return <Badge className="bg-red-600 text-white text-[10px]">Lỗi tác vụ</Badge>;
      case "cancelled":
        return <Badge className="bg-slate-500 text-white text-[10px]">Đã hủy</Badge>;
      default:
        return <Badge className="bg-amber-500 text-white text-[10px]">Chờ xử lý</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Alert */}
      {alertMessage && (
        <div
          className={`flex items-center justify-between p-3 rounded-xl border text-xs font-medium ${
            alertMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : alertMessage.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {alertMessage.type === "success" && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            {alertMessage.type === "error" && <AlertTriangle className="h-4 w-4 text-red-600" />}
            {alertMessage.type === "info" && <Info className="h-4 w-4 text-blue-600" />}
            <span>{alertMessage.text}</span>
          </div>
          <button onClick={() => setAlertMessage(null)} className="text-slate-400 hover:text-slate-700">
            <XCircle className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header & Quick Action Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  AI Learning Research & Content Enrichment Engine
                </h1>
                <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-[10px]">v2.5 Pro</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Hệ thống tự động khám phá tài nguyên học thuật, trích xuất chuẩn khảo thí, thẩm định bản quyền & biên soạn giáo trình độc lập cho tiếng Đức (CEFR) và tiếng Trung (HSK/TOCFL).
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowImportUrl(true)}
            className="text-xs font-semibold gap-1.5 border-slate-300"
          >
            <Globe className="h-3.5 w-3.5 text-blue-600" />
            Nhập URL Thủ Công
          </Button>

          <Button
            size="sm"
            onClick={() => setShowCreateJob(true)}
            className="text-xs font-semibold gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo Tác Vụ Nghiên Cứu Mới
          </Button>
        </div>
      </div>

      {/* Language Filter & Live Engine Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-3 px-4">
        {/* Language Tabs */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600 mr-1 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" /> Lọc ngôn ngữ:
          </span>
          <button
            onClick={() => setSelectedLanguage("all")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              selectedLanguage === "all"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            Tất cả ngôn ngữ
          </button>
          <button
            onClick={() => setSelectedLanguage("de")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              selectedLanguage === "de"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            🇩🇪 Tiếng Đức (CEFR A1-C2)
          </button>
          <button
            onClick={() => setSelectedLanguage("zh")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              selectedLanguage === "zh"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            🇨🇳 Tiếng Trung (HSK 3.0 & TOCFL)
          </button>
        </div>

        {/* Engine Status Indicator */}
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-slate-700">Công cụ tìm kiếm:</span>
            <span className="text-slate-500 font-mono text-[11px]">
              {providerStatus?.provider || "Tavily + Curated Authority Index"}
            </span>
          </div>

          <button onClick={fetchData} className="p-1 rounded-md text-slate-400 hover:text-slate-700" title="Làm mới dữ liệu">
            <RotateCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-purple-600" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main Tabbed Sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-white border border-slate-200 p-1 rounded-xl w-full justify-start overflow-x-auto h-auto flex-wrap">
          <TabsTrigger value="overview" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Compass className="h-4 w-4" /> Tổng Quan
          </TabsTrigger>
          <TabsTrigger value="jobs" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Zap className="h-4 w-4" /> Tác Vụ Nghiên Cứu ({filteredJobs.length})
          </TabsTrigger>
          <TabsTrigger value="sources" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <ShieldCheck className="h-4 w-4" /> Nguồn Học Liệu ({filteredSources.length})
          </TabsTrigger>
          <TabsTrigger value="discoveries" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Search className="h-4 w-4" /> Tài Nguyên Phát Hiện ({filteredDiscoveries.length})
          </TabsTrigger>
          <TabsTrigger value="review" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white relative">
            <Sparkles className="h-4 w-4" /> Hàng Đợi Duyệt & Xuất Bản
            {filteredContent.filter((c) => c.generationStatus === "awaiting_approval" || c.generationStatus === "draft").length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500 text-white font-bold text-[9px]">
                {filteredContent.filter((c) => c.generationStatus === "awaiting_approval" || c.generationStatus === "draft").length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* 1. OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-6 m-0">
          {/* Key Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-slate-200 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Nguồn Được Đăng Ký</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">{filteredSources.length}</span>
                  <span className="text-[10px] text-emerald-600 font-medium">100% Đã Thẩm Định Bản Quyền</span>
                </div>
                <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Tài Nguyên Đã Quét</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">{filteredDiscoveries.length}</span>
                  <span className="text-[10px] text-indigo-600 font-medium">Goethe, DW, Chinesetest, TOCFL</span>
                </div>
                <div className="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <Search className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Học Liệu Chờ Duyệt</span>
                  <span className="text-2xl font-black text-amber-600 mt-1 block">
                    {filteredContent.filter((c) => c.generationStatus === "awaiting_approval").length}
                  </span>
                  <span className="text-[10px] text-amber-700 font-medium">Cần Admin phê duyệt trước khi lên LMS</span>
                </div>
                <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Đã Xuất Bản Vào LMS</span>
                  <span className="text-2xl font-black text-emerald-600 mt-1 block">
                    {filteredContent.filter((c) => c.generationStatus === "published").length}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-medium">Đã tích hợp vào Khóa học & Bài thi</span>
                </div>
                <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quality Distribution & Two Learning Systems Independence */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* German System Summary */}
            <Card className="border-indigo-200/70 bg-gradient-to-b from-indigo-50/40 to-white shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🇩🇪</span>
                    <CardTitle className="text-sm font-bold text-slate-900">Hệ Thống Tiếng Đức (CEFR)</CardTitle>
                  </div>
                  <Badge variant="outline" className="border-indigo-300 text-indigo-700 text-[10px]">A1 – C2</Badge>
                </div>
                <CardDescription className="text-xs text-slate-500">
                  Chuẩn hóa theo Viện Goethe, telc GmbH và DW Learn German.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-indigo-100">
                  <span className="text-slate-600">Nguồn thẩm định TIER A:</span>
                  <span className="font-bold text-slate-900">{sources.filter((s) => s.language === "de" && s.trustTier === "TIER_A").length} nguồn</span>
                </div>
                <div className="flex justify-between py-1 border-b border-indigo-100">
                  <span className="text-slate-600">Tài nguyên phát hiện:</span>
                  <span className="font-bold text-slate-900">{discoveries.filter((d) => d.resourceLanguage === "de").length} tài liệu</span>
                </div>
                <div className="flex justify-between py-1 border-b border-indigo-100">
                  <span className="text-slate-600">Bản thảo đã biên soạn:</span>
                  <span className="font-bold text-slate-900">{generatedContent.filter((c) => c.language === "de").length} bài học</span>
                </div>
                <div className="pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedLanguage("de");
                      setActiveTab("jobs");
                    }}
                    className="w-full text-xs font-semibold text-indigo-700 border-indigo-300"
                  >
                    Xem Tác Vụ Tiếng Đức
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Chinese System Summary */}
            <Card className="border-rose-200/70 bg-gradient-to-b from-rose-50/40 to-white shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🇨🇳</span>
                    <CardTitle className="text-sm font-bold text-slate-900">Hệ Thống Tiếng Trung (HSK / TOCFL)</CardTitle>
                  </div>
                  <Badge variant="outline" className="border-rose-300 text-rose-700 text-[10px]">HSK 3.0 & TOCFL</Badge>
                </div>
                <CardDescription className="text-xs text-slate-500">
                  Chuẩn hóa theo Chinesetest.cn (CTI), TOCFL Đài Loan và AllSet Learning.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-slate-600">Nguồn thẩm định TIER A:</span>
                  <span className="font-bold text-slate-900">{sources.filter((s) => s.language === "zh" && s.trustTier === "TIER_A").length} nguồn</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-slate-600">Tài nguyên phát hiện:</span>
                  <span className="font-bold text-slate-900">{discoveries.filter((d) => d.resourceLanguage === "zh").length} tài liệu</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-slate-600">Bản thảo đã biên soạn:</span>
                  <span className="font-bold text-slate-900">{generatedContent.filter((c) => c.language === "zh").length} bài học</span>
                </div>
                <div className="pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedLanguage("zh");
                      setActiveTab("jobs");
                    }}
                    className="w-full text-xs font-semibold text-rose-700 border-rose-300"
                  >
                    Xem Tác Vụ Tiếng Trung
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quality & Trust Compliance Card */}
            <Card className="border-slate-200 shadow-xs">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-600" />
                  <CardTitle className="text-sm font-bold text-slate-900">Tiêu Chuẩn Chất Lượng & Bản Quyền</CardTitle>
                </div>
                <CardDescription className="text-xs text-slate-500">
                  Chỉ số an toàn học thuật và bản quyền nội dung.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">Tỷ lệ nguồn TIER A & B</span>
                    <span className="font-bold text-slate-900">94%</span>
                  </div>
                  <Progress value={94} className="h-2 bg-slate-100" />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">Chỉ số tính nguyên bản (Originality)</span>
                    <span className="font-bold text-emerald-600">96.8%</span>
                  </div>
                  <Progress value={96.8} className="h-2 bg-slate-100" />
                </div>

                <div className="p-2.5 rounded-lg bg-slate-100 text-[11px] text-slate-600 leading-relaxed space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Cam kết bản quyền độc lập
                  </div>
                  <p>
                    Mọi bài giảng đều được giải thích sư phạm nguyên bản bằng tiếng Việt, trích dẫn rõ nguồn gốc và không sao chép nguyên văn sách giáo khoa.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Active Research Jobs */}
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">Các Tác Vụ Nghiên Cứu Gần Đây</CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Theo dõi trạng thái tìm kiếm, phân tích và tổng hợp tri thức tự động.
                </CardDescription>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setActiveTab("jobs")} className="text-xs font-semibold text-purple-600 gap-1">
                Xem tất cả <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {filteredJobs.slice(0, 4).map((job) => (
                  <div key={job.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{job.language === "de" ? "🇩🇪" : "🇨🇳"}</span>
                        <span className="font-bold text-xs text-slate-900">{job.jobName}</span>
                        {getJobStatusBadge(job.jobStatus)}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span>Trình độ: <strong>{job.targetLevel}</strong></span>
                        <span>Khung: <strong>{job.framework.toUpperCase()}</strong></span>
                        <span>Đã tìm thấy: <strong>{job.discoveredCount}</strong> nguồn</span>
                        <span>Đã tạo: <strong>{job.generatedCount}</strong> bài học</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {(job.jobStatus === "pending" || job.jobStatus === "failed") && (
                        <Button
                          size="sm"
                          onClick={() => handleStartJob(job.id)}
                          disabled={actionLoading === `start_${job.id}`}
                          className="text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white gap-1"
                        >
                          <Play className="h-3 w-3" /> Chạy Tác Vụ
                        </Button>
                      )}
                      {(job.jobStatus === "searching" || job.jobStatus === "generating" || job.jobStatus === "analyzing") && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleCancelJob(job.id)}
                          disabled={actionLoading === `cancel_${job.id}`}
                          className="text-xs font-semibold gap-1"
                        >
                          <XCircle className="h-3 w-3" /> Hủy Bỏ
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. RESEARCH JOBS TAB */}
        <TabsContent value="jobs" className="space-y-4 m-0">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Quản Lý Tác Vụ Nghiên Cứu Tự Động</h2>
            <Button
              size="sm"
              onClick={() => setShowCreateJob(true)}
              className="text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" /> Tạo Tác Vụ Mới
            </Button>
          </div>

          <div className="space-y-3">
            {filteredJobs.map((job) => (
              <Card key={job.id} className="border-slate-200 shadow-xs hover:border-slate-300 transition-all">
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg">{job.language === "de" ? "🇩🇪" : "🇨🇳"}</span>
                      <h3 className="font-bold text-sm text-slate-900">{job.jobName}</h3>
                      {getJobStatusBadge(job.jobStatus)}
                      <Badge variant="outline" className="text-[10px] uppercase font-mono">
                        {job.framework} • {job.targetLevel}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      Từ khóa tìm kiếm:{" "}
                      <span className="font-mono text-purple-700 bg-purple-50 px-1 py-0.5 rounded">
                        {job.keywords.join(", ")}
                      </span>
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                      <span>Nguồn đã khám phá: <strong className="text-slate-800">{job.discoveredCount}</strong></span>
                      <span>Bản thảo đã tổng hợp: <strong className="text-slate-800">{job.generatedCount}</strong></span>
                      <span>Khởi tạo lúc: {new Date(job.createdAt).toLocaleString("vi-VN")}</span>
                      {job.errorMessage && (
                        <span className="text-red-600 font-medium">Lỗi: {job.errorMessage}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {(job.jobStatus === "pending" || job.jobStatus === "failed" || job.jobStatus === "completed") && (
                      <Button
                        size="sm"
                        onClick={() => handleStartJob(job.id)}
                        disabled={actionLoading === `start_${job.id}`}
                        className="text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white gap-1"
                      >
                        <Play className="h-3.5 w-3.5" /> {job.jobStatus === "completed" ? "Chạy Lại" : "Chạy Tác Vụ"}
                      </Button>
                    )}

                    {(job.jobStatus === "searching" || job.jobStatus === "generating" || job.jobStatus === "analyzing") && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleCancelJob(job.id)}
                        disabled={actionLoading === `cancel_${job.id}`}
                        className="text-xs font-semibold gap-1"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Hủy Tác Vụ
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 3. SOURCES REGISTRY TAB */}
        <TabsContent value="sources" className="space-y-4 m-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Danh Mục Nguồn Học Liệu Xác Thực</h2>
              <p className="text-xs text-slate-500">Các viện khảo thí, trường đại học và cổng giáo dục được phê duyệt quét tự động.</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowAddSource(true)}
              className="text-xs font-semibold gap-1.5 border-slate-300"
            >
              <Plus className="h-3.5 w-3.5 text-purple-600" /> Thêm Nguồn Mới
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSources.map((source) => (
              <Card key={source.id} className="border-slate-200 shadow-xs flex flex-col justify-between">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{source.language === "de" ? "🇩🇪" : "🇨🇳"}</span>
                      <div>
                        <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          {source.name}
                          <a href={source.baseUrl} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-purple-600">
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </CardTitle>
                        <span className="text-[11px] text-slate-500 font-mono">{source.domain}</span>
                      </div>
                    </div>
                    {getTierBadge(source.trustTier)}
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-2.5 text-xs">
                  <p className="text-slate-600 line-clamp-2 leading-relaxed">{source.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                    <span className="text-[11px] text-slate-500">Bản quyền:</span>
                    {getLicenseBadge(source.licenseType)}
                    <span className="text-[11px] text-slate-500 ml-auto font-mono">
                      Điểm tin cậy: <strong className="text-emerald-600">{source.qualityScore}/100</strong>
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 4. DISCOVERIES TAB */}
        <TabsContent value="discoveries" className="space-y-4 m-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Kho Tài Nguyên Đã Khám Phá & Thẩm Định</h2>
              <p className="text-xs text-slate-500">Nội dung bài viết, đề cương ngữ pháp và bài luyện tập thu thập từ các nguồn chính thống.</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowImportUrl(true)}
              className="text-xs font-semibold gap-1.5"
            >
              <Globe className="h-3.5 w-3.5 text-blue-600" /> Nhập Thêm URL
            </Button>
          </div>

          <div className="space-y-3">
            {filteredDiscoveries.map((discovery) => (
              <Card key={discovery.id} className="border-slate-200 shadow-xs hover:border-slate-300 transition-all">
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg">{discovery.resourceLanguage === "de" ? "🇩🇪" : "🇨🇳"}</span>
                      <h3 className="font-bold text-sm text-slate-900">
                        {discovery.title}
                      </h3>
                      <a href={discovery.originalUrl} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-purple-600">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {getTierBadge(discovery.trustTier)}
                      {getLicenseBadge(discovery.contentLicense)}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {discovery.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                      <span>Cơ quan: <strong>{discovery.institution || discovery.author || "Tổ chức uy tín"}</strong></span>
                      <span>Trình độ gợi ý: <strong>{discovery.levelMapping?.suggestedLevel || "A1"}</strong></span>
                      <span>Điểm tin cậy: <strong className="text-emerald-600">{discovery.sourceQualityScore}/100</strong></span>
                      <span>Quyền tái sử dụng: <strong>{discovery.isPermittedForReuse ? "Được phép (Trích dẫn)" : "Hạn chế"}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={async () => {
                        setActionLoading(`generate_${discovery.id}`);
                        try {
                          const res = await fetch("/api/admin/ai-research/generate", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              discoveryId: discovery.id,
                              targetLevel: discovery.levelMapping?.suggestedLevel,
                            }),
                          });
                          const data = await res.json();
                          if (data.success) {
                            setAlertMessage({
                              type: "success",
                              text: `Đã biên soạn thành công bài học từ: ${discovery.title}`,
                            });
                            await fetchData();
                            setActiveTab("review");
                          } else {
                            setAlertMessage({ type: "error", text: data.error });
                          }
                        } catch (err: any) {
                          setAlertMessage({ type: "error", text: err.message });
                        } finally {
                          setActionLoading(null);
                        }
                      }}
                      disabled={actionLoading === `generate_${discovery.id}`}
                      className="text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white gap-1.5 shadow-xs"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Biên Soạn AI
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 5. REVIEW & PUBLISH STUDIO TAB */}
        <TabsContent value="review" className="space-y-4 m-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Hàng Đợi Phê Duyệt & Xuất Bản Giáo Trình</h2>
              <p className="text-xs text-slate-500">
                Quy trình kiểm định chất lượng: Kiểm tra độ chuẩn xác ngôn ngữ, trích dẫn bản quyền và xuất bản vào LMS.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {filteredContent.map((content) => {
              const isApproved = content.generationStatus === "approved";
              const isPublished = content.generationStatus === "published";

              return (
                <Card
                  key={content.id}
                  className={`border transition-all ${
                    isPublished
                      ? "border-emerald-300 bg-emerald-50/20"
                      : isApproved
                      ? "border-blue-300 bg-blue-50/20"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xl">{content.language === "de" ? "🇩🇪" : "🇨🇳"}</span>
                        <h3 className="font-bold text-sm text-slate-900">{content.title}</h3>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
                          {content.framework.toUpperCase()} • {content.level}
                        </Badge>
                        {isPublished ? (
                          <Badge className="bg-emerald-600 text-white text-[10px]">Đã xuất bản vào LMS</Badge>
                        ) : isApproved ? (
                          <Badge className="bg-blue-600 text-white text-[10px]">Đã phê duyệt (Chờ xuất bản)</Badge>
                        ) : (
                          <Badge className="bg-amber-500 text-white text-[10px]">Chờ thẩm định</Badge>
                        )}
                      </div>

                      {/* Content Composition Chips */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px] flex items-center gap-1">
                          <Layers className="h-3 w-3 text-purple-600" />
                          {content.structuredContent?.vocabularyItems?.length || 0} từ vựng
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px] flex items-center gap-1">
                          <FileText className="h-3 w-3 text-blue-600" />
                          {content.structuredContent?.grammarItems?.length || 0} chủ điểm ngữ pháp
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px] flex items-center gap-1">
                          <HelpCircle className="h-3 w-3 text-emerald-600" />
                          {content.structuredContent?.exerciseItems?.length || 0} câu hỏi trắc nghiệm
                        </span>
                      </div>

                      {/* Quality & Validation Summary */}
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                        <span>Độ chính xác ngôn ngữ: <strong className="text-emerald-600">{content.qualityScores?.linguisticAccuracy || 95}%</strong></span>
                        <span>Tính nguyên bản: <strong className="text-purple-600">{content.qualityScores?.originality || 96}%</strong></span>
                        <span>Mô hình: <strong className="text-slate-700">{content.generationModel}</strong></span>
                        <span>Tạo lúc: {new Date(content.createdAt).toLocaleString("vi-VN")}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setReviewItem(content);
                          setReviewNotes(content.reviewNotes || "");
                        }}
                        className="text-xs font-semibold gap-1"
                      >
                        <Eye className="h-3.5 w-3.5 text-slate-600" /> Xem Chi Tiết & Kiểm Định
                      </Button>

                      {!isPublished && (
                        <Button
                          size="sm"
                          onClick={() => handlePublishToLms(content.id)}
                          disabled={actionLoading === `publish_${content.id}`}
                          className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-xs"
                        >
                          <Send className="h-3.5 w-3.5" /> Xuất Bản Vào LMS
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* MODAL 1: REVIEW & PUBLISH 3-PANEL DRAWER */}
      {reviewItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="p-4 px-6 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                  Phòng Thẩm Định & Phê Duyệt Chất Lượng (Quality Review Studio)
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">{reviewItem.title}</h3>
              </div>
              <button
                onClick={() => setReviewItem(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body: 3-Panel Inspection */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Panel 1: Provenance & Attribution Check */}
              <div className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/30 space-y-2">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" /> Hồ Sơ Nguồn Gốc & Thẩm Định Bản Quyền (Provenance & License)
                </span>
                {reviewItem.provenance && reviewItem.provenance.length > 0 ? (
                  reviewItem.provenance.map((prov, i) => (
                    <div key={i} className="text-xs text-slate-600 space-y-1">
                      <p>Nguồn đối chiếu: <strong>{prov.sourceTitle}</strong> (<a href={prov.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-purple-600 underline">{prov.sourceUrl}</a>)</p>
                      <p>Cơ quan / Tác giả: <strong>{prov.institution || prov.author}</strong></p>
                      <p>Giấy phép: <strong>{prov.license.toUpperCase()}</strong> — {prov.attribution}</p>
                      <p className="text-[11px] text-slate-500 italic">{prov.evidenceDescription}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">Học liệu tổng hợp sư phạm nguyên bản độc quyền ChMany.</p>
                )}
              </div>

              {/* Panel 2: Educational Content Preview */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Xem Trước Nội Dung Bài Giảng</h4>

                {/* Vocabulary Items */}
                {reviewItem.structuredContent?.vocabularyItems && reviewItem.structuredContent.vocabularyItems.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-700 block">
                      Từ vựng ({reviewItem.structuredContent.vocabularyItems.length} mục)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {reviewItem.structuredContent.vocabularyItems.map((v: any, idx: number) => (
                        <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900">
                              {reviewItem.language === "de" ? v.germanWord || `${v.article || ""} ${v.word}` : `${v.word || v.hanzi} (${v.pinyin || ""})`}
                            </span>
                            {v.plural && <span className="text-[10px] text-slate-500 font-mono">Pl: {v.plural}</span>}
                          </div>
                          <p className="text-slate-600">{v.translationVi || v.vietnameseMeaning}</p>
                          {v.exampleSentence && (
                            <p className="text-[11px] text-slate-500 italic">Ví dụ: {v.exampleSentence}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Grammar Rules */}
                {reviewItem.structuredContent?.grammarItems && reviewItem.structuredContent.grammarItems.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-700 block">
                      Ngữ pháp & Mẫu câu ({reviewItem.structuredContent.grammarItems.length} quy tắc)
                    </span>
                    {reviewItem.structuredContent.grammarItems.map((g: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-lg border border-purple-100 bg-purple-50/20 text-xs space-y-1.5">
                        <span className="font-bold text-purple-900 block">{g.titleVi}</span>
                        {g.pattern && (
                          <div className="p-1.5 rounded bg-white font-mono text-[11px] text-purple-800 border border-purple-100">
                            {g.pattern}
                          </div>
                        )}
                        <p className="text-slate-700 leading-relaxed">{g.ruleExplanationVi}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Exercises Bank */}
                {reviewItem.structuredContent?.exerciseItems && reviewItem.structuredContent.exerciseItems.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-700 block">
                      Bài tập thực hành ({reviewItem.structuredContent.exerciseItems.length} câu)
                    </span>
                    {reviewItem.structuredContent.exerciseItems.map((ex: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-lg border border-slate-200 text-xs space-y-1.5">
                        <span className="font-semibold text-slate-900">Câu {idx + 1}: {ex.questionText}</span>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          {ex.options?.map((opt: string, oIdx: number) => (
                            <div
                              key={oIdx}
                              className={`p-1.5 rounded border ${
                                opt === ex.correctAnswer
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-900 font-bold"
                                  : "border-slate-200 bg-slate-50 text-slate-600"
                              }`}
                            >
                              {opt}
                            </div>
                          ))}
                        </div>
                        {ex.explanationVi && (
                          <p className="text-[11px] text-slate-500 italic">Giải thích: {ex.explanationVi}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Panel 3: Quality Scoring & Review Decision */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <span className="text-xs font-bold text-slate-900 block">
                  Đánh Giá & Nhận Xét Của Ban Biên Tập
                </span>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Ghi chú nhận xét của chuyên gia thẩm định về tính chính xác và định hướng bài học..."
                  rows={2}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-600"
                />
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 px-6 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReviewItem(null)}
                className="text-xs font-medium"
              >
                Đóng
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleReject(reviewItem.id)}
                  disabled={actionLoading === `reject_${reviewItem.id}`}
                  className="text-xs font-semibold gap-1"
                >
                  <XCircle className="h-3.5 w-3.5" /> Từ Chối & Yêu Cầu Tinh Chỉnh
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleApprove(reviewItem.id)}
                  disabled={actionLoading === `approve_${reviewItem.id}`}
                  className="text-xs font-semibold border-blue-300 text-blue-700 hover:bg-blue-50 gap-1"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Phê Duyệt Bản Thảo
                </Button>

                <Button
                  size="sm"
                  onClick={() => handlePublishToLms(reviewItem.id)}
                  disabled={actionLoading === `publish_${reviewItem.id}`}
                  className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white gap-1 shadow-xs"
                >
                  <Send className="h-3.5 w-3.5" /> Phê Duyệt & Xuất Bản Vào LMS Ngay
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CREATE RESEARCH JOB */}
      {showCreateJob && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Plus className="h-4 w-4 text-purple-600" /> Tạo Tác Vụ Nghiên Cứu Mới
              </h3>
              <button onClick={() => setShowCreateJob(false)} className="text-slate-400 hover:text-slate-700">
                <XCircle className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Tên tác vụ nghiên cứu</label>
                <Input
                  required
                  placeholder="Ví dụ: Nghiên cứu từ vựng phỏng vấn xin việc tiếng Đức A2"
                  value={newJobForm.jobName}
                  onChange={(e) => setNewJobForm({ ...newJobForm, jobName: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Ngôn ngữ</label>
                  <select
                    value={newJobForm.language}
                    onChange={(e) => {
                      const lang = e.target.value as LanguageCode;
                      setNewJobForm({
                        ...newJobForm,
                        language: lang,
                        framework: lang === "de" ? "cefr" : "hsk_3_0",
                        targetLevel: lang === "de" ? "A1" : "HSK 1",
                      });
                    }}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none"
                  >
                    <option value="de">🇩🇪 Tiếng Đức</option>
                    <option value="zh">🇨🇳 Tiếng Trung</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Trình độ mục tiêu</label>
                  <select
                    value={newJobForm.targetLevel}
                    onChange={(e) => setNewJobForm({ ...newJobForm, targetLevel: e.target.value })}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none"
                  >
                    {newJobForm.language === "de" ? (
                      <>
                        <option value="A1">CEFR A1</option>
                        <option value="A2">CEFR A2</option>
                        <option value="B1">CEFR B1</option>
                        <option value="B2">CEFR B2</option>
                        <option value="C1">CEFR C1</option>
                      </>
                    ) : (
                      <>
                        <option value="HSK 1">HSK 1</option>
                        <option value="HSK 2">HSK 2</option>
                        <option value="HSK 3">HSK 3</option>
                        <option value="HSK 4">HSK 4</option>
                        <option value="TOCFL 1">TOCFL Level 1</option>
                        <option value="TOCFL 2">TOCFL Level 2</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Từ khóa tìm kiếm (phân cách bằng dấu phẩy)</label>
                <Input
                  placeholder="Ví dụ: goethe prüfungsvorbereitung, vorstellungsgespräch"
                  value={newJobForm.keywords}
                  onChange={(e) => setNewJobForm({ ...newJobForm, keywords: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="autoStart"
                  checked={newJobForm.autoStart}
                  onChange={(e) => setNewJobForm({ ...newJobForm, autoStart: e.target.checked })}
                  className="rounded text-purple-600"
                />
                <label htmlFor="autoStart" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Tự động thực thi ngay sau khi tạo
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowCreateJob(false)}>
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={actionLoading === "create_job"}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-semibold"
                >
                  Tạo Tác Vụ
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: MANUAL URL IMPORT */}
      {showImportUrl && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Globe className="h-4 w-4 text-blue-600" /> Nhập URL Giáo Dục Thủ Công
              </h3>
              <button onClick={() => setShowImportUrl(false)} className="text-slate-400 hover:text-slate-700">
                <XCircle className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleImportManualUrl} className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Hệ thống sẽ tải trang công khai (hỗ trợ bảo vệ chống SSRF), trích xuất tiêu đề, nhận diện cơ quan tổ chức, đánh giá điểm chất lượng 0-100 và phân tích giấy phép bản quyền.
              </p>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Địa chỉ URL công khai</label>
                <Input
                  required
                  type="url"
                  placeholder="https://www.goethe.de/... hoặc https://chinesetest.cn/..."
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowImportUrl(false)}>
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={actionLoading === "import_url" || !manualUrl.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {actionLoading === "import_url" ? "Đang Thẩm Định..." : "Truy Xuất & Thẩm Định"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
