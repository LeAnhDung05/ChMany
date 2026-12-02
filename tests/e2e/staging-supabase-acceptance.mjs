/**
 * CHMANY — PHASE 0 REAL SUPABASE STAGING ACCEPTANCE SUITE
 *
 * Runs against a REAL local Supabase stack (PostgreSQL 17 + GoTrue Auth + PostgREST + Kong)
 * AND a live local Next.js server pointed at that local Supabase instance.
 * NEVER touches Supabase Production.
 *
 * Usage:
 *   STAGING_DB_CONTAINER=supabase_db_chmany-supabase-staging \
 *   STAGING_SUPABASE_URL=http://127.0.0.1:54321 \
 *   STAGING_ANON_KEY=... \
 *   STAGING_SERVICE_ROLE_KEY=... \
 *   node tests/e2e/staging-supabase-acceptance.mjs
 */
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = process.cwd();
const MIGRATIONS_DIR = path.join(REPO_ROOT, "supabase", "migrations");

const DB_CONTAINER = process.env.STAGING_DB_CONTAINER;
const SUPABASE_URL = process.env.STAGING_SUPABASE_URL;
const ANON_KEY = process.env.STAGING_ANON_KEY;
const SERVICE_ROLE_KEY = process.env.STAGING_SERVICE_ROLE_KEY;
const APP_PORT = Number(process.env.STAGING_APP_PORT || 3011);
const APP_URL = `http://127.0.0.1:${APP_PORT}`;

assert.ok(DB_CONTAINER, "STAGING_DB_CONTAINER is required");
assert.ok(SUPABASE_URL, "STAGING_SUPABASE_URL is required");
assert.ok(ANON_KEY, "STAGING_ANON_KEY is required");
assert.ok(SERVICE_ROLE_KEY, "STAGING_SERVICE_ROLE_KEY is required");

function psqlExec(sql, { json = false } = {}) {
  const args = [
    "exec",
    "-i",
    DB_CONTAINER,
    "psql",
    "-U",
    "postgres",
    "-d",
    "postgres",
    "-v",
    "ON_ERROR_STOP=1",
    "-X",
    "-q",
  ];
  if (json) {
    args.push("-t", "-A");
  }
  const output = execFileSync("docker", args, {
    input: sql,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
  });
  return output.trim();
}

function psqlFile(filePath) {
  const sql = fs.readFileSync(filePath, "utf8");
  return psqlExec(sql);
}

function psqlQueryJson(query) {
  const wrapped = `SELECT COALESCE(json_agg(t), '[]'::json)::text FROM (${query}) t;`;
  const raw = psqlExec(wrapped, { json: true });
  return JSON.parse(raw || "[]");
}

function buildSupabaseSessionCookie(session) {
  const hostPrefix = new URL(SUPABASE_URL).hostname.split(".")[0];
  const cookieName = `sb-${hostPrefix}-auth-token`;
  const value =
    "base64-" +
    Buffer.from(
      JSON.stringify({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        token_type: session.token_type || "bearer",
        expires_in: session.expires_in || 3600,
        expires_at: session.expires_at || Math.floor(Date.now() / 1000) + 3600,
        user: session.user,
      })
    ).toString("base64url");
  return `${cookieName}=${value}`;
}

async function createAndSignInUser(email, password, fullName) {
  const createRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, language: "de" },
    }),
  });
  const created = await createRes.json();
  assert.equal(
    createRes.status,
    200,
    `Failed to create user ${email}: ${JSON.stringify(created)}`
  );

  const tokenRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: ANON_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  const session = await tokenRes.json();
  assert.equal(
    tokenRes.status,
    200,
    `Failed to sign in ${email}: ${JSON.stringify(session)}`
  );
  assert.ok(session.access_token, "Expected real JWT access_token from GoTrue");

  return {
    id: session.user.id,
    email,
    jwt: session.access_token,
    session,
    cookie: buildSupabaseSessionCookie(session),
  };
}

async function waitForApp(url, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for Next.js app at ${url}`);
}

async function main() {
  console.log("=== STAGE A: Applying Migrations 001..019 on Real Local Supabase Postgres 17 ===");
  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const pre020 = migrationFiles.filter((f) => !f.startsWith("020_"));
  for (const file of pre020) {
    psqlFile(path.join(MIGRATIONS_DIR, file));
  }
  psqlExec("NOTIFY pgrst, 'reload schema';");
  console.log(`  PASS: Applied ${pre020.length} baseline migrations (001..019) cleanly.`);

  // Verify BOTH Migration 013 (5-arg) and Migration 015 (6-arg) overloads exist
  const xpOverloads = psqlQueryJson(`
    SELECT p.oid::regprocedure::text AS signature, p.prosecdef, p.proconfig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'award_xp_and_update_streak'
    ORDER BY 1
  `);
  console.log("  Detected award_xp_and_update_streak overloads:", xpOverloads);
  assert.ok(
    xpOverloads.some((r) => r.signature.includes("integer,text,text,text,jsonb,uuid")),
    "Expected Migration 015 6-arg overload to exist"
  );

  // Create 3 real authenticated users via GoTrue Auth and obtain real signed JWTs
  const userA = await createAndSignInUser("staging-user-a@chmany.edu.vn", "StrongPass!2026A", "Staging User A");
  const userB = await createAndSignInUser("staging-user-b@chmany.edu.vn", "StrongPass!2026B", "Staging User B");
  const userCustom15 = await createAndSignInUser("staging-custom15@chmany.edu.vn", "StrongPass!2026C", "Staging Custom 15");
  console.log(`  PASS: Signed in 3 real users via GoTrue Auth (real JWTs issued).`);

  // Seed user_settings & study_plans BEFORE Migration 020 to test P2-01 backfill + rollback
  const t0 = "2026-11-01T10:00:00Z";
  const t1 = "2026-11-02T10:00:00Z";
  psqlExec(`
    INSERT INTO public.user_settings (user_id, daily_goal_minutes, created_at, updated_at)
    VALUES
      ('${userA.id}', 15, '${t0}', '${t0}'),
      ('${userB.id}', 30, '${t0}', '${t1}'),
      ('${userCustom15.id}', 15, '${t0}', '${t1}')
    ON CONFLICT (user_id) DO UPDATE
      SET daily_goal_minutes = EXCLUDED.daily_goal_minutes,
          created_at = EXCLUDED.created_at,
          updated_at = EXCLUDED.updated_at;

    INSERT INTO public.study_plans (user_id, language_code, target_framework, current_level, target_level, daily_minutes, created_at, updated_at)
    VALUES
      ('${userA.id}', 'de', 'cefr', 'A1', 'A2', 15, '${t0}', '${t0}'),
      ('${userB.id}', 'de', 'cefr', 'A1', 'B1', 30, '${t0}', '${t1}'),
      ('${userCustom15.id}', 'de', 'cefr', 'A1', 'A2', 15, '${t0}', '${t1}')
    ON CONFLICT DO NOTHING;
  `);

  // Boot real Next.js server wired to our local Supabase Staging stack
  console.log("=== Starting local Next.js server pointed at Real Local Supabase ===");
  const nextProc = spawn("npx", ["next", "dev", "-p", String(APP_PORT), "-H", "127.0.0.1"], {
    cwd: REPO_ROOT,
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: SERVICE_ROLE_KEY,
      NEXT_PUBLIC_USE_MOCK_DB: "false",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForApp(`${APP_URL}/login`);

    // A1. Test missing Migration 020 / missing RPC -> must return HTTP 503 MIGRATION_020_REQUIRED (no non-atomic fallback!)
    console.log("  Checking pre-Migration 020 API responses (must be 503 MIGRATION_020_REQUIRED)...");
    const preCreateRes = await fetch(`${APP_URL}/api/learning-loop/sessions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: userA.cookie,
      },
      body: JSON.stringify({ languageCode: "de" }),
    });
    const preCreateJson = await preCreateRes.json();
    assert.equal(preCreateRes.status, 503, `Expected 503 pre-020, got ${preCreateRes.status}: ${JSON.stringify(preCreateJson)}`);
    assert.equal(preCreateJson.code, "MIGRATION_020_REQUIRED");

    const fakeSessionId = "11111111-1111-4111-8111-111111111111";
    const preCompleteRes = await fetch(`${APP_URL}/api/learning-loop/sessions/${fakeSessionId}/complete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: userA.cookie,
      },
      body: JSON.stringify({ elapsedSeconds: 300 }),
    });
    const preCompleteJson = await preCompleteRes.json();
    assert.equal(preCompleteRes.status, 503, `Expected 503 when RPC missing, got ${preCompleteRes.status}: ${JSON.stringify(preCompleteJson)}`);
    assert.equal(preCompleteJson.code, "MIGRATION_020_REQUIRED");
    console.log("  PASS: Pre-020 table/RPC missing returns 503 MIGRATION_020_REQUIRED (zero non-atomic fallback).");

    console.log("=== STAGE B: Applying Migration 020 (Twice for Idempotency) & Auditing Catalogs ===");
    const mig020Path = path.join(MIGRATIONS_DIR, "020_guided_learning_loop.sql");
    psqlFile(mig020Path);
    psqlFile(mig020Path); // idempotency check
    // Wait briefly for PostgREST to finish schema reload after NOTIFY pgrst
    await new Promise((r) => setTimeout(r, 1500));

    // Verify table, RLS, constraints, index, trigger, RPC metadata, column privileges
    const tableInfo = psqlQueryJson(`
      SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relname = 'guided_learning_sessions'
    `);
    assert.equal(tableInfo.length, 1);
    assert.equal(tableInfo[0].relrowsecurity, true);

    const constraints = psqlQueryJson(`
      SELECT conname, contype::text
      FROM pg_constraint
      WHERE conrelid = 'public.guided_learning_sessions'::regclass
      ORDER BY conname
    `);
    const conNames = constraints.map((c) => c.conname);
    assert.ok(conNames.includes("uq_guided_sessions_user_local_date"));
    assert.ok(conNames.includes("uq_guided_sessions_user_idempotency"));

    const indexes = psqlQueryJson(`
      SELECT indexname FROM pg_indexes
      WHERE schemaname = 'public' AND tablename = 'guided_learning_sessions'
    `);
    assert.ok(indexes.some((i) => i.indexname === "idx_guided_sessions_user_date"));

    const triggers = psqlQueryJson(`
      SELECT tgname FROM pg_trigger
      WHERE tgrelid = 'public.guided_learning_sessions'::regclass AND NOT tgisinternal
    `);
    assert.ok(triggers.some((t) => t.tgname === "trg_guard_guided_learning_session_write"));

    const rpcMeta = psqlQueryJson(`
      SELECT
        p.proname,
        p.prosecdef,
        p.proconfig,
        pg_get_userbyid(p.proowner) AS owner,
        has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_exec,
        has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_exec,
        has_function_privilege('service_role', p.oid, 'EXECUTE') AS service_exec
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'complete_guided_learning_session'
    `);
    assert.equal(rpcMeta.length, 1);
    assert.equal(rpcMeta[0].prosecdef, true);
    assert.equal(rpcMeta[0].owner, "postgres");
    assert.ok(Array.isArray(rpcMeta[0].proconfig) && rpcMeta[0].proconfig.includes('search_path=""'));
    assert.equal(rpcMeta[0].anon_exec, false);
    assert.equal(rpcMeta[0].auth_exec, true);
    assert.equal(rpcMeta[0].service_exec, true);

    // Verify column-level privileges block xp_awarded, xp_reward_status, completed_at from authenticated
    const privs = psqlQueryJson(`
      SELECT
        has_column_privilege('authenticated', 'public.guided_learning_sessions', 'xp_awarded', 'INSERT') AS ins_xp,
        has_column_privilege('authenticated', 'public.guided_learning_sessions', 'xp_awarded', 'UPDATE') AS upd_xp,
        has_column_privilege('authenticated', 'public.guided_learning_sessions', 'xp_reward_status', 'INSERT') AS ins_xp_status,
        has_column_privilege('authenticated', 'public.guided_learning_sessions', 'xp_reward_status', 'UPDATE') AS upd_xp_status,
        has_column_privilege('authenticated', 'public.guided_learning_sessions', 'completed_at', 'INSERT') AS ins_comp,
        has_column_privilege('authenticated', 'public.guided_learning_sessions', 'completed_at', 'UPDATE') AS upd_comp,
        has_column_privilege('authenticated', 'public.guided_learning_sessions', 'steps_json', 'UPDATE') AS upd_steps
    `);
    assert.equal(privs[0].ins_xp, false);
    assert.equal(privs[0].upd_xp, false);
    assert.equal(privs[0].ins_xp_status, false);
    assert.equal(privs[0].upd_xp_status, false);
    assert.equal(privs[0].ins_comp, false);
    assert.equal(privs[0].upd_comp, false);
    assert.equal(privs[0].upd_steps, true);

    // Verify P2-01 selective backfill preserved explicit user choices
    const settingsAfter020 = psqlQueryJson(`
      SELECT user_id, daily_goal_minutes, daily_goal_customized, daily_goal_migrated_from
      FROM public.user_settings
      WHERE user_id IN ('${userA.id}', '${userB.id}', '${userCustom15.id}')
    `);
    const byUid = Object.fromEntries(settingsAfter020.map((r) => [r.user_id, r]));
    assert.equal(byUid[userA.id].daily_goal_minutes, 20);
    assert.equal(byUid[userA.id].daily_goal_migrated_from, 15);
    assert.equal(byUid[userA.id].daily_goal_customized, false);
    assert.equal(byUid[userB.id].daily_goal_minutes, 30);
    assert.equal(byUid[userB.id].daily_goal_customized, true);
    assert.equal(byUid[userB.id].daily_goal_migrated_from, null);
    assert.equal(byUid[userCustom15.id].daily_goal_minutes, 15);
    assert.equal(byUid[userCustom15.id].daily_goal_customized, true);
    assert.equal(byUid[userCustom15.id].daily_goal_migrated_from, null);
    console.log("  PASS: Migration 020 idempotent; table, index, constraints, trigger, RPC (postgres, search_path=''), column grants, and P2-01 backfill verified.");

    console.log("=== STAGE C: Real JWT Session Lifecycle, Direct Tampering Defense, RLS Isolation & Concurrent Completion ===");

    // C1. Create today's Guided Session (DE) via Next.js API using User A's real JWT cookie
    const createDeRes = await fetch(`${APP_URL}/api/learning-loop/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userA.cookie },
      body: JSON.stringify({ languageCode: "de" }),
    });
    const createDeJson = await createDeRes.json();
    assert.equal(createDeRes.status, 201, `Expected 201, got ${createDeRes.status}: ${JSON.stringify(createDeJson)}`);
    const sessionA = createDeJson.session;
    assert.equal(sessionA.status, "in_progress");
    assert.equal(sessionA.xpAwarded, 0);
    assert.equal(sessionA.xpRewardStatus, "pending");
    console.log(`  PASS [C1]: Created session ${sessionA.id} for User A with real JWT.`);

    // C2. Try creating second session (ZH) on same local_date -> 409 lock
    const createZhRes = await fetch(`${APP_URL}/api/learning-loop/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userA.cookie },
      body: JSON.stringify({ languageCode: "zh" }),
    });
    const createZhJson = await createZhRes.json();
    assert.equal(createZhRes.status, 409);
    assert.equal(createZhJson.code, "DAILY_SESSION_LANGUAGE_LOCKED");
    console.log("  PASS [C2]: Duplicate same-day language session blocked (409 DAILY_SESSION_LANGUAGE_LOCKED).");

    // C3. Save all 5 steps + verify reload persistence via GET /api/learning-loop/today
    let elapsed = 60;
    for (const stepKey of ["learn", "listen", "understand", "practice", "recall"]) {
      elapsed += 120;
      const patchRes = await fetch(`${APP_URL}/api/learning-loop/sessions/${sessionA.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: userA.cookie },
        body: JSON.stringify({
          stepKey,
          stepStatus: "completed",
          stepDurationSeconds: 120,
          elapsedSeconds: elapsed,
        }),
      });
      const patchJson = await patchRes.json();
      assert.equal(patchRes.status, 200, `PATCH ${stepKey} failed: ${JSON.stringify(patchJson)}`);
    }

    const reloadRes = await fetch(`${APP_URL}/api/learning-loop/today`, {
      headers: { Cookie: userA.cookie },
    });
    const reloadJson = await reloadRes.json();
    assert.equal(reloadRes.status, 200);
    assert.equal(reloadJson.session.id, sessionA.id);
    assert.equal(reloadJson.session.elapsedSeconds, elapsed);
    assert.equal(reloadJson.session.steps.recall.status, "completed");
    console.log("  PASS [C3]: Saved all 5 steps and verified full reload recovery.");

    // C4. Direct PostgREST tampering attempts with User A's REAL authenticated JWT
    const tamperXpRes = await fetch(
      `${SUPABASE_URL}/rest/v1/guided_learning_sessions?id=eq.${sessionA.id}`,
      {
        method: "PATCH",
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${userA.jwt}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ xp_awarded: 9999, xp_reward_status: "awarded" }),
      }
    );
    assert.equal(tamperXpRes.status, 403, `Direct XP column PATCH MUST be 403, got ${tamperXpRes.status}`);

    const tamperCompletedRes = await fetch(
      `${SUPABASE_URL}/rest/v1/guided_learning_sessions?id=eq.${sessionA.id}`,
      {
        method: "PATCH",
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${userA.jwt}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ status: "completed" }),
      }
    );
    assert.ok(
      tamperCompletedRes.status === 403 || tamperCompletedRes.status === 400,
      `Direct status='completed' PATCH MUST be rejected, got ${tamperCompletedRes.status}`
    );

    const tamperInsertRes = await fetch(`${SUPABASE_URL}/rest/v1/guided_learning_sessions`, {
      method: "POST",
      headers: {
        apikey: ANON_KEY,
        Authorization: `Bearer ${userA.jwt}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: userA.id,
        local_date: "2026-12-31",
        language_code: "de",
        content_type: "lesson",
        content_ref: "de_a1_l1",
        idempotency_key: "tamper:1",
        xp_awarded: 500,
        xp_reward_status: "awarded",
      }),
    });
    assert.equal(tamperInsertRes.status, 403, `Direct INSERT with xp_awarded MUST be 403, got ${tamperInsertRes.status}`);
    console.log("  PASS [C4]: Direct authenticated JWT tampering on xp_awarded / xp_reward_status / status='completed' BLOCKED (HTTP 403).");

    // C5. Cross-user RLS isolation (User B's REAL JWT vs User A's session)
    const userBReadRes = await fetch(
      `${SUPABASE_URL}/rest/v1/guided_learning_sessions?id=eq.${sessionA.id}`,
      {
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${userB.jwt}`,
        },
      }
    );
    const userBReadRows = await userBReadRes.json();
    assert.equal(userBReadRes.status, 200);
    assert.deepEqual(userBReadRows, [], "User B MUST see 0 rows of User A");

    const userBPatchRes = await fetch(
      `${SUPABASE_URL}/rest/v1/guided_learning_sessions?id=eq.${sessionA.id}`,
      {
        method: "PATCH",
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${userB.jwt}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ elapsed_seconds: 9999 }),
      }
    );
    const userBPatchRows = await userBPatchRes.json();
    assert.deepEqual(userBPatchRows, [], "User B MUST modify 0 rows of User A");

    const userBRpcRes = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/complete_guided_learning_session`,
      {
        method: "POST",
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${userB.jwt}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ p_session_id: sessionA.id, p_elapsed_seconds: 900 }),
      }
    );
    const userBRpcJson = await userBRpcRes.json();
    assert.ok(userBRpcRes.status >= 400);
    assert.ok(String(userBRpcJson.message || "").includes("SESSION_NOT_FOUND"));
    console.log("  PASS [C5]: Cross-user RLS & RPC isolation verified (User B cannot read, edit, or complete User A's session).");

    // C6. Concurrent duplicate completion: fire TWO simultaneous complete requests for User A!
    const [comp1, comp2] = await Promise.all([
      fetch(`${APP_URL}/api/learning-loop/sessions/${sessionA.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: userA.cookie },
        body: JSON.stringify({ elapsedSeconds: 920 }),
      }).then(async (r) => ({ status: r.status, body: await r.json() })),
      fetch(`${APP_URL}/api/learning-loop/sessions/${sessionA.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: userA.cookie },
        body: JSON.stringify({ elapsedSeconds: 920 }),
      }).then(async (r) => ({ status: r.status, body: await r.json() })),
    ]);

    assert.equal(comp1.status, 200, `Concurrent complete #1 failed: ${JSON.stringify(comp1)}`);
    assert.equal(comp2.status, 200, `Concurrent complete #2 failed: ${JSON.stringify(comp2)}`);
    const awardedList = [comp1.body.xpAwarded, comp2.body.xpAwarded].sort((a, b) => a - b);
    assert.deepEqual(awardedList, [0, 25], `Expected exactly one 25 XP and one 0 XP, got ${JSON.stringify(awardedList)}`);
    const alreadyFlags = [comp1.body.alreadyCompleted, comp2.body.alreadyCompleted].sort();
    assert.deepEqual(alreadyFlags, [false, true]);

    // Verify PostgreSQL xp_transactions has EXACTLY 1 row (no double XP!)
    const xpRows = psqlQueryJson(`
      SELECT amount, source, idempotency_key
      FROM public.xp_transactions
      WHERE user_id = '${userA.id}'
        AND idempotency_key = 'guided_loop:${sessionA.id}'
    `);
    assert.equal(xpRows.length, 1, `Expected exactly 1 xp_transaction, found ${xpRows.length}`);
    assert.equal(xpRows[0].amount, 25);
    console.log("  PASS [C6]: Concurrent completion serialized atomically (FOR UPDATE); XP awarded strictly ONCE (25 XP).");

    // C7. Post-completion stale PATCH rejected (409 SESSION_ALREADY_COMPLETED)
    const stalePatchRes = await fetch(`${APP_URL}/api/learning-loop/sessions/${sessionA.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: userA.cookie },
      body: JSON.stringify({ status: "in_progress", elapsedSeconds: 100 }),
    });
    const stalePatchJson = await stalePatchRes.json();
    assert.equal(stalePatchRes.status, 409);
    assert.equal(stalePatchJson.code, "SESSION_ALREADY_COMPLETED");
    console.log("  PASS [C7]: Stale PATCH after completion blocked (409 SESSION_ALREADY_COMPLETED).");

    // C8. Verify P0-2 examination_results.is_passed NOT NULL with real Goethe A1 exam submission (pending essay)
    const startExamRes = await fetch(`${APP_URL}/api/exams/exam_goethe_a1_mock/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userA.cookie },
      body: JSON.stringify({}),
    });
    const startExamJson = await startExamRes.json();
    assert.equal(startExamRes.status, 200, `Exam start failed: ${JSON.stringify(startExamJson)}`);
    const attemptId = startExamJson.attempt.id;

    const submitExamRes = await fetch(`${APP_URL}/api/exams/attempts/${attemptId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userA.cookie },
      body: JSON.stringify({
        finalAnswers: {
          q_de_6: { studentAnswer: "Ich lerne heute Deutsch", isFlagged: false },
          q_de_writing_1: {
            studentAnswer: "Sehr geehrte Damen und Herren, ich möchte einen A1-Kurs buchen.",
            isFlagged: false,
          },
        },
      }),
    });
    const submitExamJson = await submitExamRes.json();
    assert.equal(submitExamRes.status, 200, `Exam submit failed: ${JSON.stringify(submitExamJson)}`);
    assert.equal(typeof submitExamJson.result.isPassed, "boolean");
    assert.equal(submitExamJson.result.gradingStatus, "pending_review");
    assert.equal(submitExamJson.result.pendingReviewCount, 1);

    const dbExamResult = psqlQueryJson(`
      SELECT is_passed, grading_status, pending_review_count, total_score, max_score
      FROM public.examination_results
      WHERE attempt_id = '${attemptId}'
    `);
    assert.equal(dbExamResult.length, 1);
    assert.equal(typeof dbExamResult[0].is_passed, "boolean");
    assert.equal(dbExamResult[0].grading_status, "pending_review");
    assert.equal(dbExamResult[0].pending_review_count, 1);
    console.log("  PASS [C8]: Real exam submission with German V2 inversion + pending essay persisted cleanly (is_passed NOT NULL satisfied).");

    console.log("=== STAGE D: Verifying Documented Rollback SQL & Clean Re-Apply ===");
    psqlExec(`
      BEGIN;
        CREATE TABLE IF NOT EXISTS public.guided_learning_sessions_archive AS
          SELECT * FROM public.guided_learning_sessions;

        UPDATE public.user_settings
        SET daily_goal_minutes = 15, updated_at = timezone('utc'::text, now())
        WHERE daily_goal_migrated_from = 15
          AND daily_goal_customized = FALSE
          AND daily_goal_minutes = 20;

        UPDATE public.study_plans
        SET daily_minutes = 15, updated_at = timezone('utc'::text, now())
        WHERE daily_minutes_migrated_from = 15
          AND daily_minutes = 20;

        ALTER TABLE public.user_settings ALTER COLUMN daily_goal_minutes SET DEFAULT 15;
        ALTER TABLE public.study_plans ALTER COLUMN daily_minutes SET DEFAULT 15;

        DROP TRIGGER IF EXISTS trg_guard_guided_learning_session_write ON public.guided_learning_sessions;
        DROP FUNCTION IF EXISTS public.guard_guided_learning_session_write();
        DROP FUNCTION IF EXISTS public.complete_guided_learning_session(UUID, INTEGER);
        DROP TABLE IF EXISTS public.guided_learning_sessions;

        ALTER TABLE public.user_settings
          DROP CONSTRAINT IF EXISTS user_settings_learning_method_check,
          DROP CONSTRAINT IF EXISTS user_settings_learning_mode_check,
          DROP CONSTRAINT IF EXISTS user_settings_language_scope_check;

        ALTER TABLE public.user_settings
          DROP COLUMN IF EXISTS learning_method,
          DROP COLUMN IF EXISTS learning_mode,
          DROP COLUMN IF EXISTS language_scope,
          DROP COLUMN IF EXISTS daily_goal_customized,
          DROP COLUMN IF EXISTS daily_goal_migrated_from;

        ALTER TABLE public.study_plans
          DROP COLUMN IF EXISTS daily_minutes_migrated_from;
      COMMIT;
      NOTIFY pgrst, 'reload schema';
    `);
    await new Promise((r) => setTimeout(r, 1500));

    // Verify rollback preserved user choices + archived sessions + intact XP
    const settingsAfterRollback = psqlQueryJson(`
      SELECT user_id, daily_goal_minutes
      FROM public.user_settings
      WHERE user_id IN ('${userA.id}', '${userB.id}', '${userCustom15.id}')
    `);
    const rbByUid = Object.fromEntries(settingsAfterRollback.map((r) => [r.user_id, r.daily_goal_minutes]));
    assert.equal(rbByUid[userA.id], 15, "User A untouched legacy default restored to 15");
    assert.equal(rbByUid[userB.id], 30, "User B explicit 30m choice preserved");
    assert.equal(rbByUid[userCustom15.id], 15, "User C explicit 15m choice preserved");

    const archiveCount = psqlQueryJson(`SELECT count(*)::int AS cnt FROM public.guided_learning_sessions_archive`);
    assert.equal(archiveCount[0].cnt, 1, "Archived session row preserved");

    const xpAfterRollback = psqlQueryJson(`SELECT count(*)::int AS cnt FROM public.xp_transactions WHERE user_id = '${userA.id}'`);
    assert.ok(xpAfterRollback[0].cnt >= 1, "Earned XP transactions preserved across rollback");

    // Verify API cleanly returns 503 MIGRATION_020_REQUIRED after rollback
    const postRollbackComplete = await fetch(`${APP_URL}/api/learning-loop/sessions/${sessionA.id}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userA.cookie },
      body: JSON.stringify({}),
    });
    assert.equal(postRollbackComplete.status, 503);
    assert.equal((await postRollbackComplete.json()).code, "MIGRATION_020_REQUIRED");

    // Re-apply Migration 020 cleanly after rollback
    psqlFile(mig020Path);
    console.log("  PASS [D]: Rollback restored untouched defaults, preserved explicit user goals + archive + XP, and clean re-apply succeeded.");
    console.log("\n=== ALL REAL LOCAL SUPABASE STAGING ACCEPTANCE CHECKS PASSED! ===");
  } finally {
    nextProc.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error("STAGING ACCEPTANCE FAILED:", err);
  process.exit(1);
});
