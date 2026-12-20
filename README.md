# SENG 383 – AI-Assisted Child Development Platform

Team Hexagon: Samet Coşkun, Derman Dilara Arslan, Emre Güven

A local web application where parents, linked specialists and children coordinate a child's weekly schedule, tasks, observations and documents, with role-based weekly AI summaries. **Synthetic data only. Never enter real children's information.**

## Status and releases

| Release | Scope | Status |
|---|---|---|
| v0.0 | React/Vite → Express → SQLite walking skeleton | Published (tag `v0.0`) |
| v0.1 | M1–M4: login/roles, specialist links, weekly schedule, tasks | Published (tag `v0.1`) |
| v0.2 | M5–M8: observations, documents, statistics, AI summary | Published 2026-11-28 (tag `v0.2`) |
| **v1.0** | M1–M8 final: per-module E2E tests, ≥60% coverage gates, calendar time-zone fix, final report and PMP-6 | **Release candidate** on branch `SCRUM-29-week12-v1-final`; tag `v1.0` after teammate review, merge and green CI |

Release notes: [docs/RELEASE_NOTES_v1.0.md](docs/RELEASE_NOTES_v1.0.md)

## Requirements

Node.js 20+ (Node 22 LTS recommended, the version CI uses) and npm. No Docker or cloud deployment.

## Run locally

Open two terminals in the project root.

**Terminal 1 — backend**

```bash
cd backend
npm install
npm run seed
npm start
```

The API runs at http://localhost:3001 (health check: http://localhost:3001/api/health → `{"status":"ok","version":"v1.0"}`).

**Terminal 2 — frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To see the seeded demo records choose **Week beginning: 2026-11-16**. On Windows PowerShell use `npm.cmd` instead of `npm`; see [docs/LOCAL_DEMO_GUIDE.md](docs/LOCAL_DEMO_GUIDE.md) for a step-by-step M1–M8 walkthrough.

### Synthetic accounts (local coursework only)

After `npm run seed`, all accounts use password `DemoPass123!`.

| Email | Role | Purpose |
|---|---|---|
| parent@example.test | parent | Owns Example Child |
| specialist@example.test | specialist | Linked to Example Child (teacher) |
| child@example.test | child | Example Child's own account |
| unlinked@example.test | specialist | Not linked; used to show access is refused |

The seed script is idempotent. It creates one fictional event, two tasks and one specialist observation in the week of 2026-11-16. For any non-local environment set a strong `JWT_SECRET`; the built-in fallback is for local study only and is refused when `NODE_ENV=production`.

## Features (M1–M8)

| Module | What it does | Who |
|---|---|---|
| M1 Login and roles | Email/password login, JWT, role from the database, role-specific navigation | Everyone |
| M2 Specialist links | Link a registered specialist by email and type; unlink after confirmation; access is revoked immediately | Parent |
| M3 Weekly schedule | Monday–Sunday calendar in the browser's local time; create dated events | Parent, linked specialist create; child views |
| M4 Tasks | Assign tasks with title, description, area, due date; child marks own tasks done; assigner sees status | Parent, specialist assign; child completes |
| M5 Observations | Dated specialist entries, "(edited)" marker after the author edits | Specialist writes; parent reads; child has no access |
| M6 Documents | Upload PDF/PNG/JPEG/GIF (≤3 MB, content signature checked), list, view, download | Parent, linked specialist |
| M7 Weekly statistics | Completed/total and percentage for tasks due in the selected week, overall and per area | Parent, linked specialist |
| M8 AI weekly summary | Role-specific prompts, "AI-generated" label, links to source records, helpful/incorrect feedback; advisory only | Parent, linked specialist |

## API endpoints

- `GET /api/health`; `GET/POST /api/demo-tasks` (public v0.0 demo only)
- `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/children`, `GET /api/children/:childId`
- M2: `GET/POST /api/children/:childId/specialists`, `DELETE /api/children/:childId/specialists/:specialistId`
- M3: `GET /api/children/:childId/events?week=YYYY-MM-DD[&from=ISO&to=ISO]`, `POST /api/children/:childId/events`
- M4: `GET/POST /api/children/:childId/tasks`, `PATCH /api/tasks/:taskId/done`
- M5: `GET/POST /api/children/:childId/observations`, `PATCH /api/observations/:id`
- M6: `GET/POST /api/children/:childId/documents`, `GET /api/documents/:id/download`
- M7: `GET /api/children/:childId/statistics?week=YYYY-MM-DD` (Monday)
- M8: `POST /api/children/:childId/summary`, `POST /api/summaries/:id/feedback`

All child-data endpoints require `Authorization: Bearer <token>` and return 403 for accounts that do not own, are not, or are not linked to the child.

## AI provider configuration

The default is `AI_MODE=mock`: deterministic text for tests, CI and offline demos. It is **not** a live AI response. For live Gemini, set `AI_MODE=gemini` and `GEMINI_API_KEY` in the backend terminal only (optional `GEMINI_MODEL`, default `gemini-2.5-flash-lite`), then run `node src/checkGemini.js` from `backend` to send synthetic-only data. Never commit keys, show them on screen or put them in Jira. **Rotate any Gemini key that was shared earlier in the project.** GitHub Models (the original provider) was retired on 2026-07-30.

## Tests and quality gates

```bash
cd backend && npm test                    # Jest + Supertest, coverage gate 60%
cd ../frontend && npm test && npm run build   # Vitest + React Testing Library, coverage gate 60%
```

```bash
# From the project root (backend seeded once with npm run seed)
npm install --no-save @playwright/test@1.58.2
npx playwright install chromium
npx playwright test
```

Measured on 2026-12-20 (macOS, Node 22.24.0, Chromium headless 145):

| Suite | Tests | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|---:|
| Backend (Jest) | 37 | 97.16% | 93.06% | 98.27% | 100% |
| Frontend (Vitest) | 27 | 100% | 92.18% | 98.14% | 100% |
| Browser E2E (Playwright) | 19 | – | – | – | – |

Both unit suites fail CI if any coverage metric drops below 60%. Playwright runs with one worker because all specs share one seeded SQLite database.

### One Playwright spec per module

| Spec | Covers |
|---|---|
| `e2e/m1-login-roles.spec.cjs` | Parent/child role views, wrong password, API rejects missing/invalid tokens (critical flow 1) |
| `e2e/m2-specialist-links.spec.cjs` | Link → API access opens → unlink with confirmation → API 403; unregistered email error (critical flow 2) |
| `e2e/m3-weekly-schedule.spec.cjs` | Seven-day grid, specialist creates event, week navigation, child read-only |
| `e2e/m4-tasks.spec.cjs` | Parent assigns, child completes, assigner sees Done; API refuses outsiders (critical flow 3) |
| `e2e/m5-observations.spec.cjs` | Specialist adds/edits entry with "(edited)" marker; parent reads; child refused |
| `e2e/m6-documents.spec.cjs` | Upload, metadata list, view, download, spoofed file rejected, child/unlinked refused |
| `e2e/m7-statistics.spec.cjs` | Overall and per-area percentages for a selected week, next week and empty week; outsiders refused |
| `e2e/m8-ai-summary.spec.cjs` | Parent/specialist prompts, AI-generated label, source links, feedback; child refused |
| `e2e/walking-skeleton.spec.cjs` | v0.0 browser → API → SQLite persistence |

GitHub Actions workflows are in `.github/workflows/` and run all three suites on every pull request to `main`.

## Documents and Jira

- [docs/SRS.md](docs/SRS.md): M1–M8 requirements, NFRs and critical flows
- [docs/SDD.md](docs/SDD.md): architecture, data model and sequence diagrams
- [docs/PMP.md](docs/PMP.md): sprint plan, progress reviews (PMP-1…5) and retrospective (PMP-6)
- [docs/FINAL_REPORT.md](docs/FINAL_REPORT.md): final report
- [docs/LOCAL_DEMO_GUIDE.md](docs/LOCAL_DEMO_GUIDE.md): Windows run instructions and demo walkthrough
- [docs/WEEK11_FINAL_PREP.md](docs/WEEK11_FINAL_PREP.md), [docs/WEEK8_DEMO.md](docs/WEEK8_DEMO.md): historical weekly checklists
- Jira: https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog

## Team Git workflow

Branch names and commit messages begin with a Jira issue key. Changes go through a pull request reviewed by another developer before merging into `main`. Only completed, merged work is marked Done in Jira.
