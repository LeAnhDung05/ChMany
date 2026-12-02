import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  PersistenceError,
  PersistenceUnavailableError,
} from "@/lib/db/persistence-errors";
import { SupabaseLearningAdapter } from "@/lib/db/supabase-learning-adapter";
import {
  registerServerAdapterFactory,
  repository,
} from "@/lib/db/repository";

/**
 * Instantiates a strictly request-scoped SupabaseLearningAdapter backed by the
 * authenticated user's SSR cookie client and RLS.
 * NEVER caches user identity globally across requests.
 */
export function createRequestLearningAdapter(): SupabaseLearningAdapter {
  if (!isSupabaseConfigured()) {
    throw new PersistenceUnavailableError(
      "Supabase chưa được cấu hình. Không thể đọc hoặc ghi dữ liệu học tập."
    );
  }

  const supabase = createClient();
  return new SupabaseLearningAdapter(supabase, {
    vocabulary: repository.getCatalogVocabularySnapshot(),
    examinations: repository.getCatalogExaminationsSnapshot(),
  });
}

/**
 * Uniform JSON error response mapper for API route handlers.
 */
export function handlePersistenceRouteError(err: unknown, fallbackMessage?: string) {
  if (err instanceof PersistenceError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.status >= 400 ? err.status : 503 }
    );
  }

  const message =
    err instanceof Error && err.message
      ? err.message
      : fallbackMessage || "Không thể xử lý yêu cầu dữ liệu học tập.";

  return NextResponse.json(
    { error: message, code: "PERSISTENCE_ERROR" },
    { status: 500 }
  );
}

// Register server adapter resolver when server modules are loaded
registerServerAdapterFactory(createRequestLearningAdapter);