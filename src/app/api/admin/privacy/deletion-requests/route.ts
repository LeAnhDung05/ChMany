import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import {
  DATA_PROTECTION_LEGAL_BASIS,
  hashIdentifierForAudit,
} from "@/lib/legal/versions";

export const dynamic = "force-dynamic";

const ProcessDeletionSchema = z
  .object({
    requestId: z.string().trim().min(1).max(160),
    action: z.enum(["execute", "cancel"]),
    confirmTargetEmail: z.string().trim().email().optional(),
    adminNote: z.string().trim().max(1000).optional(),
  })
  .strict();

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  const statusFilter = request.nextUrl.searchParams.get("status") || undefined;

  if (shouldUseInMemoryRepository()) {
    return NextResponse.json({
      success: true,
      legalBasis: DATA_PROTECTION_LEGAL_BASIS,
      requests: repository.listAccountDeletionRequests({ status: statusFilter }),
    });
  }

  if (!hasAdminSecretConfigured()) {
    return NextResponse.json(
      { error: "Cần cấu hình SUPABASE_SECRET_KEY để quản lý yêu cầu xóa dữ liệu cá nhân." },
      { status: 503 }
    );
  }

  const admin = createAdminClient();
  let query = admin
    .from("account_deletion_requests")
    .select(
      "id, user_id, user_email, reason, status, admin_note, requested_at, processed_at, processed_by, target_user_id_hash, auth_user_deleted, legal_basis, execution_summary"
    )
    .order("requested_at", { ascending: false })
    .limit(100);

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: error.message || "Không thể tải danh sách yêu cầu xóa tài khoản." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    legalBasis: DATA_PROTECTION_LEGAL_BASIS,
    requests: data ?? [],
  });
}

/**
 * Verifiable end-to-end execution of an account deletion request (CR-03):
 * 1. Verifies Admin/Super-Admin RBAC & target email confirmation.
 * 2. Prevents self-deletion or super_admin deletion via this queue.
 * 3. Cleans user-owned Storage objects (best-effort) and deletes Supabase Auth user
 *    (which cascades through `profiles` and all user learning tables).
 * 4. Verifies profile removal and preserves a PII-redacted compliance proof row
 *    (`status = 'completed'`, `auth_user_deleted = true`, `target_user_id_hash`, `execution_summary`).
 */
export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  const rateLimited = await enforceRateLimitAsync(
    request,
    {
      namespace: "admin:privacy:execute-deletion",
      limit: 20,
      windowMs: 10 * 60_000,
      failClosed: true,
    },
    auth.user.id
  );
  if (rateLimited) return rateLimited;

  const parsed = ProcessDeletionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu xử lý yêu cầu xóa không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { requestId, action, confirmTargetEmail, adminNote } = parsed.data;
  const nowIso = new Date().toISOString();

  if (shouldUseInMemoryRepository()) {
    const existing = repository.getAccountDeletionRequestById(requestId);
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy yêu cầu xóa tài khoản." },
        { status: 404 }
      );
    }

    if (existing.status === "completed") {
      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        request: existing,
        message: "Yêu cầu xóa tài khoản này đã được thực thi hoàn tất trước đó.",
      });
    }

    if (action === "cancel") {
      const updated = repository.updateAccountDeletionRequest(requestId, {
        status: "cancelled",
        adminNote: adminNote || "Yêu cầu bị hủy bởi quản trị viên.",
        processedAt: nowIso,
        processedBy: auth.user.id,
      });
      return NextResponse.json({
        success: true,
        request: updated,
        message: "Đã hủy yêu cầu xóa tài khoản.",
      });
    }

    if (!existing.userId) {
      return NextResponse.json(
        { error: "Yêu cầu không có user_id hợp lệ để thực thi." },
        { status: 400 }
      );
    }

    if (existing.userId === auth.user.id) {
      return NextResponse.json(
        { error: "Quản trị viên không thể tự xóa chính tài khoản đang đăng nhập qua hàng đợi này." },
        { status: 400 }
      );
    }

    if (
      !confirmTargetEmail ||
      confirmTargetEmail.toLowerCase() !== existing.userEmail.toLowerCase()
    ) {
      return NextResponse.json(
        { error: "Bắt buộc nhập đúng email mục tiêu (confirmTargetEmail) để xác nhận xóa vĩnh viễn." },
        { status: 400 }
      );
    }

    const targetProfile = await repository.getProfile(existing.userId);
    if (targetProfile?.roles.includes("super_admin")) {
      return NextResponse.json(
        { error: "Không được xóa tài khoản super_admin qua luồng yêu cầu tự phục vụ." },
        { status: 403 }
      );
    }

    const purgeReport = repository.purgeUserDataInMemory(existing.userId);
    const verifiedDeleted = (await repository.getProfile(existing.userId)) === null;
    const targetUserIdHash = hashIdentifierForAudit(existing.userId) ?? undefined;

    const completedRecord = repository.updateAccountDeletionRequest(requestId, {
      userId: null,
      userEmail: "[deleted]",
      reason: "[redacted_after_erasure]",
      status: "completed",
      adminNote: adminNote || "Đã xác minh và thực thi xóa toàn bộ dữ liệu cá nhân.",
      processedAt: nowIso,
      processedBy: auth.user.id,
      targetUserIdHash,
      authUserDeleted: true,
      executionSummary: {
        ...purgeReport,
        authUserDeleted: true,
        profileVerifiedDeleted: verifiedDeleted,
        storageFilesRemoved: 0,
        executedAt: nowIso,
        legalBasis: DATA_PROTECTION_LEGAL_BASIS,
      },
    });

    return NextResponse.json({
      success: true,
      request: completedRecord,
      message: "Đã xóa hoàn tất tài khoản và toàn bộ dữ liệu học tập cá nhân.",
    });
  }

  if (!hasAdminSecretConfigured()) {
    return NextResponse.json(
      { error: "Cần cấu hình SUPABASE_SECRET_KEY để thực thi xóa tài khoản trên Supabase." },
      { status: 503 }
    );
  }

  try {
    const admin = createAdminClient();
    const { data: reqRow, error: lookupErr } = await admin
      .from("account_deletion_requests")
      .select("id, user_id, user_email, status")
      .eq("id", requestId)
      .maybeSingle();

    if (lookupErr) {
      return NextResponse.json(
        { error: lookupErr.message || "Không thể tra cứu yêu cầu xóa tài khoản." },
        { status: 500 }
      );
    }

    if (!reqRow) {
      return NextResponse.json(
        { error: "Không tìm thấy yêu cầu xóa tài khoản." },
        { status: 404 }
      );
    }

    if (reqRow.status === "completed") {
      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        requestId: reqRow.id,
        status: "completed",
        message: "Yêu cầu xóa tài khoản này đã được thực thi hoàn tất trước đó.",
      });
    }

    if (action === "cancel") {
      const { error: cancelErr } = await admin
        .from("account_deletion_requests")
        .update({
          status: "cancelled",
          admin_note: adminNote || "Yêu cầu bị hủy bởi quản trị viên.",
          processed_at: nowIso,
          processed_by: auth.user.id,
        })
        .eq("id", requestId);

      if (cancelErr) {
        return NextResponse.json(
          { error: cancelErr.message || "Không thể cập nhật trạng thái hủy yêu cầu." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        requestId,
        status: "cancelled",
        message: "Đã hủy yêu cầu xóa tài khoản.",
      });
    }

    const targetUserId = reqRow.user_id ? String(reqRow.user_id) : null;
    const targetEmail = String(reqRow.user_email ?? "");

    if (!targetUserId) {
      return NextResponse.json(
        { error: "Yêu cầu không gắn với user_id hợp lệ để thực thi." },
        { status: 400 }
      );
    }

    if (targetUserId === auth.user.id) {
      return NextResponse.json(
        { error: "Quản trị viên không thể tự xóa chính tài khoản đang đăng nhập." },
        { status: 400 }
      );
    }

    if (!confirmTargetEmail || confirmTargetEmail.toLowerCase() !== targetEmail.toLowerCase()) {
      return NextResponse.json(
        { error: "Bắt buộc nhập đúng email mục tiêu (confirmTargetEmail) để xác nhận xóa vĩnh viễn." },
        { status: 400 }
      );
    }

    // Prevent deleting super_admin accounts via self-service queue
    const { data: targetRoles } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", targetUserId);

    if ((targetRoles ?? []).some((r) => String(r.role) === "super_admin")) {
      return NextResponse.json(
        { error: "Không được xóa tài khoản super_admin qua luồng yêu cầu tự phục vụ." },
        { status: 403 }
      );
    }

    // 1. Mark request in_review + save hash before Auth deletion
    const targetUserIdHash = hashIdentifierForAudit(targetUserId);
    await admin
      .from("account_deletion_requests")
      .update({
        status: "in_review",
        target_user_id_hash: targetUserIdHash,
      })
      .eq("id", requestId);

    // 2. Best-effort cleanup of user-owned storage files
    const bucket = process.env.NEXT_PUBLIC_STORAGE_BUCKET?.trim() || "chmany-assets";
    let storageFilesRemoved = 0;
    for (const prefix of [`avatars/${targetUserId}`, `uploads/${targetUserId}`]) {
      try {
        const { data: files } = await admin.storage.from(bucket).list(prefix, { limit: 200 });
        const paths = (files ?? []).map((f) => `${prefix}/${f.name}`);
        if (paths.length > 0) {
          const { error: rmErr } = await admin.storage.from(bucket).remove(paths);
          if (!rmErr) storageFilesRemoved += paths.length;
        }
      } catch {
        // Storage cleanup is best-effort if folder does not exist
      }
    }

    // 3. Delete Supabase Auth user (cascades profiles & all FK-linked learner tables)
    const { error: authDelErr } = await admin.auth.admin.deleteUser(targetUserId);
    if (authDelErr) {
      return NextResponse.json(
        {
          error:
            authDelErr.message ||
            "Không thể xóa tài khoản từ Supabase Auth. Yêu cầu được giữ lại ở trạng thái in_review.",
        },
        { status: 500 }
      );
    }

    // 4. Verify profile row is actually gone
    const { data: remainingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("id", targetUserId)
      .maybeSingle();

    const profileVerifiedDeleted = !remainingProfile;
    const executionSummary = {
      authUserDeleted: true,
      profileVerifiedDeleted,
      storageFilesRemoved,
      cascadedTablesCleared: profileVerifiedDeleted,
      executedAt: nowIso,
      legalBasis: DATA_PROTECTION_LEGAL_BASIS,
    };

    // 5. Finalize redacted compliance proof record (preserved via ON DELETE SET NULL from Migration 033)
    const { error: finalizeErr } = await admin
      .from("account_deletion_requests")
      .update({
        user_id: null,
        user_email: "[deleted]",
        reason: "[redacted_after_erasure]",
        status: "completed",
        admin_note: adminNote || "Đã xác minh và thực thi xóa toàn bộ dữ liệu cá nhân.",
        processed_at: nowIso,
        processed_by: auth.user.id,
        target_user_id_hash: targetUserIdHash,
        auth_user_deleted: true,
        legal_basis: DATA_PROTECTION_LEGAL_BASIS,
        execution_summary: executionSummary,
      })
      .eq("id", requestId);

    if (finalizeErr) {
      return NextResponse.json(
        {
          error: `Tài khoản Auth đã xóa nhưng không thể ghi nhật ký hoàn tất: ${finalizeErr.message}`,
        },
        { status: 500 }
      );
    }

    // 6. Write immutable admin audit log (without raw PII email)
    try {
      await admin.from("audit_logs").insert({
        user_id: auth.user.id,
        action: "execute_account_deletion",
        entity_type: "account_deletion_requests",
        entity_id: requestId,
        details: {
          targetUserIdHash,
          ...executionSummary,
        },
      });
    } catch {
      // Non-fatal
    }

    return NextResponse.json({
      success: true,
      requestId,
      status: "completed",
      executionSummary,
      message: "Đã xóa hoàn tất tài khoản Supabase Auth và dữ liệu học tập cá nhân.",
    });
  } catch (error: unknown) {
    console.error("Admin execute account deletion error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi máy chủ khi thực thi xóa tài khoản." },
      { status: 500 }
    );
  }
}
