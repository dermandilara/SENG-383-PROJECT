# v1.0 — M1–M8 Final Release

Final coursework release of the AI-Assisted Child Development Platform (Team Hexagon). Synthetic data only.

## What's included

All eight modules: M1 login and roles, M2 specialist links, M3 weekly schedule, M4 tasks, M5 specialist observations, M6 documents, M7 weekly statistics, M8 role-based AI summary (mock mode by default; Gemini optional with a backend-only key).

## Changes since v0.2

- **Tests:** one Playwright spec per module (19 browser tests), a new backend regression suite (37 tests in total), and frontend component tests (27 tests in total).
- **Quality gates:** Jest and Vitest fail below 60% statements, branches, functions or lines. Measured: backend 93.06% branches, frontend 92.18% branches.
- **Fix:** the weekly calendar now asks for events using the browser's local week, so early-Monday events in UTC+ time zones are no longer missing.
- **UI:** v1.0 label, observation date defaults to today, confirmation after AI feedback, login field placeholders, outdated v0.2 text removed.
- **Seed:** adds one fictional observation in the demo week so M5, M7 and M8 show data straight away.
- **Docs:** README rewritten for v1.0, final report, PMP final evidence and PMP-6 retrospective.

## Run

See the README: `cd backend && npm install && npm run seed && npm start`, then `cd frontend && npm install && npm run dev`, open http://localhost:5173 and use the week of 2026-11-16.

## Known limitations

Page refresh logs out; M8 groups events by UTC week; no registration; documents stored in SQLite (≤3 MB); live Gemini is not exercised in CI.
