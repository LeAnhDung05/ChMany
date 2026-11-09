# Supabase Content Integration & Migration Architecture

**Document Version:** 1.0.0  
**Scope:** Database Persistence, Row Level Security (RLS), and Environment Adapter  
**Migrations:** `supabase/migrations/001` through `011`  

---

## 1. Migration Sequence & Database Topology

The ChMany database schema is managed through additive, idempotent PostgreSQL migrations:

| Migration File | Primary Domain & Added Tables |
|---|---|
| `001_initial_schema.sql` | Languages, frameworks, courses, units, lessons, vocabulary, grammar, exams, users, enrollments, user streaks. |
| `002_security_rls_hardening.sql` | Role-based policies, user ownership checks, and helper functions (`public.is_content_editor()`). |
| `003_ai_learning_research_engine.sql` | Research sources, jobs, discoveries, generated content, provenance, and logs. |
| `004_curriculum_intelligence_engine.sql`| Requirements, objectives, gap analysis runs, coverage scores, and content plans. |
| `005_gamezone_universal_engine.sql` | Game configurations, sessions, scores, and achievement ledgers. |
| `006_commercial_subscription_payment.sql`| Subscription tiers, orders, and payment audit logs. |
| `007_content_issue_reports.sql` | Learner error feedback and errata reporting. |
| `008_supabase_auth_provisioning.sql` | Trigger linking `auth.users` to `public.profiles`. |
| `009_grant_public_schema_permissions.sql`| Explicit grant permissions for `anon` and `authenticated` roles. |
| `010_wave1_curriculum_catalog.sql` | Framework IDs, provenance fields, editorial status, and content join tables (`lesson_vocabulary`, `lesson_grammar_topics`, `lesson_questions`). |
| `011_canonical_content_management.sql` | `content_standard_versions` metadata and `content_review_records` permanent audit trail. |

> [!CAUTION]
> **Production Safety Rule**: No destructive drops or schema resets are executed against the production database. All migrations use `IF NOT EXISTS` and non-destructive column additions.

---

## 2. Environment Adapter Pattern

ChMany uses an environment-aware data access layer (`src/lib/db/repository.ts` and `src/lib/supabase/db-client.ts`):

```mermaid
flowchart TD
    ClientCall[Consumer: Component / Service / Page] --> Repository[ChManyRepository Adapter]
    
    subgraph Environment Arbitration
        Repository --> ConfigCheck{Supabase Configured & Reachable?}
        ConfigCheck -->|Yes - Staging/Prod| DBClient[Supabase JS Client]
        ConfigCheck -->|No - Local Preview| InMemRepo[Validated Canonical In-Memory Store]
    end

    DBClient --> AuthGate[Server-Side Auth & RLS]
    AuthGate --> RemoteDB[(Supabase PostgreSQL)]
    InMemRepo --> WaveCatalog[(wave1-curriculum.json & Seeds)]
```

### Resolution Order:
1. **Local Preview / Mock Development**:
   - `NEXT_PUBLIC_SUPABASE_URL` is optional.
   - All curriculum queries resolve through validated canonical sources (`content/wave-1/curriculum.json` and seed datasets).
   - In-memory modifications (course creation, unit reordering, vocabulary editing) succeed instantly and safely without risking remote database corruption.
2. **Staging / Production Environment**:
   - Authorized writes synchronize to PostgreSQL tables via `syncToSupabase` in `src/lib/supabase/db-client.ts`.
   - Client queries respect PostgreSQL Row Level Security (RLS) rules.

---

## 3. Row Level Security (RLS) Security Matrix

| Table | Anonymous (`anon`) | Authenticated Learner (`authenticated`) | Content Editor / Admin (`is_content_editor()`) |
|---|---|---|---|
| `learning_frameworks` | `SELECT` (Public) | `SELECT` (Public) | `ALL` (Read & Write) |
| `proficiency_levels` | `SELECT` (Public) | `SELECT` (Public) | `ALL` (Read & Write) |
| `courses` | `SELECT` (where `is_published = true`) | `SELECT` (where `is_published = true`) | `ALL` (Drafts & Published) |
| `course_units` | `SELECT` (if course is published) | `SELECT` (if course is published) | `ALL` (Read & Write) |
| `lessons` | `SELECT` (where `is_published = true`) | `SELECT` (where `is_published = true`) | `ALL` (Read & Write) |
| `vocabulary_items` | `SELECT` (where `is_published = true`) | `SELECT` (where `is_published = true`) | `ALL` (Read & Write) |
| `grammar_topics` | `SELECT` (where `is_published = true`) | `SELECT` (where `is_published = true`) | `ALL` (Read & Write) |
| `question_bank` | `SELECT` (where `is_published = true`) | `SELECT` (where `is_published = true`) | `ALL` (Read & Write) |
| `vocabulary_reviews` | **Denied** | `SELECT`, `INSERT`, `UPDATE` (where `auth.uid() = user_id`) | `SELECT` (Auditing) |
| `content_review_records` | **Denied** | **Denied** | `SELECT`, `INSERT` (Own review actions) |
| `content_standard_versions` | `SELECT` (Public) | `SELECT` (Public) | `ALL` (Read & Write) |

---

## 4. Staging Deployment Checklist

Prior to applying migration `011` to the staging Supabase project:
1. Ensure `SUPABASE_SERVICE_ROLE_KEY` is kept exclusively in environment variables and never bundled in client code.
2. Run database dry-run migration check via Supabase CLI:
   ```bash
   supabase db lint
   ```
3. Apply migration `011`:
   ```bash
   supabase db push
   ```
4. Verify table existence and RLS activation:
   ```sql
   SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'content_%';
   ```
5. Confirm that unauthenticated requests to `content_review_records` return HTTP `401 / 42501 (Permission Denied)`.

