# Final Report — AI-Assisted Child Development Platform

**Course:** SENG 383 — Software Project III, Fall 2026  
**Team:** Hexagon — Samet Coşkun, Derman Dilara Arslan, Emre Güven  
**Version:** v1.0 release candidate, prepared 2026-12-20 (Week 12)  
**Repository:** https://github.com/dermandilara/SENG-383-PROJECT  
**Jira:** https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog

> **Evidence policy.** Every number in this report was measured or read from GitHub/Jira on 2026-12-20. Members' own statements, AI declarations and lessons were supplied by the team members and collected by Emre Güven; nothing in them is inferred beyond what the members reported and what GitHub and Jira show.

## 1. Executive summary

The platform lets parents, linked specialists and children coordinate a child's weekly events, tasks, specialist observations and documents, and gives adults a role-specific weekly AI summary that is clearly labelled and advisory only. All eight required modules (M1–M8) are implemented, released incrementally as v0.0, v0.1 and v0.2, and completed for v1.0 with one independent Playwright end-to-end spec per module, 60% coverage gates in both unit suites, and a calendar time-zone fix.

**Final outcome:** 37 backend tests (93.06% branch coverage), 27 frontend tests (92.18% branch coverage) and 19 browser E2E tests pass locally. The v1.0 tag is created on `main` after teammate review and a green CI run on the v1.0 pull request.

## 2. Problem, users and scope

- **Problem:** a child's schedule, assignments and specialist notes are spread across families and professionals.
- **Parent:** owns the child record; links/unlinks registered specialists; creates events and tasks; reads observations, documents, statistics and AI summaries.
- **Specialist:** only for children with an active link; creates events, tasks and observations; uploads documents; reads statistics and summaries.
- **Child:** sees own schedule and tasks and marks own tasks done; no access to observations, documents, statistics or summaries.
- **Constraints:** React/Vite, Node/Express, SQLite, JWT; Jest/Supertest, Vitest, Playwright, GitHub Actions; synthetic data only; no registration, cloud deployment or medical decisions.
- Requirements and acceptance criteria: [SRS](SRS.md).

## 3. Architecture and design

```mermaid
flowchart LR
    U[Parent / Specialist / Child] --> UI[React + Vite frontend]
    UI -->|JSON + JWT| API[Express REST API]
    API --> AUTH[JWT + role + child-link checks]
    AUTH --> DB[(SQLite: users, children, links, events, tasks, observations, documents, ai_summaries)]
    AUTH --> AI[summaryProvider.js: mock or Gemini]
```

1. The React client keeps the JWT in memory and sends it as a Bearer header.
2. Express verifies the token, re-reads the account's role from SQLite, and checks that the user owns, is, or is linked to the requested child (`canAccessChild`). Unlinking takes effect on the next request.
3. SQLite stores all synthetic records; M6 file bytes are stored as BLOBs after a content-signature check (PDF/PNG/JPEG/GIF, ≤3 MB).
4. M8 builds the AI input only from the selected week's records of an authorized child, uses separate parent and specialist prompts plus a safety instruction, and stores source IDs for the clickable references. CI always uses the deterministic mock.

Details, ER model and sequence diagrams: [SDD](SDD.md).

## 4. Implementation and release history

| Release | Date | Scope | Evidence |
|---|---|---|---|
| v0.0 | 2026-10-25 | Walking skeleton | [release](https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.0) |
| v0.1 | 2026-11-14 | M1–M4 | [release](https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.1) |
| v0.2 | 2026-11-28 | M1–M8 | [release](https://github.com/dermandilara/SENG-383-PROJECT/releases/tag/v0.2) |
| v1.0 | after PR merge | M1–M8 final, full E2E and coverage gates | Tag `v1.0`, notes in [RELEASE_NOTES_v1.0.md](RELEASE_NOTES_v1.0.md) |

### v1.0 changes

- One Playwright spec per module (M1–M8), replacing the two combined specs; serial execution for a shared seeded database.
- New backend regression suite (`backend/tests/v1.test.js`): validation errors, token edge cases, authorization boundaries, all M6 file types, provider failure, summary source scoping and the NFR-01 performance check.
- Frontend component tests for `App`, `Workspace` and `Week10` with React Testing Library.
- Coverage gates raised from 40% (branches only) to 60% for statements, branches, functions and lines in both suites.
- **Bug fix:** the M3 calendar requests events by the browser's local Monday 00:00 → next Monday range. Previously the API used UTC boundaries, so an event early on Monday in Türkiye (UTC+3) disappeared from the calendar.
- UI: v1.0 version label, removed the outdated "M5–M8 planned for v0.2" text, observation date defaults to today, visible confirmation after AI feedback.

### Individual contributions

Facts from GitHub and Jira on 2026-12-20, before the v1.0 pull request. Commit counts do not show pair programming, reviews, testing or documentation done outside Git, so each member's own statement follows the table.

| Member | Jira (epics / tasks assigned) | Git (non-merge commits, all branches) | Pull requests |
|---|---|---|---|
| Samet Coşkun | M1, M4, M7 / 12 tasks | 58 commits, +2,732 / −206 lines | Opened PRs #1–#14 |
| Derman Dilara Arslan | M3, M6 / 13 tasks | 2 commits (repository setup, CI template) | Approved 13 and merged 13 of the 15 PRs up to and including v1.0 |
| Emre Güven | M2, M5, M8 / 12 tasks | 1 commit (README) before v1.0 | v1.0 PR #15: E2E specs, regression tests, coverage gates, calendar fix, final docs |

PR #4 and PR #14 were merged without a recorded review; the other 13 PRs up to v1.0 had a teammate approval. PR #16 and PR #17 (the final documentation updates after v1.0) were approved verbally by all three members and merged without a recorded GitHub review.

#### Own statements

- **Samet Coşkun:** I owned the M1, M4 and M7 epics. In PMP-1 I built the local walking skeleton and the README (SCRUM-22), and in PMP-2 I prepared and maintained the SDD (SCRUM-25). I also created all 51 work items on the Jira board. Beyond my own modules, I implemented most of the application code and documentation: the walking skeleton and CI (Oct 25), the first versions of the SRS and SDD and M1–M4 (Nov 7–14), M5–M8 and the Gemini migration (Nov 28), and the Week 11 demo guide and final-report draft (Dec 6–11). I opened PRs #1–#14.
- **Derman Dilara Arslan:** I owned the M3 and M6 epics. In PMP-1 I created the GitHub repository and the first CI workflow (Oct 17), verified the Jira setup and documented the team roles (SCRUM-20). In PMP-2 I owned the SRS task (SCRUM-24): Samet generated the SRS with ChatGPT, I added small changes, and the final version was committed to the repository from Samet's account. I was the team's main reviewer: I approved 13 of the 15 pull requests up to v1.0 and merged 13 of them, including the v1.0 PR. I also owned SCRUM-30 (PMP-6).
- **Emre Güven:** I owned the M2, M5 and M8 epics. In PMP-1 I connected the team's GitHub repository to Jira (SCRUM-21), and in PMP-2 I refined the backlog, assigned task owners and planned the sprints (SCRUM-23). Before v1.0 my own Git contribution was limited to the README; the M2, M5 and M8 code in the repository was committed from Samet's account. In Week 12 I prepared the v1.0 release (PR #15): one E2E spec per module (M1–M8), backend regression tests, frontend component tests, 60% coverage gates, the calendar time-zone fix, the final report, the release notes and the PMP-6 draft. I also cleaned up the Jira board and published the v1.0 GitHub release.

#### Final peer review

On 2026-12-20 each of the three members said they were satisfied with the other two members' contribution to the project. Emre Güven collected these answers verbally. No scores or written comments about individual members were recorded. If the course asks for an individual peer-review form, each member submits their own form through the course page.

## 5. Testing and quality

| Suite | Tool | Tests | Statements | Branches | Functions | Lines |
|---|---|---:|---:|---:|---:|---:|
| Backend API and logic | Jest + Supertest | 37 | 97.16% | 93.06% | 98.27% | 100% |
| Frontend components and helpers | Vitest + React Testing Library | 27 | 100% | 92.18% | 98.14% | 100% |
| Browser end-to-end | Playwright (Chromium) | 19 | – | – | – | – |

- **Environment:** macOS, Node 22.24.0, Playwright 1.58.2 with Chromium headless 145, on 2026-12-20. The E2E suite passed on a freshly seeded database and again on the reused database, which shows the specs do not depend on leftover data.
- **M1–M8 E2E:** every module has its own spec (see the table in the README), including the three SRS critical flows and API-level checks that refused users get HTTP 401/403.
- **NFR-01:** 100 synthetic tasks; 10 of 10 list requests completed under 2 s (automated test).
- **NFR-03:** unlinked specialists and children receive 403 for protected resources (backend and E2E tests).
- **Clean install:** fresh `git clone` on macOS, `npm install`, `npm run seed`, backend and frontend started, M1–M8 checked manually in a browser. **Windows clean install of v1.0:** tested by the team on Windows on 2026-12-20 ([LOCAL_DEMO_GUIDE.md](LOCAL_DEMO_GUIDE.md) describes the steps); no issues reported. The published v1.0 release ZIP was also downloaded and started on macOS on 2026-12-20, and its health endpoint reported `v1.0`.
- **CI:** GitHub Actions runs backend tests, frontend tests and build, and Playwright on every pull request to `main`. The v1.0 PR result is recorded in [PMP.md](PMP.md#final-release-evidence-week-12-december-1420-2026).

### Known limitations

- Sessions live in browser memory: refreshing the page logs the user out.
- M8 counts events by UTC Monday boundaries, so an event between 00:00 and 03:00 Türkiye time on a Monday is summarized with the previous week. The calendar (M3) itself uses local time.
- Accounts come from the seed script. There is no registration, invitation, password reset or admin panel.
- Documents are stored in SQLite with a 3 MB limit. This suits synthetic coursework data, not production use.
- Live Gemini responses are not tested in CI, only the mock provider.

## 6. AI feature and responsible development

The summary uses only authorized synthetic records from the selected week, is labelled "AI-generated", lists clickable source records, accepts helpful/incorrect feedback, and is instructed never to diagnose, prescribe or decide. A team member reported a successful live Gemini response with synthetic data in Week 10. **Any Gemini key that was shared earlier must be revoked and replaced before final acceptance.** No key is stored in the repository; a scan of the Git history on 2026-12-20 found no Google API key.

### Declaration of AI assistance

- **Emre Güven:** the v1.0 branch `SCRUM-29-week12-v1-final` (E2E specs, regression and component tests, coverage gates, calendar fix, README, this report's measured sections, PMP-6 draft) was produced with Claude Code (Anthropic) under Emre's direction. All results were checked by running the full test suites locally and are submitted for teammate review through a pull request.
- **Samet Coşkun:** used ChatGPT (OpenAI) as an assistant while working on his own tasks. He generated the SRS and SDD with ChatGPT and then made small changes, and Dilara added small changes to the SRS before the final version was committed; their change logs record "team draft via coding assistant" for the 2026-11-07 versions. Some Jira progress comments were posted through the ChatGPT–Jira integration and appear as "ChatGPT with sametcoskun".
- **Derman Dilara Arslan:** used ChatGPT (OpenAI) as an assistant while working on her own tasks.

## 7. Project management

- Plan, progress reviews and retrospective: [PMP.md](PMP.md). 51 Jira work items after four empty template items were removed; all 51 Done on 2026-12-20, including every M1–M8 and PMP epic. Sprint 0 was closed on 2026-12-20.
- Branches and commit messages use Jira keys (57 of 61 non-merge commits before v1.0).
- External SENG 440 test-team meetings were cancelled by a course update; internal PR review and CI continued.

## 8. Challenges and lessons learned

- **Provider retirement:** GitHub Models was retired on 2026-07-30; the team moved to Gemini behind the same adapter and kept the mock for CI.
- **ZIP vs Git installs:** downloading ZIPs caused confusion about updates; the local demo guide now documents both routes.
- **Late E2E coverage:** M6 and M7 had no browser tests until v1.0. Writing one spec per module earlier would have caught the calendar time-zone issue sooner.
- **Jira hygiene:** see PMP-6. Sprint 0 stayed active from 18 October until it was closed on 20 December, and Sprints 1–8 were planned but never started in Jira, so burndown and velocity reports are empty.
- **Samet Coşkun (SDD; M1, M4, M7):** Generating the SDD with ChatGPT gave us a complete first version quickly, but it had to be realigned with the real implementation on Nov 7 and again for v0.2 on Nov 28. Next time I would update the design together with each module instead of fixing it afterwards.
- **Derman Dilara Arslan (SRS; M3, M6):** The time-zone bug in the M3 calendar was only found in v1.0: CI runs in UTC, so an event early on Monday in Türkiye (UTC+3) disappeared without any test failing. Browser tests for M3 in our own time zone, and for M6 from the start, would have found problems much earlier.
- **Emre Güven (M2, M5, M8):** The v1.0 calendar fix uses the local week, but the M8 summary still groups events by UTC week, so an event early on Monday can appear in the previous week's summary. When a shared rule such as "what is a week" changes, every module that uses it has to be checked together.

## 9. Final hand-in checklist

- [x] Independent passing E2E for M1, M2, M3, M4, M5, M6, M7 and M8 (local run, 2026-12-20).
- [x] Measured ≥60% global branch coverage (backend 93.06%, frontend 92.18%) with CI gates set to 60%.
- [x] Clean macOS install from README with synthetic accounts.
- [x] v1.0 PR reviewed by a teammate, merged, CI green (PR #15 approved and merged by Derman Dilara Arslan on 2026-12-20; CI green on `main` at 496e438).
- [x] `v1.0` tag and GitHub release on `main` (published 2026-12-20).
- [x] PMP-6 retrospective with each member's own point.
- [x] Week 12 Jira screenshots added (`docs/img/jira-week12-all-work.jpg`, `docs/img/jira-week12-resolved.jpg`; shown in [PMP.md](PMP.md#final-release-evidence-week-12-december-1420-2026)).
- [x] Own statements in section 4.
- [x] Final peer review in section 4 (all members satisfied with each other's contribution).
- [x] Declarations of AI assistance in section 6.
- [x] Lessons learned in section 8.
- [x] Windows clean install (section 5).
- [ ] Gemini key rotated.
- [ ] Demo / presentation in the group's assigned slot (Sprint 8, Dec 21–27).
