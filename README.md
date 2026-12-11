# SENG 383 – AI-Assisted Child Development Platform

Team Hexagon: Samet Coşkun, Derman Dilara Arslan, Emre Güven

## Status and releases

- **v0.0:** React/Vite → Express → SQLite walking skeleton using only synthetic demo tasks. Git tag: `v0.0`.
- **Week 7 implementation merged to main:** M1 login/JWT/role-aware UI and initial M2–M4 authorized API/screens. These M1–M4 features were published as the **v0.1 GitHub release** after peer review and CI.
- **v0.2 (published 2026-11-28):** M5 observations, M6 protected documents, M7 weekly statistics, M8 role-based AI summary (mock mode and optional Gemini API). PR #9 peer-reviewed, merged; CI green.

## Requirements

Node.js 20+ and npm. No Docker or cloud deployment.

## Run locally

Open two terminal windows from this project root.

**Terminal 1 — backend**

```bash
cd backend
npm install
npm run seed
npm start
```

The API runs at http://localhost:3001. Open http://localhost:3001/api/health for a JSON health response.

**Terminal 2 — frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Use the synthetic accounts below. To show the Week 8 calendar choose **Week beginning: 2026-11-16** (the app shows a 7-day Monday–Sunday view). Example events and tasks appear after `npm run seed`. The separate v0.0 demo task area is only displayed before login.

### Synthetic M1 accounts (local learning only)

After `npm run seed`, all these fictional accounts use password `DemoPass123!` (local coursework only):

| Email | Role | Purpose |
|---|---|---|
| parent@example.test | parent | Owns Example Child |
| specialist@example.test | specialist | Linked to Example Child |
| child@example.test | child | Example Child's account |
| unlinked@example.test | specialist | Deliberately not linked; used for authorization tests |

**Do not enter real children's personal information.** These demo credentials are not for public deployment. For non-local environments, configure a strong `JWT_SECRET`; the fallback is for local study only.

## API endpoints

- `GET /api/health`: health response
- `GET /api/demo-tasks`, `POST /api/demo-tasks`: public v0.0 synthetic demo only
- `POST /api/auth/login`: JWT on valid seeded email/password
- `GET /api/auth/me`: authenticated account
- `GET /api/children/:childId`: child access authorization example; 403 if not owned/linked/own account
- `GET /api/children`: list only children available to the logged-in role
- `GET/POST/DELETE /api/children/:childId/specialists`: M2 parent link management
- `GET/POST /api/children/:childId/events`: M3 weekly events
- `GET/POST /api/children/:childId/tasks`, `PATCH /api/tasks/:taskId/done`: M4 tasks

M1–M4 were published in v0.1; M5–M8 were merged through reviewed PR #9 and published in v0.2. Live Gemini access is configurable. A team member reported a successful synthetic-data live Gemini response in Week 10; credentials must be rotated after accidental disclosure.

## Tests

```bash
cd backend && npm test
cd ../frontend && npm test && npm run build
```

```bash
# From the project root, use the installed Playwright test runner
npm install --no-save @playwright/test@1.58.2
npx playwright install chromium
npx playwright test
```

GitHub Actions workflows are in `.github/workflows/`. The Playwright E2E workflow seeds synthetic accounts automatically. All test and PR changes should be reviewed before merge.

### Instructor Week 8 walkthrough

See [docs/WEEK8_DEMO.md](docs/WEEK8_DEMO.md) for the exact demo order, expected outcomes, reset steps, common questions, acceptance checklist and fallback if the demo machine cannot connect. The fixed fictional example event is on 18 November 2026; the seed script is idempotent. The v0.1 tag/release is already published. Do not publish v0.2 before tests and teammate review.

## Documents and Jira

- `docs/SRS.md`: M1–M8 requirements and three critical acceptance flows
- `docs/SDD.md`: architecture, ER/data model and matching sequence diagrams
- `docs/PMP.md`: Jira sprint plan and progress reviews
- Jira: https://hexagon-seng383.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog

## Team Git workflow

Branch names and commit messages begin with a Jira issue key. Changes are proposed via Pull Request and reviewed by another developer before merge into `main`. Only completed, merged work is marked Done in Jira.


## Week 10 v0.2 release — PUBLISHED

Four new sections appear for signed-in adults: **M5 observations** (specialist writes/edits, parent reads), **M6 documents** (PDF/PNG/JPEG/GIF, 3 MB maximum; encrypted transport is required outside localhost), **M7 statistics** (tasks due in selected Monday–Sunday week, completed/total and by area), **M8 AI summaries** (separate parent/specialist prompts, explicit AI-generated label, clickable source record IDs and feedback). Child accounts cannot access M5–M8.

API: `GET/POST /api/children/:childId/observations`, `PATCH /api/observations/:id`; `GET/POST /api/children/:childId/documents`, `GET /api/documents/:id/download`; `GET /api/children/:childId/statistics?week=YYYY-MM-DD`; `POST /api/children/:childId/summary`, `POST /api/summaries/:id/feedback`. M6 uses a small base64 JSON upload payload with server-side magic-byte checks, storing synthetic bytes in SQLite; protected download requires an Authorization header.

**AI configuration:** Local/CI default `AI_MODE=mock` (deterministic test output, **not** a live AI response). GitHub Models was retired by GitHub on 2026-07-30; the former GitHub Models endpoint is unsupported. To use **Gemini API**, configure `AI_MODE=gemini` and `GEMINI_API_KEY` only in the backend terminal; optional `GEMINI_MODEL` defaults to `gemini-2.5-flash-lite` (verify model availability for your account). Do not commit credentials or real child data. Output is advisory, not a diagnosis or treatment.

**Live Gemini verification, on Windows PowerShell:** Obtain a key via [Google AI Studio](https://aistudio.google.com/apikey). In a local terminal in the `backend` directory, set `$env:AI_MODE='gemini'`, then `$env:GEMINI_API_KEY=Read-Host 'Gemini API key'`. Run `node src/checkGemini.js` to send *synthetic-only* data and print the actual AI response. The key is neither printed nor stored by the script. A successful output is the evidence needed for the live-provider Jira ticket. If the provider returns HTTP 403 or 404, verify key permissions, model access and `GEMINI_MODEL`; do not claim success until a real response is received.

**Acceptance:** Run `cd backend && npm test` and read the branch coverage in the printed report; target >=40%. Run `cd frontend && npm test && npm run build`; run Playwright on a seeded local app for the 3 critical flows. PR review, CI and the v0.2 release are complete. The actual Jira v0.2 screenshot is in `docs/img/jira-v02.png`. A member reported a successful Gemini live response with synthetic data. The shared API key must be revoked/rotated before final acceptance.

## Week 11 — PMP-5 and final readiness

- [PMP-5 factual progress review](docs/PMP.md#pmp-5-progress-review-final-preparation-week-11-december-713-2026)
- [Week 11 final readiness / Week 12 gap analysis](docs/WEEK11_FINAL_PREP.md)
- [Final report working draft (not yet a final report)](docs/FINAL_REPORT_DRAFT.md)

Week 11 requires PMP-5 via a reviewed GitHub PR and a genuine Week 11 Jira board screenshot. The v1.0 release, measured branch coverage >=60%, independent M1–M8 E2E tests, final report and PMP-6 are Week 12 deliverables and must not be claimed complete prematurely. Rotate any previously exposed Gemini API keys.


### Demo rehearsal and Windows quick start

Follow [docs/LOCAL_DEMO_GUIDE.md](docs/LOCAL_DEMO_GUIDE.md) for the latest main ZIP, two PowerShell terminals, demo accounts and M1–M8 walkthrough. Use the latest `main` source rather than the historical v0.2 release tag if you need the Gemini migration. The printable Turkish PDF was shared separately with the team.
