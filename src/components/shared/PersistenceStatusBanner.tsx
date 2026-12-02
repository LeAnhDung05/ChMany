"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  OfflineError,
  PersistenceError,
  PersistenceUnavailableError,
  SessionExpiredError,
} from "@/lib/db/persistence-errors";

export type PersistenceUiState =
  | "idle"
  | "syncing"
  | "saving"
  | "saved"
  | "error"
  | "offline"
  | "session_expired"
  | "database_unavailable";

export interface PersistenceStatusInfo {
  state: PersistenceUiState;
  message?: string;
  updatedAt?: string;
}

export function classifyPersistenceError(err: unknown): PersistenceStatusInfo {
  if (err instanceof OfflineError) {
    return {
      state: "offline",
      message: err.message,
    };
  }
  if (err instanceof SessionExpiredError) {
    return {
      state: "session_expired",
      message: err.message,
    };
  }
  if (err instanceof PersistenceUnavailableError) {
    return {
      state: "database_unavailable",
      message: err.message,
    };
  }
  if (err instanceof PersistenceError) {
    return {
      state: "error",
      message: err.message,
    };
  }
  if (err instanceof Error) {
    return {
      state: "error",
      message: err.message,
    };
  }
  return {
    state: "error",
    message: "Không thể đồng bộ dữ liệu lên máy chủ.",
  };
}

interface PersistenceStatusBannerProps {
  status: PersistenceStatusInfo;
  onRetry?: () => void;
  compact?: boolean;
}

export function PersistenceStatusBanner({
  status,
  onRetry,
  compact = false,
}: PersistenceStatusBannerProps) {
  if (status.state === "idle") return null;

  if (status.state === "saving" || status.state === "syncing") {
    return (
      <div
        role="status"
        className={`flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-800 ${
          compact ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"
        }`}
      >
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        <span>
          {status.message ||
            (status.state === "syncing"
              ? "Đang đồng bộ dữ liệu học tập từ máy chủ..."
              : "Đang lưu tiến độ lên máy chủ...")}
        </span>
      </div>
    );
  }

  if (status.state === "saved") {
    return (
      <div
        role="status"
        className={`flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 ${
          compact ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"
        }`}
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{status.message || "Đã lưu xác nhận trên máy chủ."}</span>
        </div>
        {status.updatedAt && (
          <span className="text-[11px] opacity-75">
            {new Date(status.updatedAt).toLocaleTimeString("vi-VN")}
          </span>
        )}
      </div>
    );
  }

  if (status.state === "session_expired") {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900"
      >
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{status.message || "Phiên đăng nhập đã hết hạn. Dữ liệu chưa được lưu."}</span>
        </div>
        <Link
          href="/login"
          className="rounded-md bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-700"
        >
          Đăng nhập lại
        </Link>
      </div>
    );
  }

  const isOffline = status.state === "offline";
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800"
    >
      <div className="flex items-center gap-2">
        {isOffline ? (
          <CloudOff className="h-4 w-4 shrink-0 text-rose-600" />
        ) : (
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
        )}
        <span>
          {status.message ||
            (isOffline
              ? "Đang ngoại tuyến — thay đổi chưa được lưu lên máy chủ."
              : status.state === "database_unavailable"
                ? "Cơ sở dữ liệu không khả dụng — dữ liệu chưa được lưu."
                : "Lưu dữ liệu thất bại.")}
        </span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
        >
          <RefreshCw className="h-3 w-3" />
          Thử lại
        </button>
      )}
    </div>
  );
}

