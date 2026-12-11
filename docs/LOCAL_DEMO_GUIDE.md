# Week 11–12 Local Run and M1–M8 Demo (Hexagon)

**Prepared 2026-12-11.** This guide documents a *demonstrable main branch*, not an unreleased v1.0 final hand-in. For the printable Turkish guide, see the PDF delivered separately to the team.

## Download the correct code
- Repository: https://github.com/dermandilara/SENG-383-PROJECT
- Use **Code → Download ZIP** from latest **main** for the Gemini changes. The old v0.2 release tag predates the Gemini migration.
- ZIPs do not contain a Git repository: do **not** run `git pull` in the extracted ZIP. Download a new ZIP, or clone with Git instead.
- Node.js 20+ required; Node 22 LTS recommended.

## Windows PowerShell: two terminals

**Backend — first terminal (project root):**
```powershell
cd backend
npm.cmd install
npm.cmd run seed
npm.cmd start
```
Check http://localhost:3001/api/health. Keep running.

**Frontend — second terminal (project root):**
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Open http://localhost:5173. Keep both running.

PowerShell execution policy may block `npm.ps1`; `npm.cmd` avoids that. `ENOENT package.json` means you ran npm outside backend/frontend.

## Fictional demo logins

All have password **DemoPass123!**, local coursework only.

| Account | Role |
|---|---|
| parent@example.test | Parent |
| specialist@example.test | Linked specialist |
| child@example.test | Child |
| unlinked@example.test | Unlinked specialist |

No real child/patient/identifying data may be entered.

## Demo walkthrough (rehearse before presentation)

1. **M1** Log in as parent; switch to child and show role-specific UI.
2. **M2** Parent links `unlinked@example.test` then unlinks it. API must reject unlinked child-data access.
3. **M3** Set Week beginning to `2026-11-16` to show seeded 18 Nov 2026 fictional session; linked specialist can add a weekly event.
4. **M4** Parent assigns a synthetic task with due date; child logs in and marks it done. Parent sees completed status.
5. **M5** Linked specialist adds dated observation, edits own observation and displays '(edited)' marker; child cannot see sensitive observations.
6. **M6** Upload a synthetic PDF/PNG/JPEG/GIF (<=3 MB); check list, View and Download; child has no access.
7. **M7** Choose the week containing your test tasks' due dates; show completed/total and by-area percentages (zero task week displays 0).
8. **M8** Generate weekly summary as parent and specialist; show AI-generated label, source links and Helpful/Incorrect feedback. Mock is used by default and **is not** live Gemini.

## Optional real Gemini live demo

A previously shared Gemini key was exposed; **revoke and replace it before use**. Do not paste tokens into GitHub, Jira, screenshots or reports. In the *backend* PowerShell terminal before starting the server:

```powershell
$env:AI_MODE = "gemini"
$env:GEMINI_MODEL = "gemini-3.5-flash-lite"
$env:GEMINI_API_KEY = Read-Host "Gemini API key"
node src/checkGemini.js
npm.cmd start
```

A successful check prints `Gemini live response received (synthetic data):` followed by a generated response. This model was reported to work in a local test; availability depends on your AI Studio account. A new PowerShell window does not retain these environment variables. Use mock mode as a safe fallback for the classroom demo.

## Status and obligations

- **Week 11:** PMP-5 draft, reviewed PRs and sprint tracking are available. A genuine **dated Week 11 Jira screenshot** at `docs/img/jira-week11.png` and actual team sprint review outcomes remain pending. Do not mark PMP-5 Done before those exist.
- **Week 12:** Final v1.0 release, final report with AI-use disclosure, verified >=60% branch coverage and Playwright E2E per M1–M8, PMP-6 retrospective and final peer review still require real completion and evidence. Course assignment controls deadline, ordinarily Sun Dec 20 2026 23:59.
- **Presentation:** Group 2 planned Week 12; Group 1 planned Week 13. Confirm assigned group with instructor.
