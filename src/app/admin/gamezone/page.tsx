"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";
import { INITIAL_ACHIEVEMENTS, INITIAL_GAME_DEFINITIONS } from "@/lib/gamezone/game-definitions";

export default function AdminGameZonePage() {
  const games = INITIAL_GAME_DEFINITIONS;
  const activeCount = games.filter((g) => g.isActive).length;
  const wave1Count = games.filter((g) => g.releaseWave === 1).length;
  const wave2Count = games.filter((g) => g.releaseWave === 2).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-indigo-600 text-white font-extrabold text-[10px] px-2 py-0.5">
              HỆ THỐNG QUẢN TRỊ GAMEZONE
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Danh Mục Cấu Hình GameZone
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Theo dõi cấu hình hiện hành của Universal Game Engine (trạng thái đợt phát hành Wave 1/Wave 2, cấp độ và danh mục thành tựu).
          </p>
        </div>
      </div>

      {/* Honest Readiness Banner (no fake mutation buttons or fabricated telemetry) */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-900 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <strong>Chế độ chỉ đọc theo mã cấu hình chuẩn:</strong> Danh sách trò chơi và luật chấm điểm hiện được quản lý cố định trong{" "}
          <code className="font-mono">game-definitions.ts</code> để bảo đảm tính đồng nhất giữa máy chủ và bộ kiểm thử. Số liệu lượt chơi tổng hợp sẽ hiển thị sau khi kích hoạt lưu phiên <code className="font-mono">game_sessions</code> trên Supabase.
        </div>
      </div>

      {/* Real Registry Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Tổng trò chơi</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{games.length}</div>
            <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">
              {activeCount} đang hoạt động
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Đợt phát hành Wave 1</div>
            <div className="text-2xl font-black text-indigo-700 mt-1">{wave1Count}</div>
            <div className="text-[10px] text-slate-500 font-semibold mt-0.5">Sẵn sàng cho học viên</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Đợt phát hành Wave 2</div>
            <div className="text-2xl font-black text-amber-600 mt-1">{wave2Count}</div>
            <div className="text-[10px] text-slate-500 font-semibold mt-0.5">Đang tạm khóa kiểm thử</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Danh mục huy hiệu</div>
            <div className="text-2xl font-black text-purple-700 mt-1">{INITIAL_ACHIEVEMENTS.length}</div>
            <div className="text-[10px] text-slate-500 font-semibold mt-0.5">Quy tắc trao thưởng tự động</div>
          </CardContent>
        </Card>
      </div>

      {/* Game Definitions Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900">
              Danh sách Trò chơi trong Universal Game Engine
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 mt-0.5">
              Cấu hình ngôn ngữ, khung cấp độ, số câu hỏi và trạng thái phát hành
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="p-3.5 px-6">Tên trò chơi</th>
                  <th className="p-3.5">Phân loại</th>
                  <th className="p-3.5">Ngôn ngữ</th>
                  <th className="p-3.5">Cấp độ</th>
                  <th className="p-3.5">Thời lượng</th>
                  <th className="p-3.5">Số câu mặc định</th>
                  <th className="p-3.5">Đợt phát hành</th>
                  <th className="p-3.5 px-6 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {games.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6">
                      <div className="font-bold text-slate-900">{g.titleVi}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{g.slug}</div>
                    </td>
                    <td className="p-3.5">
                      <Badge variant="outline" className="text-[10px] uppercase">
                        {g.category}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-bold text-slate-700">
                      {g.supportedLanguages
                        .map((l) => (l === "de" ? "🇩🇪 Đức" : "🇨🇳 Trung"))
                        .join(", ")}
                    </td>
                    <td className="p-3.5 text-indigo-700 font-bold">
                      {g.minLevel} – {g.maxLevel}
                    </td>
                    <td className="p-3.5 text-slate-600">~{g.estimatedDurationMinutes} phút</td>
                    <td className="p-3.5 text-slate-600 font-bold">{g.defaultQuestionCount} câu</td>
                    <td className="p-3.5 text-slate-600">Wave {g.releaseWave}</td>
                    <td className="p-3.5 px-6 text-right">
                      <Badge
                        className={`text-[10px] font-bold ${
                          g.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-500"
                        } border-none`}
                      >
                        {g.isActive ? "Đang bật" : "Tạm khóa"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
