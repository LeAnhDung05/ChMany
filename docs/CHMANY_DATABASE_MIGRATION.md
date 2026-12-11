# CHMANY — BẢNG ĐỐI SOÁT DATABASE MIGRATIONS (`001` → `034`)

> **Project Supabase Cloud Production:** `nxmxpzmeunsmxfgyxdkn` (`ap-southeast-1`, PostgreSQL `17.12`, trạng thái `ACTIVE_HEALTHY`)  
> **Website Production:** `https://chmany.vercel.app` (Vercel Project `prj_PFYtBsB8obM7C419cOg5wOU56kza`)  
> **Cập nhật đối soát trực tiếp:** **11/12/2026** *(xác minh trực tiếp qua `supabase_mcp:list_migrations` và truy vấn SQL kiểm định bảng, cột, constraint, Storage bucket và dữ liệu live).*

---

## 1. Bảng đối soát Migrations GitHub ↔ Supabase Production

| Migration File (GitHub) | Cloud Version / Tên áp dụng | Phạm vi chính | Trạng thái trên Production | Bằng chứng xác minh |
| :--- | :--- | :--- | :---: | :--- |
| `001_initial_schema.sql` | `20261201122913` · `001_initial_schema` | Core tables (`profiles`, `courses`, `lessons`, `vocabulary_items`, `examinations`, `examination_attempts`) | **APPLIED** | Đã xác minh trên `schema_migrations` |
| `002` – `005` | `20261201123138` · `002_005_core_engines_and_rls` | RLS hardening, AI research, curriculum intelligence, GameZone engine | **APPLIED** | Đã xác minh trên `schema_migrations` |
| `006` – `012` | `20261201123246` · `006_012_payments_support_auth_catalog_vocab` | Payment tables, support reports, Auth provisioning trigger, public grants, central vocabulary provenance | **APPLIED** | Đã xác minh trên `schema_migrations` |
| `013` – `017` | `20261201123409` · `013_015_016_017_persistence_security_ecosystem` | Persistent learning data, catalog seed (`014`), atomic RPCs & triggers (`015`), ecosystem (`016`), deletion & bookmarks (`017`) | **APPLIED** | Đã xác minh bảng & RPCs live |
| `018_platform_runtime_settings.sql` | `20261201135237` · `018_platform_runtime_settings` | Bảng `public.platform_settings` (AI & Payment runtime settings) | **APPLIED** | `GET /api/health` xác nhận `source: "database"` |
| `019_distributed_rate_limit.sql` | `20261202024153` · `019_distributed_rate_limit` | `public.rate_limit_buckets` + RPC `public.consume_rate_limit` | **APPLIED** | `GET /api/health` xác nhận `rateLimitBackend: "supabase_postgres"` |
| `020_guided_learning_loop.sql` | `20261202132902` · `guided_learning_loop` | `public.guided_learning_sessions` + RPC `complete_guided_learning_session` | **APPLIED** | Bảng tồn tại, đang có `5` phiên thực tế |
| `021_phase1_vocab_grammar_enrichment.sql` | `20261202142702` · `phase1_vocab_grammar_enrichment` | Mở rộng metadata từ vựng/ngữ pháp Phase 1 | **APPLIED** | Đã xác minh trên `schema_migrations` |
| `022_seed_phase1_vocabulary_items.sql` | Seeded trực tiếp (idempotent) | 200 từ DE B2 + ZH HSK 3–4 + TOCFL Band B (`voc_*_p1_*`) | **VERIFIED LIVE** | Truy vấn live: `200/200` từ `voc_*_p1_*` có mặt (`1.744` từ xuất bản) |
| `023_phase2_curriculum_and_lookup.sql` | `20261204035138` · `phase2_curriculum_and_lookup` | Metadata topic/skill + bảng `public.user_dictionary_history` | **APPLIED** | Bảng `user_dictionary_history` hoạt động (`1` bản ghi) |
| `024_seed_phase2_curriculum.sql` | Seeded trực tiếp (idempotent) | 4 units + 12 lessons (`*_p2_*`) + 108 lesson blocks | **VERIFIED LIVE** | Truy vấn live: `12/12` bài `*_p2_*` có mặt (`73` bài học, `472` blocks) |
| `025_phase3_exams_and_skill_analytics.sql` | `20261204125701` · `phase3_exams_and_skill_analytics` | Exam skill columns & analytics schema | **APPLIED** | Constraint `examination_attempts_selected_skill_check` hoạt động |
| `026_seed_phase3_examinations.sql` | `20261204130015` · `seed_phase3_examinations` | Seed đề thi Goethe, telc, HSK, TOCFL mở rộng | **APPLIED** | Truy vấn live: `20` đề thi `examinations` xuất bản |
| `027_phase4_cms_versioning_and_governance.sql` | `20261204132454` · `phase4_cms_versioning_and_governance` | CMS editorial versioning & governance | **APPLIED** | Đã xác minh trên `schema_migrations` |
| `028_p0_security_hardening.sql` | `20261207034448` · `p0_security_hardening` + `20261207034701` | Ẩn `correct_answer`, khóa `award_xp`, `guard_*` BEFORE INSERT/UPDATE, payment unique indexes | **APPLIED** | Đã xác minh trên `schema_migrations` |
| `029_p2_performance_rls_optimization.sql` | `20261207051313` → `20261207053159` (9 phần) | 69 FK indexes + tối ưu hóa RLS policies | **APPLIED** | Đã xác minh trên `schema_migrations` |
| `030_seed_grammar_topics.sql` | `20261207053529` & `20261207053651` (`part1`, `part2`) | Seed chuyên đề ngữ pháp Đức & Trung | **APPLIED** | Truy vấn live: `48` chủ đề `grammar_topics` |
| `031_fix_exam_attempts_status_check.sql` | `20261207092146` · `fix_exam_attempts_status_check` | Khôi phục trạng thái `expired`, `timed_out` cho `examination_attempts` | **APPLIED** | Đã xác minh `pg_constraint` live |
| `032_open_vocabulary_rights_and_enrichment.sql` | `20261208061617` · `open_vocabulary_rights_and_enrichment` | Cột bản quyền mở `external_source_key`, `translation_status`, 2 nguồn mở (`CC BY` / `CC BY-SA`) | **APPLIED** | Cột tồn tại; `2` nguồn mở; `691` bản ghi staging (`needs_review` + `machine_translated`) |
| `033_commercial_integrity_and_compliance.sql` | `20261210152043` · `commercial_integrity_and_compliance` | Atomic payment RPC `complete_subscription_order_atomic`, bảng `user_legal_consents`, trigger cập nhật consent, và `ON DELETE SET NULL` + proof cho `account_deletion_requests` | **APPLIED & VERIFIED** | Đã xác minh trực tiếp `pg_proc`, `user_legal_consents`, 3 cột consent trên `profiles`, và FK `ON DELETE SET NULL` |
| `034_storage_and_ai_quota_hardening.sql` | `20261211043005` · `storage_and_ai_quota_hardening` | Siết `storage.buckets` (`chmany-assets`: 15 MB + allowlist MIME, chặn SVG/HTML/script), bảng `ai_daily_quota_usage` & `ai_user_usage_logs` (RLS), RPC nguyên tử `consume_ai_daily_quota` & `record_ai_usage_event` (`service_role`-only) | **APPLIED & VERIFIED** | Đã xác minh trực tiếp `storage.buckets`, 2 bảng + 2 RLS policy, và 2 RPC trên Supabase Production (11/12/2026) |

---

## 2. Số liệu kiểm định trực tiếp trên Supabase Production (11/12/2026)

- **Vocabulary (`public.vocabulary_items`):** `1.744` tổng bản ghi, trong đó `1.642` mục từ đang bật `is_published = true` (`911` Tiếng Đức + `731` Tiếng Trung).
- **Open Staging (`public.vocabulary_staging_items`):** `691` mục từ (`198` DE `cc_by_sa` + `493` ZH `cc_by`), toàn bộ ở trạng thái `needs_review` + `machine_translated` và bị chặn xuất bản bởi server publish gate cho đến khi biên tập viên thẩm định (`verified` + `human_reviewed`).
- **Curriculum Catalog:** `18` khóa học, `73` bài học (`58` bài `is_published = true`), `472` lesson blocks, `48` chuyên đề ngữ pháp (`is_published = true`), `20` đề thi thử.
- **Storage Hardening (`storage.buckets`):** Bucket `chmany-assets` đã áp giới hạn `15.728.640` bytes (15 MB) và 11 MIME types audio/ảnh an toàn.
- **Commercial & Accounts:** `3` tài khoản người dùng thật (0 tài khoản demo `lingualab.edu.vn`), `0` đơn hàng thanh toán, `0` yêu cầu xóa tài khoản. Cổng thanh toán đang ở trạng thái tắt an toàn (`unconfigured`).
- **Lưu ý bảo mật cần bật thêm trên Dashboard:** Bật **Leaked Password Protection** trong Supabase Auth Settings (cảnh báo `auth_leaked_password_protection`).
