# Final report: draft member statements (TO-CONFIRM items)

> **Status: draft for team review, prepared 2026-12-20 by Emre Güven (Jira SCRUM-29).**
> This file proposes text for the **TO-CONFIRM** items in [FINAL_REPORT.md](FINAL_REPORT.md) and [PMP.md](PMP.md#pmp-6-retrospective).
> Commit, pull request and Jira facts were read from GitHub and Jira on 2026-12-20.
> Personal statements, AI declarations and lessons are **drafts**. Each member must read, correct and approve their own part before it is copied into the report.
> Text in `[brackets]` can only be completed by that member.

## 1. FINAL_REPORT.md §4: "Own statement" column

**Samet Coşkun**
> I owned the M1, M4 and M7 epics. In PMP-1 I built the local walking skeleton and the README (SCRUM-22), and in PMP-2 I prepared and maintained the SDD (SCRUM-25). I also created all 51 work items on the Jira board. Beyond my own modules, I implemented most of the application code and documentation: the walking skeleton and CI (Oct 25), the SDD, help with the SRS and M1–M4 (Nov 7–14), M5–M8 and the Gemini migration (Nov 28), and the Week 11 demo guide and final-report draft (Dec 6–11). I opened PRs #1–#14.

**Derman Dilara Arslan**
> I owned the M3 and M6 epics. In PMP-1 I created the GitHub repository and the first CI workflow (Oct 17), verified the Jira setup and documented the team roles (SCRUM-20). In PMP-2 I prepared and maintained the SRS (SCRUM-24); Samet helped with it and committed the SRS files to the repository. I was the team's main reviewer: I approved 13 of the 15 pull requests and merged 13 of them, including the v1.0 PR. I also owned SCRUM-30 (PMP-6).

**Emre Güven**
> I owned the M2, M5 and M8 epics. In PMP-1 I connected the team's GitHub repository to Jira (SCRUM-21), and in PMP-2 I refined the backlog, assigned task owners and planned the sprints (SCRUM-23). Before v1.0 my own Git contribution was limited to the README; the M2, M5 and M8 code in the repository was committed from Samet's account. In Week 12 I prepared the v1.0 release (PR #15): one E2E spec per module (M1–M8), backend regression tests, frontend component tests, 60% coverage gates, the calendar time-zone fix, the final report, the release notes and the PMP-6 draft. I also cleaned up the Jira board and published the v1.0 GitHub release.

**Checked against Jira on 2026-12-20:**
- Samet: SCRUM-11, 14 and 17 (M1, M4, M7) and SCRUM-22 and 25.
- Dilara: SCRUM-13 and 16 (M3, M6) and SCRUM-20 and 24.
- Emre: SCRUM-12, 15 and 18 (M2, M5, M8) and SCRUM-21 and 23.
- Every one of the 51 work items was created by Samet.
- Every SRS commit was made from Samet's account. Both the Samet and Dilara statements say so, so they match the Git history.

## 2. FINAL_REPORT.md §5: Windows clean install

A team member must actually run this on Windows. After the test, replace the TO-CONFIRM sentence with:

> **Windows clean install of v1.0:** `[name]` on `[date]`, Windows `[10/11]`, Node `[version]`: fresh `git clone`, `npm install`, `npm run seed`, backend and frontend started, M1–M8 checked with `parent@`, `specialist@` and `child@example.test`. Result: `[passed / issue: …]`.

## 3. FINAL_REPORT.md §6: Declaration of AI assistance

**Samet Coşkun**
> I used `[ChatGPT (OpenAI) / Codex / other tool]` to draft the SDD and my parts of the SRS (2026-11-07 versions), `[code: which modules]`, and some Jira progress comments posted through the ChatGPT–Jira integration. I reviewed, edited and tested all generated content before committing it; the automated test suites and CI had to pass before each PR was merged.

Evidence: the SRS and SDD change logs record "team draft via coding assistant", and some Jira comments appear as "ChatGPT with sametcoskun".

**Derman Dilara Arslan:** choose one.
> (a) I did not use AI tools for my contributions to this project.
>
> (b) I used `[tool]` for `[purpose: PR review, text editing, …]`. I checked the results myself before approving or merging.

**Emre Güven:** already complete in FINAL_REPORT.md; no change needed.

## 4. FINAL_REPORT.md §8: Lessons learned

Replace the TO-CONFIRM line with each member's own lesson. These are examples only; each member should rewrite theirs in their own words.

> - **Samet Coşkun:** `[example]` Doing most of the implementation alone was fast at first but made reviews harder. Smaller PRs per task, opened by the task owner, would have spread the work and the knowledge.
> - **Derman Dilara Arslan:** `[example]` Reviewing every PR showed me how much CI helps a reviewer. I would also run the app locally before approving, which would have caught UI issues earlier.
> - **Emre Güven:** `[example]` I contributed late. Writing one E2E test per module from the start would have made my share visible earlier and would have found the calendar time-zone bug in November instead of December.

## 5. PMP.md: PMP-6 "Team additions"

> - **Samet Coşkun:** `[example]` Writing Jira keys in every branch and commit worked well and made the final evidence easy to collect. Next time I would start and close each sprint in Jira so the board shows the real week.
> - **Derman Dilara Arslan:** `[example]` Being the single reviewer was a bottleneck when many PRs arrived at once (e.g. Nov 7 and Nov 28). Rotating reviewers would spread the load. PR #4 and PR #14 were merged without a recorded review; a branch protection rule would prevent that.
> - **Emre Güven:** `[example]` Having M2, M5 and M8 assigned to me in Jira while the code came from another account made the board misleading. Owners should update their own tasks and commit their own work, or reassign the task when someone else takes it over.

When all three are confirmed, rename the heading to "Team additions" and remove "TO-CONFIRM".

## 6. Outdated facts to correct (verified, not drafts)

These lines became outdated after PR #15 was merged and the Jira board was cleaned up on 2026-12-20:

| File | Current text | Correct as of 2026-12-20 |
|---|---|---|
| FINAL_REPORT.md §4 | "PR #4 was merged without a recorded review; all other merged PRs had a teammate approval." | PR #4 and PR #14 were merged without a recorded review; the other 13 merged PRs had a teammate approval. |
| FINAL_REPORT.md §7 | "55 Jira work items; 34 of 37 … Done" | 51 Jira work items after removing four empty template items; all 51 Done. Sprint 0 closed on 2026-12-20. |
| FINAL_REPORT.md §8 | "Sprints were planned but not started or closed" | Sprint 0 was closed on 2026-12-20; Sprints 1–8 were never started in Jira, so burndown and velocity reports are empty. |
| FINAL_REPORT.md §9 | `[ ]` v1.0 PR merged, CI green / `[ ]` v1.0 tag and release | `[x]` PR #15 approved and merged by Derman Dilara Arslan, CI green on `main` (792b322) / `[x]` v1.0 released 2026-12-20 |
| PMP.md, final evidence table | v1.0 release: "Release candidate…" / v1.0 PR CI: "Pending" | v1.0 released (tag `v1.0` on 792b322) / PR #15: backend, frontend, build and browser-e2e passed |
| PMP.md, "Deviation" paragraph | SCRUM-56 and SCRUM-7 "still need status cleanup" | Both moved to Done on 2026-12-20. |
