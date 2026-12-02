"use client";

import { useEffect, useState } from "react";
import { browserAdminClient, type AdminAuditLogEntry } from "@/lib/db/browser-admin-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function AdminAuditLogsPage() {
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [persistenceAvailable, setPersistenceAvailable] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await browserAdminClient.getAuditLogs();
      setAuditLogs(res.logs);
      setPersistenceAvailable(res.persistenceAvailable);
      setStatusMessage(res.message ?? null);
    } catch (err: unknown) {
      setPersistenceAvailable(false);
      setStatusMessage(
        err instanceof Error ? err.message : "Không thể tải nhật ký kiểm toán từ máy chủ."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLogs();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Nhật Ký Kiểm Toán Hệ Thống (Audit Logs)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Truy vấn trực tiếp bảng <code className="font-mono">public.audit_logs</code> từ cơ sở dữ liệu Supabase. Không hiển thị dữ liệu mẫu giả lập.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadLogs()} disabled={loading} className="gap-1.5 text-xs">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Làm mới</span>
        </Button>
      </div>

      {!persistenceAvailable && statusMessage && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-bold text-slate-900">
            Lịch sử kiểm toán ({auditLogs.length} sự kiện)
          </CardTitle>
          <Badge variant="outline" className="text-[10px] text-purple-700 border-purple-200">
            {persistenceAvailable ? "Nguồn: Supabase DB" : "Chưa kết nối DB"}
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Đang tải nhật ký kiểm toán...
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Chưa có sự kiện kiểm toán nào được ghi nhận trong cơ sở dữ liệu.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="p-3.5 px-6 font-semibold">Hành động</th>
                    <th className="p-3.5 font-semibold">Người thực hiện</th>
                    <th className="p-3.5 font-semibold">Đối tượng</th>
                    <th className="p-3.5 font-semibold">Địa chỉ IP</th>
                    <th className="p-3.5 px-6 text-right font-semibold">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50">
                      <td className="p-3.5 px-6 font-semibold text-slate-900">{log.action}</td>
                      <td className="p-3.5 text-slate-600 font-mono text-[11px]">
                        {log.actorEmail || "system"}
                      </td>
                      <td className="p-3.5">
                        <Badge className="text-[10px] font-mono" variant="secondary">
                          {log.targetType ? `${log.targetType}:${log.targetId ?? ""}` : "—"}
                        </Badge>
                      </td>
                      <td className="p-3.5 font-mono text-[11px] text-slate-400">
                        {log.ipAddress || "—"}
                      </td>
                      <td className="p-3.5 px-6 text-right text-slate-400">
                        {formatDate(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
