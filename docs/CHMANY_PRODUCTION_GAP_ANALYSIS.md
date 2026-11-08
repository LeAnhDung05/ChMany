# CHMANY PRODUCTION GAP ANALYSIS & CRITICAL DEFECT LOG
**Document ID:** `CHMANY-GAP-ANALYSIS-2026-11`  
**Evaluation Date:** 08/11/2026  
**Auditor:** Chief Product Architect & DevSecOps Lead  
**Scope:** Gap analysis between existing implementation, the Master Prompt requirements, and commercial production standards for Vietnam.

---

## 1. Overview of Gaps & Severity Matrix

| Severity | Category | Description | Impact on Launch |
| :--- | :--- | :--- | :--- |
| **CRITICAL** | **GameZone** | Zero GameZone engine, tables, or game routes implemented | Blocks GameZone feature mandate |
| **CRITICAL** | **Payment Gateway** | Upgrade is client-simulated; no Vietnamese payment gateway | Blocks commercial monetization |
| **HIGH** | **Auth Security** | Role spoofing via `x-user-role` header / `auth-role` cookie in middleware | Vulnerability in admin protection |
| **HIGH** | **Legal & Privacy** | Lacks Decree 13/2023/NĐ-CP compliance & data deletion workflows | Legal liability in Vietnam |
| **HIGH** | **Database Persistence** | In-memory mock active; Supabase PostgreSQL instance not provisioned | Data resets on server restart |
| **MEDIUM** | **Support System** | No user bug report / broken question reporting workflow | Degrades learner feedback loop |
| **MEDIUM** | **Transactional Email** | Password resets & welcome emails log to console only | Learners cannot self-recover passwords |
| **MEDIUM** | **Brand Consistency** | Residual `LinguaLab` references across code and seeds | Inconsistent brand image |
| **LOW** | **E2E Tooling** | Playwright requires Node >= 20; environment is Node 18.20.8 | Blocks standalone Playwright script |

---

## 2. Detailed Gap Analysis by Domain

### 2.1. Domain A: GameZone Ecosystem (100% Missing)
The Master Prompt mandates a dedicated educational gaming ecosystem (**ChMany GameZone: "Learn. Play. Improve."**). Currently, navigating to `/gamezone` yields HTTP 404.

#### Gaps to Close:
1. **Universal Game Engine Services (`src/services/gamezone/`):**
   - `GameRegistry`: Manage registered game types and metadata.
   - `GameSessionService`: Start, pause, resume, save progress, and terminate sessions.
   - `GameQuestionService`: Adaptive item selection filtered by language, level, skill, topic, and difficulty.
   - `GameScoringService`: Server-authoritative scoring, time bonuses, partial credit, and streak bonuses.
   - `GameProgressService`: Error tracking, weak-skill detection, SRS review queue triggers.
   - `GameRecommendationService`: Personalized game suggestions driven by performance metrics.
   - `GameRewardService`: Anti-cheat XP calculation, personal records, and achievement unlocking.
   - `GameAnalyticsService`: Granular game telemetry feeding Curriculum Intelligence.
2. **Database Migration (`005_gamezone_universal_engine.sql`):**
   - `game_definitions`, `game_templates`, `game_configurations`
   - `game_sessions`, `game_session_questions`, `game_answers`, `game_results`
   - `game_skill_signals`, `game_daily_challenges`, `game_challenge_assignments`
   - `game_reward_rules`, `game_achievement_rules`
3. **First-Wave Games Implementation:**
   - **Game 01 – Word Master (`/gamezone/games/word-master`)**: Vocabulary recognition, articles, plurals, Pinyin tones, audio matching.
   - **Game 02 – Sentence Builder (`/gamezone/games/sentence-builder`)**: German V2 position, Akkusativ/Dativ word order, Chinese 把/被 sentence construction with multiple valid solutions.
   - **Game 03 – Listening Detective (`/gamezone/games/listening-detective`)**: Native audio comprehension, replay limits, variable playback speed (0.75x–1.5x), transcript concealment rules.
   - **Game 04 & 05 Templates (Beta)**: Grammar Boss (`/gamezone/games/grammar-boss`) and Hanzi & Tone Master (`/gamezone/games/hanzi-tone-master`).
4. **Student Navigation & Dashboards:**
   - `/gamezone` (Main Lobby)
   - `/gamezone/games` (Game Catalog)
   - `/gamezone/history` (Student Play History)
   - `/gamezone/leaderboard` (Optional privacy-preserving ranking)
   - `/gamezone/achievements` (Earned badges & milestones)
   - `/gamezone/daily-challenges` (Daily task generator)
5. **Admin GameZone CMS (`/admin/gamezone/*`):**
   - Game activation/deactivation, difficulty configuration, reward rule authoring, and analytics dashboard.

---

### 2.2. Domain B: Commercial Payment & Subscription Gateway
The current implementation in [`src/components/subscription/UpgradeModal.tsx`](file:///Users/admin/Documents/CHmany/src/components/subscription/UpgradeModal.tsx) immediately sets `isPremium = true` when clicking "Kích hoạt tức thì".

#### Gaps to Close:
1. **Server-Authoritative Payment Engine:**
   - Integration with a popular Vietnamese payment provider: **PayOS** (VietQR automatic webhook verification) or **VNPay / MoMo**.
   - Server-side order generation with UUID, amount, description, and cryptographic checksum.
2. **Webhook & Verification Handler (`/api/payment/webhook`):**
   - Cryptographic signature validation (HMAC SHA256).
   - Idempotency guard: prevent duplicate callbacks from awarding double subscription periods.
   - Transaction status tracking: `pending` -> `completed` / `failed` / `cancelled`.
3. **Database Tables (`subscription_orders`, `payment_transactions`):**
   - Record order creation, bank transaction reference, amount in VND, webhook payload, and expiration timestamp.
4. **Client-Side Entitlement Lockdown:**
   - Remove instant self-upgrade bypass in production mode.
   - Display real QR code generated from payment provider with automated polling or SSE for payment confirmation.

---

### 2.3. Domain C: Authentication & Access Control Security

#### Identified Vulnerability in `src/middleware.ts`:
Lines 26-35 inspect incoming headers and cookies without cryptographic validation:
```typescript
const isAdmin =
  roleHeader === "admin" ||
  roleHeader === "super_admin" ||
  roleCookie === "admin" ||
  roleCookie === "super_admin" || ...
```
- **Risk:** An attacker can send `curl -H "x-user-role: admin"` or set document cookie `auth-role=admin` to gain unauthorized access to `/api/admin/*` endpoints.
- **Fix Required:** Enforce Supabase JWT signature validation in `src/middleware.ts` using `@supabase/ssr` with secret verification. In development/testing environments, restrict header-based overrides exclusively to `NODE_ENV !== "production"` or authenticated internal tokens.

---

### 2.4. Domain D: Vietnamese Legal Compliance & Privacy (Decree 13/2023/NĐ-CP)
Current Privacy and Terms pages (`/privacy`, `/terms`) are brief placeholders.

#### Gaps to Close:
1. **Personal Data Processing Notice (Thông Báo Xử Lý Dữ Liệu Cá Nhân):**
   - Explicit declaration of data categories collected, processing purposes, retention periods, and third-party data sharing (AI APIs, storage).
2. **Consent Management & Timestamping:**
   - Explicit opt-in checkbox during registration: *"Tôi đồng ý với Điều Khoản Dịch Vụ và Quy Chế Xử Lý Dữ Liệu Cá Nhân"*.
   - Store consent version and ISO timestamp in user profile.
3. **Data Subject Rights Workflows (Quyền Của Chủ Thể Dữ Liệu):**
   - Self-service data export (Download personal study records and exam attempts).
   - Audio recording deletion toggle (Instant purging of student speech recordings).
   - Account deletion request form with 30-day grace period.
4. **Commercial Terms & Policies:**
   - Transparent Subscription & Auto-Renewal Terms.
   - Refund & Cancellation Policy (Chính sách hoàn tiền và hủy gói cước theo luật bảo vệ quyền lợi người tiêu dùng Việt Nam).
   - Clear educational disclaimer: ChMany mock examinations are independent practice tests and do not replace official Goethe-Institut, telc GmbH, or CLEC certification.

---

### 2.5. Domain E: Customer Support & Operational Feedback Loop

#### Gaps to Close:
1. **Learner Feedback & Issue Reporting:**
   - In-app widget on lesson, exercise, and exam pages: *"Báo lỗi câu hỏi / Báo lỗi âm thanh"*.
   - Collects Question ID, Lesson ID, error category (`typo`, `audio_broken`, `wrong_answer`, `technical`), and student comment.
2. **Admin Support & Issue Tracker (`/admin/support`):**
   - List incoming tickets with filtering by language, level, and category.
   - Workflow statuses: `open`, `investigating`, `resolved`, `rejected`.
   - Direct link to edit the flagged question in the Question Bank or Lesson editor.

---

### 2.6. Domain F: Database & Infrastructure Productionization

#### Gaps to Close:
1. **Supabase PostgreSQL Production Instance:**
   - Deploy migrations `001` through `005` to a live PostgreSQL database.
   - Enable RLS policies and verify with standard user tokens.
   - Configure Supabase Storage buckets: `chmany-audio` (public read, authenticated write) and `chmany-user-recordings` (private, owner-only read).
2. **Transactional Email Service:**
   - Integrate **Resend** or **SendGrid** with verified custom domain `mail.chmany.edu.vn`.
   - Branded Vietnamese HTML templates for account verification, password reset, and weekly study summaries.
3. **Brand Consistency Sweep:**
   - Replace all remaining `LinguaLab` / `lingualab.edu.vn` occurrences with `ChMany` / `chmany.edu.vn`.

---

## 3. Production Readiness Blockers Summary

```mermaid
flowchart TD
    subgraph Blocker["Critical Production Blockers"]
        B1["1. GameZone Ecosystem (Not Implemented)"]
        B2["2. Payment Gateway (Simulated / No Webhook)"]
        B3["3. Security: Middleware Role Spoofing Risk"]
        B4["4. Legal: Decree 13/2023/ND-CP Privacy Gaps"]
        B5["5. Database: Live Supabase Postgres Not Connected"]
    end

    subgraph Solution["Remediation Plan"]
        S1["Universal Game Engine + 3 Launch Games"]
        S2["PayOS / VietQR Integration + Server Webhook"]
        S3["JWT Validation + Environment Separation"]
        S4["Decree 13 Notices, Consent & Account Deletion"]
        S5["Migration Deployment & DB Repository Bridge"]
    end

    B1 --> S1
    B2 --> S2
    B3 --> S3
    B4 --> S4
    B5 --> S5
```

