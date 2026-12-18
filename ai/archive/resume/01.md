<!-- Finished handoff entries of this repo, newest first (protocol: ~/Repo/script/claude/resume.md).
     This repo is PUBLIC: no personal health or household facts in this file. -->

## 2026-12-06: knee review and the pool mode (D-097, D-098) — done 2026-12-06 08:58 ET

- What: the owner (translated): protect the meniscus and knees; swimming as an alternative besides outdoor/indoor;
  loaded walking at most 20% of body weight; review the exercises, adjust and add reminders; "you decide".
- Steps: [x] sources read (efetch)  [x] knee cues, grip holds, §13  [x] pool variant in data and app  [x] docs +
  D-097/D-098  [x] gates (314 Vitest, 21 e2e)  [x] commit, push (`d53207b`)  [x] compact

## 2026-12-04: back from a tab leaves the app (D-096) — done 2026-12-04 20:09 ET

- What: the owner: back from a top-level page "should exit the app . but current behavior is move to previous other
  top level page, worst thing is it back to sub page"; then "commit push and mannual trigger ci/cd".
- Steps: [x] `nav-history.ts` + `main.tsx`  [x] unit + e2e tests (e2e fails without the fix)  [x] docs + D-096
  [x] gates (307 Vitest at maxWorkers 2, 20 e2e at 1 worker: the Mac was swapping)  [x] commit, push (`4b319d7`)
  [x] manual deploy run 47459177439 green  [x] compact

## 2026-12-04: get-ready time by − and +, 0–9 s (D-095) — done 2026-12-04 19:34 ET

- What: the owner: "still use 6s as default, but lets add + and - button so usuer can randomly define the any seconds
  between 0s upto 12 sec", then "nope up to 9 seconds", then "commit push and mannual trigger ci/cd".
- Steps: [x] stepper + clamp 0–9 + 0 s starts at once  [x] tests (301 Vitest, 19 e2e)  [x] docs + D-095
  [x] commit, push (`16d4b33`)  [x] manual deploy run 47455079909 green  [x] compact

## 2026-12-04: configurable get-ready time (default 6 s), wrist warm-up 60 s, session purposes on Today (D-093, D-094) — done 2026-12-04 19:18 ET

- What: the owner: "10 sec prepare time too long now. make it default to 6 seconds. and make it configurable in
  settings. and these new settings should be synced smoothly with old states in google drive. and wrist warm up 90
  seconds is too .how about 60 sec ?"
- Mid-turn ask: "in the today page wo don't need to list all exercises under monrning block , strenth, and both splits
  short form etc. just tell what is the purpose this section of exercise" → D-094 (`Session.purpose`, plan §6 table).
- Steps: [x] settings field + sync safety  [x] player uses it  [x] Settings UI  [x] wrist 60 s (plan doc + data)
  [x] docs + D-093, D-094  [x] gates (299 Vitest, build, 19 e2e)  [x] commit, push (`562c53e`)
  [x] manual deploy run 47453081324 green (owner's picker)  [x] compact

## 2026-12-04: finish another AI's half-done asks (D-086 to D-092) — done 2026-12-04 18:49 ET

- What: the owner's six asks (10-s preparation and side changes, harder items, one item each with no alternatives but
  indoor/outdoor, a day of recovery per muscle group, purposes naming the muscles, the plank) were half done by
  another AI (`396f5b8` pushed; D-086 to D-088 uncommitted, red). Reviewed, finished, made sync-safe; the owner's
  pickers: bridge on Monday, Tuesday optional walk, H1 high plank 3 x 45 s, forearm plank Wednesday, strength ladders
  start at level 2; then "make decisions for me".
- Steps: [x] review  [x] data and code  [x] docs (D-086 to D-092, D-009 hours)  [x] gates (295 Vitest, build, 19 e2e)
  [x] commit, push (`a866edb`)  [x] manual deploy run 47449341214 green (owner's picker)  [x] compact


## 2026-12-02: the nightly sleep check and Undo while open (D-080, D-081) — done 2026-12-02 12:58 ET

- What: a Sleep card on Today, like the eating check (D-079). A night belongs to its evening's date. "In bed by 22:00"
  (lights out) can be tapped at bedtime (18:00–22:00) or the next morning until 12:00; "Late" from 22:00 until noon;
  in bed → late until noon, never back; one-minute Undo; unticked at noon = unknown. Morning prompt on Today while
  last night is not ticked. Badges by total good nights (7, 30, 100, 365, 1000). The owner's pickers 2026-12-02, all
  recommended; 22:00 is the owner's rule (no source says it is best).
- Steps: [x] lib/sleep.ts + unit  [x] DayRecord.sleep  [x] SleepCard + Progress tiles  [x] badges  [x] docs  [x] e2e
  [x] D-081 Undo while open (owner's mid-turn ask)  [x] gates (289 Vitest, build, 19 e2e)  [x] commit, push (`1926fca`), compact


## 2026-12-02: the daily eating check (D-079) — done 2026-12-02 12:35 ET

- What: Today gets two buttons, "Ate healthy today" (only from 21:00 local) and "Ate unhealthy today" (any time);
  healthy can change to unhealthy until the day closes; yesterday can be ticked until 12:00 the next day, after that an
  unticked day is unknown; after 21:00 an unticked Today shows a prompt (no push: no server); badges count total healthy
  days (7, 30, 100, 365, 1000, our rule). The owner's pickers 2026-12-02, all four recommended. Replaces D-001's
  "exercise only" for eating.
- Steps: [x] data (DayRecord.eating) [x] rules src/lib/eating.ts + tests/unit/eating.test.ts [x] Today EatingCard +
  tests/e2e/eating.spec.ts [x] badges (Clover … Evergreen, metric healthyDays) [x] docs [x] gates green (282 Vitest,
  build, 18 e2e) [x] commit, push (`faa4837`), compact

## 2026-11-27: Drive sync of all state across devices (D-071) — started 2026-11-27 14:23 ET, done 2026-11-27 14:32 ET

**Why:** the owner (translated): on sign-in a just-started device must take Drive's progress, and Drive must carry
every state (days kept, days missed, badges, progress, settings); when both sides hold progress that cannot be merged
sensibly, the user chooses which side overwrites the other, confirmed again and again when the overwritten side is
older or larger.

**Steps**
- [x] ♻️ one shared `tortoise.json` with a generation; two-way merge; legacy device files merged and deleted
- [x] ♻️ first sync ranks progress > plan > nothing; same plan merges; different plans → SyncConflictDialog (REPLACE
      typed when the replaced side holds more or older history)
- [x] ♻️ spoken cues into the settings record; undone swaps keep their record
- [x] ♻️ D-071, docs 1-app-design §10, 3-implementation Phase 8 row, plan.md
- [x] ♻️ gates green: 261 Vitest in 29 files, build, 16 e2e
- [x] ⚠️ committed and ⛔ pushed 5d0bb73 (rule 9) — do not push again
- [x] ♻️ compact-ai run

## 2026-11-23: equipment in Settings › About; bring the design docs up to date — started 2026-11-23 18:10 ET, done 2026-11-23 18:14 ET

**Why:** the owner (translated): "we changed a lot of code and features, so update the design docs to match; and in
Settings › About write all the equipment the app needs: a yoga mat, a jump rope, dumbbells. Those three are enough;
walls, chairs and the like everyone has, no need to buy them, right?"

**Steps**
- [x] ♻️ About lists the equipment (mat, rope, one dumbbell pair; household: wall, chair, sofa, books, a step); D-063
- [x] ♻️ plan doc header and D-003/D-006 note the mat
- [x] ♻️ sweep docs/1-app-design.md, docs/plan.md, docs/3-implementation.md for stale features
- [x] ♻️ later ask: "commit, push and compact every time, by default" → his picker "Tortoise only": CLAUDE.md rule 9,
      D-064, ai/memory/finish-with-commit-push-compact.md
- [x] ♻️ gates green: 264 Vitest, build, 16 e2e
- [x] ⚠️ committed and ⛔ pushed 4dad116 (rule 9) — do not push again
- [x] ♻️ compact-ai run

## 2026-11-23: play the exercise videos inside the app — started 2026-11-23 17:57 ET, done 2026-11-23 18:09 ET

**Why:** the owner (translated): "can the video play inside the app instead of leaving it?"; his picker: "play in the
app, load only on tap" (rule 7 gains YouTube's no-cookie player, only after a tap).

**Steps**
- [x] ♻️ check every video in src/data/videos.ts allows embedding (playableInEmbed); replace any that does not
- [x] ♻️ a video sheet: tap the name → dialog with a youtube-nocookie iframe (+ "Open in YouTube"); CSP frame-src;
      referrer policy so YouTube's embed accepts it
- [x] ♻️ CLAUDE.md rule 7, D-060, design doc, plan Appendix A paragraph; tests
- [x] ♻️ gates green: check, 267 Vitest, build, 17 e2e; all 44 videos playableInEmbed; the embed loads in real Chrome
- [x] ⚠️ committed (see git log: "the exercise videos play inside the app") — check git log before committing again
- [x] ♻️ the cut to 35 done: data, plan doc, Appendix A, D-061; 267 Vitest green
- [x] ♻️ later ask (done, D-062, gates green 263 Vitest + 16 e2e): remove from Progress: outdoor sessions, The Shell, photos, test trends, levels over time
      (then "finally commit push and compact")
- [x] ⛔ pushed ec23c75 and df84136 together (his picker, then "finally commit push and compact") — do not push again
- [x] ♻️ later ask: "48 still too many" → his picker "cut to 33" (it is 35: the table miscounted cardio as 6):
      splits 12→6 (drop seated straight-leg raise, frog, horse stance, side-lying leg raise, 90/90, puppy pose; blocks
      hold 2 positions longer); handstand 12→9 (bail into kick-up, back-to-wall into freestanding, drop wall HSPU:
      strength track S1–S3 pike push-ups); strength 13→10 (drop bodyweight squat → unloaded squats in the warm-up,
      step-up → Wed B1 is the squat ladder, half-kneeling press → Friday A1 wide goblet / A2 push-up / B1 row / B2 side
      plank); cardio 5→4 (run-walk + easy run → Run, no video). D-061.
- [x] ♻️ compact-ai run (dab452f)

## 2026-11-23: safer, fewer exercises; no bar; no library page; an indoor walk for rainy runs; day pages; badges; a still tab bar — started 2026-11-23 17:25 ET, done 2026-11-23 17:57 ET

**Why:** the owner, 2026-11-23 (translated): "change every exercise that is easy to do wrong and hurts you into
another one (by injury risk, not complexity); too many kinds of exercise, simplify; delete the library, each exercise
gets a name and a YouTube link, no text; replace every bar exercise, there is no bar, only dumbbells and a rope at home;
give running an alternative such as climbing stairs".
His pickers: keep the freestanding handstand goal (handstand drills unchanged); splits unchanged; the exercise name
opens YouTube, no library page; stairs replace the run indoors, the rope stays its own drill.

**Steps**
- [x] ♻️ read the plan doc, the data (exercises, ladders, sessions, tests, milestones, videos) and the library routes
- [x] ♻️ the new exercise list, 80 → 49 (builder's rulings, to record as D-056/D-057):
      removed pistol, scapular/archer/pseudo-planche push-ups, both RDLs, pullover, Nordic, Cossack, bent-over row,
      single-leg reach, Copenhagen, tibialis raise, hollow rock, L-sit, broad jump, single-leg hop, pogo, skater,
      strides, marching, easy cool-down (→ walk), brisk walk (→ walk), rope skills (→ rope, no double-unders or
      criss-cross), leg swings, upper-back extension, heel-to-toe walk, all 5 bar drills; added stair-climb.
      Hinge ladder → bridge ladder (bridge, single-leg, hip thrust on the sofa); pull ladder → one-arm row ladder;
      Friday: half-kneeling one-arm press, wide goblet squat; broad-jump and dead-hang tests → jump-and-reach test,
      farmer hold stays; pull-up and dead-hang milestones go. Thursday stays rope intervals (rope unchanged); stairs
      were the indoor version of the runs; then the owner's picker 2026-11-23 ("stairs hurt the knees?"): a longer brisk
      walk indoors instead, Tuesday 45–60 min, Saturday at most 60 min; stair-climb removed (80 → 48 exercises).
- [x] ♻️ a background agent checked one YouTube video per exercise by its storyboard frames → src/data/videos.ts;
      later ask: well-known names only (21 renamed), no video for rope, run–walk, easy run, walk (44 videos)
- [x] ♻️ plan doc + data + tests changed together; library routes gone; names link to YouTube
- [x] ♻️ a checked YouTube link for every exercise (storyboard frames + title + channel)
- [x] ♻️ gates green 2026-11-23: check, 267 Vitest in 30 files, build, 17 e2e
- [x] ♻️ later ask (same turn, translated): a day page in Week, past or future, shows that day's exercises in full;
      a past day marks each exercise done or not, or says nothing was done. Remove the minutes / distance / effort /
      note fields and "Sick or injured" entirely: "the app does not care whether you are sick, injured or busy; only
      whether today's exercise is done, how much, and how far from the goal".
- [x] ♻️ later ask: Progress gets badges, one per milestone, Duolingo-like: grey until earned, tap or hover tells how
      to earn it, awarded automatically, never missed when earned (test each one), static with a shine effect, one
      consistent style (style is mine to choose).
- [x] ♻️ later ask: the tab bar flickers and shifts slightly when tabs are tapped; it must stay completely still.
- [x] ♻️ later ask: remove the "2/2" day ring from Today (done: DayRing.tsx deleted)
- [x] ⚠️ committed f9bdde3 — check `git log` before committing again
- [x] ⛔ pushed f9bdde3 to main (2026-11-23 17:51 ET) — do not push again; the next scheduled CI run deploys it. Push: the owner asked for it himself, 2026-11-23 (translated): "finally, commit and push and compact by yourself"
- [x] ♻️ compact-ai run (now.md, memory, this sheet)

## 2026-11-23: Drive sync only: renew the Google session by itself, remove the file backup and its reminder — started 2026-11-23 11:03 ET, done 2026-11-23 11:25 ET

**Why:** the owner, 2026-11-23: "make sure google drive sync is automatic, and remove other way to store backup and
retrieve and just show sync".

Later asks the same turn: "remove all other wordings. you can just show last sync date time" and "delete backup file
feature from settings".

**Done**
- [x] ♻️ read ai/now.md, ai/memory/drive-backup.md, the global note on browser-only OAuth renew
- [x] ♻️ built in the working tree (uncommitted): google.ts silent renew, sync.ts next-tap renew + triggers,
      public/oauth-silent.{html,js}, sw.ts exemption, CSP frame-src 'self', DriveCard shows only "Last sync", BackupCard /
      BackupReminder / share.ts deleted, importBackup merge-only, settings `backup` field gone; tests; docs + D-055
- [x] ♻️ gates green 2026-11-23: check, 287 Vitest in 32 files, build, 20 e2e
- [x] ⚠️ committed as "feat: the Google Drive sync is the only backup, and renews its sign-in by itself (D-055)" —
      check `git log` before committing again

- [x] ⛔ pushed 687985c to main on the owner's picker "Push and deploy now" — do not push again
- [x] ⛔ manual deploy run 45214620004 started — check `gh run view 45214620004` before starting another

- [x] ♻️ run 45214620004 green (deploy included); the live CSP has `frame-src 'self' https://accounts.google.com` and
      /oauth-silent.html and /oauth-silent.js answer 200

**Don't forget:** a new redirect URI (silent renew page) is the owner's step in the Google Cloud console — the owner
reported it done on 2026-11-23.

## 2026-11-23: beginner handstand ladder, the day's timing, and no pocket lock (owner's asks) — started 2026-11-23 10:08 ET, done 2026-11-23 10:40 ET

**What:** three owner asks, all decided (pickers 2026-11-23): (1) the handstand skill track H1 (feet on the wall in an L)
is too hard for a beginner and "6 min" reads as a 6-minute hold: add gentle floor and low-wall levels in front, hold-based
doses, the slot is a time box, not a hold; (2) make the day's timing explicit: morning block after waking; main session at
lunch to mid-afternoon, at least 3–4 h after the morning block; the split block right after the main session in the same
sitting (drink and 2 min), no separate sitting; (3) remove the pocket lock (the "Hold to unlock" layer) and keep the screen
awake whenever the app is open (wake lock for the whole app, not only a started session).

(4) **Owner's later asks, same day (a settings and scope sweep):** delete the Habits part (no tracking); delete Settings'
dumbbell weight, Daylight, Runs, Display, Reminders and Storage cards; keep the glass theme but delete the raindrops
(`src/lib/rain.ts` and its use); replace Backup with a Google sign-in and a Google Drive backup, modelled on the French
repo's `src/features/sync/{google,drive,sync}.ts` (token model, `drive.appdata` scope, one file per device), syncing by
itself at suitable moments.

**How far:** (3) DONE `a512c90` (D-050). (1) and (2) DONE in the commit "plan: a beginner's handstand ladder and the
day's timing" (D-051, D-052; gates green: 315 Vitest, 22 e2e). (4) the owner's pickers 2026-11-23: habits go entirely,
the plan's advice too (steps, snacks, outdoors, and their now unused sources); the file export/import stays as a small
fallback under the Drive backup; the Drive sync reuses the French app's Google client ID (the owner adds
`https://tortoise.doctornova.net` as an authorised JavaScript origin; the Settings screen must say when that is missing).

(4a) DONE in the commit "feat: a smaller app: no habits, daylight, reminders or raindrops (D-053)" (gates green: 281
Vitest, 21 e2e).

**Was next, now done:** (4b) the Google Drive backup, its own commit and D-054: port the French repo's `src/features/sync/google.ts`
(GIS token model, scope `drive.appdata` + email, session in localStorage), `drive.ts` (list/read/create/update in
`appDataFolder`) and `sync.ts` (one file per device, merge by `updatedAt` as the backup import does, D-032) into
`src/lib/sync/`; reuse the French app's `GOOGLE_CLIENT_ID` (its `src/lib/constants.ts`); CSP: allow
`https://accounts.google.com` (script, frame, connect) and `https://www.googleapis.com` (connect); auto-sync on open,
on return after a few minutes, when hidden, and after a session is saved, only with a live token; an expired token
waits for a tap ("Sync now"). Settings: a Google card above the file fallback (kept by the owner's picker); the Today
backup reminder only when Drive is not signed in. Owner step: add `https://tortoise.doctornova.net` as an authorised
JavaScript origin on that client; Settings says so when Google refuses the origin. Then NO push without a picker.

**Done (2026-11-23 10:40 ET):** (4b) committed as "feat: the backup goes to Google Drive, by itself (D-054)" (gates green:
288 Vitest, 21 e2e); the heavy tests' time limits in `4933a2a`. Not pushed: a push to main publishes at the next
scheduled run, so it waits for the owner's picker (CLAUDE.md rule 8). The owner's Google Cloud step (the origin) is
shown in the app's Google Drive card.

## Compact the closed sessions of 2026-11-22 — started 2026-11-22 16:24 ET, done 2026-11-22 16:30 ET

**Why:** the owner, 2026-11-22: "all other sessions are closed you can handle compact everything for other sessions".

**Where:** ib (`~/Repo/ib`), this repo, the global memory (`~/Repo/script`, `ai/global-memory/`). Not the doctornova
session (live since 17:19 local), not the folder outside any repo (no context there by the owner's rule).

**Done**
- [x] survey: french's two sessions ran compact-ai (`f793712` and a later one); tortoise's Phases 0-9 session ran it
  (`1825aba`); not compacted: ib `a0c1875d` (the money-flow layer on its /economy page, pushed 16:22 ET on the owner's picker),
  tortoise `eaef234b` (glass, D-048) and `a1d2a868` (install card, D-047)
- [x] ib: compacted and pushed `814f17b` (now.md header, open work, Built on 11-22, Analysis answers given on 11-22,
  recent commits; memory `money-flow-layer-d243`; resume-done: the push done) — **do not commit it again**
- [x] global memory: the two leftover notes were committed by their own session (`ff84d1f`, 16:44 local); added
  `sheet-empty-sentinel-stays`, corrected `playwright-ci-renders-without-gpu` (WebKit draws no blur) — `ae749b1`, pushed
- [x] french: clean, pushed, sheet empty (`2e3c9c9` its last compact)
- [x] tortoise memory: `ci-pipeline` (no blur in WebKit), `building-pitfalls` (glass screenshots, contrast margin, the
  sheet's sentinel), the index — committed with this entry's move

- [x] ♻️ `ai/now.md`'s pitfall pointer names the new topics; this entry moved here; `ai/` committed and pushed

**Don't forget:** sessions that close without compact-ai leave their lessons only in their transcripts (the newest 3 per
project survive): read their final reports. The project kept out of sweeps stays out of them, its leftovers too.

## CI: the glass theme made the e2e tests 2-3x slower and the player test flaky — started 2026-11-22 15:13 ET, done 2026-11-22 15:30 ET

**Why:** the owner, 2026-11-22: "fix all issues and run compact at end", after the report that since `af76e29` (D-048)
the e2e shards take 36-50 s on CI instead of 12-22 s, and the player test hit its 30-s limit twice.

**Where:** the main tree. Probes go to a branch `ci-probe` and run with
`gh workflow run ci.yml --repo mortal-dog/tortoise --ref ci-probe -f deploy=false` (a branch run never deploys; the
workflow's concurrency group queues runs one at a time). Delete `ci-probe` at the end.

**Done**
- [x] bisect on CI: `856d3d7` fast (17/19/13 s), `af76e29` slow; no single change fixed it: no blur (36/46/30 s), the
  Moving background switch off (33/41/74 s, flaky), reduced motion (42/50/40 s)
- [x] probes: 1x on CI 18/32/21 s, no timeout; 1x and a still backdrop 18/27/18 s (within the spread, not taken)
- [x] `5a32c8d` CI: render the e2e tests at 1x (D-049); gates green (311 Vitest in 33 files, 22 e2e); `ci-probe`
  deleted
- [x] `3fa4a81` Phase 8 checklist row for the glass; pushed to main on the owner's picker (push, then check); CI on
  main with deploy off green (run 45066211124: e2e 20/28/22 s, no retry)
- [x] ♻️ compact-ai ran: `ai/now.md` rewritten, `ai/memory/ci-pipeline.md` new, `building-pitfalls.md` and the index
  updated, this entry moved here

**Don't forget:** the next D-number is D-050; CI renders the e2e at 1x (`TORTOISE_E2E_DPR=1`); test a workflow change
on a branch with `-f deploy=false` (`ai/memory/ci-pipeline.md`).

## A smarter first run: detect the platform, install button, open the installed app — started 2026-11-22 13:15 ET, done 2026-11-22 14:48 ET

**Why:** owner 2026-11-22: "detect if already installed then open the app directly from browser; if not installed show
an install button; continue in browser stays; where a platform has no install button, show directions" and "we also
support desktop, Android, all platforms".

**Where:** done in a worktree (removed); the commit is on main. This job's decision is **D-047**.

**Done**
- [x] ♻️ research: install prompt (Chromium only), getInstalledRelatedApps for an in-scope PWA (Android Chrome 84+,
  desktop Chrome/Edge 140+, needs `related_applications` with `id` on desktop), navigation capturing opens the installed
  app from a link with `target=_blank` (desktop Chrome 139+); none of it in WebKit, so Apple platforms get directions
- [x] ♻️ `src/lib/install.ts`, `src/components/InstallCard.tsx`, `FirstRun.tsx`, manifest, tests, docs, D-047
- [x] ♻️ gates green on the committed tree: 286 Vitest tests in 31 files, 19 e2e
- [x] ⚠️ committed `856d3d7` and fast-forwarded main to it — **do not commit again**
- [x] ⛔ pushed to origin/main on the owner's picker, with the glass theme (`1825aba..af76e29`)

## A glass theme with subtle rain — started 2026-11-22 13:18 ET, done 2026-11-22 14:48 ET

**Why:** owner 2026-11-22: "a fancy semi-transparent theme all over the app, like glass, and raindrops moving slowly,
almost unnoticeably, on some screens; in a nutshell, a fancy modern theme with subtle dynamic effects".

**Where:** done in a worktree (removed); the commit is on main. This job's decision is **D-048**.

**Done**
- [x] ♻️ tokens and glass utilities in `src/styles.css`; `src/lib/rain.ts`, `src/lib/effects.ts`,
  `src/components/Backdrop.tsx`; glass on every surface; floating tab bar with a gliding pill; Settings → Display
  switch; photo viewer in a portal
- [x] ♻️ contrast guard over every glow overlap; `tests/unit/rain.test.ts`, `tests/component/backdrop.test.tsx`,
  `tests/e2e/look.spec.ts`; design §3, §3.7, §12, §13; D-048; screenshots checked (WebKit and Chrome)
- [x] ♻️ gates green: 311 Vitest tests in 33 files, 22 e2e
- [x] ⚠️ committed `af76e29` and fast-forwarded main to it — **do not commit again**
- [x] ⛔ pushed to origin/main on the owner's picker (`1825aba..af76e29`, with D-046 and D-047's commits); the
  scheduled run at 23:07 UTC deploys it

## Phases 4 to 9 and scheduled CI/CD — started 2026-11-22 08:54 ET, done 2026-11-22

**Why:** owner 2026-11-22: "do all the remaining phases" (in Chinese), and CI/CD "twice a day like the other repos,
plus manual, so pushes never trigger a run".

**Done**
- [x] CI/CD on a schedule (13:07 and 23:07 UTC) and by hand, one workflow `ci.yml` — `35f88ff` (D-039)
- [x] Phase 4, the session player — `d8e112c` (D-040)
- [x] Phase 6, the Tortoise Test wizard, Progress and milestones — `97cd9a1` (D-041)
- [x] Phase 7, settings, backup and reminders (worktree agent, merged) — `c332503` (D-042)
- [x] Phase 5, library and content (worktree agent, merged) — `7f3b5be` (D-043)
- [x] Phase 9 offline parts: spoken coaching, progress photos — `a9153fc` (D-044)
- [x] Owner pickers: push yes; Pages yes; no weather hint; video links kept — `bd7a9b8` (D-045); pushed to origin/main
- [x] GitHub Pages enabled: source GitHub Actions, custom domain `tortoise.doctornova.net` (domain state "unverified")

**Left, the owner's steps (Phase 8):**
- verify doctornova.net for GitHub Pages in the account settings (a TXT record), as protection;
- add the GoDaddy CNAME `tortoise` → `mortal-dog.github.io`;
- the first deploy comes with the scheduled run at 23:07 UTC; a manual `gh workflow run ci.yml` was refused by the
  auto-mode classifier, so the owner runs it if wanted;
- once the certificate is issued, tick "Enforce HTTPS" (builder, on request);
- the real-phone checklist in `docs/3-implementation.md` Phase 8.

## Phases 0 to 3 — started 2026-11-22 07:24 ET, done 2026-11-22

**Why:** owner 2026-11-22: "implement phase 0 to 3".

**Done**
- [x] Phase 0: scaffold and guardrails — `79befb7`
- [x] Phase 1: the plan content schema `4355376`; the data, content tests and debug week `4ae93a6` (a subagent in a
  worktree, cherry-picked)
- [x] Phase 2: storage and core logic — `491994c`
- [x] Phase 3: Today and Week, the e2e daily loop, screenshots reviewed in both themes; docs D-037 and D-038 — `f63c61d`
- [x] all four gates green on the final tree
- [x] ⛔ pushed `f63c61d` to origin/main on the owner's picker yes (2026-11-22); CI green at 08:38 ET — **do not push
  again**
- [x] ⛔ CI secret TORTOISE_GUARD_KEY set from `.guard-key` on the owner's picker yes

**Don't forget:** the next D-number is D-039; Phase 4 (the session player) is next, when the owner asks.

## Review all docs and fix every issue found — started 2026-11-21 21:30 ET, done 22:11 ET

**Why:** owner 2026-11-21: "review all docs and fix all issues."

**Done**
- [x] ♻️ read every doc in full: README.md, CLAUDE.md, docs/*.md, ai/*.md, ai/memory/*.md
- [x] ♻️ mechanical checks from the session scratchpad: sources defined and cited, links and anchors, D-numbers, table
  shapes, CJK, personal terms, theme contrast, mock widths
- [x] ♻️ every source re-read in raw text: 41 PubMed abstracts (efetch), 4 PMC full texts (ros2022, oc2023, sheaf2017,
  katzman2010), the oc2023 Appendix 1 (Europe PMC supplementary files), the octftf page; also GitHub's Pages
  custom-domain docs (raw markdown) and the npm versions of the stack
- [x] ⚠️ docs/sources.md: how each source was read; findings tightened (helgerud2007, pedisic2020, nielsen2014,
  afonso2021, ros2022, oc2023, liftmor2018/2019, harding2020, lanyon1984, ma2013, howe2011, kado2004, sheaf2017,
  green2004); katzman2010 links to its full text
- [x] ⚠️ docs/2-exercise-plan.md: evidence wording; doses declared our rule; hours recounted (about 7½ h a week);
  the 10% rule's scope; fallbacks; ladders; Week 0, start rules and test weekends; milestone Adult; library entries
- [x] ⚠️ docs/1-app-design.md: Today mock; day status and streak; first run; data model; reminders; theme tokens
- [x] ⚠️ docs/3-implementation.md: Phase 8 order (verify, claim in Pages, then DNS); guard tests; risks
- [x] ⚠️ docs/decisions.md: D-029 to D-035; D-009 and D-015 corrected; the next number is D-036
- [x] ⚠️ committed `fbf692e` (docs: review of all documents) — **do not commit it again**
- [x] ⚠️ committed `3c0edbe` (the sheet closed)
- [x] ⛔ pushed `fbf692e` and `3c0edbe` to origin/main on the owner's picker yes (2026-11-22 07:02 ET) — **do not push
  again**
- [x] ♻️ compact-ai ran on 2026-11-22, also on the owner's picker yes: ai/now.md and the memory match the reviewed docs

**Don't forget:** the next D-number is D-036; a full week is about 7½ hours; Phase 8 runs verify, claim in Pages,
then DNS (D-035); the guard list is kept as keyed hashes (D-034).

## Write the general plan docs (app design, exercise plan, implementation phases) — started 2026-11-21 20:40 ET, done 21:18 ET

**Why:** owner 2026-11-21: "first we need a general plan md file ... 1 app design md file 2. daily excercise plan monday
tuesday etc ... 3. implementation part detailed phases etc." Mid-turn: "natural sun is important, so we can encourage
outdoor running on a good weather"; the handstand and both splits added as goals; "you arrange the daily intensity";
then "don't write any code; write all the plan documents first; prepare everything except code".

**Done**
- [x] ♻️ read the Straight Back page's plan data for ideas and its checked sources
- [x] ♻️ owner's picker answers: playground bars (no purchase); one medium/heavy fixed dumbbell pair; a short morning block
  plus a main session later; iPhone; address tortoise.doctornova.net; Saturday long outdoor, Sunday light
- [x] ♻️ read 26 PubMed abstracts in raw text (E-utilities efetch); reused 19 sources from the Straight Back page
- [x] ♻️ wrote docs/plan.md, docs/1-app-design.md, docs/2-exercise-plan.md, docs/3-implementation.md, docs/decisions.md
  (D-001–D-028), docs/sources.md, CLAUDE.md, README.md
- [x] ♻️ checks: every cited source defined and every source cited; links and anchors resolve; D-numbers defined; no
  personal terms; no CJK
- [x] ⚠️ first commit of the repo, `14a550c` — **do not commit it again**
- [x] ⚠️ committed `c520ef6` (Phase 8 DNS steps wait until the repo claims the domain)
- [x] ⛔ pushed `14a550c` and `c520ef6` to origin/main on the owner's picker yes (2026-11-21) — **do not push again**

**Don't forget:** the repo is public: no personal facts in any committed file (D-022). No code until the owner starts
Phase 0 (D-021).

## Badge detail popup (owner ask 2026-11-23)
- What: Progress badges — tap opens a modal (medal, name, status, how to earn, progress, X close); no hover `title`;
  one-line short labels under each badge (`label` in src/lib/badges.ts).
- Done (D-066): build, tests (e2e test-wizard badge step, unit badges labels), gates, D-066, commit, push, compact.

## Delete the Tortoise Test (owner pickers 2026-11-23, D-067)
- Pickers: "Delete it all"; ability badges "Earn them by reaching ladder levels"; At 99 deleted.
- Scope: test route/screen/components, test days in calendar, Progress button, test-repo/test-results, plan §8 Week 0
  test + test section, at99, test-only sources; start question → plan setup; levels start L1; badges by ladder level.
- Plan: (1) data: delete tests.ts, at99.ts, TestDef/At99Line/Calculator, blockRules testEveryBlocks/testDays; start
  rule keeps only run (asked at plan setup, FirstRun); Week 0 half volume Mon–Sun; milestones: ability badges by
  ladder level (kind 'level', ladderId, max level ever in LevelRecord history) + split blocks done (count) + run logs;
  (2) lib: calendar no test weeks/days; test-repo → milestone-repo (awardMilestones, loadMetrics); test-results gone;
  DB `tests` store and TestRecord kept for old data (like photos); (3) UI: test route + components/test gone, Today,
  Day, Week, Progress (no Test button, no At 99), play guard; (4) tests; (5) docs: plan §8, §10, §11, Appendix,
  sources orphaned, design §3.5 etc., plan.md, weekly hours (Week 0 now 7 days half volume), D-067.
- Steps done (uncommitted, check git status): data/schema/milestones/badges/calendar/repo/start-levels, routes,
  unit+db tests, the four test-only sources removed (oc2023 kept via a §9 rationale entry: still to add). Next: e2e
  (test-wizard.spec → progress spec), docs (plan §8 §9 §10 §11, design §3.4 §3.5 §5.1 §6 §8, plan.md, hours), D-067.
- Done: D-067 and D-068 committed together (gates green: 248 Vitest, 16 e2e).

## Adjustment by asking (owner pickers 2026-11-23, D-069) — after D-067 is committed
- Owner: doses fixed in the session (no rep steppers, no easy/right/hard feedback); the app asks per exercise
  "one level harder / keep / one level easier"; easier → later asks are relative to the lower level.
- Pickers: ask right after the session, only the ladders due in it; cadence by type: strength 2 weeks, skills
  (handstand, balance) 3 weeks, run-walk 1 week, jumps 4 weeks, 1 week after an "easier"; first run: about 5 concrete
  yes/no questions (push-ups, easy-run minutes, one-leg 30 s, handstand experience, deep squat) set starting levels.
- Also: no "harder" at a ladder's top; after 14+ days off the first ask leads with "easier".
- Builder design: Ladder.askEveryDays (strength 14, handstand-skill/balance 21, run 7, jumps 28); LevelRecord
  askedAt + eased; start rules pushups 0/5/15/30 → L1–L4, runMin 0/10/30 → R1/R4/R8, oneLeg30 → Ba2,
  handstandWall30 → H8, trains → squat/bridge/row/back L2; FirstRun choice buttons preset to the lowest; player: no
  reps/kg steppers, no feedback step, summary without effort and note (distance stays for the km badges), a check-in
  section for due ladders, Save needs every answer; Today: no suggestion banner; progression.ts → checkIns().
- Done: D-069 committed (gates green: 246 Vitest, 16 e2e).

## Badge names are names (owner ask 2026-11-23, D-070)
- Owner: "badge names must not be the details; the details are seen by tapping."
- Plan: milestones.ts names (Hatchling-style, ≤14 chars, unique); badges.ts drops `label` (name = label); Next up rows
  open the badge card; e2e/unit tests; plan §11 + design §3.4 + D-070; gates; commit, push, compact.
- Done: D-070 committed (gates green: 247 Vitest, 16 e2e).

## Four player bugs and the Google flash (owner asks 2026-11-27, D-072 to D-074)
- What: the owner's asks (2026-11-27): (1) the screen dims: keep it awake (wake lock, plus a tiny looping in-app video
  as fallback) and remove the Auto-Lock notice entirely; (2) speak every countdown's start and end and the last
  seconds; (3) the squat jump becomes "Jump and reach" (his picker); (4) every rest in the player must be skippable;
  (5) the Google sign-in popup flashes too often: at most once per app opening, only when changes wait to sync.
  D-072 player fixes, D-073 jump and reach, D-074 the flash.
- Done: `07b0ed9` pushed (gates green: 268 Vitest, 16 e2e); worktree `../tortoise-wt-bugs` and branch removed.

## 2026-11-30 — back extension name, forearm plank Core L1, Continue a left session (D-076 to D-078)

- Four player and plan asks (D-076 to D-078). Owner's asks of 2026-11-30: (1) one name for the back
extension (exercise "Prone back extension" vs ladder level "Prone chest lift": same exercise, same video); (2) Core L1
dead bug -> forearm plank 3 x 45 s (his picker; needs a checked video); (3) the player's X stays but leaves without the
"Nothing of it is saved" confirm (his picker); (4) a left session is kept (localStorage per date+slot) and Today shows
Continue + Done as planned.
- Done: `d3a4295` pushed (gates green: 275 Vitest, 17 e2e).

## 2026-12-07 — a done day needs every part; Today's calories (D-099, D-100)

- The owner's asks (translated): show at the top of Today the calories today's finished exercise burned, from the
  weight, height, age and so on in Settings, with an English prompt to set them when they are missing; and no Shell
  day: only a day with everything finished counts, with no status in between. His picker: all three cards (morning,
  main, split) make a done day.
- Done: `04ebc84` pushed (gates green: 331 Vitest, 22 e2e). Not deployed by hand; the next scheduled run publishes it.
