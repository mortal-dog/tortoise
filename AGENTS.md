# Tortoise — rules for AI sessions in this repo

Tortoise is a private, offline iPhone app (a PWA) for a 60-year exercise plan: the goal is a straight back, jumping and
running at 99, plus a handstand and the splits. It covers exercise, plus two daily checks: healthy eating (D-079) and in bed by 22:00 (D-080).

**Status:** building. Phases 0 to 7 and Phase 9's offline parts are done (2026-11-22); Phase 8, the deployment and the
phone checks, is next. See `docs/3-implementation.md`.

## Map

| File | Holds |
|---|---|
| `docs/plan.md` | The general plan: goals, the three parts, constraints, status |
| `docs/1-app-design.md` | Screens, rules (calendar, streak, progression), data model, iPhone constraints, visual design |
| `docs/2-exercise-plan.md` | The week, every session and dose, progression ladders, the first 13 weeks, the stages to 99, milestones, safety, the exercise videos |
| `docs/3-implementation.md` | Stack, phases 0–9 with done-criteria, testing, deploy, risks |
| `docs/decisions.md` | Every decision as a D-number (the next number is at the top) |
| `docs/sources.md` | Every source, with the finding read in its raw text |
| `ai/now.md`, `ai/memory/` | The current state and the project's facts; **read them, and `ai/resume.md`'s in-progress section, at the start of every session** (no hook injects them) |
| `ai/resume.md` | The handoff sheet (global §0); a finished entry is cleared, its lasting effect written into `ai/now.md` or `ai/memory/` |
| `ai/archive/` | Frozen history: the old finished handoff entries in `ai/archive/resume/`; never deleted to make room |
| `.github/skills/<name>/SKILL.md` | This repo's own skills, for any agent, when it has any (none today). `compact-ai` is the shared one at `~/Repo/script/.github/skills/compact-ai/SKILL.md`; no copy or link here (D-103) |
| `src/data/` | The plan as data (schema, sessions, ladders, milestones, energy, sources); changes with the plan docs (rule 6) |
| `src/lib/` | The rules as pure functions (calendar, day status and streak, check-ins, milestones, badges, calories) and the IndexedDB layer |
| `src/routes/`, `src/components/` | The screens (TanStack Router, file-based) |
| `tests/` | Vitest (`unit`, `content`, `db`, `component`, `guard`) and Playwright (`e2e`) |

## Rules

1. **This repo is public.** No personal facts go in any committed file: not in docs, code, tests, `ai/now.md`, `ai/memory/`
   or commit messages. That covers health answers, family, employer, home city, and an exact age or birth date. Profile
   values live only on the phone (D-022). When `compact-ai` runs here, `ai/now.md` and `ai/memory/` hold project facts
   only.
2. **English only** in committed files.
3. **Gates before every commit of code:** `pnpm check && pnpm test && pnpm build && pnpm e2e`, chained with `&&`.
   The personal-term guard needs the untracked key file `.guard-key` (D-034); add a term with `pnpm guard:hash`.
4. **Numbers need sources.**
   - A number in the plan names a source in `docs/sources.md`.
   - The source must be read in its raw text (a PubMed abstract via E-utilities, a full text or a guideline), never a
     search or AI summary.
   - The plan's own choices are marked *our rule*.
5. **Decisions** get a D-number in `docs/decisions.md`.
   - The owner's decisions go through a picker.
   - Construction choices are builder's rulings, which the owner may overturn.
6. **Docs and data change together** (from Phase 1). A plan change updates `docs/2-exercise-plan.md`, the plan data and,
   for a number, `docs/sources.md`, in one commit.
7. **UI rules:**
   - no grey for text, labels or icons, only for disabled controls and locked badges (D-058);
   - iPhone first; offline;
   - no third-party requests at runtime, except Google's sign-in and Drive, only after the user signs in for the
     Drive backup (D-054), and YouTube's privacy-enhanced player (`youtube-nocookie.com`), only after the user taps an
     exercise's name (D-060);
   - English UI.
8. **Publishing:** GitHub Actions checks, tests and builds twice daily and on demand. Only an
   owner-approved manual run of `.github/workflows/ci.yml` with `deploy` enabled publishes Pages.
9. **Finish every job with commit, push and compact, unasked (D-064).** When a job's gates are green: commit, push to
   `main`, then run the shared `compact-ai` skill (`~/Repo/script/.github/skills/compact-ai/SKILL.md`, with the settings below). The owner: "record this rule: every time, commit, push and compact; no
   special instruction from me needed, it is the default routine" (his picker: this repo only). It replaces, here only,
   the picker before a push to `main` and the global "do not run compact-ai unasked". A manual deploy run
   (`gh workflow run ci.yml` with deploy on) requires his approval. Scheduled runs check the app.
10. **Before every commit, docs, code and badges agree (D-068).** Read the change against every doc that describes it
    (`docs/plan.md`, `docs/1-app-design.md`, `docs/2-exercise-plan.md`, `docs/3-implementation.md`,
    `docs/decisions.md`, this file) and fix what no longer matches. Then check the badges (`src/data/milestones.ts`,
    `src/lib/badges.ts`): no badge may become impossible, much harder or much easier to earn through the change
    (a removed or renamed ladder, level, session, metric or record). `tests/unit/badges.test.ts` catches an
    unearnable badge; difficulty is judged by hand. The owner: "check this before every commit".

## compact-ai settings

- **Commit subject** `ai: <one line of what changed>`.
- **Delivery** Commit to `main` and push to `origin main` (rule 9).
- **Size check** Use the shared skill's check.
- **Public repo** `ai/now.md`, `ai/memory/` and `ai/archive/` hold project facts only (rule 1).

## Commands

| Command | Does |
|---|---|
| `pnpm run init` | Sets up a checkout: updates pnpm on PATH if it is older than the pin, moves the pin up to a newer PATH pnpm, then installs (D-102); `--frozen-lockfile` demands the pinned version |
| `pnpm dev` | The dev server (no service worker, no Content Security Policy) |
| `pnpm check` | Biome, then TypeScript for the app and for the service worker |
| `pnpm test` | Vitest: unit, content, database, component and guard tests |
| `pnpm build` | The production build in `dist/`, with the precache list and the security policy |
| `pnpm e2e` | Playwright on WebKit's iPhone profile; it builds and serves `dist/` itself |
| `pnpm icons` | Redraws the app icons in `public/` |
| `pnpm guard:hash < file` | Adds banned personal terms, one per line, to the guard list as keyed hashes |
