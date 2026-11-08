# User experience audit

| Vấn đề | Route | Evidence | Mức độ | Trạng thái/fix |
|---|---|---|---|---|
| Deep link framework/language sai | `/learn/chinese?track=tocfl`, language switch | Production selected HSK on TOCFL query; local candidate now selects TOCFL and switches German to `/learn/german?lang=de` | P1 | Local browser passed; production not redeployed |
| Loading course có thể treo | `/courses/[courseId]` | Correct HSK ID rendered 4 lesson links; invalid ID reached not-found | P1 | Local path checked; staging/production candidate untested |
| Content counts ít | Learning paths/course detail | Priority courses show 4 lessons and LIMITED state | P1 | Status clarified; curriculum still incomplete |
| Analytics hiển thị chỉ số mẫu | `/analytics` | Local candidate before fix showed fixed 85/90/78/80 and sample weakness advice | P1 | Removed; now empty state with no results; unit test passes |
| Upsell CTA không phù hợp | navbar/course/exam/vocabulary/profile | Paid plan unavailable; local CTA now disabled or states unavailable; pricing inspected in browser | P1 | Local candidate updated; full responsive copy review not done |
| Exam/Game buttons disabled | `/exams`, `/gamezone` | UI reports storage unavailable; no actual session/result | P0 | Honest unavailable state retained; workflow not implemented |
| Progress/history empty state | Dashboard/analytics/history | No authenticated DB record available | P1 | Candidate avoids fabricated analytics; protected-route and DB behavior remain unverified |
| Mobile/accessibility matrix | All routes | No full viewport/device matrix in this run | P2 | Not tested |

Existing ChMany identity and layout are preserved. No full redesign was made. Production pages are unchanged; all fixes are in local candidate only.
