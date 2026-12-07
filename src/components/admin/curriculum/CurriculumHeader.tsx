"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Layers,
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  FileSpreadsheet,
  Settings,
  Play,
  RotateCw,
  CheckCircle2,
} from "lucide-react";

export function CurriculumHeader({
  onRefresh,
  isRefreshing,
}: {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}) {
  const pathname = usePathname();
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const navItems = [
    { title: "Tổng quan", href: "/admin/curriculum-intelligence", icon: Brain, exact: true },
    { title: "Độ bao phủ giáo trình", href: "/admin/curriculum-intelligence/coverage", icon: Layers },
    { title: "Lỗ hổng & Gap Analysis", href: "/admin/curriculum-intelligence/gaps", icon: AlertTriangle },
    { title: "Hiệu suất học viên", href: "/admin/curriculum-intelligence/performance", icon: TrendingUp },
    { title: "Khuyến nghị AI", href: "/admin/curriculum-intelligence/recommendations", icon: Lightbulb },
    { title: "Kế hoạch biên soạn", href: "/admin/curriculum-intelligence/content-plans", icon: FileSpreadsheet },
    { title: "Cấu hình hệ thống", href: "/admin/curriculum-intelligence/settings", icon: Settings },
  ];

  const handleRunAnalysis = async () => {
    setIsRunning(true);
    setMessage(null);
    try {
      const res = await fetch("/api/curriculum/analysis/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runType: "full_audit", triggeredBy: "manual" }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`Phân tích thành công! Đã kiểm tra ${data.run.summary.totalObjectivesChecked} mục tiêu.`);
        if (onRefresh) onRefresh();
      } else {
        setMessage("Lỗi: " + (data.error || "Không thể chạy phân tích"));
      }
    } catch {
      setMessage("Lỗi mạng khi kích hoạt phân tích");
    } finally {
      setIsRunning(false);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  return (
    <div className="space-y-4 mb-6">
      <div
        role="status"
        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5"
      >
        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong>Phòng thử nghiệm (Bộ nhớ tạm — Chưa lưu bền vững trên Supabase):</strong>{" "}
          Trạng thái phân tích lỗ hổng, kế hoạch biên soạn và cấu hình tại khu vực này hiện chạy trên RAM máy chủ và sẽ đặt lại sau mỗi lần Vercel cold-start.
        </div>
      </div>

      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-2xl text-white shadow-md border border-indigo-900/40">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-indigo-600/90 flex items-center justify-center text-white shadow-inner">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">
                  AI Curriculum Intelligence & Gap Analysis Engine
                </h1>
                <Badge className="bg-indigo-500/30 text-indigo-200 border-indigo-400/40 text-[10px] font-semibold">
                  Core Platform Feature
                </Badge>
              </div>
              <p className="text-xs text-slate-300">
                Hệ thống liên tục kiểm định tính đầy đủ, độ phủ và hiệu quả sư phạm của giáo trình Tiếng Đức (CEFR) & Tiếng Trung (HSK/TOCFL).
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="text-xs border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white"
            >
              <RotateCw className={`h-3.5 w-3.5 mr-1.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Làm mới
            </Button>
          )}

          <Button
            size="sm"
            onClick={handleRunAnalysis}
            disabled={isRunning}
            className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm flex items-center gap-1.5"
          >
            {isRunning ? (
              <RotateCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            {isRunning ? "Đang phân tích..." : "Chạy kiểm định ngay"}
          </Button>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-indigo-600" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-700">
            &times;
          </button>
        </div>
      )}

      {/* Subpage Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 text-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href || pathname === `${item.href}/overview`
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

