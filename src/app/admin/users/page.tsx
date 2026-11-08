"use client";

import { useEffect, useState } from "react";
import { repository } from "@/lib/db/repository";
import { Profile, UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Search, Shield, UserCheck } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const data = await repository.getAllUsers();
      setUsers(data);
    }
    load();
  }, []);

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

    await repository.updateUserRoles(userId, updatedRoles);
    setUsers(users.map((u) => (u.id === userId ? { ...u, roles: updatedRoles } : u)));
  };

  const filtered = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý Học Viên & Phân Quyền (RBAC)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Xem danh sách người dùng, tiến độ học tập và phân vai trò: Học viên, Giáo viên, Admin.
          </p>
        </div>
      </div>

      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-sm font-bold text-slate-900">
            Danh sách người dùng ({filtered.length})
          </CardTitle>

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
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 px-6 font-semibold">Họ và tên</th>
                  <th className="p-3.5 font-semibold">Email</th>
                  <th className="p-3.5 font-semibold">Vai trò hiện tại</th>
                  <th className="p-3.5 font-semibold">Ngày tham gia</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Ủy quyền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-bold text-slate-900">{u.fullName}</td>
                    <td className="p-3.5 text-slate-600 font-mono text-[11px]">{u.email}</td>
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
                    <td className="p-3.5 px-6 text-right space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleRole(u.id, "teacher")}
                        className="h-7 text-[11px] px-2 text-emerald-700"
                      >
                        {u.roles.includes("teacher") ? "Bỏ GV" : "+ Giáo viên"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleRole(u.id, "admin")}
                        className="h-7 text-[11px] px-2 text-purple-700"
                      >
                        {u.roles.includes("admin") ? "Bỏ Admin" : "+ Admin"}
                      </Button>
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

