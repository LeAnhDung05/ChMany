import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { Profile, UserRole } from "@/types";

const ValidRoleSchema = z.enum(["student", "teacher", "content_editor", "admin", "super_admin"]);

const ProvisionUserRoleSchema = z
  .object({
    fullName: z.string().trim().min(1).max(160),
    email: z.string().trim().email().max(254),
    role: ValidRoleSchema,
  })
  .strict();

const UpdateUserRolesSchema = z
  .object({
    userId: z.string().trim().min(1).max(128),
    roles: z.array(ValidRoleSchema).min(1).max(5),
  })
  .strict();

const UpdateUserSubscriptionSchema = z
  .object({
    userId: z.string().trim().min(1).max(128),
    action: z.enum(["grant_lifetime_pro", "revoke_pro"]),
  })
  .strict();

const PatchUserSchema = z.union([UpdateUserRolesSchema, UpdateUserSubscriptionSchema]);

async function recordAdminAudit(
  actorId: string,
  action: string,
  targetId: string,
  metadata: Record<string, unknown>
): Promise<void> {
  if (!hasAdminSecretConfigured()) return;
  try {
    const admin = createAdminClient();
    await admin.from("audit_logs").insert({
      user_id: actorId,
      action,
      entity_type: "user_roles",
      entity_id: targetId,
      details: metadata,
    });
  } catch {
    // Best-effort audit logging
  }
}

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  if (shouldUseInMemoryRepository()) {
    const users = await repository.getAllUsers();
    return NextResponse.json({
      users,
      persistenceMode: "test_memory",
    });
  }

  if (!hasAdminSecretConfigured()) {
    return NextResponse.json({
      users: [] as Profile[],
      persistenceMode: "unconfigured",
      notice:
        "Cần cấu hình SUPABASE_SECRET_KEY trên máy chủ để truy vấn danh sách người dùng và phân quyền RBAC từ Supabase.",
    });
  }

  try {
    const admin = createAdminClient();
    const [profilesRes, rolesRes] = await Promise.all([
      admin
        .from("profiles")
        .select(
          "id, email, full_name, preferred_locale, preferred_chinese_script, timezone, is_premium, subscription_tier, subscription_expires_at, billing_cycle, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(500),
      admin.from("user_roles").select("user_id, role"),
    ]);

    if (profilesRes.error) {
      return NextResponse.json(
        { error: "Không thể truy vấn bảng profiles từ Supabase." },
        { status: 500 }
      );
    }

    const rolesByUser = new Map<string, UserRole[]>();
    for (const r of rolesRes.data ?? []) {
      const uid = String(r.user_id);
      const role = String(r.role) as UserRole;
      const list = rolesByUser.get(uid) ?? [];
      if (!list.includes(role)) list.push(role);
      rolesByUser.set(uid, list);
    }

    const users: Profile[] = (profilesRes.data ?? []).map((row) => ({
      id: String(row.id),
      email: String(row.email ?? ""),
      fullName: String(row.full_name ?? row.email ?? "Người dùng"),
      preferredLocale: String(row.preferred_locale ?? "vi-VN"),
      preferredChineseScript:
        row.preferred_chinese_script === "traditional" ? "traditional" : "simplified",
      timezone: String(row.timezone ?? "Asia/Ho_Chi_Minh"),
      roles: rolesByUser.get(String(row.id)) ?? ["student"],
      isPremium: Boolean(row.is_premium),
      subscriptionTier:
        row.subscription_tier === "pro" || row.subscription_tier === "vip"
          ? row.subscription_tier
          : "free",
      subscriptionExpiresAt: row.subscription_expires_at
        ? String(row.subscription_expires_at)
        : undefined,
      billingCycle:
        row.billing_cycle === "monthly" ||
        row.billing_cycle === "yearly" ||
        row.billing_cycle === "lifetime"
          ? row.billing_cycle
          : undefined,
      createdAt: String(row.created_at ?? new Date().toISOString()),
    }));

    return NextResponse.json({
      users,
      persistenceMode: "supabase",
    });
  } catch (error: unknown) {
    console.error("Admin users GET error:", error);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi tải danh sách người dùng." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  const parsed = ProvisionUserRoleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu cấp quyền không hợp lệ." }, { status: 400 });
  }

  const { fullName, email, role } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  if (role === "super_admin" && !auth.user.roles.includes("super_admin")) {
    return NextResponse.json(
      { error: "Chỉ Super Admin mới được phép cấp vai trò super_admin." },
      { status: 403 }
    );
  }

  if (shouldUseInMemoryRepository()) {
    const existingUsers = await repository.getAllUsers();
    const existing = existingUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      const merged = Array.from(new Set<UserRole>([...existing.roles, role]));
      await repository.updateUserRoles(existing.id, merged);
      return NextResponse.json({
        user: { ...existing, roles: merged },
        message: `Đã nâng cấp quyền "${role}" cho tài khoản ${existing.email}.`,
      });
    }
    const created: Profile = {
      id: `user_${role}_${Date.now()}`,
      email: normalizedEmail,
      fullName,
      preferredLocale: "vi-VN",
      preferredChineseScript: "simplified",
      timezone: "Asia/Ho_Chi_Minh",
      roles: [role],
      isPremium: role !== "student",
      subscriptionTier: role !== "student" ? "pro" : "free",
      createdAt: new Date().toISOString(),
    };
    await repository.createProfile(created);
    return NextResponse.json({
      user: created,
      message: `Đã cấp tài khoản (${role}) cho ${fullName} (${normalizedEmail}).`,
    });
  }

  if (!hasAdminSecretConfigured()) {
    return NextResponse.json(
      {
        error:
          "Không thể lưu phân quyền vì máy chủ chưa cấu hình SUPABASE_SECRET_KEY. Thay đổi không được áp dụng.",
      },
      { status: 503 }
    );
  }

  try {
    const admin = createAdminClient();
    const { data: profile, error: lookupError } = await admin
      .from("profiles")
      .select("id, email, full_name")
      .ilike("email", normalizedEmail)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json(
        { error: "Lỗi tra cứu hồ sơ người dùng trên Supabase." },
        { status: 500 }
      );
    }

    if (!profile) {
      return NextResponse.json(
        {
          error:
            "Email này chưa có tài khoản trong Supabase Auth. Hãy yêu cầu người dùng đăng ký tài khoản và xác minh email trước khi cấp vai trò quản trị/giảng viên.",
        },
        { status: 404 }
      );
    }

    const { error: upsertErr } = await admin
      .from("user_roles")
      .upsert({ user_id: profile.id, role }, { onConflict: "user_id,role" });

    if (upsertErr) {
      return NextResponse.json(
        { error: "Không thể ghi vai trò vào bảng user_roles." },
        { status: 500 }
      );
    }

    await recordAdminAudit(auth.user.id, `grant_role:${role}`, String(profile.id), {
      email: normalizedEmail,
      role,
    });

    return NextResponse.json({
      message: `Đã cấp quyền "${role}" trong Supabase cho tài khoản ${normalizedEmail}.`,
    });
  } catch (error: unknown) {
    console.error("Admin users POST error:", error);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi cấp quyền người dùng." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  const parsed = PatchUserSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu cập nhật người dùng không hợp lệ." }, { status: 400 });
  }

  // Handle lifetime Pro subscription grant / revoke
  if ("action" in parsed.data) {
    const { userId, action } = parsed.data;
    const isGrant = action === "grant_lifetime_pro";

    if (shouldUseInMemoryRepository()) {
      if (isGrant) {
        const updated = await repository.upgradeUserSubscription(userId, "pro", "lifetime");
        return NextResponse.json({
          userId,
          isPremium: updated.isPremium,
          subscriptionTier: updated.subscriptionTier,
          billingCycle: updated.billingCycle,
          message: "Đã kích hoạt gói Nâng cấp vĩnh viễn (259.000đ) cho học viên.",
        });
      }
      const existing = await repository.getProfile(userId);
      if (existing) {
        await repository.createProfile({
          ...existing,
          isPremium: false,
          subscriptionTier: "free",
          billingCycle: undefined,
          subscriptionExpiresAt: undefined,
        });
      }
      return NextResponse.json({
        userId,
        isPremium: false,
        subscriptionTier: "free",
        billingCycle: null,
        message: "Đã thu hồi gói Pro của học viên về gói Miễn phí.",
      });
    }

    if (!hasAdminSecretConfigured()) {
      return NextResponse.json(
        {
          error:
            "Không thể cập nhật gói tài khoản vì máy chủ chưa cấu hình SUPABASE_SECRET_KEY.",
        },
        { status: 503 }
      );
    }

    try {
      const admin = createAdminClient();
      const { error: updateErr } = await admin
        .from("profiles")
        .update({
          is_premium: isGrant,
          subscription_tier: isGrant ? "pro" : "free",
          billing_cycle: isGrant ? "lifetime" : null,
          subscription_expires_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (updateErr) {
        return NextResponse.json(
          { error: "Không thể cập nhật gói tài khoản trong Supabase." },
          { status: 500 }
        );
      }

      await recordAdminAudit(auth.user.id, action, userId, {
        tier: isGrant ? "pro" : "free",
        billingCycle: isGrant ? "lifetime" : null,
        priceVnd: isGrant ? 259000 : 0,
      });

      return NextResponse.json({
        userId,
        isPremium: isGrant,
        subscriptionTier: isGrant ? "pro" : "free",
        billingCycle: isGrant ? "lifetime" : null,
        message: isGrant
          ? "Đã kích hoạt gói Nâng cấp vĩnh viễn (Pro Trọn Đời · 259.000đ) trên Supabase."
          : "Đã chuyển tài khoản về gói Miễn phí trên Supabase.",
      });
    } catch (error: unknown) {
      console.error("Admin subscription PATCH error:", error);
      return NextResponse.json(
        { error: "Lỗi máy chủ khi cập nhật gói tài khoản." },
        { status: 500 }
      );
    }
  }

  const { userId, roles } = parsed.data;
  const uniqueRoles = Array.from(new Set(roles));
  const callerIsSuperAdmin = auth.user.roles.includes("super_admin");

  if (uniqueRoles.includes("super_admin") && !callerIsSuperAdmin) {
    return NextResponse.json(
      { error: "Chỉ Super Admin mới được cấp quyền super_admin." },
      { status: 403 }
    );
  }

  if (
    userId === auth.user.id &&
    !uniqueRoles.includes("admin") &&
    !uniqueRoles.includes("super_admin")
  ) {
    return NextResponse.json(
      { error: "Bạn không thể tự thu hồi quyền quản trị của chính tài khoản đang đăng nhập." },
      { status: 400 }
    );
  }

  if (shouldUseInMemoryRepository()) {
    const existingTarget = await repository.getProfile(userId);
    if (existingTarget?.roles.includes("super_admin") && !callerIsSuperAdmin) {
      return NextResponse.json(
        { error: "Chỉ Super Admin mới được thay đổi quyền của tài khoản Super Admin." },
        { status: 403 }
      );
    }
    await repository.updateUserRoles(userId, uniqueRoles);
    return NextResponse.json({ userId, roles: uniqueRoles });
  }

  if (!hasAdminSecretConfigured()) {
    return NextResponse.json(
      {
        error:
          "Không thể cập nhật phân quyền vì máy chủ chưa cấu hình SUPABASE_SECRET_KEY.",
      },
      { status: 503 }
    );
  }

  try {
    const admin = createAdminClient();
    const { data: existingRoleRows, error: existingErr } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);

    if (existingErr) {
      return NextResponse.json(
        { error: "Không thể kiểm tra vai trò hiện tại của người dùng trong Supabase." },
        { status: 500 }
      );
    }

    const existingRoles = (existingRoleRows ?? []).map((r) => String(r.role));
    if (existingRoles.includes("super_admin") && !callerIsSuperAdmin) {
      return NextResponse.json(
        { error: "Chỉ Super Admin mới được thay đổi quyền của tài khoản Super Admin." },
        { status: 403 }
      );
    }

    // Safe non-destructive diff: upsert new roles first so user is never left roleless on transient errors
    const rowsToUpsert = uniqueRoles.map((role) => ({ user_id: userId, role }));
    const { error: upsertErr } = await admin
      .from("user_roles")
      .upsert(rowsToUpsert, { onConflict: "user_id,role" });
    if (upsertErr) {
      return NextResponse.json(
        { error: "Không thể lưu danh sách vai trò mới vào Supabase." },
        { status: 500 }
      );
    }

    const rolesToRemove = existingRoles.filter((role) => !uniqueRoles.includes(role as UserRole));
    if (rolesToRemove.length > 0) {
      const { error: deleteErr } = await admin
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .in("role", rolesToRemove);
      if (deleteErr) {
        return NextResponse.json(
          { error: "Không thể thu hồi các vai trò cũ trong Supabase." },
          { status: 500 }
        );
      }
    }

    await recordAdminAudit(auth.user.id, "update_user_roles", userId, {
      previousRoles: existingRoles,
      roles: uniqueRoles,
    });

    return NextResponse.json({ userId, roles: uniqueRoles });
  } catch (error: unknown) {
    console.error("Admin users PATCH error:", error);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi cập nhật phân quyền người dùng." },
      { status: 500 }
    );
  }
}
