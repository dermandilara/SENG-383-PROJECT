# Project Management Plan (PMP)

## PMP-1. Project and Team

**Project in one sentence:** A web platform where parents, specialists and children coordinate developmental schedules, activities and reports with role-based access.

**Jira project key:** SCRUM

**Jira board link:** https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog

### Team and Roles

| Name | Jira / GitHub username | Role |
|---|---|---|
| Samet Coşkun | Jira: sametcoskun / GitHub: sametcoskun | Developer (backend, frontend, design) |
| Derman Dilara Arslan | Jira: Derman Dilara Arslan / GitHub: dermandilara | Developer (frontend, documentation) |
| Emre Güven | Jira: Emre Güven / GitHub: to be verified with Emre | Developer (backend, testing, CI) |

The three developer roles summarize current Jira task assignments. **Course update:** the originally planned external test-team collaboration has been cancelled, as confirmed by the student team. Regular code review and automated testing remain in scope.

## PMP-2. Plan

### Work Packages (Epics)

All eight module epics already exist in Jira. Each has three implementation/test tasks. The **module epic owners** listed below were assigned in Jira on 2026-11-07, matching the agreed task distribution.

| Epic | Jira epic owner | Number of tasks | Planned sprint(s) |
|---|---|---:|---|
| M1 – Login and Roles | Samet | 3 | Sprint 1 (Week 6) |
| M2 – Specialist Links | Emre | 3 | Sprints 2–3 (Weeks 7–8) |
| M3 – Weekly Schedule | Dilara | 3 | Sprints 2–3 (Weeks 7–8) |
| M4 – Assigned Tasks | Samet | 3 | Sprints 2–3 (Weeks 7–8) |
| M5 – Specialist Observations | Emre | 3 | Sprints 4–5 (Weeks 9–10) |
| M6 – Documents | Dilara | 3 | Sprints 4–5 (Weeks 9–10) |
| M7 – Weekly Statistics | Samet | 3 | Sprints 4–5 (Weeks 9–10) |
| M8 – AI Weekly Summaries | Emre | 3 | Sprints 4–5 (Weeks 9–10) |

### Sprint Plan

The Jira board has one sprint per academic week, which is more detailed than the PMP template's four illustrative release stages.

| Sprint | Weeks (2026) | Sprint goal | Ends with |
|---|---|---|---|
| Sprint 0 | Week 5, Oct 26–Nov 1 | Setup, planning, walking skeleton | v0.0 |
| Sprint 1 | Week 6, Nov 2–8 | SRS, SDD, M1 login foundation | SRS/SDD |
| Sprint 2 | Week 7, Nov 9–15 | Develop M2–M4; PMP-3 | PMP-3 |
| Sprint 3 | Week 8, Nov 16–22 | Verify M1–M4 | v0.1 |
| Sprint 4 | Week 9, Nov 23–29 | Build M5–M8; PMP-4 | PMP-4 and peer review |
| Sprint 5 | Week 10, Nov 30–Dec 6 | Verify M1–M8; branch coverage >=40% | v0.2 |
| Sprint 6 | Week 11, Dec 7–13 | Final preparation; PMP-5 | PMP-5 |
| Sprint 7 | Week 12, Dec 14–20 | Final testing; retrospective | v1.0 and PMP-6 |
| Sprint 8 | Week 13, Dec 21–27 | Final demo | Presentation |

**Scheduling note:** The course assignment and newer PMP/SRS/SDD templates show different intermediate week labels. This plan follows the main assignment's release calendar, assuming Week 5 is Oct 26–Nov 1, 2026. Confirm any updated deadline with the instructor.

## PMP-3. Progress Review: Mid-term (v0.1)

**Week 7 progress reviewed:** 2026-11-07. **Final v0.1 checkpoint:** Week 8 / Week 9.

**Jira board screenshot:** A genuine authenticated Jira board screenshot must be saved to `docs/img/jira-midterm.png` during the Week 8/9 review. The board is at https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog. No screenshot is claimed or fabricated yet.

### Actual progress (updated 2026-11-07)

| Epic | Planned for this point | Status (as checked on 2026-11-07) |
|---|---|---|
| PMP-1 | Project/team/Jira setup and v0.0 skeleton | SCRUM-20, 21, 22 and parent epic SCRUM-5 Done |
| PMP-2 | Sprint plan, SRS/SDD and CI | Sprint plan, SRS/SDD and basic CI merged; epic owner assignments updated in Jira |
| M1 | Login, JWT and role-aware UI by v0.1 | Initial implementation and automated tests merged into main; Week 8 acceptance pending |
| M2 | Parent links/unlinks specialist; API enforces revocation | Initial API/UI and revocation tests merged into main; Week 8 acceptance pending |
| M3 | Create/list selected-week events | Initial API/UI merged into main; week-filter tests and Week 8 acceptance pending |
| M4 | Assign tasks, child completes, assigner sees status | Initial API/UI and workflow tests merged into main; Week 8 acceptance pending |

### Evidence

- v0.0 walking skeleton released: https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.0
- PR #1: React/Express/SQLite and initial docs, reviewed and merged.
- PR #2: Playwright browser-to-database test, reviewed and merged.
- PR #3: Complete SRS, SDD and Week 7 PMP-3 draft, reviewed and merged.
- PR #4: M1 login and role checks, merged with backend/frontend and browser CI passing.
- PR #5: M2–M4 API, UI and integration/E2E tests, reviewed and merged.
- PR #6: Final Week 7 week-filter regression test and document corrections, reviewed and merged. Three CI jobs passed.
- Jira holds the 14 required epics and assigned sprint tasks.
- The v0.0 `demo_tasks` is **not** the required authenticated M4 module. Current `main` now also includes distinct protected M1–M4 functionality, but has **not** been released as `v0.1`.

**Changes to the plan:** Detailed SRS and SDD were added before the first full M1–M4 implementation. The original plan was accelerated to get an initial M1–M4 candidate into `main` before Week 8. Next, the developers must verify the critical flows through automated tests and review, then tag `v0.1` only after acceptance.

**Updated course instruction:** The originally planned external external test-team collaboration and its meeting-note requirement were cancelled. No external test-team meeting evidence is expected. The team's normal sprint reviews, GitHub code reviews, Jira updates and automated test evidence are still required.

**Week 7 hand-in status:** PMP-3 initial progress review is complete in writing; GitHub PR #3 merged. The detailed **mid-term evidence screenshot** remains explicitly scheduled for the Week 8/9 checkpoint in the workflow guide, so it is not represented as already captured. Update the table and attach the real screenshot then. The team should follow the newer course cancellation of external test meetings.

## PMP-4. Progress Review: v0.2 (verified 2026-11-28)

**Release:** [v0.2](https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.2) was published 2026-11-28. PR [#9](https://github.com/dermandilara/SENG-383-PROJECT/pull/9) was approved by Derman Dilara Arslan and merged into `main` at commit `ef646c49ad8a133b319e067a5f6810ddf9b7b99a`.

**CI:** The merged main commit passed backend Jest/Supertest, frontend Vitest, production build and Playwright Chromium E2E. Backend Jest enforces >=40% global branch coverage. The SRS critical flows have separate browser tests: login/roles, specialist link/unlink and parent-assigned/child-completed tasks.

**Board evidence:** A real Jira Sprint 4/Sprint 5 screenshot was captured and supplied by a team member on 2026-11-28. The authentic Week 9/10 screenshot is stored in the repository as `docs/img/jira-v02.png`; do not fabricate a screenshot. The captured board displayed SCRUM-28 and SCRUM-52 as To Do and Sprint 5 with no assigned tasks at that moment.

| Module | Verified progress |
|---|---|
| M1–M4 | Previously released as v0.1; included in v0.2 |
| M5 | Specialist dated observations / edited marker merged and tested |
| M6 | Protected PDF/image upload, list, view and download merged and tested |
| M7 | Monday–Sunday task completion overall and per-area merged and tested |
| M8 | Role-aware AI summary and feedback, mock mode and optional provider adapter merged and tested; live Gemini response subsequently verified by the team (synthetic data) |
| v0.2 | Published, CI successful, reviewed PR merged |

**M7 calculation rule:** Include tasks due from selected Monday inclusive to next Monday exclusive, report completion counts and percentage (2 decimal places) overall and per development area; no-task week returns 0% with explicit empty message.

**Resolved since the snapshot:** The screenshot was committed to docs/img; the team reported a successful synthetic-only live Gemini response, and PR #11 merged with CI passing. Previously exposed Gemini credentials must be revoked/rotated. Do not put provider tokens into GitHub source or public documents.

**Process deviations:** Week 10 code was reviewed in one consolidated PR. External SENG 440 meetings were cancelled by course update; internal review and automated tests were retained.

## PMP-5. Progress Review: Final Preparation (Week 11, December 7–13, 2026)

**Status:** Week 11 preparation draft started on **2026-12-06**; Jira M1–M4 epic reconciliation performed in the same planning session (ahead of the planned week). This is a **progress review and readiness plan**, **not** a claim that v1.0, final acceptance, the final report, or the instructor demo already happened. The course's main assignment requires PMP section 5 in Week 11 and final v1.0/report/60% branch coverage/M1–M8 E2E/PMP-6 in Week 12. The workflow guide refers to PMP-5 as a final evaluation review; this section is a Week 11 baseline to be updated with actual Week 11 evidence. The main assignment takes precedence where timelines differ.

### Evidence-based progress snapshot (2026-12-06)

| Scope | Expected by end of Week 11 | Current observed status / remaining work |
|---|---|---|
| M1 – Login and roles | Functional and under regression review | Backend/frontend and CI implemented; related Jira tasks SCRUM-31–33 and epic SCRUM-11 Done after Week 11 board reconciliation |
| M2 – Specialist links | Functional; revoked access validated | API and E2E flow merged; tasks SCRUM-34–36 and epic SCRUM-12 Done after board reconciliation |
| M3 – Weekly schedule | Working weekly event calendar | Event and calendar browser flow merged; tasks SCRUM-37–39, SCRUM-55 and epic SCRUM-13 Done after board reconciliation |
| M4 – Tasks | Assignment and child completion | Parent-to-child E2E flow merged; tasks SCRUM-40–42 and epic SCRUM-14 Done after board reconciliation |
| M5 – Specialist observations | Dated entries, edit marker, visibility | Jira epic SCRUM-15 Done; browser test combines entry and mock summary; separate final E2E acceptance needed |
| M6 – Documents | PDF/image upload, list, view/download | Jira epic SCRUM-16 Done; backend test coverage exists; **dedicated Playwright E2E test not yet present** |
| M7 – Statistics | Selected-week totals and per-area | Jira epic SCRUM-17 Done; backend tests exist; **dedicated Playwright E2E test not yet present** |
| M8 – AI weekly summaries | Role prompts, source records and mock for CI, real provider | Gemini adapter PR #11 approved and merged; backend mock HTTP tests pass; user reported successful synthetic-only live Gemini response; Jira SCRUM-18 and SCRUM-52 Done. Final separate parent/specialist browser verification is still planned |
| Release | Keep v0.2 demonstrable; plan v1.0 | [v0.2 release published](https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.2); **v1.0 not released** |
| Quality | Preserve working CI; plan >=60% branch coverage | Main [Actions](https://github.com/dermandilara/SENG-383-PROJECT/actions) successful; Jest currently **enforces 40%**, not yet 60%; no verified measured 60% claim |
| Documentation | Draft PMP-5, final report structure, rehearsal | Week 11 docs prepared for review; final report/demo are **not yet delivered** |

### Jira board evidence

- **Board:** https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog
- **Week 11 authentic screenshot:** not captured during Week 11 (December 7–13). Unmodified Week 12 screenshots of the authenticated Jira board were captured on 2026-12-20 instead; see [Final release evidence](#final-release-evidence-week-12-december-1420-2026).
- **Previous v0.2 screenshot:** `docs/img/jira-v02.png` exists in main, and is historical Week 9/10 evidence only.

### Scope, schedule and plan adjustments

1. **Original plan:** Sprint 6 / Week 11, December 7–13, 2026: finalize planning and PMP-5; Sprint 7 / Week 12, December 14–20: v1.0, report, >=60% branch coverage, full M1–M8 Playwright coverage and PMP-6; Sprint 8 / Week 13: presentation (group-specific schedule confirmed with instructor).
2. **Technical change:** The team migrated from retired GitHub Models to Gemini, preserving one backend AI adapter and mandatory deterministic mock. A real synthetic-data Gemini response was reported; do not expose the API key in code, issue comments or screenshots. Any previously exposed API key must be revoked/rotated.
3. **Review practices:** Changes require Jira-keyed branches/commits, teammate PR review, CI success and then Jira Done. External SENG 440 meetings were cancelled by a course update communicated by the student team; normal internal collaboration continues.
4. **Remaining risks:** Dedicated M6/M7 E2E scenarios, independent M5/M8 E2E acceptance, 60% branch threshold, final report/AI assistance declaration, clean-install README walkthrough, Week 11 board screenshot, final peer review, and instructor presentation evidence.

### Week 11 interim evidence check (2026-12-11; screenshot still pending)

- GitHub PR #12 and PR #13 were approved by Dilara and merged into main. No active open PRs were found at the start of the 2026-12-11 review; recent main backend, frontend, build and Playwright CI completed successfully.
- Jira **SCRUM-29** is in **Sprint 6 – Final Prep** and remains In Progress; epic **SCRUM-9** remains In Progress. Jira **SCRUM-30** is in **Sprint 7 – Final v1.0** for next week. M1–M8 epics are Done based on the shipped features and recorded work, but final independent M1–M8 end-to-end acceptance is still a Week 12 deliverable.
- The board's legacy **Sprint 0** remains marked active, even though its dates have passed, while Sprint 6 is still classified as future. This is a **workflow administration discrepancy**, not evidence that the Week 11 sprint was actually started. Do not close/start past sprints or assert meetings without confirming with the team.
- A [local run and eight-module walkthrough](LOCAL_DEMO_GUIDE.md) was prepared for the team. **Actual fresh-computer execution and classroom rehearsal must be verified by a teammate**, not presumed from CI.
- Genuine Sprint 6 screenshot and a factual end-of-week review summary are still pending. No screenshot is simulated or recycled.

### Review and week-end acceptance

- **PMP-5 initial draft review:** PR [#12](https://github.com/dermandilara/SENG-383-PROJECT/pull/12) was approved by Dilara and merged into `main` on **2026-12-06**; backend/frontend/Playwright workflows succeeded. The draft is reviewed and merged, but the actual Week 11 screenshot and end-of-week evidence remain pending.
- **Week 11 board screenshot:** pending authentic capture.
- **Sprint review outcomes:** fill with real observations at end of Week 11; no invented meeting or peer-review notes.
- **Preparation checklist:** [Week 11 final readiness plan](WEEK11_FINAL_PREP.md).
- **Final report:** [FINAL_REPORT.md](FINAL_REPORT.md) (renamed from the Week 11 working draft and completed with measured Week 12 data).

## Final release evidence (Week 12, December 14–20, 2026)

Recorded 2026-12-20 on branch `SCRUM-29-week12-v1-final` (Jira SCRUM-29), prepared by Emre Güven.

| Week 12 deliverable | Status on 2026-12-20 | Evidence |
|---|---|---|
| Playwright E2E for every module M1–M8 | Done locally: 19 tests in 9 specs, all passing on a fresh and a reused database | `e2e/m1-…` to `e2e/m8-…spec.cjs` |
| Measured branch coverage ≥60% | Backend 93.06%, frontend 92.18%; both suites now fail below 60% | `backend/jest.config.cjs`, `frontend/vite.config.js` |
| v1.0 release | Done: PR #15 approved and merged by Derman Dilara Arslan; tag `v1.0` and GitHub release on `main` (496e438) | [RELEASE_NOTES_v1.0.md](RELEASE_NOTES_v1.0.md), [v1.0 release](https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v1.0) |
| Final report | Done: measured data, members' own statements, AI declarations, lessons and the Windows install check | [FINAL_REPORT.md](FINAL_REPORT.md) |
| PMP-6 retrospective | Done: evidence-based retrospective below with each member's own point | SCRUM-30 (owner: Derman Dilara Arslan) |
| Week 12 Jira screenshot | Done: captured 2026-12-20 from the authenticated Jira board (unmodified) | [All 51 work items Done](img/jira-week12-all-work.jpg), [6 items resolved in Week 12](img/jira-week12-resolved.jpg) |
| v1.0 PR CI result | Done: PR #15 passed backend, frontend, build and browser-e2e; `main` green after merge | GitHub Actions |
| Jira status cleanup | Done 2026-12-20: SCRUM-56 and PMP-3 epic SCRUM-7 moved to Done, four empty template items removed, Sprint 0 closed, all 51 work items Done | Jira SCRUM board |

**Week 12 Jira screenshots (2026-12-20, unmodified):** every SCRUM work item is Done, and six items were resolved in Week 12 (`resolved >= 2026-12-14`). The board view itself is empty because no sprint is active after Sprint 0 was closed, so the "All work" search is used.

![All SCRUM work items Done on 2026-12-20](img/jira-week12-all-work.jpg)

![SCRUM work items resolved in Week 12](img/jira-week12-resolved.jpg)

**Deviation:** Sprint 7 (Dec 14–20) work was concentrated on the last day of the sprint. SCRUM-56 (In Review since Nov 14) and PMP-3 epic SCRUM-7 (In Progress although its only task was Done) were only cleaned up in Jira on 2026-12-20.

## PMP-6. Retrospective

> **Prepared 2026-12-20 from Jira and GitHub data.** Each point in the first two lists is a fact that can be checked on the board or in the repository; each member added their own point under "Team additions". No meeting is claimed here.

### What worked well in using Jira

- **Traceability between Jira and Git:** 57 of 61 non-merge commits and every feature branch start with a Jira key, so each merged PR can be traced to its task (e.g. SCRUM-43–54 → PR #9).
- **Clear epic structure:** eight module epics (M1–M8) and six PMP epics, each module split into implement / build UI / test tasks with one owner, gave an even assignment (13 / 12 / 12 tasks).
- **Done means merged:** tasks were generally moved to Done on the day their PR was merged (25 Oct, 7 Nov, 14 Nov, 28 Nov), matching the team rule in the README.
- **Review before merge:** 13 of the 15 PRs up to v1.0 had a teammate approval and green CI.

### What we would do differently

- **Run the sprints in Jira.** Sprint 0 stayed "active" from 18 October until 20 December and Sprints 1–8 were never started or completed, so burndown, velocity and sprint reports are empty and the board did not show the current week. Start and close each sprint on its dates.
- **Estimate work.** No story points were entered (0 on every sprint), so capacity and progress could not be measured.
- **Keep the board clean.** Template items ("Görev 1–3", "Alt görev 2.1") were left in Sprint 0 and showed as overdue until they were removed on 20 December; delete them during setup.
- **Spread the commits.** Almost all code was committed from one account (58 of 61 non-merge commits). Even when work is shared, each member should commit and open PRs for their own tasks so contributions are visible.
- **Write E2E tests with each module.** Dedicated browser tests for M5–M8 arrived only in v1.0, and that is when the calendar time-zone bug was found.
- **Never merge without review.** PR #4 and PR #14 were merged with no recorded approval, and PR #16 and PR #17 (final documentation) only had verbal approval.

### Team additions

Each member's point about Jira, related to their own tasks:

- **Samet Coşkun (created the backlog):** Creating the whole backlog up front, with implement, UI and test tasks for every module, made the plan and the Jira keys in our branches clear. I should also have entered story points when creating the items; without them no velocity could be measured.
- **Derman Dilara Arslan (Jira setup, SCRUM-20; repository owner):** The trial items created on the first day of the Jira setup ("Görev 1–3", "Alt görev 2.1") stayed in Sprint 0 and showed as overdue until December; they should be deleted during setup. As the repository owner I would also turn on branch protection for `main`, because PR #4 and PR #14 were merged without an approval.
- **Emre Güven (backlog and sprint planning, SCRUM-23; GitHub–Jira link, SCRUM-21):** I planned Sprints 1–8 with dates in Jira, but they were never started, so the board never showed the current week and the burndown reports stayed empty. Planning is not enough: each sprint has to be started and closed on its dates. Connecting GitHub to Jira worked well together with Jira keys in branch and commit names.


**Provider note (2026-11-28):** GitHub Models was retired 2026-07-30. SCRUM-52 Gemini migration was reviewed and merged as PR #11; the team subsequently reported a real Gemini response using synthetic input. CI mock tests are separate from this live evidence. Any shared API key must be revoked/rotated. See README's local verification command.
