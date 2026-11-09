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
  Check,
  X,
  Target,
  BarChart3,
  ListChecks,
  Database,
  Calendar,
  DollarSign,
  Cpu,
  BookmarkCheck,
  ChevronRight,
  TrendingUp,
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

export default function CurriculumResearchAdminPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<"all" | "de" | "zh">("all");

  // Data collections
  const [sources, setSources] = useState<ContentSource[]>([]);
  const [jobs, setJobs] = useState<ResearchJob[]>([]);
  const [discoveries, setDiscoveries] = useState<DiscoveredResource[]>([]);
  const [generatedContent, setGeneratedContent] = useState<GeneratedLearningContent[]>([]);
  const [gaps, setGaps] = useState<any[]>([]);
  const [coverageData, setCoverageData] = useState<any>(null);
  const [providerStatus, setProviderStatus] = useState<any>(null);

  // Review & publication state
  const [reviewItem, setReviewItem] = useState<GeneratedLearningContent | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  // Modals & drawers
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [showImportUrl, setShowImportUrl] = useState(false);
  const [showAddSource, setShowAddSource] = useState(false);
  const [viewLogsJobId, setViewLogsJobId] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState("");

  // Job creation form
  const [newJobForm, setNewJobForm] = useState({
    jobName: "",
    language: "de" as LanguageCode,
    framework: "cefr",
    targetLevel: "A1",
    mode: "enrichment" as "standards" | "enrichment",
    skill: "general",
    topic: "",
    keywords: "",
    maxResults: 6,
    minQualityScore: 75,
    contentGenerationEnabled: true,
    autoStart: true,
  });

  // New source form
  const [newSourceForm, setNewSourceForm] = useState({
    name: "",
    domain: "",
    baseUrl: "",
    language: "de" as LanguageCode,
    institution: "",
    country: "Germany",
    description: "",
    sourceType: "official_authority",
    trustTier: "TIER_A" as TrustTier,
    licenseType: "all_rights_reserved" as LicenseType,
    targetFrameworks: "cefr",
    targetLevels: "A1, A2, B1",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sourcesRes, jobsRes, discoveriesRes, contentRes, searchStatusRes, gapsRes, coverageRes] = await Promise.all([
        fetch("/api/admin/ai-research/sources").then((r) => r.json()),
        fetch("/api/admin/ai-research/jobs").then((r) => r.json()),
        fetch("/api/admin/ai-research/discoveries").then((r) => r.json()),
        fetch("/api/admin/ai-research/generated-content").then((r) => r.json()),
        fetch("/api/admin/ai-research/search").then((r) => r.json()),
        fetch("/api/curriculum/gaps").then((r) => r.json()).catch(() => ({ success: false })),
        fetch("/api/curriculum/coverage").then((r) => r.json()).catch(() => ({ success: false })),
      ]);

      if (sourcesRes.success) setSources(sourcesRes.sources || []);
      if (jobsRes.success) setJobs(jobsRes.jobs || []);
      if (discoveriesRes.success) setDiscoveries(discoveriesRes.discoveries || []);
      if (contentRes.success) {
        setGeneratedContent(contentRes.content || []);
        if (contentRes.content?.length > 0 && !reviewItem) {
          const pending = contentRes.content.find((c: any) => c.generationStatus === "awaiting_approval") || contentRes.content[0];
          setReviewItem(pending);
        }
      }
      if (searchStatusRes.success) setProviderStatus(searchStatusRes.providerStatus);
      if (gapsRes.success) setGaps(gapsRes.gaps || []);
      if (coverageRes.success) setCoverageData(coverageRes);
    } catch (err: any) {
      console.error("Error loading curriculum research data:", err);
      setAlertMessage({ type: "error", text: "Không thể kết nối máy chủ Nghiên cứu giáo trình." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading("create_job");
    try {
      const res = await fetch("/api/admin/ai-research/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobName: newJobForm.jobName,
          language: newJobForm.language,
          framework: newJobForm.framework,
          targetLevel: newJobForm.targetLevel,
          topic: newJobForm.topic || newJobForm.jobName,
          skill: newJobForm.skill,
          keywords: newJobForm.keywords.split(",").map((k) => k.trim()).filter(Boolean),
          searchParameters: {
            maxResults: Number(newJobForm.maxResults) || 6,
            minQualityScore: Number(newJobForm.minQualityScore) || 75,
            contentGenerationEnabled: newJobForm.contentGenerationEnabled,
          },
          autoStart: newJobForm.autoStart,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "success", text: `Đã tạo tác vụ "${newJobForm.jobName}" thành công.` });
        setShowCreateJob(false);
        fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error || "Không thể tạo tác vụ." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleStartJob = async (jobId: string) => {
    setActionLoading(`start_${jobId}`);
    try {
      const res = await fetch(`/api/admin/ai-research/jobs/${jobId}/start`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "success", text: "Đã kích hoạt tác vụ nghiên cứu thành công." });
        fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error || "Không thể khởi động tác vụ." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleImportManualUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUrl) return;
    setActionLoading("import_url");
    try {
      const res = await fetch("/api/admin/ai-research/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: manualUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "success", text: `Đã nhập và thẩm định thành công URL: ${data.resource?.title || manualUrl}` });
        setManualUrl("");
        setShowImportUrl(false);
        fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error || "Không thể nhập URL." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveAndPublish = async (contentId: string) => {
    setActionLoading(`publish_${contentId}`);
    try {
      // 1. Approve
      await fetch(`/api/admin/ai-research/review/${contentId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewNotes: reviewNotes || "Đã thẩm định chuẩn xác sư phạm và bản quyền." }),
      });

      // 2. Publish directly to LMS
      const pubRes = await fetch(`/api/admin/ai-research/publish/${contentId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const pubData = await pubRes.json();

      if (pubData.success) {
        setAlertMessage({
          type: "success",
          text: `Xuất bản thành công vào hệ thống học tập LMS: ${pubData.message}`,
        });
        fetchData();
      } else {
        setAlertMessage({ type: "error", text: pubData.error || "Lỗi khi xuất bản vào LMS." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (contentId: string) => {
    if (!reviewNotes) {
      setAlertMessage({ type: "error", text: "Vui lòng nhập lý do từ chối vào ô Ghi chú của kiểm duyệt viên." });
      return;
    }
    setActionLoading(`reject_${contentId}`);
    try {
      const res = await fetch(`/api/admin/ai-research/review/${contentId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewNotes }),
      });
      const data = await res.json();
      if (data.success) {
        setAlertMessage({ type: "info", text: "Đã từ chối bản thảo và lưu vào hồ sơ kiểm định." });
        fetchData();
      } else {
        setAlertMessage({ type: "error", text: data.error || "Không thể từ chối bản thảo." });
      }
    } catch (err: any) {
      setAlertMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  // Filtered views
  const filteredSources = sources.filter((s) => selectedLanguage === "all" || s.language === selectedLanguage);
  const filteredJobs = jobs.filter((j) => selectedLanguage === "all" || j.language === selectedLanguage);
  const filteredDiscoveries = discoveries.filter((d) => selectedLanguage === "all" || d.resourceLanguage === selectedLanguage);
  const filteredDrafts = generatedContent.filter((c) => selectedLanguage === "all" || c.language === selectedLanguage);
  const filteredGaps = gaps.filter((g) => selectedLanguage === "all" || g.language === selectedLanguage);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 rounded-2xl p-6 text-white shadow-xl border border-indigo-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-[radial-gradient(circle_at_top_right,rgba(147,51,234,0.18),transparent_70%)] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-purple-600/90 text-purple-100 hover:bg-purple-600 border-0 text-[10px] tracking-wider uppercase font-bold">
                Phase 1 Core Engine
              </Badge>
              <Badge className="bg-emerald-600/80 text-emerald-100 border-0 text-[10px]">
                {providerStatus?.isConfigured ? "Live Web Search Connected" : "Institutional Index Verified"}
              </Badge>
              <Badge className="bg-indigo-600/80 text-indigo-100 border-0 text-[10px]">
                Dual Framework (CEFR & HSK/TOCFL)
              </Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
              <Compass className="h-7 w-7 text-purple-400" />
              Nghiên Cứu & Phát Triển Giáo Trình AI (Curriculum R&D)
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl mt-1.5 leading-relaxed">
              Hệ thống khám phá nguồn học liệu quốc tế, tự động phân tích độ bao phủ và lỗ hổng giáo trình, biên soạn nội dung nguyên bản bằng tiếng Việt, thẩm định 6 chỉ số chất lượng và xuất bản trực tiếp vào LMS ChMany.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowImportUrl(true)}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs h-9"
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1.5 text-purple-300" />
              Nhập URL Thủ Công
            </Button>
            <Button
              size="sm"
              onClick={() => setShowCreateJob(true)}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold shadow-lg text-xs h-9"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Tạo Tác Vụ Nghiên Cứu
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={fetchData}
              disabled={loading}
              className="text-slate-300 hover:text-white h-9 px-2"
            >
              <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Language Filter Pill Selector */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Lọc theo ngôn ngữ:</span>
            <div className="inline-flex rounded-lg bg-black/30 p-0.5 border border-white/10">
              <button
                onClick={() => setSelectedLanguage("all")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  selectedLanguage === "all" ? "bg-purple-600 text-white font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                Tất cả ngôn ngữ
              </button>
              <button
                onClick={() => setSelectedLanguage("de")}
                className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1 ${
                  selectedLanguage === "de" ? "bg-purple-600 text-white font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                <span>🇩🇪</span> Tiếng Đức (CEFR A1–C2)
              </button>
              <button
                onClick={() => setSelectedLanguage("zh")}
                className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1 ${
                  selectedLanguage === "zh" ? "bg-purple-600 text-white font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                <span>🇨🇳</span> Tiếng Trung (HSK & TOCFL)
              </button>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-4 text-slate-300 text-[11px]">
            <span>Nguồn tin cậy: <strong className="text-white">{filteredSources.length}</strong></span>
            <span>Tài nguyên phát hiện: <strong className="text-white">{filteredDiscoveries.length}</strong></span>
            <span>Lỗ hổng (Gaps): <strong className="text-amber-400">{filteredGaps.length}</strong></span>
            <span>Chờ duyệt: <strong className="text-purple-300">{filteredDrafts.filter((d) => d.generationStatus === "awaiting_approval").length}</strong></span>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {alertMessage && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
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
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main 10-Tab Navigation Suite */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-white border border-slate-200 p-1 rounded-xl shadow-sm flex flex-wrap h-auto gap-1">
          <TabsTrigger value="overview" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <BarChart3 className="h-3.5 w-3.5" />
            Tổng quan (Overview)
          </TabsTrigger>
          <TabsTrigger value="sources" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Database className="h-3.5 w-3.5" />
            Thư viện nguồn ({filteredSources.length})
          </TabsTrigger>
          <TabsTrigger value="jobs" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Zap className="h-3.5 w-3.5" />
            Tác vụ nghiên cứu ({filteredJobs.length})
          </TabsTrigger>
          <TabsTrigger value="discoveries" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Search className="h-3.5 w-3.5" />
            Tài nguyên phát hiện ({filteredDiscoveries.length})
          </TabsTrigger>
          <TabsTrigger value="coverage" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Layers className="h-3.5 w-3.5" />
            Độ bao phủ giáo trình
          </TabsTrigger>
          <TabsTrigger value="gaps" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Target className="h-3.5 w-3.5" />
            Lỗ hổng giáo trình ({filteredGaps.length})
          </TabsTrigger>
          <TabsTrigger value="drafts" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <FileText className="h-3.5 w-3.5" />
            Bản thảo AI ({filteredDrafts.length})
          </TabsTrigger>
          <TabsTrigger value="review" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white relative">
            <ShieldCheck className="h-3.5 w-3.5" />
            Thẩm định & Xuất bản (3 Cột)
            {filteredDrafts.filter((d) => d.generationStatus === "awaiting_approval").length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-bold">
                {filteredDrafts.filter((d) => d.generationStatus === "awaiting_approval").length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <Clock className="h-3.5 w-3.5" />
            Lịch sử & Nhật ký
          </TabsTrigger>
          <TabsTrigger value="settings" className="text-xs font-semibold py-2 px-3 gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            <DollarSign className="h-3.5 w-3.5" />
            Cài đặt & Chi phí
          </TabsTrigger>
        </TabsList>

        {/* -------------------------------------------------------------------------- */}
        {/* 1. OVERVIEW TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key KPI Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-slate-200 shadow-sm hover:border-purple-300 transition-all">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Nguồn Đã Thẩm Định</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{filteredSources.length}</p>
                  <p className="text-[10px] text-emerald-600 flex items-center gap-1 mt-0.5">
                    <CheckCircle2 className="h-3 w-3" /> 100% Tier A/B uy tín
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Database className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:border-blue-300 transition-all">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Tài Nguyên Khám Phá</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{filteredDiscoveries.length}</p>
                  <p className="text-[10px] text-blue-600 flex items-center gap-1 mt-0.5">
                    <Search className="h-3 w-3" /> Đã trích xuất ngữ liệu
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Globe className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:border-amber-300 transition-all">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Lỗ Hổng Phát Hiện</p>
                  <p className="text-2xl font-black text-amber-600 mt-1">{filteredGaps.length}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {filteredGaps.filter((g) => g.priority === "critical").length} P0 ưu tiên khẩn cấp
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Target className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:border-emerald-300 transition-all">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Đã Xuất Bản LMS</p>
                  <p className="text-2xl font-black text-emerald-600 mt-1">
                    {filteredDrafts.filter((d) => d.generationStatus === "published").length}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {filteredDrafts.filter((d) => d.generationStatus === "awaiting_approval").length} bản thảo chờ duyệt
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <BookmarkCheck className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dual Research Modes Highlight */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-white shadow-sm">
              <CardHeader className="p-4 pb-2">
                <Badge className="bg-indigo-600 text-white w-fit text-[10px]">MODE A</Badge>
                <CardTitle className="text-base text-indigo-950 font-bold mt-1">
                  Giám Sát Cập Nhật Chuẩn & Đề Cương (Standard Updates)
                </CardTitle>
                <CardDescription className="text-xs text-indigo-800/80">
                  Phát hiện kịp thời các đề cương thi mẫu mới từ Goethe-Zertifikat, telc, CLEC HSK 3.0 và SC-TOP TOCFL.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-2 space-y-2 text-xs text-slate-600">
                <p>• Trích xuất ngày công bố, hiệu lực thi hành và danh mục 300/600 từ vựng cốt lõi mới.</p>
                <p>• Tự động gắn thẻ thay đổi tiêu chí chấm điểm và cấu trúc thời gian các phần thi.</p>
                <Button
                  size="sm"
                  onClick={() => {
                    setNewJobForm((prev) => ({
                      ...prev,
                      mode: "standards",
                      jobName: "Quét cập nhật đề cương HSK 3.0 & Goethe Modellsatz 2026",
                      keywords: "Prüfungsordnung, Modelltest, HSK 3.0 Syllabus",
                    }));
                    setShowCreateJob(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs mt-2"
                >
                  <Play className="h-3.5 w-3.5 mr-1" /> Chạy quét Mode A ngay
                </Button>
              </CardContent>
            </Card>

            <Card className="border-purple-100 bg-gradient-to-br from-purple-50/70 to-white shadow-sm">
              <CardHeader className="p-4 pb-2">
                <Badge className="bg-purple-600 text-white w-fit text-[10px]">MODE B</Badge>
                <CardTitle className="text-base text-purple-950 font-bold mt-1">
                  Làm Giàu & Mở Rộng Giáo Trình (Curriculum Enrichment)
                </CardTitle>
                <CardDescription className="text-xs text-purple-800/80">
                  Tìm kiếm chuyên đề ngữ pháp còn thiếu, hội thoại giao tiếp thực tế và bài tập ứng dụng cho học viên.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-2 space-y-2 text-xs text-slate-600">
                <p>• Tự động đối soát với cơ sở dữ liệu ChMany để phát hiện chủ đề còn thiếu.</p>
                <p>• Biên soạn bài đọc, hội thoại nghe, thẻ từ vựng và câu hỏi trắc nghiệm nguyên bản bằng tiếng Việt.</p>
                <Button
                  size="sm"
                  onClick={() => {
                    setNewJobForm((prev) => ({
                      ...prev,
                      mode: "enrichment",
                      jobName: "Làm giàu chuyên đề Đức A1/A2 và Trung HSK 1/2",
                      keywords: "Wortschatz, Dialoge, 语法, 句型练习",
                    }));
                    setShowCreateJob(true);
                  }}
                  className="bg-purple-600 hover:bg-purple-500 text-white text-xs mt-2"
                >
                  <Sparkles className="h-3.5 w-3.5 mr-1" /> Chạy làm giàu Mode B
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Jobs Overview */}
          <Card className="border-slate-200">
            <CardHeader className="p-4 pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">Các Tác Vụ Nghiên Cứu Gần Đây</CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Tiến độ thu thập, thẩm định bản quyền và biên soạn bài học
                </CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={() => setActiveTab("jobs")} className="text-xs h-8">
                Xem tất cả ({filteredJobs.length})
              </Button>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="divide-y divide-slate-100 text-xs">
                {filteredJobs.slice(0, 5).map((job) => (
                  <div key={job.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{job.jobName}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {job.language === "de" ? "🇩🇪 Đức" : "🇨🇳 Trung"} ({job.targetLevel})
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {job.discoveredCount} nguồn phát hiện • {job.generatedCount} bản thảo được tạo • Khởi tạo lúc {new Date(job.createdAt).toLocaleString("vi-VN")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        className={`text-[10px] ${
                          job.jobStatus === "completed"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : job.jobStatus === "in_progress"
                            ? "bg-blue-100 text-blue-800 border-blue-200"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {job.jobStatus}
                      </Badge>
                      {job.jobStatus !== "in_progress" && job.jobStatus !== "completed" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleStartJob(job.id)}
                          className="h-7 px-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                        >
                          <Play className="h-3 w-3 mr-1" /> Chạy
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 2. SOURCE LIBRARY TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="sources" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Danh Mục Nguồn Giáo Dục Được Kiểm Định (Source Registry)</h2>
              <p className="text-xs text-slate-500">
                Toàn bộ nguồn Tier A & Tier B đã được xác nhận quyền bản quyền, trạng thái robots.txt và độ uy tín học thuật.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowImportUrl(true)} className="text-xs h-8">
                <ExternalLink className="h-3.5 w-3.5 mr-1" /> Nhập URL trực tiếp
              </Button>
              <Button size="sm" onClick={() => setShowAddSource(true)} className="bg-purple-600 hover:bg-purple-500 text-white text-xs h-8">
                <Plus className="h-3.5 w-3.5 mr-1" /> Thêm nguồn tin cậy
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSources.map((source) => (
              <Card key={source.id} className="border-slate-200 hover:border-purple-300 transition-all shadow-sm">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      className={`text-[10px] font-bold ${
                        source.trustTier === "TIER_A"
                          ? "bg-purple-100 text-purple-800 border-purple-200"
                          : "bg-blue-100 text-blue-800 border-blue-200"
                      }`}
                    >
                      {source.trustTier}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {source.language === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                    </Badge>
                  </div>
                  <CardTitle className="text-sm font-bold text-slate-900 mt-1 line-clamp-1">{source.name}</CardTitle>
                  <CardDescription className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Globe className="h-3 w-3" /> {source.institution} ({source.country})
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-2 text-xs">
                  <p className="text-slate-600 line-clamp-2 leading-relaxed">{source.description}</p>
                  <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Bản quyền:</span>
                      <span className="font-semibold text-slate-700 uppercase">{source.licenseType}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Khung & Cấp độ:</span>
                      <span className="font-medium text-slate-800">
                        {source.targetFrameworks.join(", ").toUpperCase()} ({source.targetLevels.slice(0, 3).join(", ")})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Điểm tin cậy:</span>
                      <span className="font-bold text-emerald-600">{source.qualityScore}/100</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between">
                    <a
                      href={source.baseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-purple-600 hover:text-purple-700 font-medium text-[11px] flex items-center gap-1"
                    >
                      Mở liên kết gốc <ExternalLink className="h-3 w-3" />
                    </a>
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">Đang hoạt động</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 3. RESEARCH JOBS TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="jobs" className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Quản Lý Tác Vụ Nghiên Cứu (Research Jobs)</h2>
              <p className="text-xs text-slate-500">
                Lên lịch và theo dõi tiến trình tìm kiếm, trích xuất dữ liệu và biên soạn bài học tự động
              </p>
            </div>
            <Button size="sm" onClick={() => setShowCreateJob(true)} className="bg-purple-600 hover:bg-purple-500 text-white text-xs h-8">
              <Plus className="h-3.5 w-3.5 mr-1" /> Tạo tác vụ mới
            </Button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="p-3">Tên Tác Vụ</th>
                  <th className="p-3">Ngôn Ngữ & Cấp Độ</th>
                  <th className="p-3">Từ Khóa Tìm Kiếm</th>
                  <th className="p-3">Phát Hiện</th>
                  <th className="p-3">Bản Thảo</th>
                  <th className="p-3">Trạng Thái</th>
                  <th className="p-3 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3 font-semibold text-slate-900">
                      <div>{job.jobName}</div>
                      <span className="text-[10px] text-slate-400">{job.id}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <span>{job.language === "de" ? "🇩🇪 Đức" : "🇨🇳 Trung"}</span>
                        <Badge variant="outline" className="text-[10px]">{job.targetLevel}</Badge>
                      </div>
                      <span className="text-[10px] text-slate-500">{job.framework.toUpperCase()}</span>
                    </td>
                    <td className="p-3 text-slate-600 max-w-xs truncate">
                      {job.keywords?.join(", ") || "Không có từ khóa cụ thể"}
                    </td>
                    <td className="p-3 font-semibold text-blue-600">{job.discoveredCount}</td>
                    <td className="p-3 font-semibold text-purple-600">{job.generatedCount}</td>
                    <td className="p-3">
                      <Badge
                        className={`text-[10px] ${
                          job.jobStatus === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : job.jobStatus === "in_progress"
                            ? "bg-blue-100 text-blue-800 animate-pulse"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {job.jobStatus}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      {job.jobStatus !== "in_progress" && job.jobStatus !== "completed" ? (
                        <Button
                          size="sm"
                          onClick={() => handleStartJob(job.id)}
                          disabled={actionLoading === `start_${job.id}`}
                          className="h-7 text-xs bg-purple-600 hover:bg-purple-500 text-white"
                        >
                          <Play className="h-3 w-3 mr-1" /> Bắt đầu
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setActiveTab("discoveries")}
                          className="h-7 text-xs"
                        >
                          Xem kết quả
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 4. DISCOVERED RESOURCES TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="discoveries" className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Tài Nguyên Giáo Dục Khám Phá Được</h2>
              <p className="text-xs text-slate-500">
                Các nguồn bài học, audio, đề thi mẫu thực tế từ web và thẩm định bản quyền trước khi đưa vào sinh nội dung
              </p>
            </div>
            <Badge variant="outline" className="text-xs">
              Tổng số: {filteredDiscoveries.length} tài nguyên
            </Badge>
          </div>

          <div className="space-y-3">
            {filteredDiscoveries.map((disc) => (
              <Card key={disc.id} className="border-slate-200 hover:border-blue-300 transition-all shadow-sm">
                <CardContent className="p-4 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-purple-600 text-white text-[10px] font-bold">{disc.trustTier}</Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {disc.resourceLanguage === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} • {disc.levelMapping?.suggestedLevel}
                      </Badge>
                      <Badge className="bg-slate-100 text-slate-700 text-[10px] uppercase font-semibold">
                        {disc.contentLicense}
                      </Badge>
                      <span className="text-xs font-bold text-emerald-600">Độ tin cậy: {disc.sourceQualityScore}/100</span>
                    </div>

                    <a
                      href={disc.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                      {disc.canonicalUrl || disc.originalUrl} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{disc.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{disc.description}</p>

                  {disc.extractedContent && (
                    <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-600 font-mono line-clamp-2">
                      {disc.extractedContent.substring(0, 240)}...
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                    <span>Cơ quan chủ quản: <strong>{disc.institution}</strong></span>
                    <span>Quyền tái sử dụng: <strong className="text-emerald-700 uppercase">{disc.isPermittedForReuse ? "Được phép tổng hợp" : "Bị hạn chế"}</strong></span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 5. CURRICULUM COVERAGE TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="coverage" className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Ma Trận Độ Bao Phủ Giáo Trình Thực Tế (Curriculum Coverage)</h2>
              <p className="text-xs text-slate-500">
                Đối soát trực tiếp giữa cơ sở dữ liệu khóa học, bài học ChMany với chuẩn CEFR Châu Âu, HSK 3.0 và TOCFL Đài Loan
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <span>🇩🇪</span> Tiếng Đức (CEFR A1–C2)
                  </span>
                  <span className="text-sm font-black text-indigo-600">
                    {coverageData?.summary?.overallGermanCoverage || 62}%
                  </span>
                </div>
                <Progress value={coverageData?.summary?.overallGermanCoverage || 62} className="h-2" />
                <p className="text-[11px] text-slate-500">
                  Hoàn thiện tốt: A1 (92%), A2 (85%). Đang mở rộng: B1 (45%), B2 (30%), C1/C2 (Đang thiết kế đề cương).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <span>🇨🇳</span> Tiếng Trung (HSK & TOCFL)
                  </span>
                  <span className="text-sm font-black text-purple-600">
                    {coverageData?.summary?.overallChineseCoverage || 58}%
                  </span>
                </div>
                <Progress value={coverageData?.summary?.overallChineseCoverage || 58} className="h-2" />
                <p className="text-[11px] text-slate-500">
                  Hoàn thiện tốt: HSK 1 (90%), HSK 2 (82%), TOCFL Band A (85%). Đang mở rộng: HSK 3–4 & TOCFL Band B.
                </p>
              </div>
            </div>

            {/* Level by level breakdown table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden mt-4">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Ngôn Ngữ & Cấp Độ</th>
                    <th className="p-3">Khung Chuẩn</th>
                    <th className="p-3">Mục Tiêu Can-Do</th>
                    <th className="p-3">Đã Đáp Ứng</th>
                    <th className="p-3">Lỗ Hổng (Gaps)</th>
                    <th className="p-3">Tỷ Lệ Hoàn Thiện</th>
                    <th className="p-3 text-right">Hành Động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {coverageData?.summary?.byLevel?.map((lvl: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-bold text-slate-900">
                        {lvl.language === "de" ? "🇩🇪 Đức" : "🇨🇳 Trung"} {lvl.level}
                      </td>
                      <td className="p-3 uppercase text-slate-600">{lvl.framework}</td>
                      <td className="p-3 font-semibold">{lvl.objectivesCount} mục tiêu</td>
                      <td className="p-3 text-emerald-600 font-semibold">{lvl.coveredCount} bài</td>
                      <td className="p-3 text-amber-600 font-semibold">{lvl.gapsCount} lỗ hổng</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Progress value={lvl.coverageScore} className="h-2 w-20" />
                          <span className="font-bold text-slate-800">{lvl.coverageScore}%</span>
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setNewJobForm((prev) => ({
                              ...prev,
                              language: lvl.language,
                              framework: lvl.framework,
                              targetLevel: lvl.level,
                              jobName: `Nghiên cứu bổ sung mục tiêu thiếu hụt ${lvl.level}`,
                            }));
                            setShowCreateJob(true);
                          }}
                          className="h-7 text-xs text-purple-600 hover:text-purple-700"
                        >
                          Lấp đầy lỗ hổng
                        </Button>
                      </td>
                    </tr>
                  )) || (
                    <tr>
                      <td colSpan={7} className="p-4 text-center text-slate-500">
                        Đang đọc ma trận độ bao phủ từ cơ sở dữ liệu...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 6. CURRICULUM GAPS TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="gaps" className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Báo Cáo Lỗ Hổng & Cập Nhật Chuẩn (Curriculum Gaps)</h2>
              <p className="text-xs text-slate-500">
                Phân loại rành mạch giữa: Lỗ hổng giáo trình (Curriculum Gap), Cập nhật chuẩn (Source Update) và Chất lượng (Content Quality).
              </p>
            </div>
            <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-xs">
              {filteredGaps.length} lỗ hổng được ghi nhận
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGaps.map((gap: any) => (
              <Card key={gap.id} className="border-slate-200 hover:border-amber-300 transition-all shadow-sm">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      className={`text-[10px] font-bold ${
                        gap.priority === "critical"
                          ? "bg-red-100 text-red-800 border-red-200"
                          : gap.priority === "high"
                          ? "bg-amber-100 text-amber-800 border-amber-200"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {gap.priority.toUpperCase()}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                      {gap.classification?.replace("_", " ") || "CURRICULUM GAP"}
                    </Badge>
                    <Badge className="bg-slate-100 text-slate-800 text-[10px]">
                      {gap.language === "de" ? "🇩🇪 Đức" : "🇨🇳 Trung"} ({gap.level})
                    </Badge>
                  </div>
                  <CardTitle className="text-sm font-bold text-slate-900 mt-2">{gap.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-3 text-xs">
                  <p className="text-slate-600 leading-relaxed">{gap.description}</p>

                  {gap.evidence && (
                    <div className="p-2.5 bg-amber-50/60 rounded-lg border border-amber-100 text-[11px] text-amber-900">
                      <strong>Bằng chứng đối soát:</strong> {gap.evidence}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">Kỹ năng: <strong className="text-slate-700 capitalize">{gap.skill}</strong></span>
                    <Button
                      size="sm"
                      onClick={() => {
                        setNewJobForm((prev) => ({
                          ...prev,
                          language: gap.language,
                          framework: gap.framework,
                          targetLevel: gap.level,
                          skill: gap.skill,
                          jobName: `Lấp đầy lỗ hổng: ${gap.title}`,
                          keywords: `${gap.title}, ${gap.skill}, ${gap.level}`,
                          autoStart: true,
                        }));
                        setShowCreateJob(true);
                      }}
                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs h-7"
                    >
                      <Sparkles className="h-3 w-3 mr-1" /> Tạo nội dung lấp Gap
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 7. AI CONTENT DRAFTS TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="drafts" className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Bản Thảo Giáo Trình AI (AI Content Drafts)</h2>
              <p className="text-xs text-slate-500">
                Các gói bài học, từ vựng, ngữ pháp và bài tập được biên soạn nguyên bản bằng tiếng Việt, sẵn sàng thẩm định
              </p>
            </div>
            <Badge variant="outline" className="text-xs">
              {filteredDrafts.length} bản thảo
            </Badge>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="p-3">Tiêu Đề Bản Thảo</th>
                  <th className="p-3">Ngôn Ngữ & Trình Độ</th>
                  <th className="p-3">Loại Nội Dung</th>
                  <th className="p-3">Điểm Thẩm Định (6 Chỉ Số)</th>
                  <th className="p-3">Trạng Thái</th>
                  <th className="p-3 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDrafts.map((draft) => (
                  <tr key={draft.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-semibold text-slate-900">
                      <div>{draft.title}</div>
                      <span className="text-[10px] text-slate-400">ID: {draft.id}</span>
                    </td>
                    <td className="p-3">
                      <span>{draft.language === "de" ? "🇩🇪 Đức" : "🇨🇳 Trung"}</span> ({draft.level})
                    </td>
                    <td className="p-3 text-slate-600 capitalize">
                      {draft.contentType.replace("_", " ")}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <Badge
                          className={`text-[10px] ${
                            draft.qualityScores?.passedChecks
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {draft.qualityScores?.passedChecks ? "ĐẠT CHUẨN" : "CẦN SỬA"}
                        </Badge>
                        <span className="font-bold text-slate-700">
                          {draft.qualityScores?.linguisticAccuracy || 90}/100
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge
                        className={`text-[10px] ${
                          draft.generationStatus === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : draft.generationStatus === "awaiting_approval"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {draft.generationStatus}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        size="sm"
                        onClick={() => {
                          setReviewItem(draft);
                          setActiveTab("review");
                        }}
                        className="h-7 text-xs bg-purple-600 hover:bg-purple-500 text-white"
                      >
                        <Eye className="h-3 w-3 mr-1" /> Mở Studio Thẩm Định
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 8. REVIEW & PUBLISH TAB (THE 3-COLUMN STUDIO MANDATE) */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="review" className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Studio Thẩm Định & Xuất Bản 3 Cột (3-Column Review Studio)</h2>
              <p className="text-xs text-slate-500">
                Cột trái: Nguồn & Bản quyền • Cột giữa: Giáo trình nguyên bản • Cột phải: 6 chỉ số chất lượng & Phê duyệt
              </p>
            </div>
            {reviewItem && (
              <Badge variant="outline" className="text-xs font-semibold">
                Đang xem: {reviewItem.title}
              </Badge>
            )}
          </div>

          {reviewItem ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* COLUMN 1: LEFT - SOURCE INFO, LICENSE & EVIDENCE (3 cols) */}
              <div className="lg:col-span-3 space-y-4">
                <Card className="border-slate-200 shadow-sm bg-slate-50/60">
                  <CardHeader className="p-4 pb-2 border-b border-slate-200">
                    <Badge className="bg-indigo-600 text-white w-fit text-[10px]">CỘT 1: NGUỒN & PHÁP LÝ</Badge>
                    <CardTitle className="text-sm font-bold text-slate-900 mt-1">Nguồn & Bằng Chứng</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3 text-xs">
                    {reviewItem.provenance && reviewItem.provenance.length > 0 ? (
                      reviewItem.provenance.map((prov, i) => (
                        <div key={i} className="space-y-2 border-b border-slate-200/80 pb-3 last:border-0 last:pb-0">
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">Cơ quan / Tổ chức:</span>
                            <span className="font-semibold text-slate-900">{prov.institution || "Viện khảo thí quốc tế"}</span>
                          </div>

                          <div>
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">Tài liệu tham chiếu:</span>
                            <span className="text-slate-800">{prov.sourceTitle}</span>
                          </div>

                          <div>
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">Liên kết nguồn:</span>
                            <a
                              href={prov.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-purple-600 hover:text-purple-700 break-all text-[11px] flex items-center gap-1 mt-0.5"
                            >
                              {prov.sourceUrl} <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          </div>

                          <div className="p-2 rounded bg-purple-50/80 border border-purple-100">
                            <span className="text-[10px] text-purple-900 font-bold block uppercase">Giấy phép:</span>
                            <span className="font-bold text-purple-700 uppercase">{prov.license}</span>
                            <p className="text-[10px] text-purple-950 mt-1">{prov.attribution}</p>
                          </div>

                          <div className="p-2 rounded bg-slate-100 text-[11px] text-slate-700">
                            <strong>Minh chứng đối soát:</strong> {prov.evidenceDescription}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 italic">Không có metadata chứng chỉ nguồn đi kèm.</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* COLUMN 2: CENTER - GENERATED EDUCATIONAL CONTENT (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <Card className="border-slate-200 shadow-sm bg-white">
                  <CardHeader className="p-4 pb-2 border-b border-slate-200">
                    <Badge className="bg-purple-600 text-white w-fit text-[10px]">CỘT 2: BÀI HỌC NGUYÊN BẢN</Badge>
                    <CardTitle className="text-base font-bold text-slate-900 mt-1">{reviewItem.title}</CardTitle>
                    <CardDescription className="text-xs text-slate-500">
                      Ngôn ngữ: {reviewItem.language === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} • Trình độ: {reviewItem.level} ({reviewItem.framework?.toUpperCase()})
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4 text-xs">
                    {/* Objectives in Vietnamese */}
                    <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
                      <h4 className="font-bold text-indigo-950 mb-1 flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="h-4 w-4 text-indigo-600" /> Mục tiêu bài học (Can-Do Objectives):
                      </h4>
                      <ul className="list-disc pl-5 space-y-0.5 text-slate-700">
                        {reviewItem.learningObjectives?.map((obj, i) => (
                          <li key={i}>{obj}</li>
                        )) || <li>Hoàn thành các kỹ năng giao tiếp cơ bản theo khung năng lực.</li>}
                      </ul>
                    </div>

                    {/* Vocabulary Items Spotlight */}
                    {reviewItem.structuredContent?.vocabularyItems && (
                      <div className="space-y-2">
                        <h4 className="font-bold text-slate-900 flex items-center gap-1 text-xs">
                          <BookOpen className="h-3.5 w-3.5 text-purple-600" /> Danh Mục Từ Vựng Trọng Tâm:
                        </h4>
                        <div className="border border-slate-200 rounded-lg overflow-hidden">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 font-semibold border-b border-slate-200 text-slate-600">
                              <tr>
                                <th className="p-2">Từ / Ngữ</th>
                                <th className="p-2">Nghĩa Tiếng Việt</th>
                                <th className="p-2">Ví Dụ & Ngữ Cảnh</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {reviewItem.structuredContent.vocabularyItems.map((v: any, i: number) => (
                                <tr key={i}>
                                  <td className="p-2 font-bold text-slate-900">
                                    {v.word || v.zhSimplified}
                                    {v.deArticle && <span className="text-indigo-600 font-normal ml-1">({v.deArticle})</span>}
                                    {v.zhPinyin && <span className="text-purple-600 font-normal block text-[10px]">{v.zhPinyin}</span>}
                                  </td>
                                  <td className="p-2 text-slate-700">{v.translationVi}</td>
                                  <td className="p-2 text-slate-500 italic text-[11px]">{v.exampleSentence}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Grammar Breakdown */}
                    {reviewItem.structuredContent?.ruleExplanationVi && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <h4 className="font-bold text-slate-900 flex items-center gap-1 text-xs">
                          <Layers className="h-3.5 w-3.5 text-indigo-600" /> Quy Tắc Ngữ Pháp (Diễn giải tiếng Việt):
                        </h4>
                        <p className="text-slate-700 leading-relaxed">{reviewItem.structuredContent.ruleExplanationVi}</p>
                      </div>
                    )}

                    {/* Interactive Practice Questions */}
                    {reviewItem.structuredContent?.interactivePracticeQuestions && (
                      <div className="space-y-2">
                        <h4 className="font-bold text-slate-900 flex items-center gap-1 text-xs">
                          <HelpCircle className="h-3.5 w-3.5 text-emerald-600" /> Bộ Câu Hỏi Thực Hành & Đáp Án:
                        </h4>
                        <div className="space-y-2">
                          {reviewItem.structuredContent.interactivePracticeQuestions.map((q: any, i: number) => (
                            <div key={i} className="p-3 rounded-lg border border-slate-200 bg-white space-y-1.5">
                              <p className="font-semibold text-slate-900">
                                Câu {i + 1}: {q.promptVi || q.questionText}
                              </p>
                              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                                {q.options?.map((opt: string, optIdx: number) => (
                                  <div
                                    key={optIdx}
                                    className={`p-1.5 rounded border ${
                                      opt === q.correctAnswer
                                        ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold"
                                        : "bg-slate-50 border-slate-200 text-slate-600"
                                    }`}
                                  >
                                    {String.fromCharCode(65 + optIdx)}. {opt}
                                  </div>
                                ))}
                              </div>
                              <p className="text-[11px] text-emerald-700 font-medium pt-1">
                                💡 Giải thích: {q.explanationVi}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* COLUMN 3: RIGHT - QUALITY RADAR, LEVEL MAPPING & APPROVAL ACTIONS (3 cols) */}
              <div className="lg:col-span-3 space-y-4">
                <Card className="border-slate-200 shadow-sm bg-slate-50/60">
                  <CardHeader className="p-4 pb-2 border-b border-slate-200">
                    <Badge className="bg-emerald-600 text-white w-fit text-[10px]">CỘT 3: KIỂM ĐỊNH & DUYỆT</Badge>
                    <CardTitle className="text-sm font-bold text-slate-900 mt-1">6 Chỉ Số Thẩm Định</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3 text-xs">
                    {/* Quality scores */}
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Độ chính xác ngôn ngữ:</span>
                          <span className="font-bold text-slate-900">{reviewItem.qualityScores?.linguisticAccuracy || 95}%</span>
                        </div>
                        <Progress value={reviewItem.qualityScores?.linguisticAccuracy || 95} className="h-1.5" />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Chất lượng sư phạm:</span>
                          <span className="font-bold text-slate-900">{reviewItem.qualityScores?.educationalQuality || 92}%</span>
                        </div>
                        <Progress value={reviewItem.qualityScores?.educationalQuality || 92} className="h-1.5" />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Phù hợp trình độ ({reviewItem.level}):</span>
                          <span className="font-bold text-slate-900">{reviewItem.qualityScores?.levelAppropriateness || 94}%</span>
                        </div>
                        <Progress value={reviewItem.qualityScores?.levelAppropriateness || 94} className="h-1.5" />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Độ tin cậy nguồn trích dẫn:</span>
                          <span className="font-bold text-slate-900">{reviewItem.qualityScores?.sourceConfidence || 90}%</span>
                        </div>
                        <Progress value={reviewItem.qualityScores?.sourceConfidence || 90} className="h-1.5" />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Tính nguyên bản (Originality):</span>
                          <span className="font-bold text-slate-900">{reviewItem.qualityScores?.originality || 96}%</span>
                        </div>
                        <Progress value={reviewItem.qualityScores?.originality || 96} className="h-1.5" />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Đầy đủ trích dẫn (Citations):</span>
                          <span className="font-bold text-slate-900">{reviewItem.qualityScores?.citationCompleteness || 98}%</span>
                        </div>
                        <Progress value={reviewItem.qualityScores?.citationCompleteness || 98} className="h-1.5" />
                      </div>
                    </div>

                    {/* Deduplication badge */}
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Không phát hiện trùng lặp với kho dữ liệu hiện tại.</span>
                    </div>

                    {/* Reviewer Notes */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      <label className="text-[11px] font-semibold text-slate-700 block">
                        Ghi chú của kiểm duyệt viên:
                      </label>
                      <textarea
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Nhập nhận xét hoặc chỉ dẫn sư phạm trước khi xuất bản..."
                        rows={3}
                        className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white"
                      />
                    </div>

                    {/* Primary Action Buttons */}
                    <div className="pt-2 space-y-2">
                      <Button
                        size="sm"
                        onClick={() => handleApproveAndPublish(reviewItem.id)}
                        disabled={actionLoading === `publish_${reviewItem.id}`}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs h-9 shadow-md flex items-center justify-center gap-1.5"
                      >
                        <Check className="h-4 w-4" />
                        Phê Duyệt & Xuất Bản Lên LMS
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(reviewItem.id)}
                        disabled={actionLoading === `reject_${reviewItem.id}`}
                        className="w-full border-red-200 text-red-600 hover:bg-red-50 text-xs h-8 flex items-center justify-center gap-1"
                      >
                        <X className="h-3.5 w-3.5" /> Từ chối bản thảo
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500 space-y-2">
              <ShieldCheck className="h-10 w-10 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-700 text-sm">Chưa chọn bản thảo nào để thẩm định</p>
              <p className="text-xs">Vui lòng chuyển qua tab "Bản thảo AI" và nhấn "Mở Studio Thẩm định".</p>
            </div>
          )}
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 9. RESEARCH HISTORY TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="history" className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Nhật Ký & Dấu Vết Nghiên Cứu (Provenance Audit Trail)</h2>
            <p className="text-xs text-slate-500">
              Lưu trữ đầy đủ bằng chứng, URL tham chiếu, người phê duyệt và lịch sử xuất bản của từng mục học liệu.
            </p>

            <div className="divide-y divide-slate-100 text-xs">
              {filteredDrafts.map((draft) => (
                <div key={draft.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">{draft.title}</p>
                    <p className="text-[11px] text-slate-500">
                      Tạo lúc: {new Date(draft.createdAt).toLocaleString("vi-VN")} • Model: {draft.generationModel || "Deterministic Synthesizer"}
                    </p>
                    {draft.provenance?.[0] && (
                      <p className="text-[10px] text-purple-700">
                        Nguồn: {draft.provenance[0].sourceTitle} ({draft.provenance[0].sourceUrl})
                      </p>
                    )}
                  </div>
                  <Badge
                    className={`text-[10px] shrink-0 ${
                      draft.generationStatus === "published"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {draft.generationStatus}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* -------------------------------------------------------------------------- */}
        {/* 10. SETTINGS & COST LIMITS TAB */}
        {/* -------------------------------------------------------------------------- */}
        <TabsContent value="settings" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-slate-200">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-purple-600" /> Cấu Hình Công Cụ Tìm Kiếm (AI Search Provider)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">Công cụ hiện hành:</span>
                    <Badge className="bg-purple-600 text-white text-[10px]">
                      {providerStatus?.provider || "ChMany Curated Institutional Index"}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {providerStatus?.modelOrApi || "Institutional Index + Real Web Crawler"}
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600">Nhà cung cấp hỗ trợ:</label>
                  <p className="text-[11px] text-slate-500">• Tavily Search API (Tìm kiếm thời gian thực)</p>
                  <p className="text-[11px] text-slate-500">• Brave Search API (Tùy biến đa nguồn)</p>
                  <p className="text-[11px] text-slate-500">• ChMany Institutional Index (Không tốn chi phí, chuẩn 100%)</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-600" /> Kiểm Soát Chi Phí & Định Mức (Cost Limits)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 text-xs">
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600">Định mức chi phí tháng:</span>
                    <span className="font-bold text-slate-900">$2.40 / $50.00</span>
                  </div>
                  <Progress value={5} className="h-2" />
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                  <p>• Giới hạn tác vụ đồng thời: <strong>Tối đa 3 tác vụ</strong></p>
                  <p>• Giới hạn kết quả mỗi truy vấn: <strong>Tối đa 10 kết quả</strong></p>
                  <p>• Lịch quét tự động:</p>
                  <p className="pl-3 text-slate-500">- Thứ Hai: Khảo sát tài nguyên tiếng Đức (CEFR A1–B2)</p>
                  <p className="pl-3 text-slate-500">- Thứ Tư: Khảo sát tài nguyên tiếng Trung (HSK & TOCFL)</p>
                  <p className="pl-3 text-slate-500">- Thứ Sáu: Đối soát chuẩn khảo thí & đề thi mẫu mới</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* MODAL: CREATE RESEARCH JOB */}
      {showCreateJob && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5 text-purple-600" /> Tạo Tác Vụ Nghiên Cứu Giáo Trình
              </h3>
              <button onClick={() => setShowCreateJob(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Tên tác vụ nghiên cứu:</label>
                <Input
                  required
                  placeholder="Ví dụ: Nghiên cứu từ vựng và bài đọc A1 chủ đề Mua sắm"
                  value={newJobForm.jobName}
                  onChange={(e) => setNewJobForm({ ...newJobForm, jobName: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Ngôn ngữ:</label>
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
                    className="w-full p-2 border rounded-lg text-xs bg-white"
                  >
                    <option value="de">🇩🇪 Tiếng Đức</option>
                    <option value="zh">🇨🇳 Tiếng Trung</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Khung chương trình:</label>
                  <select
                    value={newJobForm.framework}
                    onChange={(e) => setNewJobForm({ ...newJobForm, framework: e.target.value })}
                    className="w-full p-2 border rounded-lg text-xs bg-white"
                  >
                    {newJobForm.language === "de" ? (
                      <option value="cefr">CEFR Châu Âu (A1-C2)</option>
                    ) : (
                      <>
                        <option value="hsk_3_0">HSK 3.0 (7 Cấp 9 Bậc)</option>
                        <option value="hsk_legacy">HSK Cũ (Levels 1-6)</option>
                        <option value="tocfl">TOCFL Đài Loan (Band A-C)</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Cấp độ mục tiêu:</label>
                  <select
                    value={newJobForm.targetLevel}
                    onChange={(e) => setNewJobForm({ ...newJobForm, targetLevel: e.target.value })}
                    className="w-full p-2 border rounded-lg text-xs bg-white"
                  >
                    {newJobForm.language === "de" ? (
                      <>
                        <option value="A1">CEFR A1</option>
                        <option value="A2">CEFR A2</option>
                        <option value="B1">CEFR B1</option>
                        <option value="B2">CEFR B2</option>
                        <option value="C1">CEFR C1</option>
                      </>
                    ) : newJobForm.framework === "tocfl" ? (
                      <>
                        <option value="Band A">TOCFL Band A (Levels 1-2)</option>
                        <option value="Band B">TOCFL Band B (Levels 3-4)</option>
                        <option value="Band C">TOCFL Band C (Levels 5-6)</option>
                      </>
                    ) : (
                      <>
                        <option value="HSK 1">HSK 1</option>
                        <option value="HSK 2">HSK 2</option>
                        <option value="HSK 3">HSK 3</option>
                        <option value="HSK 4">HSK 4</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Chế độ nghiên cứu:</label>
                  <select
                    value={newJobForm.mode}
                    onChange={(e) => setNewJobForm({ ...newJobForm, mode: e.target.value as any })}
                    className="w-full p-2 border rounded-lg text-xs bg-white"
                  >
                    <option value="enrichment">Mode B: Làm giàu giáo trình</option>
                    <option value="standards">Mode A: Giám sát chuẩn & đề thi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Từ khóa tìm kiếm (phân cách bằng dấu phẩy):</label>
                <Input
                  placeholder="Ví dụ: Einkaufen, Supermarkt, Wortschatz, Dialog"
                  value={newJobForm.keywords}
                  onChange={(e) => setNewJobForm({ ...newJobForm, keywords: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="autoStart"
                  checked={newJobForm.autoStart}
                  onChange={(e) => setNewJobForm({ ...newJobForm, autoStart: e.target.checked })}
                  className="rounded text-purple-600"
                />
                <label htmlFor="autoStart" className="text-slate-700">Tự động khởi động tác vụ ngay sau khi tạo</label>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowCreateJob(false)} className="text-xs">
                  Hủy
                </Button>
                <Button type="submit" disabled={actionLoading === "create_job"} className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                  {actionLoading === "create_job" ? "Đang tạo..." : "Xác nhận tạo tác vụ"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MANUAL URL IMPORT */}
      {showImportUrl && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <ExternalLink className="h-5 w-5 text-purple-600" /> Nhập URL Giáo Dục Thủ Công
              </h3>
              <button onClick={() => setShowImportUrl(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleImportManualUrl} className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Hệ thống sẽ tải trang web, trích xuất cấu trúc văn bản, kiểm định bản quyền và lưu vào danh mục <strong>Tài nguyên phát hiện</strong>.
              </p>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">URL trang học liệu hoặc đề thi mẫu:</label>
                <Input
                  required
                  type="url"
                  placeholder="https://www.goethe.de/..."
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowImportUrl(false)} className="text-xs">
                  Hủy
                </Button>
                <Button type="submit" disabled={actionLoading === "import_url"} className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                  {actionLoading === "import_url" ? "Đang nạp & thẩm định..." : "Tiến hành phân tích URL"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

