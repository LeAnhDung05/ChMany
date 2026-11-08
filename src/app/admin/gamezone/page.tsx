"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Gamepad2,
  Sparkles,
  CheckCircle2,
  XCircle,
  Settings,
  Layers,
  Award,
  BarChart3,
  Flame,
  Plus,
  Play,
  Edit,
  Save,
} from "lucide-react";
import { GameDefinition } from "@/types/gamezone";
import { INITIAL_GAME_DEFINITIONS } from "@/lib/gamezone/game-definitions";

export default function AdminGameZonePage() {
  const [games, setGames] = useState<GameDefinition[]>(INITIAL_GAME_DEFINITIONS);
  const [editingGame, setEditingGame] = useState<GameDefinition | null>(null);
  const [notice, setNotice] = useState("");

  const handleToggleStatus = (gameId: string) => {
    setGames((prev) =>
      prev.map((g) => {
        if (g.id === gameId) {
          const updated = { ...g, isActive: !g.isActive };
          setNotice(`Đã ${updated.isActive ? "kích hoạt" : "tạm dừng"} trò chơi '${g.titleVi}'!`);
          setTimeout(() => setNotice(""), 3000);
          return updated;
        }
        return g;
      })
    );
  };

  const handleSaveEdit = () => {
    if (!editingGame) return;
    setGames((prev) => prev.map((g) => (g.id === editingGame.id ? editingGame : g)));
    setNotice(`Đã cập nhật cấu hình cho trò chơi '${editingGame.titleVi}' thành công!`);
    setTimeout(() => setNotice(""), 3000);
    setEditingGame(null);
  };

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
            Quản Trị Hệ Sinh Thái GameZone (CMS)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Kích hoạt/tạm dừng trò chơi, tinh chỉnh độ khó, thời lượng và cơ chế điểm thưởng XP mà không cần can thiệp mã nguồn.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              setNotice("Đã tạo mới Thử thách ngày (Daily Challenge) cho toàn hệ thống!");
              setTimeout(() => setNotice(""), 3000);
            }}
            className="gap-2 text-xs font-semibold bg-indigo-700 hover:bg-indigo-800 text-white cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>Tạo Thử Thách Ngày Mới</span>
          </Button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-800 border border-emerald-200 flex items-center gap-2 animate-in fade-in shadow-xs">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{notice}</span>
        </div>
      )}

      {/* Telemetry Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Tổng trò chơi</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{games.length}</div>
            <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">
              {games.filter((g) => g.isActive).length} đang kích hoạt
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Độ chính xác trung bình</div>
            <div className="text-2xl font-black text-indigo-700 mt-1">84.2%</div>
            <div className="text-[10px] text-slate-500 font-semibold mt-0.5">Dữ liệu 1,240 ván chơi</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">XP phát thưởng</div>
            <div className="text-2xl font-black text-amber-600 mt-1">128.5K</div>
            <div className="text-[10px] text-slate-500 font-semibold mt-0.5">Tuần hiện tại</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-2xs">
          <CardContent className="p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Huy hiệu đã trao</div>
            <div className="text-2xl font-black text-purple-700 mt-1">342</div>
            <div className="text-[10px] text-slate-500 font-semibold mt-0.5">7 danh mục thành tựu</div>
          </CardContent>
        </Card>
      </div>

      {/* Game Definitions Table */}
      <Card className="border-slate-200 shadow-2xs overflow-hidden">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900">
              Danh sách Trò chơi trong Universal Game Engine
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 mt-0.5">
              Quản lý trạng thái, cấp độ, số lượng câu hỏi và cơ cấu thưởng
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
                  <th className="p-3.5">Trạng thái</th>
                  <th className="p-3.5 px-6 text-right">Thao tác</th>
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
                      {g.supportedLanguages.map((l) => (l === "de" ? "🇩🇪 Đức" : "🇨🇳 Trung")).join(", ")}
                    </td>
                    <td className="p-3.5 text-indigo-700 font-bold">
                      {g.minLevel} - {g.maxLevel}
                    </td>
                    <td className="p-3.5 text-slate-600">~{g.estimatedDurationMinutes} phút</td>
                    <td className="p-3.5 text-slate-600 font-bold">{g.defaultQuestionCount} câu</td>
                    <td className="p-3.5">
                      <Badge
                        className={`text-[10px] font-bold ${
                          g.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"
                        } border-none`}
                      >
                        {g.isActive ? "Đang bật" : "Tạm dừng"}
                      </Badge>
                    </td>
                    <td className="p-3.5 px-6 text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingGame(g)}
                        className="h-7 text-xs font-semibold gap-1"
                      >
                        <Edit className="h-3 w-3" />
                        <span>Sửa</span>
                      </Button>
                      <Button
                        size="sm"
                        variant={g.isActive ? "destructive" : "default"}
                        onClick={() => handleToggleStatus(g.id)}
                        className="h-7 text-xs font-semibold"
                      >
                        {g.isActive ? "Tắt" : "Bật"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Game Modal */}
      {editingGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900">
              Chỉnh Sửa Trò Chơi: {editingGame.titleVi}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Tiêu đề tiếng Việt:</label>
                <Input
                  value={editingGame.titleVi}
                  onChange={(e) => setEditingGame({ ...editingGame, titleVi: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mô tả ngắn (Tagline):</label>
                <Input
                  value={editingGame.taglineVi}
                  onChange={(e) => setEditingGame({ ...editingGame, taglineVi: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Số câu mặc định:</label>
                  <Input
                    type="number"
                    value={editingGame.defaultQuestionCount}
                    onChange={(e) =>
                      setEditingGame({ ...editingGame, defaultQuestionCount: Number(e.target.value) || 10 })
                    }
                    className="h-9 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Thời lượng ước tính (phút):</label>
                  <Input
                    type="number"
                    value={editingGame.estimatedDurationMinutes}
                    onChange={(e) =>
                      setEditingGame({
                        ...editingGame,
                        estimatedDurationMinutes: Number(e.target.value) || 5,
                      })
                    }
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setEditingGame(null)}>
                Hủy bỏ
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEdit}
                className="bg-indigo-700 hover:bg-indigo-800 text-white font-bold gap-1"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Lưu thay đổi</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

