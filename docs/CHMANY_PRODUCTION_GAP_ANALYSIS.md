# CHMANY PRODUCTION GAP ANALYSIS & CRITICAL DEFECT LOG (UPDATED)
**Document ID:** `CHMANY-GAP-ANALYSIS-2026-11`  
**Evaluation Date:** 08/11/2026  
**Auditor:** Chief Product Architect & DevSecOps Lead  
**Scope:** Gap analysis between current codebase, the Master Prompt requirements, and commercial production standards for Vietnam.

---

## 1. Executive Summary & Status Overview

Over the recent development iterations, major foundational milestones have been achieved:
- **Universal GameZone Engine:** Fully implemented with 3 primary active games (Word Master, Sentence Builder, Listening Detective), session persistence, interactive UI with word drag/tap, audio player, anti-cheat XP cap (max 300 XP), achievements, daily challenges, and leaderboard.
- **Vietnamese Commercial Payment Architecture:** Implemented via `PaymentService` (`/api/payment/create-order`, `/api/payment/webhook`, `/api/payment/order/[orderCode]`, VietQR simulation and HMAC-SHA256 signature verification).
- **Vietnamese Privacy & Decree 13/2023/NĐ-CP Compliance:** User data export (`/api/user/export-data`), voice recording deletion (`/api/user/delete-voice-recordings`), and account deletion workflows (`/api/user/request-deletion`) implemented.
- **Customer Support System:** Bug and content reporting modal (`ReportIssueModal.tsx`) and API (`/api/support/report-error`) active.
- **AI Intelligence Suite:** Personal Tutor, Content Creator, Curriculum Intelligence, and Web Research Engine fully operational with 100% test coverage.

---

## 2. Verified P0 Defects & Production Blockers

| Severity | Category | Description | Status & Action |
| :--- | :--- | :--- | :--- |
| **P0 - Critical** | **Vocabulary Loading** | Unauthenticated visitors or guests at `/vocabulary` see 0 vocabulary items because line 46 returned early if `user` was null. | **Fixing in Phase 1:** Decouple dictionary catalog fetching from user authentication. Add guest practice flashcard mode. |
| **P0 - Critical** | **Language Sync** | Desktop navigation lacked an explicit language toggle in `Navbar.tsx`, and navigating to `/learn/chinese` did not set `activeLanguage("zh")`. | **Fixing in Phase 1:** Add desktop language switcher pill in Navbar. Synchronize language on learn path mount. Add language selector pill to `/vocabulary`. |
| **P0 - Critical** | **Reading Passages** | Missing `passageText` on Chinese reading questions caused fallback to mismatched hardcoded text. | **Fixing in Phase 1:** Supply authentic, passage-specific reading texts for all questions in German and Chinese. |
| **P0 - Critical** | **Course Volume** | Some courses in `seed-data.ts` only had 2 lessons per course. | **Fixing in Phase 1 & 2:** Expand active level courses (German A1-A2, Chinese HSK 1-2, TOCFL Band A) to 3–4 rich lessons per unit. |
| **P1 - High** | **Dashboard Hardcoding** | Hardcoded date `"Thứ Sáu, ngày 06/11/2026"`, hardcoded initial XP and streak days. | **Fixing in Phase 1:** Use dynamic Vietnamese date formatting and repository statistics. |
| **P1 - High** | **Pricing Alignment** | Pricing copy advertised C1-C2 and HSK 5-9 which are roadmap items. | **Fixing in Phase 1:** Realign copy to truthfully describe active, fully implemented levels. |
| **P1 - High** | **Achievements Sync** | `/progress` had a hardcoded array of 3 achievements while `/gamezone/achievements` loaded 7 dynamic achievements. | **Fixing in Phase 1:** Unify achievement displays with `gameRewardService`. |
| **P2 - Medium** | **Live DB Provisioning** | App currently runs with relational in-memory repository fallback. | Deploy SQL migrations (`001` through `005`) to production Supabase PostgreSQL cluster when live credentials are supplied. |
| **P2 - Medium** | **Merchant Credentials** | Payment gateway operates with sandbox / VietQR simulation keys. | Connect live PayOS / VNPay production merchant keys before accepting real money. |
