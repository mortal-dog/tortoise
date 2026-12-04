<!-- The handoff sheet of this repo (protocol: ~/Repo/script/claude/resume.md).
     The launchd backstop com.zerodte.resume reads the section from `# In progress` to the first `---`;
     notes go in this comment, never inside the section. Finished entries move to resume-done.md.
     This repo is PUBLIC: no personal health or household facts in this file. -->

# In progress

**Current: the 2026-12-04 asks are finished and committed (D-083 to D-092); next: push, the manual deploy run the
owner asked for ("i want to use new app immidiately"), then compact-ai.**

- Gates on the final tree: `pnpm check`, 295 Vitest, build, 19 e2e, all green (2026-12-04 18:01 ET).
- If the session stops here: check `git log origin/main` for the commit "feat: finish the 2026-12-04 asks"; push if
  missing; the deploy run needs the owner's yes (`gh workflow run ci.yml` with deploy on); then run compact-ai.

---
