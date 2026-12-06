# Final Report — Working Draft (Week 11 Preparation, NOT FINAL)

**Course:** SENG 383 — Software Project III, Fall 2026  
**Team:** Hexagon — Samet Coşkun, Derman Dilara Arslan, Emre Güven  
**Project:** AI-Assisted Child Development Platform  
**Version:** Week 11 report structure, prepared 2026-12-06  
**Final report delivery:** Week 12 (assignment: Sunday 2026-12-20, 23:59), subject to instructor's current directions.

> **Evidence policy:** This file contains a genuine outline, not invented metrics, meeting attendance, individual contributions, live demo results or v1.0 release evidence. Replace all CHECK/TO-FILL items with observed results before claiming final submission.

## 1. Executive summary

The project is a synthetic-data-only web application to coordinate child development events, tasks, specialist observations and documents for parents, linked specialists and children. It supports role-aware weekly AI summaries as advisory text. The earlier v0.1 and v0.2 releases are published; v1.0 has **not been released** at the time of this draft.

**Final outcome and release link:** TO-FILL after Week 12 acceptance.

## 2. Problem, users, requirements and scope

- Problem: scattered schedules, tasks and records across parents and specialists.
- Parent: manages registered specialist links, tasks, schedule and records.
- Specialist: only accesses children for whom an active link exists.
- Child: own tasks/schedule, task completion, no access to sensitive M5/M6/M8 records.
- Required modules: M1 login/roles, M2 specialist links, M3 weekly schedule, M4 tasks, M5 observations, M6 documents, M7 statistics, M8 role-specific AI summaries.
- Constraints: React/Vite, Node/Express, SQLite, JWT; Jest/Supertest, Vitest, Playwright, GitHub Actions; no real child data or cloud deployment.
- Detailed acceptance criteria: [SRS](SRS.md).

## 3. Architecture and design

Describe real architecture and trust boundaries based on [SDD](SDD.md):
1. React client requests authenticated REST endpoints.
2. Express verifies JWT and child/role authorization.
3. SQLite holds synthetic data and records.
4. Backend-only AI adapter uses deterministic mock in CI or Gemini with a private key in live mode.
5. Explain read/write permissions for parent, linked specialist, child and unlinked specialist.

**Architecture figure / evidence:** TO-FILL from actual SDD; no invented diagram.

## 4. Implementation and release history

| Release | Evidence | Required modules |
|---|---|---|
| v0.0 | https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.0 | Walking skeleton |
| v0.1 | https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.1 | M1–M4 |
| v0.2 | https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.2 | M1–M8 |
| v1.0 | **PENDING** | Final tested release |

**Individual contributions:** TO-FILL with verified PRs/commits and all three members' actual work. Jira ownership is not automatically proof of who coded which file.

## 5. Testing and quality

- Backend Jest/Supertest and frontend Vitest run in CI.
- Browser E2E checks run with Playwright on synthetic seed data.
- v0.2 baseline branch coverage gate is 40% (Jest configuration).
- **Final measured global branch coverage:** TO-FILL after >=60% is obtained and displayed in a report.
- **M1–M8 independent final Playwright results:** TO-FILL from passing CI run; record failing tests and repairs honestly.
- **Clean install on a fresh checkout:** TO-FILL with actual environment and run result.
- **Known limitations and usability issues:** TO-FILL with real findings.

## 6. Gemini AI and responsible development

The AI only summarizes authorized synthetic records for the appropriate reader. The backend uses role-specific system prompts and a deterministic mock provider for reproducible tests; Gemini is the selected live provider. The AI must not diagnose, prescribe or make decisions.

A member reported a successful live synthetic-data Gemini response in Week 10. Never reproduce API keys or private credentials in the report. Previously exposed keys should be revoked/rotated before final acceptance.

### Required declaration of AI assistance

**Draft declaration to verify with each developer:** AI assistants were used to help draft code, tests and documentation. All outputs were subject to human review, changes in GitHub pull requests, and automated testing. **TO-FILL:** specify the actual tools, tasks, human validation, limitations, and corrections for each member; do not infer others' usage or claim reviews that did not occur.

## 7. Project management and sprint progress

- Jira board: https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog
- PMP plan, progress and retrospective: [PMP.md](PMP.md)
- Planned internal PR review and CI; external SENG 440 test-team meetings were cancelled by course update.
- Show actual tickets, dates and board screenshots from the final week. **TO-FILL:** Week 11 screenshot and final sprint screenshot, actual sprint outcomes.

## 8. Challenges, changes and lessons learned

- GitHub Models retirement prompted migration to Gemini; keep mock isolation for CI.
- ZIP-based vs Git-based installation caused local update confusion; document clean setup steps.
- **TO-FILL:** evidence-backed technical failures, security/testing fixes, scheduling deviations, and lessons acknowledged by each team member.

## 9. Final demo and hand-in checklist

- [ ] Final PR reviewed and merged, CI green.
- [ ] Actual measured >=60% global branch coverage.
- [ ] Independent passing E2E for M1, M2, M3, M4, M5, M6, M7 and M8.
- [ ] v1.0 tag and published release on approved main.
- [ ] Final PMP-5 Week 11 screenshot and PMP-6 retrospective evidence.
- [ ] Verified fresh installation from README and synthetic demo accounts.
- [ ] Demo rehearsal / recording or link (follow instructor's confirmed submission instructions).
- [ ] Complete final report with concrete metrics, authentic contribution evidence, AI assistance declaration and no personal secrets.
