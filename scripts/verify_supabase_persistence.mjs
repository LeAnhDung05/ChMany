#!/usr/bin/env node
/**
 * Supabase Learning & Production Readiness Verification Script (A-1)
 *
 * Verifies:
 * 1. Local migration SQL files (006, 007, 012–017) integrity.
 * 2. Live Supabase REST & RLS probes (read-only anon checks).
 * 3. Catalog seed counts and private table RLS isolation.
 */
import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, "");
    out[key] = val;
  }
  return out;
}

async function main() {
  const env = { ...loadEnvLocal(), ...process.env };
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const requiredMigrations = [
    "006_commercial_subscription_payment.sql",
    "007_content_issue_reports.sql",
    "012_central_vocabulary_engine.sql",
    "013_persistent_learning_data.sql",
    "014_seed_learning_catalog.sql",
    "015_security_rls_atomic_rpcs_and_indexes.sql",
    "016_chmany_learning_ecosystem.sql",
    "017_production_readiness_persistence.sql",
  ];

  console.log("=== 1. Local Migration Artifact Check ===");
  let allPresent = true;
  for (const file of requiredMigrations) {
    const full = path.join(process.cwd(), "supabase/migrations", file);
    const exists = fs.existsSync(full);
    if (!exists) allPresent = false;
    console.log(`  ${exists ? "✅" : "❌"} ${file}: ${exists ? `${fs.statSync(full).size} bytes` : "MISSING"}`);
  }

  if (!url || !anonKey) {
    console.log("\n⚠️  NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY missing; skipping remote probes.");
    process.exit(allPresent ? 0 : 1);
  }

  console.log("\n=== 2. Remote Supabase Cloud Schema & RLS Probes ===");
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
  };

  // Private tables under anon key -> MUST return 401/403 or empty [] (never leak user data)
  const privateTables = [
    "lesson_progress",
    "vocabulary_reviews",
    "vocabulary_review_history",
    "user_vocabulary_bookmarks",
    "examination_attempts",
    "examination_answers",
    "examination_results",
    "xp_transactions",
    "user_streaks",
    "subscription_orders",
    "payment_transactions",
    "content_issue_reports",
    "account_deletion_requests",
    "game_sessions",
    "user_resource_bookmarks",
  ];

  for (const tbl of privateTables) {
    const res = await fetch(`${url}/rest/v1/${tbl}?select=*&limit=1`, { headers });
    const bodyText = await res.text();
    const safe = res.status === 401 || res.status === 403 || (res.status === 200 && bodyText.trim() === "[]");
    console.log(`  ${safe ? "✅" : "⚠️ "} anon SELECT ${tbl}: HTTP ${res.status} (${bodyText.slice(0, 100)})`);
  }

  console.log("\n=== 3. Public Catalog Seed Verification ===");
  const publicProbes = [
    "lessons?select=id,slug&limit=5",
    "vocabulary_items?select=id,slug&limit=5",
    "examinations?select=id,slug&limit=5",
    "game_definitions?select=id,slug&limit=10",
  ];

  for (const probe of publicProbes) {
    const res = await fetch(`${url}/rest/v1/${probe}`, {
      headers: { ...headers, Prefer: "count=exact" },
    });
    console.log(`  - ${probe}: HTTP ${res.status}, range=${res.headers.get("content-range")}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
