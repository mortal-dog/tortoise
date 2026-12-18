# Tortoise — now

<!-- Written only by the compact-ai skill. This repo is PUBLIC: project facts only, no personal facts (D-022), English
     only (the owner's words are quoted in English translation). -->

## Open work and next steps (as of 2026-12-18)

- **Nothing in flight; the handoff sheet is empty.** Everything up to D-103 is pushed (`9688014`). Live is `701e685`
  (the app up to D-100), published by the scheduled runs, the latest 50356172186 (2026-12-18 18:03 UTC, success); the
  next scheduled run publishes `9688014`, whose CI is the first with `pnpm run init --frozen-lockfile` and pnpm
  12.30.1 (D-102): if that run fails at setup, look there first. The schedule's times are 13:07 and 23:07 UTC, but
  GitHub starts the runs hours late. No manual deploy run was asked for.
- **D-102 (`9688014`): `pnpm run init` sets up a checkout** (`scripts/init-pnpm.mjs`, the same script as the owner's
  French and ib repos, Biome-formatted here). It reads pnpm's version on PATH from an empty temp folder; older than
  `package.json`'s `packageManager` pin, it runs `pnpm self-update`; newer, it moves the pin up, installs, and puts the
  old pin and lockfile back if that install fails; `--frozen-lockfile` demands the exact pin (CI uses it).
  `pnpm-workspace.yaml` (`pmOnFail: warn`, `verifyDepsBeforeRun: false`) and `.npmrc`
  (`manage-package-manager-versions=false`, for pnpm 10) let pnpm reach the script while the versions differ: without
  them pnpm 12 on an Intel Mac stopped every command (`ERR_PNPM_PNPM_ENGINE_NO_NATIVE_BINARY`: `@pnpm/exe@11.20.0`
  has no darwin-x64 binary). The pin moved 11.20.0 → 12.30.1; pnpm 12 writes its own pin as a first YAML document at
  the head of `pnpm-lock.yaml`, and the dependency document after it was byte-identical.
- **D-103 (`9688014`): no `.claude/`, no repo copy of `compact-ai`, no `ai/resume-done.md`.** The owner: "do same
  thing as in french repo, delete .claude folder, compact-ai skill and resume-done.md file and update AGENTS.md to find
  skills in .github. claude also read AGENTS.md so we don't need .claude folder". `compact-ai` is the shared
  `~/Repo/script/.github/skills/compact-ai/SKILL.md`, with this repo's settings in `AGENTS.md` ("compact-ai
  settings"); repo skills, if any, go in `.github/skills/<name>/SKILL.md` (none today); `.gitignore` ignores all of
  `.claude/`. The old finished handoff entries moved unchanged to `ai/archive/resume/01.md`.
- **D-099 (`04ebc84`): a day is done or it is not; no day status in between.** The owner (translated): "no Shell day;
  remove the key word Shell day cleanly everywhere; a day where not everything is finished is not finished, only
  everything finished counts as finished, with no Shell day in between". His picker "All three cards done
  (Recommended)": a done day = morning block + main session + split block.
  - `src/lib/status.ts`: `DayStatus` = `done | missed | ahead | none`; `DayFacts` has `split`; `DayNeeds {main,
    split}`, `ALL_PARTS`; a day with a part left out is `ahead` while it is today and `missed` once over.
    `plan-view.ts` `dayNeeds(date)` replaces `mainRequired`: main is not asked on Tuesday (optional walk, D-090, so
    morning + split make it done), split is not asked on Sunday (inside the Light session).
  - Removed: `DayRecord.folded` (an old record's value is dropped by zod when read; tested in
    `tests/unit/backup.test.ts`), Today's "Short on time?" card with "Make it a … day" / "Skip the walk" / "Unfold the
    cards", StatusMark's half-filled mark and its label; the label of `done` is "Done". Week's key: Done, Missed,
    Ahead (a flex row). Progress: one tile "Done days this month" (`progress-done-month`) in place of two.
  - The streak rules are unchanged (done days count, one missed day bridged, two in a row end it). For the history:
    days that were Full without the split block, and every day done in part, now read as missed, so the streak, the
    longest streak and Hatchling's run can be shorter; earned badges stay (stored). Streak badges and Hatchling are
    harder by the owner's rule; none impossible.
  - `tests/guard/text.test.ts` forbids the removed status's name in `src/`, `tests/`, `index.html`, `AGENTS.md`,
    `docs/plan.md`, `docs/1-app-design.md` and `docs/2-exercise-plan.md` (the regex is built from parts so the test
    file passes itself); `docs/decisions.md`, `docs/3-implementation.md` and `ai/` keep it as history. The amber
    colour token `shell` and the badges Warm Shell and Hollow Shell stay: they are not the status.
- **D-100 (`04ebc84`): Today shows the calories the day's finished training burned.** The owner (translated): "at the
  top of Today, show the calories today's exercise burned, from the weight, height, age and so on set in Settings;
  count only finished exercise; without them show 'want to see how many calories you burned today? go to Settings and
  set height and weight', in English".
  - Today's header, under the streak (`index.tsx` `Calories`): `kcal-today` "🔥 About N kcal burned by today's
    training" (`kcal` holds N), or `kcal-prompt` "Want to see how many calories you burned today? Set your weight,
    height, birth year and sex in Settings." (only the unset ones are named; the link goes to `/settings`).
  - `src/lib/calories.ts`: `bodyOf(profile, year)` (needs weightKg, heightCm, birthYear, sex; age = year − birthYear),
    `missingBody`, `restingKcalPerMin` (Harris–Benedict ÷ 1440), `activeKcalPerMin(met, body)` = MET × 3.5 × kg ÷
    1000 × 5 − rest, never below 0 (kcal above rest: builder's ruling, because a standard MET costs the same kcal per
    kg whatever the height, age or sex, so the resting rate is where those three belong), `aerobicUse(kind,
    variant)`, `stepShare`, `sessionKcal`, `dayKcal(rec, tmpl, planDay, body)`, `kcalShown` (whole, at least 1 once
    anything was burned). Minutes: `donePillars(session, loggedMinutes)`; logged minutes exist only for a main session
    the player timed (`main.minutes`, not `asPlanned`); otherwise planned minutes × the share of steps finished.
    Sunday's split is not counted twice; a session id the plan no longer has (`easy-run`) adds 0.
  - Plan data `plan.energy` (`src/data/energy.ts`, schema `Energy`, `EnergyUse`): strength 3.5 (02054), skills 2.8
    (02024), mobility 2.3 (02101), walk 4.8 (17200), walk-indoor 3.8 (17190; also Saturday's indoor version), run 7.5
    (12020), intervals 8.0 (12150), swim 5.8 (18240), swim-intervals 8.0 (18290). Plan §15 prints the table and the
    equation; `tests/content/plan.test.ts` holds §15, the data and the source's finding equal.
  - Sources Part D (read 2026-12-07): `herrmann2024` (PubMed 38242596 abstract via efetch: 1114 activities, adults
    19–59) and `pacompendium2024` (pacompendium.com pages fetched with curl and a plain `Mozilla/5.0` agent:
    `/conditioning-exercise/`, `/running/`, `/walking/`, `/water-activities/`, `/corrected-mets/`).
  - Known limits, in plan §15: for groups, not one person; ages 19–59 only (an Older Adult Compendium exists on the
    same site, not used); Week 0 and light weeks count planned minutes unless the player timed the session; Sunday's
    walk is not counted. Settings' profile text now says what the profile is for (the Rockport and heart-rate wording
    was stale: neither is shown anywhere).
  - Nothing is stored for either decision, so the Drive sync is untouched; plan version `2026-12-07`.
- **Next for the owner (Phase 8), added:** row "Calories and done days": the prompt and its link with an empty
  profile; "About N kcal" growing as cards are done, fitting the header in light and dark; Week shows Done only once
  all cards are done; no "Short on time?" card.
- **D-097 (`d53207b`): knee care, after a review of every exercise.** The owner (translated): "protecting the meniscus,
  knees and joints matters a lot. There seems to be no exercise or food that strengthens the meniscus. Should we add,
  besides outdoor and indoor, an alternative, swimming? Swimming may reduce knee use. Should weighted walking and the
  like warn against more than 20% of body weight, to protect the knees? Anyway, review the exercises, adjust what needs
  adjusting, remind what needs reminding. You decide; I don't need to decide."
  - Plan §13 "Knees and the meniscus": five sources read via efetch 2026-12-06 (sources.md Part C, `src/data/sources.ts`
    end): englund2008 (silent tears common with age: 19% of women 50–59 to 56% of men 70–90; 61% with a tear had no
    pain), snoeker2013 (risks: age > 60, male, kneeling/squatting at work, > 30 flights of stairs, soccer, rugby),
    roos2005 (moderate exercise improved knee cartilage after meniscus surgery, small trial), alentorngeli2017
    (arthritis 3.5% recreational runners, 10.2% non-runners, 13.3% competitive; not causal), kise2016 (exercise therapy
    = surgery for a worn meniscus at 2 years, more thigh strength). Rationale entries `knees-*` in `rationale.ts`.
    Warning signs (*our rule*): a knee that swells, locks, catches or gives way → no leg training until a
    physiotherapist has seen it. Loaded walking ≤ 20% of body weight (*our rule*, the owner's figure).
  - `Exercise.knees` (optional): 14 cues ("Knees: …"), shown by `src/components/KneeNote.tsx` (amber `text-shell`
    label, test id `exercise-knees`) on the day page, the player's intro list and each unit; listed in a §13 table that
    `tests/content/plan.test.ts` holds equal to the data.
  - The grip ladder holds still (no loaded walking: two 7–15 kg dumbbells exceed 20% of most adults): "Grip", G2
    "Farmer hold, longer", G3 "Suitcase hold, one dumbbell on one side"; exercise "Farmer's hold" (id `farmer-carry`
    and the CrossFit carry video kept: the video shows walking, a known doubt); Wednesday C "Farmer hold, both
    dumbbells, standing still". A content test forbids "walk"/"carry" in grip level names.
  - Kept on purpose: strength levels, jumps, running, the unloaded supported deep squat (the evidence favours strong
    thighs and gentle, regular loading).
- **D-098 (`d53207b`): the pool, a third place for Tue, Thu, Sat.** `Variant` = outdoor | indoor | pool
  (`records.ts`, `DayRecord.main.variant` `.optional().catch(undefined)`); `Step.variants` (array, replaced
  `variant`); `schema.ts` `Where`; Today's switch "Outdoor ☀ / Indoor / Pool" (`index.tsx`), `whereName()` in
  `plan-view.ts`; day page lists "In the pool (a knee that needs a rest)"; play route and `play-progress` accept pool.
  Pool steps: `walk-pool` 30–45 min; intervals `pool-warmup` 5 min, shared `main-set` (note: swim the same intervals,
  rest at the wall), `pool-cool-down` 3 min, no rope or jumps (`warmup`, `jumps`, `cool-down` are outdoor+indoor);
  `pool-swim` 30–60 min, why cites gomezbruton2013 (swimmers' bone density ≈ sedentary). New exercise `swim` (no
  video, in `NO_VIDEO`; knee cue prefers the flutter kick). Advice, not enforced: the pool for at most one of the three
  days in a usual week (*our rule*). Pool is not outdoors, asks no distance, and `longRunMin` now reads outdoor long
  sessions only (indoor walks no longer count either; they were capped at 60 < 90, so no badge changed). Sync: an app
  from before D-098 on another device fails to read a Drive copy holding a pool day until it updates itself at its
  next opening (D-075): minor, accepted, in D-098.
- **Next for the owner (Phase 8), added:** row "Knees and pool": on Thursday the three-way switch fits one line, Pool
  starts a swim with no rope or jumps, the "Knees:" lines read well in light and dark.
- **Manual deploy runs so far:** `4b319d7` (up to D-096) by the manual run 47459177439 (2026-12-05 01:08 UTC, 20:08 ET,
  green); the owner asked for it: "commit push and mannual trigger ci/cd" (said for D-095 and again for D-096). Before
  it, `16d4b33` (D-095) by 47455079909, `562c53e` (D-093, D-094) by 47453081324, `a866edb` (D-086 to D-092) by
  47449341214.
- **D-096 (`4b319d7`): back from a tab leaves the app.** The owner: "when i on a page, and navigate into sub page, then
  the system go back button should bring me to parent parent page … however when we are on the top level page, the
  system back button should exit the app . but current behavior is move to previous other top level page, worst thing
  is it back to sub page." `src/lib/nav-history.ts` `keepTopLevelAtRoot(createBrowserHistory())` in `main.tsx`: wraps
  the history's `push`/`replace` (the router calls `this.history[push|replace]`, so patching in place works); a sub
  page push gets `state.depth = depth + 1`; a top path (`TOP_PATHS` `/`, `/week`, `/progress`, `/settings`, any
  search/hash) is never pushed: depth 0 → replace; depth > 0 → `go(-depth)`, then on the next history notification
  (or after 500 ms) replace with the tab unless the root already is it. Tests: `tests/unit/nav-history.test.ts`
  (memory history), `tests/e2e/navigation.spec.ts` (fails without the fix at the back from Settings). Forward
  entries left after a go-back stay until the next push (harmless).
- **Gates under load (2026-12-04 20:00 ET):** with the Mac swapping (11.7 GB swap, load average 100–260) heavy e2e
  tests hit their 30-s limit and `dates.test.ts`'s 1900–2100 loop its 5-s limit; the same gates passed with
  `pnpm test --maxWorkers=2` and `pnpm e2e --workers=1`. Check `uptime` before chasing such a timeout.
- **Next for the owner (Phase 8):** on the phone, after the update: Strength ladders still at an untouched level 1 move
  to level 2 on opening Today (D-091); Tuesday shows "Brisk walk · optional"; every timer Start shows 6 s of "Get
  ready", and Settings › Player changes it with − and +, 0–9 s (D-093, D-095); Today's cards show one line of purpose, no exercise list (D-094).
- **D-093 (`562c53e`): the get-ready time is a setting, 6 s unless changed; the wrist warm-up is 60 s.** The owner: "10
  sec prepare time too long now. make it default to 6 seconds. and make it configurable in settings. and these new
  settings should be synced smoothly with old states in google drive. and wrist warm up 90 seconds is too .how about
  60 sec ?"
  - **D-095 (`16d4b33`) replaced the five choices:** the owner: "still use 6s as default, but lets add + and - button so
    usuer can randomly define the any seconds between 0s upto 12 sec", then mid-turn "nope up to 9 seconds".
    `PlayerSection` is a fieldset with − / + buttons (labels "Shorter/Longer get-ready time", disabled at the ends) and
    an `<output data-testid="prep-seconds">`; each tap saves `prepSeconds(prepSeconds(s.prepS) ± 1)` as a function of
    the stored record. `PREP_MIN_S 0`, `PREP_MAX_S 9`; `prepSeconds()` rounds and clamps to 0–9 (a stored 10 reads as
    9), a non-number → 6. At 0 s `usePrep().begin` calls `onGo` at once and the segments have no ready or switch.
    The first version below (D-093) offered 3, 5, 6, 8 or 10 s.
  - Settings › Player (`settings.tsx` `PlayerSection`); one value for
    the Start preparation (`runners.tsx` `usePrep(spoken, prepS, onGo)`), timeline lead-ins and the change-sides pause
    (`repeatSegments(r, prepS)`, `holdSegments(…, prepS)`). `READY_S` and `SWITCH_S` are gone: `PREP_DEFAULT_S = 6`,
    `prepSeconds(stored)` (0–9 since D-095, else 6). `BuildInput.prepS` from `settings.prepS` in the play route;
    each `Unit.prepS` carries it; a built session keeps its time (units are frozen).
  - Sync: `SettingsRecord.prepS: z.number().optional().catch(undefined)`: an old record or Drive copy reads unchanged
    (= 6 s); a non-number reads as unset instead of failing the copy. An older app version on another device strips the
    field (zod) and, if it saves its settings, its newer record resets the time to 6 s until it updates (minor,
    accepted, in D-093). Tested in `tests/db/drive-sync.test.ts`.
  - Wrist: both `wrist-prep` steps (morning step 6 and the Strength B/C warm-up) 60 s, plan §6.1 and §6.2.
- **D-094 (`562c53e`): Today's cards show what each session is for.** The owner: "in the today page wo don't need to
  list all exercises under monrning block , strenth, and both splits short form etc. just tell what is the purpose
  this section of exercise. because when we start we will see the detail list of excercise theyre". `Session.purpose`
  (required, schema) for all 11 sessions, in the table at the top of plan §6 (content test in `plan.test.ts`); shown by
  `index.tsx` on the three cards and the first-run card; `sessionSummary()` removed. The day page and the player still
  list the exercises with levels (e2e checks levels on `/day/<date>` now).
- **2026-12-04: another AI (Copilot in VS Code) did part of the owner's asks; this session reviewed and finished it.**
  The owner's asks, in his words: "1. increase internal switch or prepare duration from 3 or 5 seconds to 10 seconds.
  and add 10 seconds prepared time after each start button. 2. some exercise items are too simple so make them harder.
  3. do not show two items as a single item. always split all items. no alternative options. the only alternative
  option is indoor vs outdoor. 4. review weely exercise make sure musles have at least one day to recover. do not work
  on same muscle continuelsy unless it is really intended. 5. add purpose of exercise. this way i know i am using the
  correct muscle. and i konw why i am doing this excercise. 6. add plank !!!! plank is very classic excercise add it to
  somewhere. also consider other very classic excercise"; on sync: "new app could cause issues with google drive sync.
  we should eleganty resolve conflicts issues. so users can continue use new app with new excercises without any crash
  or noticieable status loss. some minor losses are acceptable"; then "make decisions for me".
  - The other AI pushed `396f5b8` (no D-number in its subject, Copilot co-author): D-083 H1 floor push-ups 3 × 12,
    D-084 READY_S 10 and a 10-s prep for the rope only, D-085 one exercise per item (pairs gone, `pairedWith` removed
    from the schema) plus a hard-coded squat warm-up merge. It left D-086 to D-088 uncommitted and broken (`pnpm
    check` and 10 tests red, the bridge ladder in no session, Tuesday `main: null`). Finished in `a866edb`.
  - **D-086** fixed prescriptions, no week swaps (the `overrides` store stays, ignored; Week tab has no Swap button).
  - **D-087 / D-092** every exercise has `purpose` (schema, required), shown on the day page, the player intro and the
    unit; written as "Feel it in <muscles>: <why>" (35, in `src/data/exercises.ts` and plan Appendix A, kept equal by
    `tests/content/plan.test.ts`); the interval step has `step.purpose`. `plan-view.ts` `purposeFor()` throws on a
    missing one (content tests guarantee none).
  - **D-088** leg training (strength, running, jumping; not balance or split mobility) a day apart: Mon Strength A,
    Thu intervals, Sat long run. Strength B (Wed: pike push-up hold, row, farmer carry, forearm plank) and C (Fri:
    push-up one level above Monday's, row, side plank) are upper body with an upper warm-up (wall angel 8, wrist 60 s since D-093);
    Saturday has no rows or farmer holds; the easy run left (its sources lee2014, pedisic2020 moved to the long run's
    why). A content test checks the leg days are 2+ days apart around the week.
  - **D-089** (owner's pickers) H1 = high plank 3 × 45 s again (exercise `hand-plank`, NASM video `MDxfAuBbHHA`
    restored: 35 exercises, 32 videos; 36 since D-098's Swim); forearm plank on Wednesday (step `d`, 3 × 45–60 s, rest 60); the bridge ends
    Monday (step `c3`, 3 × 8–12, rest 60), so Drawbridge and Stone Arch stay earnable. Reason given to him: daily floor
    push-ups worked chest and triceps 7 days running.
  - **D-090** (owner's picker) Tuesday = optional brisk walk: session `brisk-walk`, new kind `walk` (no distance asked,
    no running badges), outdoor/indoor 30–45 min; `DayTemplate.mainOptional` (Tuesday only): the walk is never asked for the day's
    status (since D-099: morning + split make Tuesday done; `plan-view.ts` `dayNeeds(date)`). Told him the week without it fell below the 150-min benchmark [bull2020] and the km badges
    take about twice as long with one run a week.
  - **D-091** (owner's picker "Strength starting levels") `Ladder.startLevel` 2 on squat, bridge, push, row,
    back-extension: start rules floor (push 0–14 → 2), "trains" yes → 3/P3; `start-levels.ts` `levelOf()` reads the
    floor when no level is stored (used by `currentLevel` and `checkInsDue`); `levelsToRaise()` + `repo.ts`
    `raiseToStartLevels()` (called from Today) lift a stored level below the floor with one history entry to the floor,
    once; a level a check-in set stays. Data-derived, no new synced field, so safe with Drive sync and older versions.
  - **D-092** a "Get ready" after every Start that starts a timer (`runners.tsx` `usePrep()` + `PrepView`, in the
    timed and stopwatch runners; timelines already lead in with one), and the side change, both 10 s then (6 s and a
    setting since D-093); the squat merge,
    `Unit.stepIds` and `warmupReps` are gone (`Unit.exercise.stepId` is the step); the splits' holds and chair support
    fixed, depth progresses to a 5–7 stretch; sync: no record schema changed, old `easy-run` day records still count as
    runs (`kindOf` fallback), a session left half way under old unit ids starts over, and an old Tuesday run no longer
    adds to this month's minutes per pillar (minor loss, accepted).
  - Weekly hours now about 6½–7½ (Mon ~65, Tue 55–70, Wed ~55, Thu 55–65, Fri ~50, Sat 75–120, Sun ~45 + walk), in
    plan §4–§5, `docs/plan.md`, D-009 and `src/data/week.ts` `expectedMinutes`.
  - Gates on `a866edb`: `pnpm check`, 295 Vitest in 34 files, build, 19 e2e.
- **D-082 (`a6df127`): the handstand strength track is pike push-up holds, easy to hard.** The owner (translated): "I
  can't do the pike push-up, it's too hard", then mid-turn "it could be changed to holding for a few minutes or so";
  his pickers: easier levels first, then "holds only, easy to hard (Recommended)" (told him minutes of bent-arm
  holding upside down would be far harder, and the straight-arm pike hold is already H2/H3 in the morning).
  - `src/data/ladders.ts` `handstand-strength`: kind `hold`; S1 hands on the sofa seat (lower halfway and hold), S2
    hands on a stair, S3 hands on the floor, S4 feet on a chair; each pass 3 × 30 s (*our rule*). The player times a
    level whose pass is in seconds as a hold (`player.ts` `holdLevel`).
  - Wednesday A2 (`sessions.ts`): no reps, `dose: '3 × 20–30 s'`, rest 75 s.
  - Exercise id kept `pike-push-up`, now "Pike push-up hold", unit seconds; the NASM video (`XckEEwa1BPI`) still
    shows the full push-up (hold at the halfway point). Old reps logs stay readable (sets carry reps).
  - Atlas: milestone id `pike-3` → `pike-4`, threshold 4 (S4, the hardest hold; easier than the old S3, which the
    owner's ask accepts). A stored `pike-3` award would be orphaned (none expected).
  - Tests: `plan.test.ts` codes S1–S4; the stale composed entry for the strength-track parenthesis left
    `verbatim.test.ts`. Gates on `a6df127`: 289 Vitest, build, 19 e2e.
- **D-079 (`faa4837`): a daily eating check on Today.** The owner (translated): "Today just gets 2 buttons that say
  whether today's eating was healthy … unhealthy can be ticked any time, because once it is unhealthy, that's it. But
  healthy only after 9 pm; the day isn't over, so you can't know … count how many days were healthy, with badges. At
  9:30 pm local time, an automatic notification if the check mark is not ticked … if the user still ticks nothing, the
  day is unknown." Told him the 21:30 notification needs a push server that would also learn each tick (D-013). His
  four pickers, all recommended: no push, a Today prompt from 21:00; yesterday open until 12:00; badges by total
  healthy days; healthy → unhealthy any time, never back (Undo widened by D-081, below).
  - Rules: `src/lib/eating.ts` (pure: `isOpen`, `healthyAllowed`, `eatingStatus` healthy/unhealthy/open/unknown,
    `canMark`, `canUndo` while the day is open (D-081), `needsReminder` from 21:00, `marked`/`undone`, `healthyDays`); all
    local time, *our rule*.
  - Data: `DayRecord.eating {mark, at, prev?}` (`prev` = the healthy mark an unhealthy tap replaced, so Undo brings it
    back; null after an Undo of the only mark); no migration, syncs with the day record. No part in day status or the
    streak.
  - UI: `src/components/EatingCard.tsx`, Today's last card (own 5-s clock via `useNow`); a yesterday row while it is
    open and not ticked; Progress tiles "Healthy eating days" (`progress-healthy`) and "Healthy days this month".
  - Badges: metric `healthyDays`, `count()` habit milestones `greens-7` Clover, `greens-30` Dandelion, `greens-100`
    Hibiscus, `greens-365` Prickly Pear, `greens-1000` Evergreen (icon `Salad`; metals bronze, gold, jade, sapphire,
    sapphire: five steps, four metals). Plan §11 table added.
  - Tests: `tests/unit/eating.test.ts`, `tests/e2e/eating.spec.ts`; `tests/e2e/progress.spec.ts` counts 51 badge
    labels (with D-080's). Phase 8 row "Eating" added. D-001's scope line now reads "exercise, plus one daily eating check" in
    AGENTS.md, plan.md, design §1/§14.
- **D-080 (`1926fca`): a nightly sleep check on Today.** The owner (translated): "the same goes for sleep: whether you
  slept before 10. Before 10 means regular, good sleep; after 10 means a failing sleep schedule." Told him 22:00 is his
  rule, not a sourced best (a study recalled, unread, put the lowest heart risk at 22:00–23:00 onset; nothing about it
  is committed, rule 4). His pickers, all recommended: tick at bedtime or the next morning; in bed, lights out, by
  22:00; a morning prompt; total good nights.
  - Rules: `src/lib/sleep.ts` (a night = its evening's date; `phase()` before / evening 18:00–22:00 / late-evening /
    morning until 12:00 / closed; `onTimeAllowed` evening or morning, `lateAllowed` late-evening or morning; onTime →
    late until noon, never back; `needsReminder` before 12:00 while last night is unticked; `marked`/`undone`,
    `goodNights`). 22:00 the owner's rule; 18:00 our rule.
  - Data: `DayRecord.sleep {mark: 'onTime'|'late', at, prev?}` on the evening's date record.
  - UI: `src/components/SleepCard.tsx` after the eating card: a "last night" row until 12:00 (test ids
    `sleep-last-night`, `sleep-reminder`) and a "tonight" row (`sleep-tonight`); Progress tiles "Nights in bed by
    22:00" (`progress-nights`) and "Good nights this month".
  - Badges: metric `goodNights`, `nights-7` Burrow, `nights-30` Moonlit, `nights-100` Deep Sleeper, `nights-365`
    Hibernator, `nights-1000` Sleeping Stone (icon `Moon`). Tests `tests/unit/sleep.test.ts`, `tests/e2e/sleep.spec.ts`.
- **D-081 (`1926fca`): a tick can be undone while its day is open,** on both checks (eating: today until midnight,
  yesterday until 12:00; sleep: until 12:00 the next day), not only for a minute. The owner (translated): "if I
  mis-tap unhealthy, can't I change it back? I want to change it back. I mis-tap easily." The eating card's yesterday
  row now shows all morning (marked or not) with its Undo.
- **D-076 (`d3a4295`): one name for the back extension.** The owner: "prone back extension and back extension L1 have
  the same video. If they are the same, let's use the same term across the app." The exercise `prone-chest-lift` reads
  "Back extension"; every ladder level starts with it ("Back extension, arms by the sides" … "Back extension, a loaded
  backpack on the upper back, starting at 2 kg"); the morning block's step 4 note is "Back extension, arms in a W".
  Ids unchanged (logs and finished steps still match). Plan §5 table, §7.6, Appendix A updated.
- **D-077 (`d3a4295`): the forearm plank replaces the dead bug as Core L1**, 3 × 45 s (*our rule*). The owner: "core
  L1 is the dead bug? That is too easy, doesn't feel like core at all; replace it with a harder one"; his picker
  "Forearm plank" over "hollow hold first" (recommended) and "dead bug with a dumbbell". L2/L3 stay the hollow holds,
  so Hollow Shell (Core L3) is unchanged and every core level is a hold; C1's dose "3 × 30–45 s". Exercise id
  `forearm-plank` (seconds); video Children's Hospital Colorado "Core Exercise: Plank" (`pvIjsG5Svck`, embeddable,
  frames checked 2026-11-30: side and front views, forearms down, body in one line). Rejected: Hinge Health's "How to
  Do a Plank" (`LSd0aTrVWlg`) is a high plank on the hands; Legacy Physical Therapy's (`WE5AOjBhwhY`) is a forearm
  plank on a treatment table with a 160 × 90 storyboard. The dead bug and its video left the app (still 35 exercises,
  32 videos); logs saved as `dead-bug` stay.
- **D-078 (`d3a4295`): a session left half way is kept; Today offers Continue.** The owner: "remove the ✕ … which says
  'leave the session? nothing of it is saved'"; "somehow during the session the user navigates out of it; then Today
  should show Continue and Done as planned, so Continue lets the user continue the session instead of starting all
  over again"; his picker: "keep the ✕ button, but no need to show the warning message, since we have the Continue
  button now". `src/lib/play-progress.ts` (localStorage `tortoise.play.<date>.<slot>`, zod-checked: sessionId,
  variant, unitIds, startedAt, savedAt, finished units' results; never synced); `Player.tsx` restores it when session,
  variant and unit ids match (a step left half way starts again; `startedAt` moves on by the time away since
  `savedAt`; an unsaved summary comes back), writes it after every step, on `pagehide` and on unmount, and clears it on
  Save; the ✕ has no `confirm`. Today's `PlanCard` (`start.sessionId`) shows "Continue" in place of "Start" (the
  link uses the kept variant); Done as planned clears it; `pruneProgress(t)` drops earlier days. Tests:
  `tests/component/play-progress.test.ts`, e2e "a session left half way is continued from Today" (leave by ✕,
  Continue, reload, Done as planned, Undo). Phase 8 row "Continue" added. Design §3.1 and §3.2 updated.
- **D-075 (`a8c56bd`): the app updates by itself, with no banner.** The owner: "a notification 'there is a new version'
  and then an update button is unnecessary; just always update to the latest version automatically by default, refresh
  the app automatically or even restart it"; his picker "auto-update, no reload during a session (Recommended)".
  `src/lib/sw-register.ts`: the waiting worker gets `SKIP_WAITING` at once when idle, and the existing
  `controllerchange` handler reloads; `setUpdateIdle(!playing)` from `__root.tsx` (idle = not on a `/play/` route, which
  covers the unsaved summary too); `UpdateBanner.tsx` deleted; test `tests/unit/sw-register.test.ts` (seams
  `resetUpdaterForTests`, `setWaitingForTests`). Takeover and reload always go together (an old page must never ask the
  new cache for removed files). An update arriving during the first-run questions or the conflict dialog reloads too
  (rare; the dialog comes back by itself). Phase 8 Update row rewritten.
- **D-072 (`07b0ed9`): the screen stays on with no notice, every countdown is read out, every rest can be skipped.**
  The owner: "the screen dims by itself … can't a PWA ask for permission to keep the screen on? If some platforms don't
  support it, could an invisible video play forever? … a very small video bundled with the PWA, looping forever. Then
  remove the notification 'the screen may turn off by itself. Set Auto-Lock to Never' entirely … who changes a system
  setting for one app? This notification must go, whatever happens"; "read out the start and end of every countdown;
  read out the last few seconds too"; "some rests in the middle cannot be skipped … every rest must be skippable".
  - Screen (`src/lib/wake-lock.ts`, `useWakeLock(true)` in `__root.tsx`; `WakeLockContext` and the player's notice
    are gone): the wake lock is asked for again on every `click`/`touchend` (capture) while not held — the likely cause
    of the notice was Safari refusing a request made outside a tap —, on return to the screen and on the sentinel's
    `release`. Fallback: `src/lib/keep-awake-video.ts`, a 4-s 16 × 16 H.264 + silent AAC video (2.7 KB, base64, made
    with ffmpeg 9, the command in its header) played from a blob: URL (CSP `media-src 'self' blob:` in
    `scripts/vite-pwa-plugin.ts`; inlined so the service worker never answers Safari's range requests), started by
    a tap, unmuted (WebKit keeps the display awake only for a playing video with audio), looped by hand
    (`currentTime` back to 0 after 0.5 s: WebKit lets a `loop` video sleep), off screen; always on iPhone/iPad
    (`isAppleMobile`; the home-screen wake lock was broken before iOS 18.4 while it said it was held), elsewhere only
    while the wake lock is not held; `navigator.audioSession.type = 'ambient'` first so the user's music keeps
    playing. None of this is verified on a phone (Phase 8 Screen and Sound rows).
  - Speech (`src/components/player/runners.tsx`): spoken cues are on until switched off (`spokenCuesOn()` reads
    `!== '0'`); every countdown speaks its start ("Go. Hold, 30 seconds", "Rest, 60 seconds"), its last 3 seconds
    ("Three", "Two", "One", each with a tick tone) and its end ("Stop. Rest, 30 seconds", "Stop. Change sides", "Go",
    "Done"); the 3-s lead-in only counts. `cueText()`, `durationWords()`, `useRestCues()`, `restStart()`.
  - Skips: a timeline (holds, stretches, intervals) shows "Skip the rest" / "Skip the walk" on a rest segment and
    "Skip" on a lead-in or side change (`skipSegment` moves the clock's start back by the time left); the reps and
    stopwatch rests already had "Skip the rest". Tests: `tests/component/runners.test.tsx` (new),
    `tests/component/wake-lock.test.tsx` (asks again on a tap after a refusal).
- **D-073 (`07b0ed9`): Jump and reach replaces the squat jump** (owner: "I don't like the squat jump; change it to
  another exercise"; his picker "Jump and reach (Recommended)" over jumping jacks, more jump rope, side-to-side line
  hops). Exercise id `jump-and-reach` (logs saved as `squat-jump` stay; lookups tolerate unknown ids); the jumps ladder
  keeps its doses (3 × 5, 4 × 6, 4 × 5 in a row), turns and the Springbok badge (L3); video HASfit "Reach Jumps"
  (`iq-YN1MFkfo`, embeddable, frames checked 2026-11-27: front and side views, arms overhead; it shows a fairly deep
  dip — a possible doubt for the owner). Plan §4, §5 table, §6.7, §7.10, Appendix A updated.
- **D-074 (`07b0ed9`): Google's window flashes at most once per opening, only when changes wait** (owner: "the Google
  sign-in keeps flashing by itself … like a virus. Make it rarer. Smallest change. At most one flash per app opening,
  and only when there are changes waiting to sync"). `sync.ts` `armNextTap()` returns unless `waiting()` (cache
  `dirty`, or no `generation` yet = the first sync after sign-in) and unless `tapUsed` is false; `tapUsed` is set by
  the armed tap and cleared when the app comes back on screen (`visibilitychange` → visible). With nothing waiting, a
  run-out token waits for the next change, "Sync now" or the next opening, so another device's changes come in only
  then. Test in `tests/db/drive-sync.test.ts` (fails without the gate, checked).
- **D-071 (`5d0bb73`): the Drive sync carries every record to every device, both ways, and asks when two plans
  clash.** The owner: "a very serious problem: syncing progress. When a user has just started, chosen the plan, then
  signs in to Google in Settings, the app must look whether Drive already holds progress; if so, update the local state
  to the Drive state directly. The Drive state must hold every state: how many days kept up, which day was missed,
  every badge, every progress state; when signing in on another device, everything, settings too, must sync." And: "if
  the local side already holds progress … and the remote holds state too that cannot be merged well and sensibly, let
  the user choose whether the local state overwrites the remote Drive state or the remote overwrites the local one, and
  ask again and again for confirmation if the state being overwritten is older or larger." The bug it fixed: a new
  phone's first sync merged by `updatedAt`, so its just-chosen plan and start levels, being newer, beat Drive's; and a
  plain sync only uploaded, so another device's changes never came in. Now:
  - one shared `tortoise.json` in appDataFolder with a `generation` (the copy's lineage); the D-054 `device-*.json`
    files are merged in once and deleted (an old app version may re-create its file; it is merged and deleted again);
  - each sync lists the folder, reads the copy only when its `modifiedTime` differs from the cache's `seen`, merges it
    (newer `updatedAt` wins), and writes when dirty or when this device is ahead (`aheadOf`) — a lost write heals;
  - the first sync after sign-in (`firstSync()` in `sync.ts`): progress (a day with a done part or a logged set) >
    a plan alone > nothing; the higher side replaces the other whole; same Week 1 Monday with progress, or both
    plan-only, merge; different plans with progress → `SyncConflictDialog` (root layout, over every screen):
    "Use Google Drive's" / "Keep this device's" / "Sign out of Google instead", then a confirm step, and REPLACE typed
    when the replaced side has more days, an earlier first day or more badges (`losesMore()` in `backup.ts`); the sync
    waits (autoSync skips while `conflict`);
  - replacing Drive gives a new generation; a device that synced under the old one compares again (and may ask) at its
    next sync instead of merging its old records back;
  - spoken cues moved into the settings record (`spokenCues`; localStorage keeps a fast copy); week swaps are gone
    since D-086 (stored `overrides` records stay in the copy, ignored; no deletions, since a deleted record would come
    back from another copy);
  - autoSync now runs at every D-055 moment whether dirty or not (to read other devices); "Last sync" = last finished
    sync.
  Unverified with real Google: whether `fields=id,name,modifiedTime` on the resumable upload returns `modifiedTime`
  (if not, every sync after an upload reads the copy once more, harmless) and `DELETE files/<id>` in appDataFolder.
- **D-069 (`c8f6d07`): levels move by check-ins, the owner's model** ("on first use the app asks the user's fitness
  level and starts at about the right level; when the app thinks it is time to raise the intensity it asks first …
  No editing of counts or times on the day: all fixed. Each ask also offers a lower intensity … after lowering, the
  next ask is relative to the lower level"; pickers "ask right after the session", "by type", "a few concrete yes/no
  questions"). Doses fixed in the player: no rep or weight steppers, no "Too easy / Right / Too hard", no effort or
  note on the summary (the outdoor run's distance stays: the km badges need it), no level suggestions on Today. The
  summary shows a `CheckInCard` per due ladder: Harder (next level's name) / Keep / Easier (level below); Save waits
  for every answer; `savePlayedSession` writes the levels (`askedAt`, `eased`, history) in the same transaction.
  `src/lib/progression.ts` `checkInsDue()`: due `askEveryDays` (on each ladder: strength 14, handstand-skill and
  balance 21, run 7, jumps 28) after the latest of Week 1's Monday, `askedAt`, `since`; 7 days after "Easier"
  (`EASED_DAYS`); at once, "Easier" first, after 14 days without the ladder (`TIME_OFF_DAYS`, last log date before
  today); none in Week 0; no Harder at the top, no Easier at level 1. Five start questions on the first run (choice
  buttons preset to the lowest; `src/data/start-rules.ts`): floor push-ups 0–4/5–14/15–29/30+ → Push 1–4; easy run
  not yet/~10/30+ min → R1/R4/R8; one leg 30 s → Ba2; chest-to-wall handstand 30 s → H8; lifting twice a week 3+
  months → Squat 2, Bridge 2, Row P2, Back extension 2 (since D-091: strength floors at 2, push 0–14 → 2, "trains" yes →
  Squat 3, Bridge 3, Row P3, Back extension 3). `startPlan` writes the levels **before** the start date (saving
  the start date ends the first run; the e2e reloaded before later writes landed and saw R1). The run–walk ladder
  could never move before (endurance steps waited for a tap the app never offered).
- **D-067 (`3c09296`): no fitness test** (owner: "what on earth is the Tortoise Test? Can we just delete all of it? If
  deleted, update the design documents too"; pickers "Delete it all", "Earn them by reaching ladder levels"). Gone:
  the wizard route and `components/test/`, test days and banners, the Progress button, the At-99 board, `tests.ts`,
  `at99.ts`, `test-results.ts`, the Rockport/sit-to-rise/height calculators, sources kline1987, brito2014, green2004,
  wiyanad2018 (oc2023 stays via a §9 rationale entry `bone-density-checks`). Week 0 is half volume all seven days
  (about 6 h, was 5½). `test-repo.ts` → `milestone-repo.ts`. The DB `tests` store and `TestRecord` stay for old data,
  no screen. Plan §10 is now "No fitness test" (numbering kept).
- **Badges now (D-058, D-066, D-067, D-070, D-079, D-080):** 51, each with a real name, never its rule (D-070, owner: "don't use the
  details as a badge's name. The details are what a tap shows"; ≤ 14 characters, no digit, tested; plan §11 lists
  name → rule, tested). 22 habit: Hatchling, Juvenile, Adult, Elder, Ancient (streaks); First Light, Warm Shell,
  Sunbather, Sun King (10/50/100/500 outdoor sessions); Wanderer, Voyager, Odyssey (100/500/1,000 km); 5 eating (D-079):
  Clover, Dandelion, Hibiscus, Prickly Pear, Evergreen (7/30/100/365/1,000 healthy days in all); 5 sleep (D-080): Burrow, Moonlit, Deep Sleeper, Hibernator, Sleeping
  Stone (7/30/100/365/1,000 nights in bed by 22:00, in all). 29 ability:
  Floor Strong, Slow Burn, Sky Feet, Pack Mule (Push L3–L6); Split Second, Deep Roots (Squat L3/L5); Drawbridge, Stone
  Arch (Bridge L3/L5); Oarsman (Row P3); Upright, Iron Spine (Back L3/L5); Hollow Shell (Core L3); Wall Climber,
  Topsy-Turvy, Cartwheel, Free Spirit (Handstand H6/H8/H10/H13); Atlas (strength track S4, D-082); Heron, Flamingo (Balance
  Ba3/Ba6); Springbok (Jumps L3); Trotter, Pacer (Run–walk R4/R8); Limber, Supple, Willow, Silk Ribbon (10/50/100/365
  split blocks; Sunday's Light counts); Road Runner, Long Hauler, Stayer (5 km, 10 km, 90-min run). Level metric
  `level:<ladderId>` = the highest level ever in the history, so a step back keeps them. The medal has no ribbon or mark
  since his picker "Remove the text": icon and metal only; a level badge's card says the app asks every few weeks. A tap opens `BadgeDialog` (portal; medal 124 px with a tier halo, Earned
  date or Locked, metal · group, "How to earn it"/"What it took", a progress bar while locked; ✕, a tap outside or
  Escape closes; focus returns to the badge; the "Next up" rows open it too, with a 40-px medal whose lock scales);
  no `title` tooltips; the name under a medal is one line (the e2e checks each fits). A level badge's progress counts from level 1. **A start answer can earn level badges at once**
  (e.g. 30+ push-ups → Push L3, L4): his picker 2026-11-23 "keep: a badge reflects the real level".
- **D-068 (owner, AGENTS.md rule 10): before every commit, docs, code and badges agree** ("remember to keep the docs and
  the actual code in sync, and the badges too: some badges may become very hard, impossible or too easy to earn
  because of code changes. Check this before every commit; write it into a memory rule"). `tests/unit/badges.test.ts`
  checks every badge can be earned (metric computed; a level exists on a ladder the week uses, above level 1).
- **D-065 (`6f049f2`): the app's version comes from git at build time.** `vite.config.ts` sets `__APP_VERSION__` to
  package.json's major.minor plus `git rev-list --count HEAD` and `__APP_COMMIT__` to the short hash; Settings › About
  reads "App 0.1.N (abc1234) · plan 2026-11-21". CI's `check, test, build` job checks out with `fetch-depth: 0`; the e2e
  shards keep the shallow clone (their builds say 0.1.1, they never deploy). Nothing to bump before a commit; a new
  major or minor is set by hand in package.json.
- Earlier the same evening (deployed in `2c46e68` unless noted): D-056 safer, fewer exercises (80 → 48 → 35), no bar,
  no library or exercise text, one video per exercise (none for Jump rope, Run, Walk), the indoor run a 45–60 min
  brisk walk; D-057 the day page for any day, no editing, no pause, no ring; D-058 badges; D-059 the still tab bar;
  D-060 videos play in the app (`youtube-nocookie.com/embed/<id>?playsinline=1&rel=0`, only after a tap; CSP
  frame-src; AGENTS.md rule 7's exception); D-061 48 → 35 exercises (splits 6, handstand 9 with strength track S1–S3,
  strength 10; Run–walk + Easy run = one exercise `run`); D-062 a shorter Progress (no Shell honeycomb, photos, trends,
  level charts; the photos store stays); D-063 the equipment in About and D-064 commit-push-compact (not deployed).
- **Video doubts the owner may want to look at** (the helper's notes, each video was still checked by its frames):
  push-up (WeShape, vertical, no feet-on-chair stage), split-squat (no Bulgarian), glute-bridge (no single-leg or hip
  thrust), pike-hold and pike-push-up (no feet-on-chair), front split on blocks (a Pilates slider, ends in a full
  split), the kick-up video (6 min) stands for the bail too, middle split 20 min (10:50–12:20). A 78-s chair
  middle-split video exists (`dPtCfZFauzI`, amateur channel).
- **A trade-off of D-057, told to the owner:** a past day can no longer be marked done afterwards; only the player and
  Today's "Done as planned" log.
- Earlier the same day: a
  beginner's handstand ladder (D-051), the day's timing (D-052), no pocket lock (D-050), the settings sweep (D-053),
  the Google Drive backup (D-054) and **the Drive sync as the only backup, renewing its own sign-in (D-055)**. Live
  build `687985c`, deployed by manual run 45214620004 (green) on the owner's picker "Push and deploy now"; the live
  CSP has `frame-src 'self' https://accounts.google.com`, and `/oauth-silent.html` and `/oauth-silent.js` answer 200.
- **The owner's Google Cloud steps are both done** (2026-11-23) on the French app's Web client
  (`392431386089-a3baa70ro45r5uegru6hjc23o9ptkhgj.apps.googleusercontent.com`, his picker "reuse"):
  - authorised JavaScript origin `https://tortoise.doctornova.net` (D-054), confirmed by the owner ("i confirm
    confirmed the other Google step, adding https://tortoise.doctornova.net as an authorised JavaScript origin");
  - authorised redirect URI `https://tortoise.doctornova.net/oauth-silent.html` (D-055), reported by the owner
    ("https://tortoise.doctornova.net/oauth-silent.html is done").
  - So an "origin_mismatch" in Google's window, or renewals that always wait for a tap in Chrome, would now point to
    another cause (a typo in the console entry, Google's propagation delay of a few minutes, the consent screen's test
    users). Its consent screen is in Testing (only its test users can sign in). For `pnpm dev` sign-in,
    `http://localhost:5173` would also need adding (the French client already lists it).
  - Nothing is left before the owner's Phase 8 sign-in on the phone.
- **Found in the French app, not fixed there (not asked):** its armed next-tap renewal (`~/Repo/french`
  `src/features/sync/sync.ts` `armNextTap`) listens for `pointerdown`; by the HTML spec a touch's pointerdown gives no
  user activation (only its pointerup, touchend and click), so on a phone its renewal popup is likely blocked and the
  tap marks itself refused. Tortoise listens for `click` (D-055). Told the owner 2026-11-23; neither verified on a
  phone.
- **Phase 8 is all that is left: the real-phone checklist** (`docs/3-implementation.md`, Phase 8 table), the owner's,
  on the iPhone from Safari: install, offline, the automatic update (D-075), sound with the silent switch and music from another app
  still playing, every countdown read out, the screen never dimming while the app is open with no Auto-Lock notice
  (D-050, D-072), background catch-up, **Google Drive** (sign in from the installed app:
  does Google's popup open and come back in home-screen mode; a change syncs within a minute and "Last sync" moves;
  after an hour, with a change waiting, tapping anything renews the sign-in, a window may flash and close, at most
  once per opening (D-074), and with nothing waiting nothing flashes; on a second device or after Delete all data, signing in brings in everything even after a plan was chosen
  there first; a session done on one device shows on the other after its next sync; two different plans with progress
  show the choice dialog, REPLACE asked when the replaced side holds more; D-054, D-055, D-071), layout, and
  **the new screens** (badges shine and a tap opens the badge's card, closed by ✕; a name plays its video in the app;
  the tab bar stays still when tabs are tapped; the five start questions; the check-ins on a summary; D-057 to D-069),
  and **Glass** (smooth scrolling and player with the drifting backdrop, no warm phone, Reduce Transparency gives solid
  panels; D-049). Then **other platforms** (D-047): Android Chrome, desktop Chrome or Edge. **When the owner reports
  results, write them into `docs/3-implementation.md` under Phase 8** (its done criterion) and fix what fails. The
  calendar-file, location and storage rows went with D-053, the backup-file row with D-055.
- **Plan gaps still encoded by their closest reading (D-038):** Thursday's jump and reach counted as about 3 min; no data home yet for the ramp-week effort notes,
  §9 stages to 99 (except its bone-density rationale), §13 pain rules and §14 adaptations.
- **The domain steps are done** (D-035): Pages with source "GitHub Actions", custom domain `tortoise.doctornova.net`,
  GoDaddy CNAME `tortoise` → `mortal-dog.github.io`, TXT `_github-pages-challenge-mortal-dog` (must stay), HTTPS
  enforced.

## Standing rules (also in AGENTS.md)

- **Gates before every code commit:** `pnpm check && pnpm test && pnpm build && pnpm e2e`, chained with `&&` (AGENTS.md
  rule 3). `pnpm e2e` builds and serves `dist/` itself, on port 4173 or `TORTOISE_E2E_PORT` (one port per worktree;
  a running server is never reused), at the iPhone profile's 3x unless `TORTOISE_E2E_DPR` says otherwise (CI sets 1).
  Last green: 331 Vitest tests in 36 files and 22 e2e tests on `04ebc84` (local, 2026-12-07); CI green on `0d4b7b2`
  (scheduled, 2026-12-07 04:09 UTC, deployed).
  The two heavy tests (`tests/db/db.test.ts` 60 years of days, `tests/guard/personal-terms.test.ts`) carry their own
  30-s limit since `4933a2a`: under vitest's 5-s default they failed twice while another repo's tests loaded the Mac.
  `tests/unit/dates.test.ts` (every day of 1900–2100) timed out once at 5.5 s on 2026-11-23 under load and passed on
  the rerun; give it the same 30-s limit if it fails again.
- **Docs, code and badges agree before every commit (D-068, AGENTS.md rule 10):** read the change against plan.md and
  the docs 1–3, decisions and AGENTS.md; check no badge becomes impossible, much harder or much easier.
- **CI/CD (D-039, D-046, D-049):** one workflow `.github/workflows/ci.yml`, run twice a day (13:07 and 23:07 UTC) and
  by hand ("Run workflow", or `gh workflow run ci.yml --repo mortal-dog/tortoise`, input `deploy` true by default),
  never on a push or pull request. A scheduled slot works only when main changed since the workflow's last green run
  (GitHub's run history; nothing written to the repo); a manual run always runs in full. The gates run side by side:
  `check, test, build` (uploads `dist/` for Pages) and three e2e shards at 1x; the deploy waits for all four, from main
  only. A run takes about 1:20 to 1:50, mostly the apt install of WebKit's system libraries (23–58 s per job). The owner:
  CI/CD "like the other repos: runs automatically twice a day, manual deploy supported. That saves GitHub Actions quota,
  and we can push any number of times without triggering a run." Details and how to test a workflow change without
  deploying: `ai/memory/ci-pipeline.md`.
- **Pushes (D-064, AGENTS.md rule 9):** every finished job ends with commit, push to `main` and the shared `compact-ai`
  (`~/Repo/script/.github/skills/compact-ai/SKILL.md`, D-103), unasked,
  once the full gates are green (the owner: "every time, commit, push and compact; no special instruction from me
  needed, it is the default routine"; his picker: this repo only). A scheduled run then publishes `main`. A manual run
  that deploys still needs his yes in a picker; a run with `-f deploy=false`, or on a branch, never deploys. Do not
  chain a commit and a push in one command.
- **The personal-term guard needs the untracked `.guard-key`** at the repo root (D-034); CI has it as the secret
  `TORTOISE_GUARD_KEY`. Copy it into an agent's worktree (never print it). Details: `ai/memory/guard-tests.md`.
- **Public repo** (`mortal-dog/tortoise`, PUBLIC): no personal facts in any committed file, including docs, code,
  tests, this file, `ai/memory/` and commit messages. Profile values live only on the phone (D-022). Times in ai/ files
  are ET only. Example data from neutral places (Greenwich, NOAA's own examples) or invented; tests run in
  `Europe/London`.
- **English only** in committed files, names included: a YouTube channel name with Arabic script keeps only its Latin
  spelling (`src/data/videos.ts`, "Aspetar").
- **Numbers need sources**, each read in its raw text (`docs/sources.md`); the plan's own choices are *our rule*. How to
  fetch: `ai/memory/reading-sources-raw.md`.
- **Docs and data change together:** a plan change updates `docs/2-exercise-plan.md`, `src/data/` and (for a number)
  `docs/sources.md` in one commit; `tests/content/verbatim.test.ts` catches drift.
- **Decisions** get a D-number in `docs/decisions.md`; **the next is D-104**. Entries sit in the section of their topic
  (CI rulings under "Building and the repo"). The docs guard requires the numbers with no gap, so parallel sessions'
  entries are renumbered after main's at merge (done for D-042 and D-043; D-047 and D-048 were reserved up front).
- **Settings saves:** `saveSettings` reads and writes the record in one transaction; a nested field (profile, units)
  is saved as a function of the stored record, `saveSettings((s) => ({ units: { ...s.units,
  mass: v } }))`, never spread from the rendered copy (`7f2ef15`: two times typed in a row lost the first).
- **The sync card shows only the last sync's date and time** (D-055; the owner: "remove all other wordings. you can just
  show last sync date time. and remove wordings like 'restore merges: for each record the newer copy wins, blabla.'"):
  no explanations on it; an error line only when there is one; buttons Sign in with Google, or Sync now and Sign out.
  Keep new Drive features off that card unless he asks.
- **UI:** no grey except disabled controls and locked badges (D-058; no grey class exists; the `disabled` token); iPhone first, every platform
  (D-047); offline; **no third-party requests at runtime except Google's sign-in and Drive, only after the user signs
  in, and YouTube's no-cookie player, only after a tap on an exercise's name** (AGENTS.md rule 7 since D-054 and
  D-060; D-045's "no weather hint" stands); English UI.
- **When in the day (D-052, owner's pickers):** the morning block after waking; the main session at lunch to
  mid-afternoon, 3–4 h after it; the split block straight after the main session in the same sitting (a drink and 2
  min of walking). The texts live in `src/data/week.ts` `dayTimes` (the "When" column of plan §4) and show on the Today
  cards.
- **Handstand skill ladder (D-051, D-089):** 14 levels, H1–H6 on the floor or low on the wall (plank on the hands, 3 × 45 s since D-089; pike hold,
  pike hold feet on a chair, wall plank at knee, thigh, then hip height = the old L; H14 the tuck hold, D-086); the morning slot is the level's
  holds with 30-s rests, 3–6 min, not a 6-minute timer; since D-069 no feedback question; the ladder
  moves by its check-in every 3 weeks. The owner: a beginner; "the difficulty must grow slowly, not start at an expert level".
- **The weekly hours are stated in four places** that must change together: `docs/2-exercise-plan.md` §4–§5,
  `docs/plan.md`, D-009 and this page (plus `src/data/week.ts` `expectedMinutes`, which a content test holds to the
  sessions' minutes).
- **Recovery rule (D-088, the owner's ask 4):** no muscle group trained on consecutive days unless on purpose. Legs:
  Mon, Thu, Sat. Push: Mon, Wed (pike hold), Fri; pull: Mon, Wed, Fri; trunk: Mon, Wed, Fri. The morning block's light
  daily holds are on purpose. Check a plan change against it.
- **No alternatives (D-086, D-098):** one prescribed exercise per item; the outdoor, indoor or pool version is the only choice; no week
  swaps; levels change only through check-ins.

## Pitfalls

- **Building pitfalls** (worktrees, Biome, Playwright clocks and locators, route tree, TypeScript 7, the service
  worker, D-number merges, NOAA values, deploy runs from the session, the settings race, glass screenshots, the light
  theme's contrast margin, the sheet's empty sentinel): `ai/memory/building-pitfalls.md`.
- **The glass costs per pixel without a GPU** (D-049): CI's WebKit renders the e2e at 1x; the Mac's GPU hides that
  cost, so judge CI speed on CI. When CI slows, rerun the last fast commit as a control and bisect the commits before
  guessing at causes (three guesses came first on 2026-11-22). Numbers: `ai/memory/ci-pipeline.md`.
- **Evidence that is easy to overstate:** `ai/memory/evidence-pitfalls.md`.
- **The address is the data:** IndexedDB belongs to the exact origin, so moving the app strands the phone's data until
  an export and import (D-010).
- **The guard key has no backup** besides the CI secret, which cannot be read back.
- **iOS web-app limits** still to verify on the phone (design §2; the Phase 8 checklist): sound after a tap and the
  silent switch, speech in the home-screen app, wake lock and the keep-awake video in home-screen mode, timers stopped in the background (the
  player catches up from timestamps), the home-screen app's separate data, and Google's sign-in popup from the
  home-screen app, both from the sign-in button and from the next-tap renewal (D-054, D-055). Safari refuses Google's
  cookies in the hidden renewal frame, so on the iPhone expect every renewal to come from the next tap.
- **A level label can collide with a slot label** (A1, B2 are slots): numeric level codes read "L1", lettered ones stand
  alone ("H1", "Ba1"), in `plan-view.ts` `stepName()` and `player.ts` `levelLabel()`.

## What the app holds now (2026-11-23)

- **First run** (D-047): the install card fits the browser (`src/lib/install.ts` reads the platform from the user
  agent; `src/components/InstallCard.tsx`, `FirstRun.tsx`): Install Tortoise where Chromium offers its prompt, "Tortoise
  is installed on this device" where `getInstalledRelatedApps` can tell, written directions on Apple platforms and
  Firefox, the address to open elsewhere in web views; "Start in this browser instead" always (the e2e first runs click
  it). A Chromium browser gets 1.5 s to answer before the directions show. Manifest: `related_applications`,
  `launch_handler` `focus-existing`. Then the Monday of Week 0 and the five start questions (D-069), "Start the plan"
  below them.
- **The look** (D-048, D-053): glass panels (`glass`, `glass-strong` utilities in `src/styles.css`) over a backdrop of
  four soft glows drifting over 80–131 s (`src/components/Backdrop.tsx`); a floating glass tab bar with a gliding pill.
  No raindrops and no Display switch since D-053: the backdrop always drifts (`src/lib/effects.ts` reads only reduced
  motion), reduced transparency gives solid panels; the contrast guard checks every text colour over every glow overlap.
- **Screen awake (D-050, D-072):** the root layout (`src/routes/__root.tsx`) calls `useWakeLock(true)`
  (`src/lib/wake-lock.ts`): the wake lock, re-asked on every tap until held, plus the looping silent video fallback; no
  notice anywhere, no `WakeLockContext`. No pocket lock. The owner: the lock and "Hold to unlock" felt pointless; "once the app is open the
  screen stays on, the OS cannot lock it".
- **Today:** cards with **Start** (the player; **Continue** when a session was left half way, D-078) and "Done as planned", each with its time of day (D-052); the Week 0
  and light-week banners. No test card or test banners (D-067), no level suggestions (D-069), no day ring and no "Yesterday has nothing logged" banner (D-057), no habits
  card, no daylight strip (D-053), no backup reminder (D-055). Run days start at Outdoor. The last cards are the eating check (D-079) and the sleep check (D-080).
- **Day page** (`/day/<date>`, D-057): the same list for any day: morning block, main session,
  split block, each step with its level name, dose and its exercise linking to YouTube (`ExerciseLink`); a future run
  day also lists "Indoors (rain or ice)". Past days (and today once a part is done) mark each step ✓ or ✗ and say
  "Nothing was done this day." when so. `plan-view.ts` `dayItems()`: a part record with `steps` counts only those
  (the player's finished, not skipped, steps; `Player.tsx` `skipped`), one without (Done as planned) counts all.
  Read only: no fields, no switches, no "Sick or injured"; no `paused` in records or statuses.
- **Player** (`/play/<date>/<morning|main|split>`, D-040; the ✕ leaves with no question and the session is kept for Continue, D-078): units from `src/lib/player.ts` `buildUnits()` (one unit per step, all its sets before the next, D-085/D-092; a 10-s
  "Get ready" after every timer Start and 10-s side changes, D-084/D-092; level holds vs reps by the pass target; run–walk and rope levels as intervals;
  the interval stage by block; Week 0, ramp and light changes; Friday's push-up `levelOffset: 1`); each exercise's name
  opens its video, no cue or "How" text (D-056); timers from
  timestamps (`position()`); tones unlocked on Start (`src/lib/sound.ts`), spoken cues and spoken coaching (on by default since
  D-072, the switch in the settings record since D-071; it says the step and target, no cue; every countdown's start,
  last 3 s and end, D-072); every rest, lead-in and side change skippable (D-072); fixed doses, a reps step only taps "Set done" (D-069); the
  summary (time, sets, the outdoor run's distance, the due check-ins) saves logs (sets without reps), the finished
  step ids, the card and the check-ins' levels in one transaction (`repo.ts` `savePlayedSession`); the route
  `play.$date.$slot.tsx` computes `checkInsDue()` once, frozen with the units.
- **Exercises and videos** (D-056, D-060, D-061, D-087): no Library page; an exercise is `{id, name, area, purpose, knees? (D-097),
  unit, video?}` (`src/data/exercises.ts`, 35, well-known names; the purpose names the muscles to feel, D-092);
  `videos.ts` holds 32 YouTube videos, each
  chosen by its storyboard frames, title, channel and length (checked 2026-11-23; jump-and-reach 2026-11-27, D-073; forearm-plank 2026-11-30, D-077); `NO_VIDEO` = rope-basics, run, walk, swim (D-098)
  ("everyone knows them"); `src/components/ExerciseLink.tsx` turns a name into a button that opens the in-app video
  sheet (`videoId()`, `embedUrl()`); every exercise is used by a step or a ladder level (tested).
  Plan Appendix A is the name → video table, generated from the data and checked by `tests/content/plan.test.ts`.
  A level can no longer be set by hand (that lived in the library); the check-ins move it (D-069).
- **Progress** (D-041, D-062, D-067): numbers (streak, longest, done days this month, healthy eating days in
  all and this month, D-079; good nights in all and this month, D-080) and minutes per pillar
  this week; milestones: next up, and **badges** (D-058: `src/lib/badges.ts`, `src/components/progress/BadgeMedal.tsx`,
  `BadgeDialog.tsx`; one per milestone, 51; a shell-hexagon SVG medal, metal by step along a ladder or metric: bronze,
  gold, jade, sapphire, Hatchling bronze, a lone one gold; earned = stored or `reached()` now; glint and sparkles in
  `styles.css`, still under reduced motion; locked grey with a lock, the owner's ask; a tap opens the card, D-066;
  milestones awarded on open, `milestone-repo.ts` `awardMilestones`). No Tortoise Test button, no At 99 (D-067). Gone by
  D-062: the Shell honeycomb, photos (the `photos` store, migration 2 and its Drive
  copy stay, D-044), test trends, level charts, the outdoor-sessions tile.
- **Settings** (D-042, D-053, D-054, D-055): Plan, Profile, Units (kg/lb, km/mi), **Google Drive sync** (only "Last
  sync: <date>, <time>"), About, Reset (type DELETE; it also forgets the Google sign-in; its text says the Drive copy
  stays when signed in, "It cannot be undone." when not). Gone: dumbbell weight, Daylight, Runs, Display, Reminders,
  Storage (D-053), the Backup file card with export, share sheet, import, preview and Replace (D-055); old records drop
  those fields, and the settings record's `backup` field, when read (zod strips unknown keys).
- **Google Drive sync (D-054, D-055, D-071), the only backup:** `src/lib/sync/google.ts` (GIS token model, scope
  `drive.appdata` + email, session in localStorage `tortoise.google`; `silentToken()` hidden-frame renew, `preloadGis()`
  once signed in), `public/oauth-silent.{html,js}` (the frame's landing page), `drive.ts` (list all, read, resumable
  write returning id + modifiedTime, delete, in `appDataFolder`), `sync.ts` (one shared `tortoise.json` with a
  `generation`; cache `tortoise.drive` = fileId, seen, generation, lastSync, dirty; `exchange()` both ways; `firstSync()`
  ranking; `resolveConflict()`; `ensureToken()` → silent frame → `armNextTap()` on `click`/`keydown`; an empty phone
  never uploads; status `offline` is no error, `conflict` waits for the dialog), `src/components/SyncConflictDialog.tsx`
  (`ConflictDialog`, `REPLACE_WORD`), `src/components/settings/DriveCard.tsx`; `startAutoSync()` in `src/main.tsx`;
  `onChange((fromSync) => …)` in `src/lib/live.ts` (writes from Drive notify with `fromSync`, not counted as changes);
  `backup.ts` `mergeStores`, `aheadOf`, `summarize`, `losesMore`, `replaceAll`; `repo.ts` `mergeBackup`,
  `replaceWithBackup`. Tests: `tests/db/drive-sync.test.ts` (fake Drive with moving modified times,
  `resetSyncForTests(drive)`, `noteChangeForTests()`), `tests/component/sync-conflict.test.tsx`, the silent page under
  the service worker in `tests/e2e/smoke.spec.ts`. Details: `ai/memory/drive-backup.md`.

## Decisions to remember (details in docs/decisions.md)

- **Goals (D-002):** at 99, a straight back and still able to jump and run; on the way, a handstand, the side split and
  the front split. Exercise only (D-001), plus the daily eating check (D-079) and the nightly sleep check (D-080).
- **Equipment (D-003–D-006, D-056, D-063):** a yoga mat, a jump rope and one fixed medium/heavy dumbbell pair (7–15 kg),
  listed in Settings › About from `src/data/equipment.ts`; **no bar at all**
  (the owner: "there is no bar; at home only dumbbells and a jump rope"); every pull is a one-arm dumbbell row.
- **Outdoors (D-004, D-056, D-098):** outdoor running in good weather; a swim where a pool is at hand, for a knee that needs a rest; indoors (rain, ice) a brisk walk around a room,
  Saturday 45–60 min (at most 60), Tuesday's optional walk 30–45 min either way (D-090). Stairs were tried and dropped on the owner's picker after "do stairs hurt
  the knees?" (descending loads the knees most). The owner: "natural sun is important, so we can encourage outdoor
  running on a good weather".
- **Exercise rules (D-056, D-061):** an exercise whose usual mistake injures is replaced, judged by injury risk, not
  complexity (the owner: "simple moves are not necessarily safe, complex ones not necessarily dangerous"); well-known
  names only (the owner: "use only well-known exercises with their own names, easy to judge"); everyday movements get
  no video; the handstand drills (freestanding included) and the split drills stay as they are, by his pickers.
- **Shape of the days (D-007–D-009, D-088–D-090):** a 15-min morning block plus a main session (Strength A 40 min,
  B 30, C 25, Tuesday's optional walk 30–45, intervals 26–42, long 50–95, Light 30) and a 10-min split block;
  Saturday long outdoor only (no rows since D-088); Sunday light. **About 6½–7½ h in a full week** (7½ before D-088).
- **App (D-010–D-014, D-047):** the iPhone first and every platform since D-047; the address
  `https://tortoise.doctornova.net`, fixed forever; data on the phone with a Google Drive copy once signed in (D-054);
  the Drive sync the only backup since D-055; no reminders since D-053; a day counts only with every part done (D-099), and
  the streak breaks only on two missed days in a row.
- **Day status and streak (D-029, D-057, D-090, D-099):** done = morning block + main session + split block (Tuesday:
  morning + split, the walk is optional; Sunday: morning + Light session); anything less is missed once the day is
  over; one missed day is bridged without
  counting; there is no pause (the owner: "the app does not care whether you are sick, injured or busy; only whether
  today's exercise is done, how much, and how far from the goal"); on a test day the test part stands in for the main
  session.
- **Other rulings:** backups merge by `updatedAt`, logs have random ids (D-032); statuses differ by shape as well as
  colour, light-theme shell `#9A6212` and sky `#2A72AB` (D-033); 4-week blocks, the test in Week 0 and every 12 weeks
  (D-015); Week 0 at half volume, all levels 1, one start question since D-056 (D-030); plan repairs (D-031).
- **Stack (D-016):** TypeScript 7.0.2, React 19.3.1, Vite 8.3.8, Tailwind CSS 4.3.5, TanStack Router 1.170.46 (plugin
  1.169.0), zod 4.6.7, lucide-react 1.77.0, Biome 2.6.8, Vitest 5.1.1, Playwright 1.65.1, jsdom 31.0.1,
  fake-indexeddb 6.2.8, Node 24, pnpm 11.20.0 (12.30.1 since D-102). First-party service worker (D-017); hand-made SVG charts (D-019).
- **Building rulings:** D-036 (Phase 0), D-037 (Phases 2–3), D-038 (Phase 1 gaps), D-039 (CI/CD, owner), D-040
  (player), D-041 (test wizard, Progress), D-042 (settings, backup, reminders), D-043 (library, content), D-044
  (spoken coaching, photos; weather not built), D-045 (owner: no weather hint; video links as chosen), D-046 (CI gates
  side by side, actions on Node 24), D-047 (owner: every platform; the install card), D-048 (owner: the glass look),
  D-049 (CI renders the e2e at 1x); 2026-11-23: D-050 (owner: no pocket lock, screen on while open), D-051 (beginner
  handstand ladder, builder's ruling on the owner's ask), D-052 (owner: when in the day), D-053 (owner: no habits,
  daylight, runs, display, reminders, storage, raindrops; the habits advice and paluch2022/stamatakis2022 gone from the
  plan), D-054 (owner: Google Drive backup, the French client ID), D-055 (owner: the Drive sync is the only backup,
  the file backup and reminder gone, the card shows only the last sync; renewal by hidden frame or next tap, builder's
  rulingruling), D-063 (owner: the equipment in About: a yoga mat, a jump rope, one dumbbell pair), D-064 (owner: commit,
  push and compact after every job, this repo only), D-060 (owner: videos play in the app after a tap), D-061 (owner: 48 → 35), D-062 (owner: a shorter
  Progress), D-056 (owner: safer, fewer exercises, no bar, no library, videos, the indoor walk; the
  list is a builder's ruling under his delegation; vandyk2019 left the sources), D-057 (owner: the day page, no pause,
  no ring), D-058 (owner: badges; the style a builder's ruling), D-059 (builder: the still tab bar), D-065 (builder:
  version from git), D-066 (owner: a badge's card with ✕, no hover tooltips, one-line labels), D-067 (owner: no fitness
  test; ability badges by ladder level), D-068 (owner: docs, code and badges agree before every commit), D-069 (owner:
  levels move by check-ins after a session; five start questions), D-070 (owner: badges have real names), D-071 (owner: the Drive sync carries every record
  both ways; a clash of plans asks; the shared file, generation and ranking are builder's rulings),
  D-072 (owner: screen on with no notice, the keep-awake video, countdowns read out, every rest skippable), D-073
  (owner's picker: jump and reach), D-074 (owner: Google's window at most once per opening, only with changes waiting), D-075 (owner's picker: the app
  updates by itself, never during a session; no banner), D-076 (owner: one name, "Back extension"), D-077 (owner's picker:
  the forearm plank as Core L1), D-078 (owner's picker: a left session is kept, Today offers Continue, the ✕ asks
  nothing), D-079 to D-081 (eating and sleep checks, Undo while open), D-082 (strength track holds), D-083 to D-092
  (2026-12-04, above), D-097 knee care and D-098 the pool (2026-12-06, above).

## Where things are

- `src/data/` the plan as data (`plan.ts`, `schema.ts`, `sessions.ts`, `ladders.ts`, `exercises.ts`, `videos.ts`,
  `rules.ts`, `start-rules.ts` (the five start questions' bands), `milestones.ts` (51), `rationale.ts`, `equipment.ts`).
  `tests.ts` and `at99.ts` went with D-067.
- `src/lib/` `dates`, `calendar`, `status`, `progression`, `calc`, `milestones`, `pillars`, `records`,
  `db` (migrations 1–2), `repo`, `live`, `plan-view`, `use-app`, `player`, `sound`, `wake-lock`, `use-now`,
  `milestone-repo` (was `test-repo`), `start-levels`, `photos`, `badges`, `backup` (the format and the merge only),
  `install`, `effects`, `keep-awake-video` (D-072),
  `sync/` (google, drive, sync). Removed by D-053: `daylight`, `ics`, `rain`, `src/data/habits.ts`, `RemindersCard`;
  by D-055: `share`, `BackupCard`, `BackupReminder`, `formatBytes`; by D-056/D-057: `library`, the library routes,
  `DayRing`; by D-067: `test-results`, the Rockport, sit-to-rise and height calculators in `calc`.
- `src/routes/` `index.tsx` (Today), `week.tsx`, `day.$date.tsx`, `play.$date.$slot.tsx`,
  `progress.tsx`, `settings.tsx`, `debug.week.tsx`; `src/components/` `player/` (`Player.tsx` with `CheckInCard`),
  `progress/` (`BadgeMedal.tsx`, `BadgeDialog.tsx`), `settings/`, `Backdrop.tsx`, `FirstRun.tsx`, `InstallCard.tsx`, `ExerciseLink.tsx`, `TabBar.tsx`
  (four tabs; D-059: `.tab-bar` own layer, one font weight, no tap scale; `html` `scrollbar-gutter: stable`); `src/sw/sw.ts` (every navigation gets the app shell except `/oauth-silent.html`); `public/`
  (icons, manifest, `oauth-silent.html` + `.js`).
- `tests/` `unit`, `content`, `db` (`settings.test.ts`: two saves at once), `component`, `guard`, `fixtures`, `e2e`
  (`smoke`, `daily-loop`, `screens`, `player` (answers the check-ins), `progress` (start questions, badges, the card,
  one-line labels), `settings`, `photos`, `look`; `unit/badges.test.ts` checks every badge earned at its threshold and
  not a step before, and earnable at all (D-068); `unit/progression.test.ts` the check-in turns; `db/milestone-repo`
  the start levels and awards; screenshots land
  in `test-results/`).
- `scripts/` `init-pnpm.mjs` (D-102), `make-icons.mjs`, `guard-hash.mjs`, `guard-key.mjs`, `vite-pwa-plugin.ts`.
- Commits of 2026-11-22: `35f88ff` CI/CD, `d8e112c` Phase 4, `97cd9a1` Phase 6, `c332503` Phase 7, `7f3b5be` Phase 5,
  `a9153fc` Phase 9 offline parts, `bd7a9b8` D-045; afternoon: `7f2ef15` the settings race, `e64c8ed` CI side by side
  (D-046), `856d3d7` the install card (D-047), `af76e29` the glass (D-048), `5a32c8d` CI e2e at 1x (D-049), `3fa4a81`
  the Phase 8 glass check; Phases 0–3 earlier (`79befb7` … `f63c61d`). 2026-11-23: `a512c90` D-050, `9e7400e`
  D-051/D-052, `bda0535` D-053, `4933a2a` the heavy tests' limits, `dcf1621` D-054, `687985c` D-055, `f9bdde3` D-056 to D-059, `ec23c75` D-060, `df84136` D-061/D-062, `4dad116` D-063/D-064, `6f049f2` D-065 (version from git), `447a5f6` D-066, `3c09296` D-067/D-068, `c8f6d07` D-069, `12b73a1` D-070 (badge names), `5d0bb73` D-071 (sync of all state, 2026-11-27), `07b0ed9` D-072 to D-074, `a8c56bd` D-075, `d3a4295` D-076 to D-078, `faa4837` D-079 (eating check), `1926fca` D-080/D-081 (sleep check, Undo while open), `a6df127` D-082 (strength track as holds), `396f5b8` D-083 to D-085 (another AI), `a866edb` D-086 to D-092, and the source counts in `docs/sources.md` (Part A 21, Part B 17).

## Background

- The repo started on 2026-11-21 as an empty public repo; the plan and its review (D-029 to D-035) landed that day and
  night. Building began 2026-11-22 with Phases 0–3, then 4–9 the same day, then the install card, the glass and the CI
  work in parallel sessions that afternoon.
- Ideas and 19 sources came from the owner's Straight Back page (<https://money.doctornova.net/posture>).
- DNS: doctornova.net on GoDaddy nameservers; `money` and `tortoise` are CNAMEs to `mortal-dog.github.io`.
