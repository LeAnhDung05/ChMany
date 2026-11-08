# CHMANY MULTI-PHASE IMPLEMENTATION ROADMAP (2026–2027)
**Document ID:** `CHMANY-ROADMAP-2026-11`  
**Date:** 08/11/2026  
**Author:** Chief Product Officer & Principal Software Architect

---

## 1. Roadmap Overview & Strategic Horizon

The ChMany product evolution is structured into 9 coordinated phases designed to ensure educational efficacy, technical robustness, commercial viability, and legal compliance in the Vietnamese and international markets.

```mermaid
flowchart LR
    P0["Phase 0: Audit & Discovery"] --> P1["Phase 1: P0 Critical Defect Fixes"]
    P1 --> P2["Phase 2: Active Curriculum MVP"]
    P2 --> P3["Phase 3: Robust Exam Engine"]
    P3 --> P4["Phase 4: GameZone Universal Engine"]
    P4 --> P5["Phase 5: AI Intelligence Suite"]
    P5 --> P6["Phase 6: Speech & Writing Lab"]
    P6 --> P7["Phase 7: Commercial & Payments"]
    P7 --> P8["Phase 8: Production Launch"]
```

---

## 2. Detailed Phase Breakdown

### Phase 0: Audit & Discovery (COMPLETED)
- Comprehensive route crawl (54/54 routes returning HTTP 200).
- Static analysis & TypeScript typecheck (0 errors).
- Vitest suite execution (150/150 passing).
- Verification of 10 preliminary public inspection findings.
- Deliverables: Audit findings, Database audit, Content audit, Security audit, Production gap analysis.

### Phase 1: Critical Defect Fixes (CURRENT / P0)
- **Vocabulary Empty State Fix:** Remove `if (!user) return;` block preventing unauthenticated visitors and guests from browsing the dictionary. Implement guest flashcard practice session.
- **Language Synchronization:** Add desktop language switcher pill in `Navbar.tsx`. Automatically synchronize active language when visiting `/learn/german` and `/learn/chinese`.
- **Reading Passages & Question Bank:** Eliminate hardcoded generic fallbacks by adding rich, passage-specific reading texts for all questions in German and Chinese.
- **Listening Bank Expansion:** Expand listening exercises with realistic train announcements, clinic visits, and market dialogues.
- **Dynamic Dashboard:** Replace hardcoded dates, XP, and streak counts with live database values.
- **Truthful Pricing:** Realign pricing tier promises to match currently available active levels.

### Phase 2: Educational Curriculum MVP (German A1-A2 & Chinese HSK 1-2, TOCFL Band A)
- Expand course volume to 3–4 lessons per unit, eliminating 2-lesson course limitations.
- Ensure all lessons contain Vietnamese explanations, vocabulary tables, grammar rules, examples, practice questions, and Can-Do completion criteria.
- Keep German (CEFR) and Chinese (HSK/TOCFL) learning paths, progress trackers, and question banks strictly segregated.

### Phase 3: Examination Engine Hardening
- Verify Goethe A1/B1, telc A2/B2, HSK 1/2/3/4, TOCFL Band A/B mock tests.
- Maintain server-authoritative timers, auto-save every 15 seconds, and idempotent submission.
- Ensure correct answer keys and explanations remain inaccessible until submission.

### Phase 4: Universal GameZone Launch
- Integrate Universal Game Engine supporting:
  1. **Word Master:** Vocabulary pairing, article selection (der/die/das), Hanzi-Pinyin matching.
  2. **Sentence Builder:** Interactive drag/tap word ordering supporting valid alternative German syntax (e.g., V2 inversion).
  3. **Listening Detective:** Audio puzzle solving with replay speed controls.
- Anti-cheat XP capping (max 300 XP per session).
- Synchronize game achievements with student progress profile.

### Phase 5: AI Intelligence Ecosystem
- **AI Personal Tutor:** RAG assistant grounded in approved ChMany learning materials.
- **AI Content Creator:** Original lesson drafting with mandatory human-in-the-loop validation before publication.
- **AI Curriculum Intelligence:** Automated matrix coverage calculation and gap detection.
- **AI Learning Research:** Web research connector with provenance and copyright verification.

### Phase 6: Advanced Practice (Speech & Writing Evaluation)
- Interactive shadowing player with native audio comparison.
- Short writing and essay evaluation with AI grammar suggestions and CEFR/HSK rubric grading.
- Speaking evaluation with pronunciation feedback.

### Phase 7: Commercial Operations & Vietnam Market Readiness
- Integrated payment gateway (VNPay/MoMo/PayOS) with HMAC-SHA256 webhook verification.
- Pro subscription entitlements enforced server-side.
- Terms of Service, Privacy Policy, and Refund Policy compliance under Vietnamese Decree 13/2023/NĐ-CP and Law 91/2025/QH15.
- Customer support ticket reporting system (`/api/support/report-error`).

### Phase 8: Final Production Release & Monitoring
- Database migration to production PostgreSQL Supabase cluster.
- Vercel production deployment and CDN caching verification.
- Closed beta pilot with 30–50 students (German and Chinese cohorts).
- Monitoring, error logging, and operational runbook.

