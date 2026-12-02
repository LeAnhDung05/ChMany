"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { browserAdminClient, type AdminDashboardResponse } from "@/lib/db/browser-admin-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Layers,
  Award,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FolderTree,
  ShieldCheck,
  Database,
  Brain,
  FileText,
  ArrowRight,
  Lock,
  Settings,
} from "lucide-react";

interface AuthHealthData {
  overall_available?: boolean;
  status?: string;
  checks?: {
    supabase_reachable?: boolean;
    auth_service_ready?: boolean;
    database_ready?: boolean;
    learning_persistence_migrated?: boolean;
    catalog_seeded?: boolean;
  };
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [health, setHealth] = useState<AuthHealthData | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    browserAdminClient
      .getDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data);
          setErrorMsg(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : "Không thể tải thống kê quản trị.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    fetch("/api/auth/status")
      .then((res) => res.json())
      .then((data: AuthHealthData) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) setHealth(null);
      });

    return () => {
      active = false;
    };
  }, []);

  const inv = dashboard?.inventory;
  const tel = dashboard?.telemetry;

  const quickActions = [
    {
      title: "Cài đặt Ngân hàng VietQR (259k) & AI Gemini",
      desc: "Nhập STK nhận chuyển khoản 259k, duyệt đơn Pro 1 chạm và gắn GEMINI_API_KEY.",
      href: "/admin/settings",
      icon: Settings,
      badge: "Thanh toán & AI",
      color: "border-indigo-200 hover:border-indigo-400 bg-indigo-50/40",
    },
    {
      title: "Quản lý Người dùng & Cấp quyền Admin",
      desc: "Cấp tài khoản Quản trị (Admin) và Giảng viên riêng biệt; tra cứu học viên.",
      href: "/admin/users",
      icon: Users,
      badge: "RBAC",
      color: "border-purple-200 hover:border-purple-400 bg-purple-50/30",
    },
    {
      title: `Biên tập Khóa học & ${inv ? inv.totalLessons : "..."} Bài học`,
      desc: "Quản lý chương trình Tiếng Đức (A1–B2) và Tiếng Trung (HSK / TOCFL).",
      href: "/admin/courses",
      icon: FolderTree,
      badge: inv ? `${inv.totalLessons} bài` : "…",
      color: "border-indigo-200 hover:border-indigo-400 bg-indigo-50/30",
    },
    {
      title: "Kho Từ vựng & Nhập xuất CSV",
      desc: "Kiểm duyệt từ vựng SRS, giống danh từ der/die/das và chữ Hán Giản/Phồn.",
      href: "/admin/vocabulary",
      icon: Layers,
      badge: inv ? `${inv.totalVocabulary} từ` : "…",
      color: "border-amber-200 hover:border-amber-400 bg-amber-50/30",
    },
    {
      title: "Quản lý Đề thi thử & Câu hỏi",
      desc: "Cấu hình đề thi Goethe, telc, HSK và TOCFL kèm chấm điểm máy chủ.",
      href: "/admin/exams",
      icon: Award,
      badge: "Khảo thí",
      color: "border-emerald-200 hover:border-emerald-400 bg-emerald-50/30",
    },
    {
      title: "Trí tuệ Giáo trình (AI Intelligence)",
      desc: "Phân tích độ phủ kiến thức, lỗ hổng học liệu và đề xuất bài học mới.",
      href: "/admin/curriculum-intelligence",
      icon: Brain,
      badge: "AI Engine",
      color: "border-blue-200 hover:border-blue-400 bg-blue-50/30",
    },
    {
      title: "Nhật ký Bảo mật & Audit Logs",
      desc: "Theo dõi lịch sử thay đổi quyền hạn, xuất bản học liệu và truy cập.",
      href: "/admin/audit-logs",
      icon: ShieldCheck,
      badge: "Security",
      color: "border-slate-200 hover:border-slate-400 bg-slate-50/60",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-purple-700 text-white text-[10px]">
              TRUNG TÂM ĐIỀU HÀNH QUẢN TRỊ
            </Badge>
            <Badge variant="outline" className="text-[10px] border-emerald-300 bg-emerald-50 text-emerald-800">
              Bảo mật RBAC: Đang kích hoạt
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bảng Điều Khiển Quản Trị Hệ Thống &amp; Học Liệu
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Quản lý tập trung học liệu hai phân hệ Tiếng Đức (CEFR) &amp; Tiếng Trung (HSK/TOCFL), kiểm soát phân quyền và trạng thái hạ tầng.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Link href="/admin/users">
            <Button variant="outline" size="sm" className="text-xs gap-1.5 border-purple-200 text-purple-800 hover:bg-purple-50">
              <Lock className="h-3.5 w-3.5" />
              <span>Cấp quyền Admin / User</span>
            </Button>
          </Link>
          <Link href="/admin/courses">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <FolderTree className="h-3.5 w-3.5" />
              <span>Quản lý khóa học</span>
            </Button>
          </Link>
          <Link href="/admin/vocabulary">
            <Button size="sm" className="text-xs gap-1.5 bg-primary text-white">
              <Layers className="h-3.5 w-3.5" />
              <span>Quản lý từ vựng</span>
            </Button>
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* INFRASTRUCTURE & AUTH SECURITY STATUS STRIP */}
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Database className="h-4 w-4 text-purple-600" />
            <span>Trạng Thái Hạ Tầng Xác Thực, Cơ Sở Dữ Liệu &amp; Chính Sách Phân Quyền</span>
          </CardTitle>
          <Badge variant={health?.overall_available ? "success" : "warning"} className="text-[10px]">
            {health?.overall_available ? "Supabase Auth: Sẵn sàng" : "Chưa kết nối Supabase Cloud"}
          </Badge>
        </CardHeader>
        <CardContent className="p-4 px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Chính sách Đăng ký Công khai
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              Duy nhất Học viên (Student)
            </span>
            <span className="text-[11px] text-emerald-700">✓ Đã khóa tự đăng ký Admin/GV</span>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Tài khoản Quản trị (Admin)
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              Cấp định danh riêng nội bộ
            </span>
            <span className="text-[11px] text-purple-700">✓ Kiểm soát qua bảng user_roles</span>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Dịch vụ Xác thực &amp; RLS
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              {health?.checks?.auth_service_ready ? "GoTrue Auth Hoạt động" : "Chế độ Local / Kiểm thử"}
            </span>
            <span className="text-[11px] text-slate-500">Bảo vệ cookie phiên &amp; RLS 015</span>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Đồng bộ Schema Học liệu (013–015)
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              {health?.checks?.learning_persistence_migrated
                ? "Đã đồng bộ trên Cloud"
                : "Sẵn sàng file SQL 013, 014 & 015"}
            </span>
            <span className="text-[11px] text-slate-500">
              {inv ? `${inv.totalLessons} bài học • ${inv.totalVocabulary} từ vựng` : "Đang tải..."}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* QUICK ADMIN ACTION CENTER */}
      <div>
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
          Tác Vụ Quản Trị Trọng Tâm (Quick Actions)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <Link
                key={act.href}
                href={act.href}
                className={`group rounded-2xl border p-4 transition-all hover:shadow-sm flex flex-col justify-between ${act.color}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-9 w-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-800 shadow-sm">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <Badge variant="outline" className="bg-white text-[10px] font-bold">
                      {act.badge}
                    </Badge>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-primary transition-colors">
                    {act.title}
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{act.desc}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/50 flex items-center justify-between text-[11px] font-bold text-primary">
                  <span>Mở công cụ quản trị</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* EDITORIAL LIFECYCLE & GOVERNANCE STATUS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-amber-200 bg-amber-50/50 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between text-xs text-amber-800 font-bold">
              <span>Học liệu chờ biên tập (Pending Review)</span>
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-3xl font-black text-amber-900">
              {loading ? "…" : (inv?.pendingReview ?? 0)}
            </div>
            <p className="text-[11px] text-amber-700 mt-1 font-medium">
              Cần chuyên gia ngôn ngữ (SME) duyệt trước khi xuất bản.
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/50 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between text-xs text-emerald-800 font-bold">
              <span>Đã xuất bản (Published Content)</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-3xl font-black text-emerald-900">
              {loading ? "…" : (inv?.publishedContent ?? 0)}
            </div>
            <p className="text-[11px] text-emerald-700 mt-1 font-medium">
              Chỉ nội dung được duyệt mới hiển thị cho học viên.
            </p>
          </CardContent>
        </Card>

        <Card className="border-rose-200 bg-rose-50/50 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between text-xs text-rose-800 font-bold">
              <span>Cần kiểm tra bản quyền (License Review)</span>
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-3xl font-black text-rose-900">
              {loading ? "…" : (inv?.licenseReviewRequired ?? 0)}
            </div>
            <p className="text-[11px] text-rose-700 mt-1 font-medium">
              Bản ghi đối chiếu đề cương chính thức chưa xác minh quyền phân phối.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CORE CURRICULUM INVENTORY METRICS */}
      <div>
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
          Kho Học Liệu Chuẩn Hóa Toàn Hệ Thống
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Khóa học", value: inv?.totalCourses, sub: "CEFR A1–B2, HSK, TOCFL" },
            { label: "Đơn vị chuyên đề", value: inv?.totalModules, sub: "Modules / Units" },
            { label: "Bài học", value: inv?.totalLessons, sub: "Bài học đa chế độ tương tác" },
            {
              label: "Từ vựng SRS",
              value: inv?.totalVocabulary,
              sub: dashboard
                ? `Đức: ${dashboard.catalogBreakdown.germanVocabCount} · Trung: ${dashboard.catalogBreakdown.chineseVocabCount}`
                : "Đang tải...",
            },
            { label: "Ngữ pháp", value: inv?.totalGrammar, sub: "Chủ điểm có quy tắc & ví dụ" },
            { label: "Bài đọc", value: inv?.totalReadings, sub: "Đoạn văn đọc hiểu" },
            { label: "Bài nghe", value: inv?.totalListening, sub: "Hội thoại & tư liệu nghe" },
            { label: "Câu hỏi khảo thí", value: inv?.totalExercises, sub: "Trắc nghiệm & tự luận" },
          ].map((metric) => (
            <Card key={metric.label} className="border-slate-200 bg-white shadow-sm">
              <CardHeader className="p-4 pb-1">
                <span className="text-xs text-slate-500 font-semibold">{metric.label}</span>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-slate-900">
                  {loading ? "…" : (metric.value ?? 0)}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{metric.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* REAL SUPABASE LEARNER & EXAM TELEMETRY (ZERO FABRICATED NUMBERS) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Số Liệu Người Học &amp; Lượt Thi Thực Tế (Supabase)
          </h2>
          {tel && !tel.available && (
            <Badge variant="outline" className="text-[10px] border-amber-300 bg-amber-50 text-amber-800">
              Cần cấu hình SUPABASE_SECRET_KEY để thống kê trực tiếp từ DB
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Tổng tài khoản</span>
                <Users className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-black text-slate-900">
                {loading ? "…" : tel?.available ? (tel.totalUsers ?? 0) : "—"}
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-1">
                {tel?.available ? "Đếm trực tiếp từ bảng profiles" : "Chưa kết nối DB quản trị"}
              </p>
            </CardContent>
          </Card>

          <Card className="border-amber-200/80 bg-white shadow-sm">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between text-xs text-amber-800 font-semibold">
                <span>Ghi danh Tiếng Đức</span>
                <span className="text-sm">🇩🇪</span>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-black text-amber-900">
                {loading ? "…" : tel?.available ? (tel.germanLearners ?? 0) : "—"}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Hệ CEFR A1–C2</p>
            </CardContent>
          </Card>

          <Card className="border-red-200/80 bg-white shadow-sm">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between text-xs text-red-800 font-semibold">
                <span>Ghi danh Tiếng Trung</span>
                <span className="text-sm">🇨🇳</span>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-black text-red-900">
                {loading ? "…" : tel?.available ? (tel.chineseLearners ?? 0) : "—"}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Hệ HSK &amp; TOCFL</p>
            </CardContent>
          </Card>

          <Card className="border-purple-200/80 bg-white shadow-sm">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between text-xs text-purple-800 font-semibold">
                <span>Lượt nộp bài thi</span>
                <FileText className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-black text-purple-900">
                {loading ? "…" : tel?.available ? (tel.completedAttempts ?? 0) : "—"}
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-1">
                {tel?.available
                  ? tel.passRatePercent !== null
                    ? `Tỷ lệ đạt: ${tel.passRatePercent}%`
                    : "Chưa có bài thi đã chấm"
                  : "Chưa kết nối DB quản trị"}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
