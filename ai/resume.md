<!-- The handoff sheet of this repo (protocol: ~/Repo/script/claude/resume.md).
     The launchd backstop com.zerodte.resume reads the section from `# In progress` to the first `---`;
     notes go in this comment, never inside the section. Finished entries move to resume-done.md.
     This repo is PUBLIC: no personal health or household facts in this file. -->

# In progress

**Current: D-080, the nightly sleep check (2026-12-02).**

- What: a Sleep card on Today, like the eating check (D-079). A night belongs to its evening's date. "In bed by 22:00"
  (lights out) can be tapped at bedtime (18:00–22:00) or the next morning until 12:00; "Late" from 22:00 until noon;
  in bed → late until noon, never back; one-minute Undo; unticked at noon = unknown. Morning prompt on Today while
  last night is not ticked. Badges by total good nights (7, 30, 100, 365, 1000). The owner's pickers 2026-12-02, all
  recommended; 22:00 is the owner's rule (no source says it is best).
- Steps: [x] lib/sleep.ts + unit  [x] DayRecord.sleep  [x] SleepCard + Progress tiles  [x] badges  [x] docs  [x] e2e
  [x] D-081 Undo while open (owner's mid-turn ask)  [x] gates (289 Vitest, build, 19 e2e)  [ ] commit, push, compact

---
