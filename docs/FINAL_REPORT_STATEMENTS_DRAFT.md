# Final report: remaining TO-CONFIRM items (draft)

> **Status: draft for team review, updated 2026-12-20 by Emre Güven (Jira SCRUM-29).**
> The members' own statements (section 4) and the outdated facts have already been moved into [FINAL_REPORT.md](FINAL_REPORT.md) and [PMP.md](PMP.md).
> The items below are still open. Text in `[brackets]` can only be completed by the named member. When an item is confirmed, it is copied into the report and removed from this file. Once the file is empty, it will be deleted.

## 1. FINAL_REPORT.md §5: Windows clean install

A team member must actually run this on Windows. After the test, replace the TO-CONFIRM sentence with:

> **Windows clean install of v1.0:** `[name]` on `[date]`, Windows `[10/11]`, Node `[version]`: fresh `git clone`, `npm install`, `npm run seed`, backend and frontend started, M1–M8 checked with `parent@`, `specialist@` and `child@example.test`. Result: `[passed / issue: …]`.

## 2. FINAL_REPORT.md §6: Declaration of AI assistance

**Samet Coşkun**
> I used `[ChatGPT (OpenAI) / Codex / other tool]` to draft the SDD and my parts of the SRS (2026-11-07 versions), `[code: which modules]`, and some Jira progress comments posted through the ChatGPT–Jira integration. I reviewed, edited and tested all generated content before committing it; the automated test suites and CI had to pass before each PR was merged.

Evidence: the SRS and SDD change logs record "team draft via coding assistant", and some Jira comments appear as "ChatGPT with sametcoskun".

**Derman Dilara Arslan:** choose one.
> (a) I did not use AI tools for my contributions to this project.
>
> (b) I used `[tool]` for `[purpose: PR review, text editing, …]`. I checked the results myself before approving or merging.

## 3. FINAL_REPORT.md §8: Lessons learned

Replace the TO-CONFIRM line with each member's own lesson. The examples are suggestions; each member should confirm or rewrite theirs.

> - **Samet Coşkun:** `[example]` Doing most of the implementation alone was fast at first but made reviews harder. Smaller PRs per task, opened by the task owner, would have spread the work and the knowledge.
> - **Derman Dilara Arslan:** `[example]` Reviewing every PR showed me how much CI helps a reviewer. I would also run the app locally before approving, which would have caught UI issues earlier.
> - **Emre Güven:** `[example]` I contributed late. Writing one E2E test per module from the start would have made my share visible earlier and would have found the calendar time-zone bug in November instead of December.

## 4. PMP.md: PMP-6 "Team additions"

> - **Samet Coşkun:** `[example]` Writing Jira keys in every branch and commit worked well and made the final evidence easy to collect. Next time I would start and close each sprint in Jira so the board shows the real week.
> - **Derman Dilara Arslan:** `[example]` Being the single reviewer was a bottleneck when many PRs arrived at once (e.g. Nov 7 and Nov 28). Rotating reviewers would spread the load. PR #4 and PR #14 were merged without a recorded review; a branch protection rule would prevent that.
> - **Emre Güven:** `[example]` Having M2, M5 and M8 assigned to me in Jira while the code came from another account made the board misleading. Owners should update their own tasks and commit their own work, or reassign the task when someone else takes it over.

When all three are confirmed, rename the heading to "Team additions" and remove "TO-CONFIRM".

## 5. Other open items in the hand-in checklist

- Week 11/12 Jira screenshot in `docs/img/`.
- Gemini key rotated (if a real key was ever shared).
