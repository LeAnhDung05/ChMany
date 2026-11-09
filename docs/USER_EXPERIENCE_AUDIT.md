# User experience audit

| Vấn đề | Route | Evidence | Mức độ | Trạng thái/fix |
|---|---|---|---|---|
| Deep link framework/language sai | `/learn/chinese?track=tocfl`, language switch | Post-deploy production TOCFL route stayed on Band A; local German switch routes to `/learn/german?lang=de` | P1 | TOCFL production smoke passed; full production language-switch matrix not retested |
| Loading course có thể treo | `/courses/[courseId]` | Correct HSK ID rendered 4 lesson links; invalid ID reached not-found | P1 | Local path checked; staging/production candidate untested |
| Content counts ít | Learning paths/course detail | Priority courses show 4 lessons and LIMITED state | P1 | Status clarified; curriculum still incomplete |
| Analytics hiển thị chỉ số mẫu | `/analytics` | Local candidate before fix showed fixed 85/90/78/80 and sample weakness advice | P1 | Removed; now empty state with no results; unit test passes |
| Upsell CTA không phù hợp | navbar/course/exam/vocabulary/profile | Production pricing says paid plans and online payments unavailable; all public CTA surfaces not re-audited post-deploy | P1 | Pricing production spot-check passed; full responsive copy review not done |
| Exam/Game buttons disabled | `/exams`, `/gamezone` | UI reports storage unavailable; no actual session/result | P0 | Honest unavailable state retained; workflow not implemented |
| Progress/history empty state | Dashboard/analytics/history | No authenticated DB record available | P1 | Candidate avoids fabricated analytics; protected-route and DB behavior remain unverified |
| Mobile/accessibility matrix | All routes | No full viewport/device matrix in this run | P2 | Not tested |

Existing ChMany identity and layout are preserved. No full redesign was made. Candidate code is deployed to production; only selected routes/copy were smoke-tested, and full responsive/accessibility QA remains outstanding.
