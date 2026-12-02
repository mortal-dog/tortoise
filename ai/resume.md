<!-- The handoff sheet of this repo (protocol: ~/Repo/script/claude/resume.md).
     The launchd backstop com.zerodte.resume reads the section from `# In progress` to the first `---`;
     notes go in this comment, never inside the section. Finished entries move to resume-done.md.
     This repo is PUBLIC: no personal health or household facts in this file. -->

# In progress

**Current: D-079, the daily eating check (2026-12-02).**

- What: Today gets two buttons, "Ate healthy today" (only from 21:00 local) and "Ate unhealthy today" (any time);
  healthy can change to unhealthy until the day closes; yesterday can be ticked until 12:00 the next day, after that an
  unticked day is unknown; after 21:00 an unticked Today shows a prompt (no push: no server); badges count total healthy
  days (7, 30, 100, 365, 1000, our rule). The owner's pickers 2026-12-02, all four recommended. Replaces D-001's
  "exercise only" for eating.
- Steps: [x] data (DayRecord.eating) [x] rules src/lib/eating.ts + tests/unit/eating.test.ts [x] Today EatingCard +
  tests/e2e/eating.spec.ts [x] badges (Clover … Evergreen, metric healthyDays) [x] docs [x] gates green (282 Vitest,
  build, 18 e2e) [ ] commit, push, compact
- Next: commit, push, compact-ai.

---
