# Week 11 — PMP-5 and Final Release Readiness (December 7–13, 2026)

**Team:** Hexagon. **Owner of Jira SCRUM-29:** Samet Coşkun.  
**Status (prepared December 6; PR #12 merged that day):** initial Week 11 documentation and plan reviewed. Actual Week 11 screenshot and week-end observations remain outstanding; this file is not evidence those steps happened.  
**Authoritative source:** SENG 383 Term Project Assignment, deliverables table and section 6. Where the Project Workflow Guide uses a different intermediate timeline, follow the assignment.

## Deliverable boundaries

- **Week 11, Sunday December 13, 23:59:** update and push **PMP section 5** under `docs/PMP.md` through a reviewed PR. Include a **genuine Week 11 Jira board screenshot**, actual progress of M1–M8, deviations and risks, and align Jira with GitHub.
- **Week 12, Sunday December 20, 23:59:** **v1.0 release**, final report (with AI-assisted coding declaration), **measured global branch coverage >=60%**, **Playwright E2E test for every M1–M8**, **PMP-6 retrospective**, and final peer review. The assignment also places a Group 2 presentation/demo in Week 12 and Group 1 in Week 13; verify your assigned group.
- **Submission channel:** source, documents and releases go to the team GitHub repository (not a new Week 11 WebOnline upload). The workflow guide separately mentions the final report/demo video link on WebOnline during final evaluation; verify the current assignment page before uploading.
- **Cancelled:** separate SENG 440 team meetings; continue ordinary internal reviews and CI. Do not fabricate external meeting notes.

## Week 11 action plan (only tick with actual evidence)

- [x] Verified SCRUM-29 (assigned to Samet, In Progress) appears in Sprint 6 (Dec 7–13), and SCRUM-30 (assigned to Dilara) appears in Sprint 7 (Dec 14–20). **Administrative discrepancy:** Jira still marks legacy Sprint 0 active and Sprint 6 future; actual Sprint 6 start/closure must be coordinated with the team, not assumed.
- [ ] Capture a genuine **current Week 11 screenshot** from the authenticated Jira board while Sprint 6 and related ticket statuses are visible; commit to `docs/img/jira-week11.png` and link it in PMP-5. Never recycle the Week 10 screenshot as new evidence.
- [x] Reconciled M1–M4 epics to Done in Jira on 2026-12-06 based on completed child tasks and shipped v0.1/v0.2. **Still pending:** independent evidence for PMP-3 and SCRUM-56; do not assert an instructor checkpoint passed without proof.
- [x] PMP-5 preparation [PR #12](https://github.com/dermandilara/SENG-383-PROJECT/pull/12) approved by Dilara and merged on 2026-12-06 with backend/frontend/Playwright CI passing. **Still pending:** actual Week 11 review observations and screenshot; mark SCRUM-29 and PMP-5 Done only after final evidence and accepted follow-up merge.
- [ ] Run the prepared [clean-install Windows commands and troubleshoot guide](LOCAL_DEMO_GUIDE.md) on a fresh ZIP/clone with Node 20+; local execution has not been confirmed in this review. On Windows use `npm.cmd` when needed and synthetic demo accounts only.
- [x] Prepared [M1–M8 local demonstration guide](LOCAL_DEMO_GUIDE.md) and shared a printable Turkish PDF. **Not yet verified:** running all eight modules on a clean teammate computer; mark rehearsal passes only after observing them.
- [x] Created [final report working draft](FINAL_REPORT_DRAFT.md) with architecture, testing, limitations, contributions and AI-assistance declaration placeholders. **Still pending:** verified actual metrics, individual contributions, final results and approval for Week 12; this draft is not the completed final report.
- [ ] Revoke/rotate the previously exposed Gemini API key. Store any new key in a backend-only local environment; do not include it in screen captures, GitHub, Jira or the report.

## Current verification matrix and Week 12 E2E gap

| Module | Existing evidence | Next Week 12 action |
|---|---|---|
| M1 | `e2e/week10.spec.cjs`: role-specific login / child screens | Keep independent M1 test passing |
| M2 | `e2e/week10.spec.cjs`: link and unlink; API checks in unit/API suites | Ensure unlinked API access explicitly rejected in final E2E |
| M3 | `e2e/m1-m4.spec.cjs`: seven-day weekly schedule and specialist event | Keep as independent M3 flow |
| M4 | `e2e/week10.spec.cjs`: parent assigns, child marks done | Keep as independent M4 flow |
| M5 | `e2e/week10.spec.cjs`: specialist adds observation, but combined with M8 summary | Add distinct M5 E2E for edit marker and child exclusion |
| M6 | Backend tests cover protected file upload and download | **Add independent Playwright upload/list/preview/download and child exclusion** |
| M7 | Backend tests cover statistics calculations | **Add independent Playwright selected-week overall/by-area percentages** |
| M8 | `e2e/week10.spec.cjs`: specialist sourced summary in mock mode; separate Gemini provider tests | **Add independent parent/specialist M8 E2E** with visible AI-generated label/source links/feedback; keep live API out of CI |

**Coverage:** `backend/jest.config.cjs` currently requires 40% **global branch** coverage. This verifies the Week 10 gate only. Measure actual numbers from `npm test` and build new regression tests until >=60%, then update Jest's threshold to 60 and check CI. Do not change threshold without reaching it.

## Review notes and follow-up evidence

- Actual GitHub v0.2: https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.2
- GitHub Actions: https://github.com/dermandilara/SENG-383-PROJECT/actions
- Jira board: https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog
- PMP-5 final screenshot: **pending**, expected `docs/img/jira-week11.png`. Interim Jira and CI status was recorded in PMP-5 on 2026-12-11; final screenshot and team-confirmed week-end outcomes remain outstanding.
- Week 11 checkpoint summary and participant-verified retrospective observations: **pending review**. Record only what actually happened.

## Week 12 demo sequence (rehearsal only)

1. Start fresh backend/frontend, verify `/api/health`, and log in as synthetic parent (M1).
2. Parent links then unlinks a registered specialist; show revoked access is denied (M2).
3. Create an event and show correct Monday–Sunday view (M3).
4. Parent assigns task; child completes it; assigner views status (M4).
5. Linked specialist adds and edits dated observation; child has no access (M5).
6. Upload/view/download synthetic PDF or image; verify child cannot access (M6).
7. Select known week and compare overall/by-area completed counts (M7).
8. Generate parent and specialist mock summaries with clear AI label, source links and feedback; optionally demonstrate **live Gemini only with a safe, private server key**, not a secret shown on screen (M8).
9. Show v1.0 release, coverage report >=60%, M1–M8 E2E checks, final report and retrospective **after they actually exist**.
