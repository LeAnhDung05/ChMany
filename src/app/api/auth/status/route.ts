import { NextResponse } from "next/server";
import {
  getSupabaseUrl,
  getSupabaseAnonKey,
  getSupabaseConfigDiagnostics,
} from "@/lib/supabase/config";
import { getAuthenticatedUser, isAdmin } from "@/lib/auth/server-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const diag = getSupabaseConfigDiagnostics();
  const authUser = await getAuthenticatedUser().catch(() => null);
  const includeAdminDiagnostics = Boolean(authUser && isAdmin(authUser));

  if (!diag.isConfigured) {
    return NextResponse.json(
      {
        overall_available: false,
        available: false,
        status: "unconfigured",
        checks: {
          configuration_present: false,
          supabase_reachable: false,
          auth_service_ready: false,
          database_ready: false,
          migration_status: "unconfigured",
        },
        ...(includeAdminDiagnostics
          ? { environment: diag.variables, site_url: diag.siteUrl }
          : {}),
        message:
          "Dịch vụ xác thực chưa khả dụng vì biến môi trường Supabase chưa được cấu hình trên môi trường triển khai.",
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  const baseUrl = getSupabaseUrl()!.replace(/\/+$/, "");
  const key = getSupabaseAnonKey()!;

  let supabaseReachable = false;
  let authServiceReady = false;
  let databaseReady = false;
  let migrationStatus: "ready" | "permissions_pending" | "pending_migration" | "error" | "unreachable" =
    "unreachable";
  let learningPersistenceMigrated = false;
  let catalogSeeded = false;
  let diagnosticMessage = "";

  try {
    const probeAuth = async (endpoint: string) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      try {
        return await fetch(`${baseUrl}${endpoint}`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
          signal: controller.signal,
          cache: "no-store",
        });
      } catch {
        return null;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    const healthRes = await probeAuth("/auth/v1/health");
    if (healthRes && healthRes.ok) {
      supabaseReachable = true;
      authServiceReady = true;
    } else {
      // Fallback for newer Supabase publishable keys or auth health endpoints requiring /settings
      const settingsRes = await probeAuth("/auth/v1/settings");
      if (settingsRes && settingsRes.ok) {
        supabaseReachable = true;
        authServiceReady = true;
      } else if (healthRes && healthRes.status < 500) {
        supabaseReachable = true;
      }
    }
  } catch {
    supabaseReachable = false;
    authServiceReady = false;
  }

  if (supabaseReachable) {
    try {
      const dbController = new AbortController();
      const dbTimeout = setTimeout(() => dbController.abort(), 5000);
      const restRes = await fetch(`${baseUrl}/rest/v1/languages?select=count`, {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Range-Unit": "items",
          Range: "0-0",
        },
        signal: dbController.signal,
        cache: "no-store",
      }).catch(() => null);
      clearTimeout(dbTimeout);

      if (restRes) {
        if (restRes.ok || restRes.status === 200 || restRes.status === 206) {
          databaseReady = true;
          migrationStatus = "ready";
          diagnosticMessage = "Dịch vụ Supabase và cơ sở dữ liệu đã sẵn sàng phục vụ học tập.";

          if (includeAdminDiagnostics) {
            try {
              const schemaRes = await fetch(`${baseUrl}/rest/v1/lessons?select=id,slug&limit=1`, {
                headers: { apikey: key, Authorization: `Bearer ${key}` },
                cache: "no-store",
              }).catch(() => null);
              if (schemaRes && schemaRes.ok) {
                learningPersistenceMigrated = true;
                const rows = (await schemaRes.json().catch(() => [])) as unknown[];
                catalogSeeded = Array.isArray(rows) && rows.length > 0;
              }
            } catch {
              learningPersistenceMigrated = false;
            }
          }
        } else if (restRes.status === 401) {
          databaseReady = true;
          migrationStatus = "permissions_pending";
          diagnosticMessage =
            "Dịch vụ xác thực hoạt động; cơ sở dữ liệu cần cập nhật quyền truy cập bảng.";
        } else if (restRes.status === 404) {
          databaseReady = false;
          migrationStatus = "pending_migration";
          diagnosticMessage = "Dịch vụ xác thực hoạt động; bảng cơ sở dữ liệu chưa được khởi tạo.";
        } else {
          databaseReady = false;
          migrationStatus = "error";
          diagnosticMessage = "Cơ sở dữ liệu tạm thời phản hồi lỗi.";
        }
      }
    } catch {
      databaseReady = false;
      migrationStatus = "error";
    }
  }

  const overallAvailable = Boolean(diag.isConfigured && supabaseReachable && authServiceReady);

  return NextResponse.json(
    {
      overall_available: overallAvailable,
      available: overallAvailable,
      status: overallAvailable ? "healthy" : "degraded",
      ...(includeAdminDiagnostics
        ? {
            project_ref: diag.projectRef,
            environment: diag.variables,
            site_url: diag.siteUrl,
          }
        : {}),
      checks: {
        configuration_present: true,
        supabase_reachable: supabaseReachable,
        auth_service_ready: authServiceReady,
        database_ready: databaseReady,
        migration_status: migrationStatus,
        ...(includeAdminDiagnostics
          ? {
              learning_persistence_migrated: learningPersistenceMigrated,
              catalog_seeded: catalogSeeded,
            }
          : {}),
      },
      message:
        diagnosticMessage ||
        (overallAvailable
          ? "Hệ thống xác thực Supabase đã sẵn sàng phục vụ người dùng."
          : "Không thể kết nối đến máy chủ xác thực. Vui lòng thử lại sau."),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
