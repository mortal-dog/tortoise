---
name: compact-ai
description: Save this session into the repository's ai/ folder by hand, like a compaction but onto disk and into git - rewrite ai/now.md (current state), update ai/memory/ (one file per fact, plus the MEMORY.md index), square ai/resume.md (the handoff sheet) with what was done, then commit those files and push. Nothing else updates them; a session that ends without this loses what it learned. Use when the owner says "compact ai", "run compact ai skill" or "save context", or unasked at the end of every finished job.
---

# compact-ai: write this session to `ai/`, commit, push

**This skill is the only writer of `ai/now.md` and `ai/memory/`.** The
handoff sheet `ai/resume.md` is also kept by the session doing a long job, step
by step; this skill squares it with what was done. Run it from this session's
own context - nothing else can, because context is not on disk until this
writes it there. Run it unasked at the end of every finished job, after its commit and push ([AGENTS.md](../../../AGENTS.md) rule 9, D-064).

Why it exists: the repository holds its own context so that any agent, on any
machine, can continue the work from a fresh clone (D-101). An agent's private
memory is not used - no agent keeps a global memory, by the owner's setting - so a
fact that is not written here is lost. The rules this follows are [`AGENTS.md`](../../../AGENTS.md)'s; where they differ from this page,
they win.

## 0. Keep the checked-in context bounded

The owner chose bounded retention on 2026-12-10. A compaction must leave these
hard ceilings in force; a KiB is 1,024 bytes:

| Path | Maximum |
| --- | ---: |
| `ai/now.md` | 96 KiB |
| `ai/resume.md` | 32 KiB |
| `ai/resume-done.md` when present | 96 KiB |
| `ai/blockers.md` when present | 16 KiB |
| `ai/memory/MEMORY.md` | 16 KiB |
| `ai/memory/` | 256 KiB |
| all regular files under `ai/` | 512 KiB |

A result over a ceiling is not a warning: compact it, check again, and do not
commit until it passes. Keep exact owner words, numbers, paths, commands, SHAs
and live next steps. Remove a duplicate historical copy when its source of
truth already lives in the current documents, review records, Git, or a durable
memory fact; do not compress that copy into a lower-fidelity version. When
`resume-done.md` is over its ceiling, delete its oldest whole `##` entry,
newest-first, until it fits. Git keeps the removed text.

## 1. Rewrite `ai/now.md`

Read the current file, then write the new one: the old page plus what this
session changed, minus what is no longer true. It holds what a new session
needs at its start: open work and the exact next steps, standing rules and
decisions with their reasons and the owner's words (quoted verbatim, in his
language), live dated items, pitfalls still worth knowing, and pointers to
files and commits.

**Keep information, not tokens.** Drop duplicates (keep the latest, fullest
copy), what is useless (abandoned plans, trial-and-error noise, consumed tool
output), contradictions (reconcile them: "it is X, not the earlier Y, because
Z"), and completed history already held by a canonical source. Numbers, paths,
commands, SHAs, the owner's words and unfinished next steps stay verbatim.
Never summarise a retained fact to save space. **No per-session log:** a "this
run did ..." paragraph belongs in the commit message; keep only its lasting
effect.

**Check every old section before keeping it.** For each, ask whether the file,
job, sheet entry, run or date it names is still so (`ls`, `git log`, the
sheet); what is no longer true is removed or rewritten as what is true now,
never left beside the new section.

**Order the page for a reader who reads its top first:** the open work with its
exact next steps, then the standing rules and live pitfalls, then only the
minimum current background needed to act safely. Point to canonical finished
history instead of repeating it. If the page cannot fit, remove duplicated or
obsolete history; do not drop an active blocker or next step.

## 2. Update `ai/memory/`

- A durable fact about this project learned this session: one file per fact,
  with frontmatter `name`, `description` and `metadata.type`, and one line in
  `ai/memory/MEMORY.md`. Update an existing file rather than add a duplicate.
- A fact that turned out wrong or no longer matters: fix it, or delete the file
  and its index line.
- **This repo is public** ([AGENTS.md](../../../AGENTS.md) rule 1): `ai/now.md` and `ai/memory/` hold project facts only - no health answers, family, employer, home city, exact age or birth date.
- A rule that would hold in every repository: **do not write it anywhere
  global.** The global instruction file is the owner's to edit; put the
  proposed line in the report for him.
- Search the existing facts and documents before adding a file. Link to a
  canonical claim instead of adding a duplicate.

## 3. Square `ai/resume.md`

Only the section from `# In progress` to the first `---`.

- Work still in flight: its entry is current - **Done** with idempotency
  marks, **Next**, **Don't forget**.
- Work finished: move the entry below the `---` (or to `ai/resume-done.md`
  where one exists), and leave `**Current: empty.**` alone on its line when
  nothing else is in progress. No `^## ` line may stay in the section: the
  night alarm resumes a sheet while it is non-empty.
- Keep `resume-done.md` newest-first. If it is over its ceiling, remove the
  oldest complete entry, not lines from a retained entry.
- Keep the comments at the top of the file as they are.

## 4. Check the bounded context

Run:

```bash
python3 - <<'PY'
from pathlib import Path
kib = 1024
files = {
    "ai/now.md": 96 * kib,
    "ai/resume.md": 32 * kib,
    "ai/resume-done.md": 96 * kib,
    "ai/blockers.md": 16 * kib,
    "ai/memory/MEMORY.md": 16 * kib,
}
sizes = {name: Path(name).stat().st_size for name in files if Path(name).is_file()}
sizes["ai/memory/"] = sum(p.stat().st_size for p in Path("ai/memory").rglob("*") if p.is_file())
sizes["ai/"] = sum(p.stat().st_size for p in Path("ai").rglob("*") if p.is_file())
limits = {**files, "ai/memory/": 256 * kib, "ai/": 512 * kib}
errors = [(name, size, limits[name]) for name, size in sizes.items() if size > limits[name]]
for name, size in sizes.items():
    print(("OVER" if size > limits[name] else "OK"), name, size, "/", limits[name])
raise SystemExit(1 if errors else 0)
PY
```

Do not commit while the check is red. Re-run it after any final edit to `ai/`.

## 5. Commit and push only `ai/`

```bash
git add -- ai
git commit -m "ai: <one line of what changed>" -- ai
git push origin main
```

- **The subject is `ai: <one line of what changed>`**: this repo's own form for its context commits (see `git log`).
- **Never `git add -A` or `commit -a`**: the working tree may hold other
  uncommitted work; the pathspec commits `ai/` alone. A new file under `ai/`
  must be added before the pathspec commit, or it is left out.
- No change, no commit.
- A push the remote rejects because `main` moved: `git pull --rebase` only when the working tree is clean apart from `ai/`; otherwise leave the commit unpushed and say so. Never force-push.
- If the owner has said not to commit in this session, stop after step 3 and
  say what is waiting.

## 6. Report

Two or three lines: which files changed, every `ai/` size as the check reported
it, the commit SHA, pushed or not and why not, and any proposed global rule from
step 2.
