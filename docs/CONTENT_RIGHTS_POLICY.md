# CHMANY – EDUCATIONAL CONTENT RIGHTS, INTELLECTUAL PROPERTY & ATTRIBUTION POLICY (2026)

## 1. Core Commitment & Principles

ChMany is committed to absolute compliance with Vietnamese intellectual property laws (Luật Sở hữu trí tuệ), international copyright conventions (Berne Convention, WIPO Copyright Treaty), and open-access licensing frameworks (Creative Commons).

**The Cardinal Rule**: *Public accessibility on the open web does NOT constitute permission to copy, scrape, or republish copyrighted materials.*

All educational materials published on ChMany must be either:
1. **Original pedagogical creations** developed by ChMany linguistic educators and AI synthesis systems.
2. **Properly licensed open educational resources** (CC BY, CC BY-SA, CC0, Public Domain) with complete, permanent attribution.
3. **Statutory fair-use synthesis**: Fact-based conceptual modeling (e.g. standard CEFR Can-Do descriptors, grammatical formulas, official vocabulary headword lists) where explanations, examples, exercises, and translations are 100% newly written in Vietnamese.

---

## 2. Supported Rights Classifications & Permitted Actions

| License Type | Category | Permitted Actions in ChMany | Mandatory Conditions |
|---|---|---|---|
| `public_domain` / `cc0` | Public Domain | Full reproduction, synthesis, adaptation, exercise generation. | Attribute original author/institution if known for pedagogical provenance. |
| `cc_by` | Creative Commons | Full reproduction, translation, adaptation, commercial distribution. | **Mandatory Attribution**: Display author, institution, source URL, and license link. |
| `cc_by_sa` | Creative Commons | Adaptation and derivative work allowed. | Must license derivative lesson components under equivalent CC BY-SA terms or isolate as standalone referenced modules. |
| `cc_by_nc` / `cc_by_nc_sa` | Non-Commercial CC | Permitted for free learner access; cannot be locked exclusively behind paid Pro tier without license clearance. | Prominent non-commercial attribution. |
| `cc_by_nc_nd` / `cc_by_nd` | No-Derivatives CC | Link-only or verbatim quoting of short snippets with attribution. No automated re-writing or paraphrasing. | Link directly to the original institutional page. |
| `all_rights_reserved` | Proprietary / Commercial | **No verbatim reproduction.** Extraction of public facts only (grammar rules, headwords, Can-Do objectives) to synthesize original ChMany exercises. | Store source metadata, title, institution, and canonical URL. Label as "Khảo sát chuẩn học thuật dựa trên [Nguồn]". |
| `permission_required` | Gated / Licensed | Prohibited until formal institutional partnership or written authorization is documented. | Retain in private staging registry only; blocked from public publication. |
| `metadata_and_link_only` | Institutional Exams | Display test format, syllabus duration, score weights, and official external link. Never host leaked or copyrighted exam papers. | Direct learners to official testing body portal (Goethe, CTI, SC-TOP). |
| `unknown` | Unverified | **Strictly blocked from publishing.** Must be audited by a human Content Editor before any material can enter the review queue. | Default state for unverified crawled URLs. |

---

## 3. Ten Mandatory Rules for AI Curriculum Research

1. **Zero Piracy of Copyrighted Textbooks**: Under no circumstances may ChMany crawl, ingest, or reproduce chapters, dialogues, or answer keys from commercial textbooks (e.g., Menschen, Schritte International, Motive, Boya Chinese, HSK Standard Course).
2. **Zero Reproduction of Proprietary Exam Banks**: Official live examination questions (Goethe-Zertifikat, TestDaF, HSK, TOCFL) are protected by examination security and copyright. ChMany only produces original mock and practice items based on public structural specifications.
3. **Strict Paywall & Access Control Respect**: Never bypass login gates, subscription walls, IP blocks, CAPTCHAs, or anti-bot mechanisms. If a source requires authentication or payment, it is blocked from automated ingestion.
4. **No Copying of Protected Audio**: Never rip or host proprietary audio files from foreign language publishers. ChMany utilizes licensed browser speech synthesis (Web Speech API) or recorded native speaker assets.
5. **No Whole-Article Reproduction**: Discovered news articles or literature passages from external media (DW, BBC, People's Daily) must be kept to short excerpts with explicit citations, or replaced with original topical passages.
6. **No Close Paraphrasing**: Machine rewriting or synonym swapping of protected copyrighted texts is strictly prohibited. AI synthesis must produce genuinely original dialogues, contexts, and practice scenarios.
7. **Permanent Attribution & Provenance**: Every AI-generated lesson draft must maintain an immutable provenance trail linking to the original source ID, URL, author, and institution in the database (`content_provenance`).
8. **Compliance with License Conditions**: CC BY-SA and CC BY-NC conditions must be tracked in the Content Management System. Pro upsells must never gate pure CC BY-NC materials.
9. **Persistent Canonical URLs**: Store the exact canonical URL and retrieval timestamp for every discovered and referenced educational source.
10. **Pre-Publication Human Review**: No AI-researched or generated material is ever published automatically. An authorized human administrator or content editor must verify license compliance and pedagogical originality before publication.

---

## 4. Enforcement & Takedown Protocol

- **Automated License Gate**: The `ContentValidator` automatically inspects `contentLicense` and `reusePermission`. Any item marked `unknown`, `prohibited`, or `permission_required` without explicit synthesis clearance will fail validation (`passedChecks: false`) and cannot be approved in CMS.
- **Content Issue Reporting**: Learner-facing reporting tools (`/api/support/report-error`) allow users and rights-holders to flag potential intellectual property concerns.
- **Notice & Takedown Procedure**: Upon receipt of an infringement notification, the affected item can be immediately unpublished or archived with a single click in the Admin CMS, preserving full audit logs and provenance records.

