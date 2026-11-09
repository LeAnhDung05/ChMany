import { NextResponse } from "next/server";
import {
  isSupabaseConfigured,
  getSupabaseUrl,
  getSupabaseAnonKey,
  getSupabaseConfigDiagnostics,
} from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const diag = getSupabaseConfigDiagnostics();

  // 1. Initial configuration check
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
        environment: diag.variables,
        site_url: diag.siteUrl,
        message:
          "Dịch vụ xác thực chưa khả dụng vì biến môi trường Supabase chưa được cấu hình trên môi trường triển khai.",
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  const url = getSupabaseUrl()!;
  const key = getSupabaseAnonKey()!;

  let supabaseReachable = false;
  let authServiceReady = false;
  let databaseReady = false;
  let migrationStatus: "ready" | "permissions_pending" | "pending_migration" | "error" | "unreachable" = "unreachable";
  let diagnosticMessage = "";

  // 2. Connectivity & GoTrue Auth Health Check
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const healthRes = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      signal: controller.signal,
    }).catch(() => null);
    clearTimeout(timeoutId);

    if (healthRes && (healthRes.ok || healthRes.status === 200)) {
      supabaseReachable = true;
      authServiceReady = true;
    }
  } catch {
    supabaseReachable = false;
    authServiceReady = false;
  }

  // 3. Database Schema & REST Query Check
  if (supabaseReachable) {
    try {
      const dbController = new AbortController();
      const dbTimeout = setTimeout(() => dbController.abort(), 4000);

      const restRes = await fetch(`${url}/rest/v1/languages?select=count`, {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Range-Unit": "items",
          Range: "0-0",
        },
        signal: dbController.signal,
      }).catch(() => null);
      clearTimeout(dbTimeout);

      if (restRes) {
        if (restRes.ok || restRes.status === 200 || restRes.status === 206) {
          databaseReady = true;
          migrationStatus = "ready";
          diagnosticMessage = "Dịch vụ Supabase và cơ sở dữ liệu đã sẵn sàng phục vụ học tập.";
        } else if (restRes.status === 401) {
          // Table exists but table grant permissions migration 009 is pending
          databaseReady = true;
          migrationStatus = "permissions_pending";
          diagnosticMessage =
            "Dịch vụ xác thực hoạt động; cơ sở dữ liệu cần áp dụng quyền bảng trong migration 009.";
        } else if (restRes.status === 404) {
          databaseReady = false;
          migrationStatus = "pending_migration";
          diagnosticMessage = "Dịch vụ xác thực hoạt động; bảng cơ sở dữ liệu chưa được khởi tạo.";
        } else {
          databaseReady = false;
          migrationStatus = "error";
          diagnosticMessage = `Cơ sở dữ liệu phản hồi mã lỗi ${restRes.status}.`;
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
      available: overallAvailable, // Backward-compatibility
      status: overallAvailable ? "healthy" : "degraded",
      project_ref: diag.projectRef,
      checks: {
        configuration_present: true,
        supabase_reachable: supabaseReachable,
        auth_service_ready: authServiceReady,
        database_ready: databaseReady,
        migration_status: migrationStatus,
      },
      environment: diag.variables,
      site_url: diag.siteUrl,
      message:
        diagnosticMessage ||
        (overallAvailable
          ? "Hệ thống xác thực Supabase đã sẵn sàng phục vụ người dùng."
          : "Không thể kết nối đến máy chủ Supabase. Vui lòng kiểm tra lại mạng hoặc cấu hình dự án."),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
