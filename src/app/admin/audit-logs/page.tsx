"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, User, Clock, Terminal } from "lucide-react";

export default function AdminAuditLogsPage() {
  const auditLogs = [
    { id: "1", action: "Nộp và chấm điểm bài thi Goethe-Zertifikat A1", user: "student@chmany.edu.vn", role: "student", ip: "14.232.180.12", time: "06/11/2026 15:20" },
    { id: "2", action: "Thêm từ vựng mới: der Tisch, die Frau vào kho SRS", user: "admin@chmany.edu.vn", role: "admin", ip: "118.69.192.45", time: "06/11/2026 14:45" },
    { id: "3", action: "Thay đổi vai trò học viên: Cô Lê Thị Hoa -> Teacher", user: "admin@chmany.edu.vn", role: "super_admin", ip: "118.69.192.45", time: "06/11/2026 11:10" },
    { id: "4", action: "Cập nhật cấu trúc đề thi HSK 1 Tiêu chuẩn", user: "admin@chmany.edu.vn", role: "admin", ip: "118.69.192.45", time: "05/11/2026 16:30" },
    { id: "5", action: "Đăng ký tài khoản học viên mới", user: "student@chmany.edu.vn", role: "student", ip: "14.232.180.12", time: "05/11/2026 09:12" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Nhật Ký Kiểm Toán Hệ Thống (Audit Logs)
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Ghi nhận toàn bộ thao tác bảo mật, thay đổi vai trò tài khoản và tiến trình nộp bài thi.
        </p>
      </div>

      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-bold text-slate-900">
            Lịch sử kiểm toán ({auditLogs.length} sự kiện)
          </CardTitle>
          <Badge variant="outline" className="text-[10px] text-purple-700 border-purple-200">
            Bảo mật bất biến
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 px-6 font-semibold">Hành động</th>
                  <th className="p-3.5 font-semibold">Người thực hiện</th>
                  <th className="p-3.5 font-semibold">Vai trò</th>
                  <th className="p-3.5 font-semibold">Địa chỉ IP</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-semibold text-slate-900">{log.action}</td>
                    <td className="p-3.5 text-slate-600 font-mono text-[11px]">{log.user}</td>
                    <td className="p-3.5">
                      <Badge className="text-[10px] uppercase font-bold" variant="secondary">
                        {log.role}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-400">{log.ip}</td>
                    <td className="p-3.5 px-6 text-right text-slate-400">{log.time}</td>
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

