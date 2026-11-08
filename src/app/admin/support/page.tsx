"use client";

import { useState, useEffect } from "react";
import { ContentIssueReport, IssueStatus, LanguageCode } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Flag,
  AlertCircle,
  CheckCircle2,
  Clock,
  Filter,
  MessageSquare,
  Volume2,
  FileQuestion,
  SpellCheck,
  Bug,
  RefreshCw,
  ExternalLink,
  Save,
  Check,
  XCircle,
} from "lucide-react";

export default function AdminSupportPage() {
  const [reports, setReports] = useState<ContentIssueReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [languageFilter, setLanguageFilter] = useState<string>("all");

  const [activeReport, setActiveReport] = useState<ContentIssueReport | null>(null);
  const [updateStatus, setUpdateStatus] = useState<IssueStatus>("in_review");
  const [adminNote, setAdminNote] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      let query = "/api/admin/support/reports";
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (languageFilter !== "all") params.append("language", languageFilter);
      if (params.toString()) query += `?${params.toString()}`;

      const res = await fetch(query);
      const data = await res.json();
      if (data.success) {
        setReports(data.reports || []);
      }
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [statusFilter, languageFilter]);

  const handleOpenEdit = (report: ContentIssueReport) => {
    setActiveReport(report);
    setUpdateStatus(report.status);
    setAdminNote(report.adminNote || "");
    setUpdateSuccess(false);
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReport) return;

    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/support/reports/${activeReport.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: updateStatus,
          adminNote: adminNote.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setUpdateSuccess(true);
        setTimeout(() => {
          setActiveReport(null);
          fetchReports();
        }, 1200);
      }
    } catch (err) {
      console.error("Error updating report:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const totalReports = reports.length;
  const pendingCount = reports.filter((r) => r.status === "pending").length;
  const inReviewCount = reports.filter((r) => r.status === "in_review").length;
  const resolvedCount = reports.filter((r) => r.status === "resolved").length;

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "wrong_answer":
        return (
          <Badge variant="outline" className="text-[10px] bg-rose-50 text-rose-700 border-rose-200 gap-1">
            <FileQuestion className="h-3 w-3" /> Sai đáp án
          </Badge>
        );
      case "audio_issue":
        return (
          <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 gap-1">
            <Volume2 className="h-3 w-3" /> Lỗi âm thanh
          </Badge>
        );
      case "typo_grammar":
        return (
          <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 gap-1">
            <SpellCheck className="h-3 w-3" /> Lỗi chính tả
          </Badge>
        );
      case "ui_bug":
        return (
          <Badge variant="outline" className="text-[10px] bg-purple-50 text-purple-700 border-purple-200 gap-1">
            <Bug className="h-3 w-3" /> Lỗi giao diện
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-700 border-slate-200 gap-1">
            <MessageSquare className="h-3 w-3" /> Đóng góp ý kiến
          </Badge>
        );
    }
  };

  const getStatusBadge = (status: IssueStatus) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="text-[10px] bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200 font-bold">
            Chờ xử lý
          </Badge>
        );
      case "in_review":
        return (
          <Badge className="text-[10px] bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200 font-bold">
            Đang kiểm tra
          </Badge>
        );
      case "resolved":
        return (
          <Badge className="text-[10px] bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200 font-bold">
            Đã giải quyết
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="text-[10px] bg-slate-100 text-slate-700 hover:bg-slate-100 border-slate-200">
            Từ chối
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Flag className="h-6 w-6 text-rose-600" />
            <span>Quản Trị Báo Lỗi & Hỗ Trợ Học Viên</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Tiếp nhận và khắc phục phản hồi từ học viên về nội dung câu hỏi, audio và ngữ pháp.
          </p>
        </div>
        <Button
          onClick={fetchReports}
          variant="outline"
          size="sm"
          disabled={isLoading}
          className="text-xs gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Làm mới danh sách</span>
        </Button>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Tổng số báo cáo
            </span>
            <div className="text-2xl font-black text-slate-900">{totalReports}</div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
              Chờ tiếp nhận
            </span>
            <div className="text-2xl font-black text-amber-600">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
              Đang kiểm tra
            </span>
            <div className="text-2xl font-black text-blue-600">{inReviewCount}</div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
              Đã giải quyết
            </span>
            <div className="text-2xl font-black text-emerald-600">{resolvedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <span>Bộ lọc:</span>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1">
          {["all", "pending", "in_review", "resolved", "rejected"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                statusFilter === s
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {s === "all"
                ? "Tất cả"
                : s === "pending"
                ? "Chờ xử lý"
                : s === "in_review"
                ? "Đang xử lý"
                : s === "resolved"
                ? "Đã xong"
                : "Từ chối"}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block" />

        {/* Language Filter */}
        <div className="flex items-center gap-1">
          {[
            { id: "all", label: "Cả 2 ngôn ngữ" },
            { id: "de", label: "🇩🇪 Tiếng Đức" },
            { id: "zh", label: "🇨🇳 Tiếng Trung" },
          ].map((lang) => (
            <button
              key={lang.id}
              onClick={() => setLanguageFilter(lang.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                languageFilter === lang.id
                  ? "bg-primary text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* REPORTS LIST */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
            <span>Đang tải danh sách báo cáo lỗi...</span>
          </div>
        ) : reports.length === 0 ? (
          <div className="py-12 text-center bg-white rounded-xl border border-slate-200 space-y-2">
            <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
            <h4 className="font-bold text-sm text-slate-800">Không có báo cáo lỗi nào</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Tất cả các câu hỏi và bài học trong bộ lọc đã được giải quyết hoặc chưa có phản hồi phát sinh.
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <Card key={report.id} className="border-slate-200 hover:border-slate-300 transition-all shadow-2xs">
              <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {getCategoryBadge(report.category)}
                    <Badge variant="outline" className="text-[10px] font-bold border-slate-200">
                      {report.language === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                    </Badge>
                    {report.targetLevel && (
                      <Badge variant="secondary" className="text-[10px]">
                        {report.targetLevel}
                      </Badge>
                    )}
                    {getStatusBadge(report.status)}
                    <span className="text-[11px] text-slate-400">
                      {new Date(report.createdAt).toLocaleString("vi-VN")}
                    </span>
                  </div>

                  {report.contextTitle && (
                    <div className="text-xs font-bold text-slate-900">
                      Ngữ cảnh: <span className="text-primary">{report.contextTitle}</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 leading-relaxed">
                    &ldquo;{report.description}&rdquo;
                  </p>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span>Học viên: <strong>{report.userName}</strong> ({report.userEmail})</span>
                    {report.pageUrl && (
                      <span>• URL: <code>{report.pageUrl}</code></span>
                    )}
                  </div>

                  {report.adminNote && (
                    <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
                      <span className="font-bold">Ghi chú xử lý:</span> {report.adminNote}
                    </div>
                  )}
                </div>

                <Button
                  onClick={() => handleOpenEdit(report)}
                  size="sm"
                  className="shrink-0 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
                >
                  Xử lý báo cáo
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* EDIT MODAL */}
      {activeReport && (
        <Dialog open={!!activeReport} onOpenChange={(open) => !open && setActiveReport(null)}>
          <DialogContent className="max-w-lg p-0 overflow-hidden bg-white sm:rounded-2xl border-slate-200">
            <div className="bg-slate-900 px-6 py-4 text-white">
              <DialogTitle className="text-base font-bold text-white">
                Xử Lý Báo Cáo Lỗi #{activeReport.id}
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-xs mt-0.5">
                Cập nhật trạng thái và ghi chú khắc phục cho đội ngũ biên soạn nội dung.
              </DialogDescription>
            </div>

            <form onSubmit={handleSaveStatus} className="p-6 space-y-4">
              {updateSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Đã lưu trạng thái xử lý thành công!</span>
                </div>
              )}

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-500 block">Nội dung báo lỗi từ học viên:</span>
                <p className="text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  {activeReport.description}
                </p>
              </div>

              {/* Status Radio */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Cập nhật trạng thái:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "pending", label: "Chờ xử lý" },
                    { id: "in_review", label: "Đang kiểm tra" },
                    { id: "resolved", label: "Đã giải quyết" },
                    { id: "rejected", label: "Từ chối / Không hợp lệ" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setUpdateStatus(s.id as IssueStatus)}
                      className={`p-2 rounded-lg border text-xs font-semibold text-left transition-all ${
                        updateStatus === s.id
                          ? "bg-primary text-white border-primary shadow-2xs"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Admin Note */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Ghi chú phản hồi / Hành động khắc phục:
                </label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Ví dụ: Đã sửa lại đáp án đúng trong ngân hàng câu hỏi và cập nhật file audio mới..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveReport(null)}
                  className="text-xs"
                >
                  Đóng
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isUpdating}
                  className="bg-primary hover:bg-primary/90 text-white font-bold text-xs gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{isUpdating ? "Đang lưu..." : "Lưu thay đổi"}</span>
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

