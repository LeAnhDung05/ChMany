"use client";

import { useCallback, useEffect, useState } from "react";
import { browserAdminClient } from "@/lib/db/browser-admin-client";
import { Profile, UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, ShieldCheck, UserPlus, CheckCircle2, AlertTriangle, Crown } from "lucide-react";
import { isUserLifetimePro, isUserPro } from "@/lib/subscription";

type RoleFilter = "all" | "admin" | "teacher" | "student";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [persistenceNotice, setPersistenceNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  // Provision Dedicated Admin / Teacher Account State
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("admin");
  const [submitting, setSubmitting] = useState(false);
  const [provisionMessage, setProvisionMessage] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await browserAdminClient.getUsers();
      setUsers(data.users);
      setPersistenceNotice(data.notice ?? null);
      setErrorMessage(null);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Không thể tải danh sách người dùng từ máy chủ."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleToggleRole = async (userId: string, targetRole: UserRole) => {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;

    let updatedRoles = [...targetUser.roles];
    if (updatedRoles.includes(targetRole)) {
      if (updatedRoles.length > 1) {
        updatedRoles = updatedRoles.filter((r) => r !== targetRole);
      }
    } else {
      updatedRoles.push(targetRole);
    }

    try {
      setErrorMessage(null);
      await browserAdminClient.updateUserRoles(userId, updatedRoles);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, roles: updatedRoles } : u)));
      setProvisionMessage(`Đã cập nhật vai trò cho ${targetUser.email} trên máy chủ.`);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Không thể cập nhật vai trò người dùng."
      );
    }
  };

  const handleToggleLifetimePro = async (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;
    const isCurrentlyLifetime = isUserLifetimePro(targetUser);
    const action = isCurrentlyLifetime ? "revoke_pro" : "grant_lifetime_pro";

    try {
      setErrorMessage(null);
      const res = await browserAdminClient.updateUserSubscription(userId, action);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                isPremium: res.isPremium,
                subscriptionTier: res.subscriptionTier,
                billingCycle: res.billingCycle ?? undefined,
                subscriptionExpiresAt: undefined,
              }
            : u
        )
      );
      setProvisionMessage(res.message);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Không thể cập nhật gói Pro vĩnh viễn."
      );
    }
  };

  const handleProvisionAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = newEmail.trim().toLowerCase();
    const trimmedName = newFullName.trim();
    if (!trimmedEmail || !trimmedName) return;

    setSubmitting(true);
    setErrorMessage(null);
    setProvisionMessage(null);
    try {
      const result = await browserAdminClient.provisionUserRole({
        fullName: trimmedName,
        email: trimmedEmail,
        role: newRole,
      });
      setProvisionMessage(result.message);
      setNewFullName("");
      setNewEmail("");
      await loadUsers();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Không thể cấp quyền cho tài khoản.");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (roleFilter === "all") return true;
    if (roleFilter === "admin") {
      return u.roles.includes("admin") || u.roles.includes("super_admin");
    }
    return u.roles.includes(roleFilter);
  });

  const adminCount = users.filter(
    (u) => u.roles.includes("admin") || u.roles.includes("super_admin")
  ).length;
  const teacherCount = users.filter((u) => u.roles.includes("teacher")).length;
  const studentCount = users.filter((u) => u.roles.includes("student")).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý Người Dùng &amp; Cấp Tài Khoản Quản Trị (RBAC)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Cổng đăng ký công khai chỉ tạo tài khoản Học viên (<code>student</code>). Mọi thay đổi vai trò Quản trị / Giảng viên / Biên tập viên được ghi trực tiếp vào bảng <code>user_roles</code> trên máy chủ.
          </p>
        </div>
      </div>

      {persistenceNotice && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{persistenceNotice}</span>
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* DEDICATED ADMIN / TEACHER PROVISIONING PANEL */}
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50/50 via-white to-indigo-50/40 shadow-sm">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-purple-700" />
            <span>Cấp Quyền Quản Trị Viên / Giảng Viên / Biên Tập Viên</span>
          </CardTitle>
          <p className="text-xs text-slate-600">
            Nhập họ tên và email của tài khoản đã đăng ký trên Supabase để nâng cấp vai trò trong bảng <code>user_roles</code>.
          </p>
        </CardHeader>
        <CardContent className="p-5 pt-0 space-y-3">
          <form
            onSubmit={(e) => void handleProvisionAccount(e)}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
          >
            <Input
              required
              placeholder="Họ và tên (VD: Quản trị viên)"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="text-xs h-9 bg-white"
            />
            <Input
              required
              type="email"
              placeholder="Email đã đăng ký..."
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="text-xs h-9 bg-white"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              aria-label="Chọn vai trò cần cấp"
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              <option value="admin">Quản trị viên (Admin)</option>
              <option value="super_admin">Super Admin (Toàn quyền)</option>
              <option value="teacher">Giảng viên (Teacher)</option>
              <option value="content_editor">Biên tập viên (Content Editor)</option>
            </select>
            <Button
              type="submit"
              size="sm"
              disabled={submitting}
              className="h-9 text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white gap-1.5"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{submitting ? "Đang lưu..." : "Cấp quyền tài khoản"}</span>
            </Button>
          </form>

          {provisionMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{provisionMessage}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* USER DIRECTORY TABLE */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setRoleFilter("all")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                roleFilter === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tất cả ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("admin")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                roleFilter === "admin"
                  ? "bg-purple-700 text-white"
                  : "bg-purple-50 text-purple-800 hover:bg-purple-100"
              }`}
            >
              Admin ({adminCount})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("teacher")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                roleFilter === "teacher"
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              Giảng viên ({teacherCount})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("student")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                roleFilter === "student"
                  ? "bg-primary text-white"
                  : "bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
              }`}
            >
              Học viên ({studentCount})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Tìm theo tên, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 text-xs h-8"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Đang tải danh sách người dùng...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Không tìm thấy tài khoản nào phù hợp.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="p-3.5 px-6 font-semibold">Họ và tên</th>
                    <th className="p-3.5 font-semibold">Email</th>
                    <th className="p-3.5 font-semibold">Gói tài khoản</th>
                    <th className="p-3.5 font-semibold">Vai trò hiện tại</th>
                    <th className="p-3.5 font-semibold">Ngày tham gia</th>
                    <th className="p-3.5 px-6 text-right font-semibold">Điều chỉnh quyền &amp; Gói</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((u) => {
                    const userLifetime = isUserLifetimePro(u);
                    const userHasPro = isUserPro(u);
                    return (
                    <tr key={u.id} className="hover:bg-slate-50/50">
                      <td className="p-3.5 px-6 font-bold text-slate-900">{u.fullName}</td>
                      <td className="p-3.5 text-slate-600 font-mono text-[11px]">{u.email}</td>
                      <td className="p-3.5">
                        {userLifetime ? (
                          <Badge className="bg-amber-100 text-amber-900 border-amber-300 text-[10px] font-bold gap-1">
                            <Crown className="h-3 w-3 text-amber-600" />
                            <span>Pro Vĩnh Viễn (259k)</span>
                          </Badge>
                        ) : userHasPro ? (
                          <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200 text-[10px] font-semibold">
                            Pro / Staff
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] text-slate-500">
                            Free
                          </Badge>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="flex gap-1 flex-wrap">
                          {u.roles.map((r) => (
                            <Badge
                              key={r}
                              className={`text-[10px] capitalize ${
                                r === "admin" || r === "super_admin"
                                  ? "bg-purple-100 text-purple-800 border-purple-200"
                                  : r === "teacher"
                                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                    : "bg-slate-100 text-slate-700 border-slate-200"
                              }`}
                            >
                              {r}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-400">{u.createdAt.split("T")[0]}</td>
                      <td className="p-3.5 px-6 text-right space-x-1 whitespace-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleToggleLifetimePro(u.id)}
                          className={`h-7 text-[11px] px-2 ${
                            userLifetime
                              ? "text-rose-700 border-rose-200 hover:bg-rose-50"
                              : "text-amber-800 border-amber-300 bg-amber-50/70 hover:bg-amber-100 font-bold"
                          }`}
                        >
                          {userLifetime ? "Thu hồi Pro" : "+ Pro Vĩnh Viễn (259k)"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleToggleRole(u.id, "teacher")}
                          className="h-7 text-[11px] px-2 text-emerald-700"
                        >
                          {u.roles.includes("teacher") ? "Thu hồi GV" : "+ Giáo viên"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleToggleRole(u.id, "admin")}
                          className="h-7 text-[11px] px-2 text-purple-700"
                        >
                          {u.roles.includes("admin") ? "Thu hồi Admin" : "+ Cấp Admin"}
                        </Button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
