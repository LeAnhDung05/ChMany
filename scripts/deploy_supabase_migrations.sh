#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# ChMany Production Supabase Migration Runner (A-1)
# Usage:
#   export SUPABASE_DB_URL="postgresql://postgres:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres"
#   bash scripts/deploy_supabase_migrations.sh
# ==============================================================================

MIGRATIONS=(
  "supabase/migrations/001_initial_schema.sql"
  "supabase/migrations/002_security_rls_hardening.sql"
  "supabase/migrations/003_ai_learning_research_engine.sql"
  "supabase/migrations/004_curriculum_intelligence_engine.sql"
  "supabase/migrations/005_gamezone_universal_engine.sql"
  "supabase/migrations/006_commercial_subscription_payment.sql"
  "supabase/migrations/007_content_issue_reports.sql"
  "supabase/migrations/008_supabase_auth_provisioning.sql"
  "supabase/migrations/009_grant_public_schema_permissions.sql"
  "supabase/migrations/010_wave1_curriculum_catalog.sql"
  "supabase/migrations/011_canonical_content_management.sql"
  "supabase/migrations/012_central_vocabulary_engine.sql"
  "supabase/migrations/013_persistent_learning_data.sql"
  "supabase/migrations/014_seed_learning_catalog.sql"
  "supabase/migrations/015_security_rls_atomic_rpcs_and_indexes.sql"
  "supabase/migrations/016_chmany_learning_ecosystem.sql"
  "supabase/migrations/017_production_readiness_persistence.sql"
  "supabase/migrations/018_platform_runtime_settings.sql"
)

echo "=== ChMany Supabase Migration Check ==="
for file in "${MIGRATIONS[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo "❌ Missing migration file: $file"
    exit 1
  fi
done
echo "✅ Found all ${#MIGRATIONS[@]} migration files."

if [[ -z "${SUPABASE_DB_URL:-}" ]]; then
  echo ""
  echo "ℹ️  SUPABASE_DB_URL is not set."
  echo "Option 1 (Automated via psql):"
  echo "  export SUPABASE_DB_URL='postgresql://postgres:<DB_PASSWORD>@db.nxmxpzmeunsmxfgyxdkn.supabase.co:5432/postgres'"
  echo "  bash scripts/deploy_supabase_migrations.sh"
  echo ""
  echo "Option 2 (Supabase Dashboard -> SQL Editor):"
  echo "  Run migrations 013 -> 014 -> 015 -> 016 -> 017 in order (001-012 if not yet applied)."
  echo "  Then verify with: node scripts/verify_supabase_persistence.mjs"
  exit 0
fi

if ! command -v psql >/dev/null 2>&1; then
  echo "❌ psql is not installed. Install PostgreSQL client (brew install libpq) or paste files into Supabase SQL Editor."
  exit 1
fi

echo ""
echo "🚀 Applying migrations to Supabase PostgreSQL..."
for file in "${MIGRATIONS[@]}"; do
  echo "-> Running $file ..."
  psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f "$file"
done

echo ""
echo "✅ All migrations applied! Running verification probe..."
node scripts/verify_supabase_persistence.mjs
