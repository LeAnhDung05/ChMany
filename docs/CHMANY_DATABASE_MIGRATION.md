# CHMANY — TÀI LIỆU MIGRATION CƠ SỞ DỮ LIỆU (CẬP NHẬT 02/12/2026)

> **Migrations đã áp dụng trên Production:** `001` → `019` (bao gồm `013_persistent_learning_data.sql`, `014_seed_learning_catalog.sql`, `015_security_rls_atomic_rpcs_and_indexes.sql`, `016_chmany_learning_ecosystem.sql`, `017_production_readiness_persistence.sql`, `018_platform_runtime_settings.sql`, `019_distributed_rate_limit.sql`).  
> **Project Supabase Cloud Production:** `nxmxpzmeunsmxfgyxdkn` (`ap-southeast-1`, `https://nxmxpzmeunsmxfgyxdkn.supabase.co`).  
> **Trạng thái xác minh trực tiếp (02/12/2026):** **ĐÃ ÁP DỤNG HOÀN TẤT 100% TRÊN SUPABASE CLOUD** *(xác nhận qua `supabase_mcp:list_migrations` và truy vấn SQL trực tiếp trên Production).*

---

## 1. LỊCH SỬ MIGRATION ĐÃ XÁC MINH TRÊN SUPABASE CLOUD (`nxmxpzmeunsmxfgyxdkn`)

| Version trên Cloud | Tên Migration | Phạm vi chính | Trạng thái |
| :--- | :--- | :--- | :---: |
| `20261201122913` | `001_initial_schema` | Core tables (`profiles`, `courses`, `lessons`, `vocabulary_items`, `examinations`, `examination_attempts`) | **APPLIED** |
| `20261201123138` | `002_005_core_engines_and_rls` | RLS policies, triggers, GameZone & AI research tables | **APPLIED** |
| `20261201123246` | `006_012_payments_support_auth_catalog_vocab` | Payments, support reports, `public` schema grants, central vocabulary provenance | **APPLIED** |
| `20261201123409` | `013_015_016_017_persistence_security_ecosystem` | Slug-to-UUID indexes, `vocabulary_review_history`, `user_vocabulary_bookmarks`, atomic RPCs, `guard_*` triggers, ecosystem tables | **APPLIED** |
| `20261201135237` | `018_platform_runtime_settings` | Bảng `public.platform_settings` lưu cấu hình runtime AI & Payment (RLS strict) | **APPLIED** |
| `019` (02/12/2026) | `019_distributed_rate_limit` | Bảng `public.rate_limit_buckets` + atomic RPC `public.consume_rate_limit` (CM-007) | **APPLIED** |

---

## 2. XÁC MINH SCHEMA, RPC & DỮ LIỆU SEED TRỰC TIẾP (02/12/2026)

Truy vấn trực tiếp trên `nxmxpzmeunsmxfgyxdkn`:
- **Tổng số bảng `public`:** `80` bảng (bao gồm `public.rate_limit_buckets`).
- **Atomic RPCs & Security Triggers đang hoạt động (`11` functions):**
  - `award_xp_and_update_streak`
  - `complete_lesson_progress`
  - `consume_rate_limit` *(CM-007 distributed atomic rate limit)*
  - `get_user_total_xp`
  - `guard_exam_attempt_student_columns`
  - `guard_profiles_sensitive_columns`
  - `handle_auth_user_created`
  - `is_admin`, `is_content_editor`, `is_teacher`
  - `merge_exam_attempt_answers`
- **Dữ liệu Catalog đang chạy live trên PostgreSQL Cloud:**
  - **Courses:** `18` khóa học Đức & Trung
  - **Lessons:** `61` bài học (`364` lesson blocks trong seed `014`)
  - **Published Vocabulary (`is_published = true`):** **`1.442`** mục từ đã kiểm định (**`811` Tiếng Đức CEFR A1–B2** + **`631` Tiếng Trung HSK 3.0 / HSK Legacy / TOCFL**):
    - `de_missing_plural = 0`, `de_missing_ipa = 0`
    - `zh_missing_trad = 0`, `zh_missing_pinyin = 0`, `zh_missing_zhuyin = 0`, `zh_broken_pos = 0`
    - `missing_example = 0`, `missing_example_vi = 0`
    - **`40`** chữ đa âm tiếng Trung (`多音字`) đã bổ sung `additional_meanings` kèm Pinyin + Zhuyin + ví dụ ngữ cảnh (CM-005).
  - **Platform Runtime Settings:** `2` cấu hình live (`ai`, `payment`).
  - **Dữ liệu học viên thực tế:** `2` tài khoản trong `auth.users` / `profiles` và `2` bản ghi `lesson_progress`.

---

## 3. LƯU Ý BẢO TRÌ & ĐỒNG BỘ SEED

Khi cập nhật kho từ vựng trong `content/data/published_vocabulary_seed.json`:
1. Chạy `npx tsx scripts/data-engine/generate_learning_catalog_sql.ts` để tái tạo `supabase/migrations/014_seed_learning_catalog.sql`.
2. Đồng bộ thay đổi lên Supabase Cloud bằng SQL idempotent (`ON CONFLICT (id) DO UPDATE`) và kiểm tra lại bằng truy vấn kiểm định 0 thiếu trường trước khi deploy Vercel Production.
