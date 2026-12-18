# Tortoise — the general plan

> Slow and steady, to 99.

Tortoise is a phone app (a PWA) that keeps a 60-year exercise plan on track, one day at a time. It shows the day's session,
guides it with timers, records what was done, and tracks levels and milestones over the decades. It is about exercise,
with two daily checks of one tap each: healthy eating (D-079) and in bed by 22:00 (D-080).

## Goals (the owner's, 2026-11-21)

1. **At 99:** a straight back, and still able to jump and run.
2. **A handstand:** not possible yet; one day.
3. **The splits:** the side split and the front split.
4. **The app:** a plan for every day, a record of whether each day's exercise was done, and achievement milestones.

## The plan in three parts

### 1. [App design](1-app-design.md)

- A private, offline app at <https://tortoise.doctornova.net>, iPhone first, on every platform (D-047). The data
  stays on the device, with a copy in the user's own Google Drive once they sign in, synced by itself and the same on
  every signed-in device (D-054, D-055, D-071); there is no server.
- Four tabs: **Today** (the day's cards and one-tap logging), **Week** (each day's exercises, and what was done),
  **Progress** (the streak numbers and badges, D-062, D-067) and **Settings** (profile, units, the Google Drive
  sync, and in About the equipment: a yoga mat, a jump rope, one pair of dumbbells, D-063). Each exercise's name opens its YouTube video (D-056).
- A full-screen **session player** with timers and sound cues. There is no fitness test (D-067).
- A day is done only when every part of it is done (D-099); the streak forgives one missed day, and two in a row break
  it.
- Today shows about how many kcal the day's finished training burned, from the profile in Settings (D-100).

### 2. [Exercise plan](2-exercise-plan.md)

- Equipment: one pair of fixed dumbbells and a jump rope; no bar. Nothing to buy.
- Every day: a 15-minute **morning block** after waking (straight back, wrists, handstand practice, balance), then at
  lunch to mid-afternoon the main session with a 10-minute split block straight after it, in one sitting. Leg training
  (strength, running, jumping) has a day of rest between sessions (D-088); Tuesday's brisk walk is optional (D-090).
- Knees (D-097): a knee cue on every exercise that loads the knee, no walking with a load, and a pool version of the
  run and walk days for a knee that needs a rest (D-098).

  | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
  |---|---|---|---|---|---|---|
  | Strength A | Brisk walk (optional) | Strength B (upper body) | Intervals | Strength C (upper body) | Long outdoor run | Light: walk + flexibility |

- About 6½–7½ hours in a full week, plus Sunday's walk. Every fourth week is light, and progression ladders carry every
  exercise forward for decades; there is no fitness test (D-067).
- Every number taken from evidence names a source in [sources.md](sources.md); the plan's own choices are marked
  *our rule*.

### 3. [Implementation](3-implementation.md)

| Phase | Builds |
|---|---|
| 0 | Scaffold and guardrails |
| 1 | The plan as data |
| 2 | Storage and core logic |
| 3 | Today and Week |
| 4 | Session player |
| 5 | Library and content |
| 6 | Tests, progress and milestones |
| 7 | Settings, backup and reminders |
| 8 | Deploy, install and the real-phone check |
| 9 | Later, optional extras |

The stack is React 19, TypeScript, Vite, Tailwind, TanStack Router, zod, Vitest, Playwright (WebKit) and GitHub Pages.

### Alongside

- [Decisions](decisions.md): every choice, who made it, and why.
- [Sources](sources.md): the studies and guidelines behind every number.

## Constraints

| | |
|---|---|
| Equipment | One fixed dumbbell pair (7–15 kg each), a jump rope, a wall, a chair, a sofa, a stair, the floor; no bar (D-056) |
| Time | About 60–70 min on weekdays (15 in the morning, the rest later), 1.5–2 h on Saturday, about 45 min plus a walk on Sunday; a day counts only when all of it is done (D-099) |
| Outdoors | Runs outside whenever the weather allows; a longer brisk walk indoors otherwise (D-056), or a swim where a pool is at hand, for a knee that needs a rest (D-098) |
| Phone | iPhone first, with the app installed from Safari; Android phones and desktop browsers work too (D-047) |
| Privacy | The repo is public, so it holds no personal facts. Personal data lives only on the phone |

## Status

- **2026-11-21:** the plan is written: these documents, plus `CLAUDE.md` and `README.md` at the repo root. There is no code
  yet, by the owner's instruction (D-021).
- **2026-11-21, review:** every document was checked against the others, and every source was read again in its raw
  text. The evidence wording was tightened, the weekly hours were recounted, and gaps in the rules were closed (D-029
  to D-035).
- **2026-11-22:** the owner started the building ("implement phase 0 to 3"). Phases 0 to 3 are done: the scaffold and
  its guardrails, the plan as data, the storage and core logic, and the Today and Week screens.
- **2026-11-22, later:** the owner asked for all the remaining phases. Phases 4 to 7 are done (the session player, the
  library, the Tortoise Test and Progress, settings with backup and reminders), and Phase 9's offline parts (spoken
  coaching, progress photos). CI/CD now runs twice a day and by hand, never on a push (D-039). Next is Phase 8: the
  domain, the first deployment and the checks on the phone.
- **2026-11-23:** the owner's asks reshaped the app: the Drive sync as the only backup (D-054, D-055); safer and fewer
  exercises, 34 under well-known names, no bar, no library, the videos played in the app on a tap (D-056, D-060,
  D-061); day pages that show what was done and no pause (D-057); badges (D-058); a shorter Progress without the Shell,
  photos or charts (D-062); the equipment in About (D-063).
- **2026-11-27:** the Drive sync keeps every signed-in device the same, both ways; a new phone where the plan was just
  chosen takes Drive's progress, and two different plans with progress ask the user which side stays (D-071).
- **2026-12-02:** a daily eating check on Today: "Unhealthy" at any time, "Healthy" from 21:00, yesterday until noon,
  a prompt on Today after 21:00 and badges for healthy days in all (D-079). It narrows D-001's "exercise only".
- **2026-12-02, later:** a nightly sleep check: in bed, lights out, by 22:00, ticked at bedtime or the next morning
  until noon, with badges for good nights in all (D-080); a tick on either check can be undone while its day is open
  (D-081).
- **2026-12-03:** the handstand strength track became pike push-up holds, from hands on the sofa to feet on a chair
  (D-082): the pike push-up was too hard.
- **2026-12-04:** handstand skill H1 became floor push-ups (D-083); preparation countdowns are 10 seconds, including the timed jump-rope warm-up (D-084); strength exercises now run one at a time (D-085).
- **2026-12-04:** non-weather exercise alternatives and week swaps were removed; progression changes remain explicit
  check-ins (D-086). Every exercise now explains its purpose and names the muscles to feel (D-087, D-092). Leg training
  got a day of rest between sessions (D-088): Strength B and C became upper body, the bridge moved to Monday and the
  forearm plank joined Wednesday (D-089), and Tuesday's run became an optional brisk walk (D-090). H1 became a 45-s high
  plank instead of daily push-ups (D-089); the strength ladders start at level 2 (D-091); every timer's Start and side
  change got 10 s (D-092).
- **2026-12-04, later:** the get-ready time became a setting, 6 s unless changed (D-093); the wrist warm-up became 60 s;
  Today's cards say what each session is for instead of listing its exercises (D-094); the get-ready time is set by − and
  + from 0 to 9 s (D-095); back from a tab leaves the app instead of going to another tab or a sub page (D-096).
- **2026-12-06:** a knee review of every exercise: knee cues, a section on the knees and the meniscus, and grip holds
  standing still in place of loaded walking (D-097); the run and walk days got a pool version (D-098).
- **2026-12-07:** a day is done only with every part done; the status for a day done in part is gone (D-099). Today
  shows the calories the day's finished training burned (D-100).
