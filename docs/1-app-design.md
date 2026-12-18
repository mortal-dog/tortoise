# 1 · App design

Tortoise is a phone app (a PWA, installed from the browser) that runs the [exercise plan](2-exercise-plan.md). It shows the
day's session, guides it with timers, records what was done, and keeps the levels and milestones for decades. Exercise,
plus two daily checks, healthy eating (D-079) and in bed by 22:00 (D-080): nutrition and sleep tracking and medicine
are out of scope.

**At a glance**

| | |
|---|---|
| Users | One person; the iPhone first (installed from Safari), and every other platform too: Android phones and desktop browsers install or run it the same way (D-047). The Google Drive sync keeps the data the same on all of them (D-055, D-071) |
| Address | <https://tortoise.doctornova.net> |
| Data | On the phone (IndexedDB), with a copy in the user's own Google Drive once they sign in (D-054, D-055) |
| Network | None needed after the first load; app updates use it, and the Google Drive sync once the user signs in (D-054); an exercise video, only when its name is tapped (D-060). No server, no analytics, and no other third-party request |
| Language | English |

---

## 1. Principles

1. **The phone keeps the data.** Every log stays on the device; the only copy elsewhere is the one the user asks for by
   signing in, in a hidden folder of their own Google Drive (D-054). (The owner prefers auditable first-party code for
   private data; this design needs no third party besides that.)
2. **Offline first.** After the first load the app works with no network: in the basement, in airplane mode, on a trail.
3. **One tap per thing.** "Done as planned" is the default; editing reps or weights is optional. A normal day takes under
   ten taps to log.
4. **A day is done or it is not.** A day counts only when every part of it is done (D-099); there is no status in
   between. The streak still forgives one missed day and breaks only on two in a row. There is no
   pause: the app counts what was done, not why not (D-057). ([§5.2](#52-day-status-and-the-tortoise-streak))
5. **The plan is data.** Sessions, ladders and milestones live in one typed data file built from
   [2-exercise-plan.md](2-exercise-plan.md). Changing the plan means changing data, not screens.
6. **Show the purpose.** Every exercise shows one plain-language line explaining its purpose, and an exercise that loads
   the knee a "Knees:" line under it (D-097). Tapping the exercise name plays its teaching video; any number in the
   plan names a source in [sources.md](sources.md).
7. **iPhone first.** Designed within what Safari allows a home-screen web app ([§2](#2-the-iphone-as-a-platform)).
8. **No grey.** Titles, labels, captions and icons use the text colour or a theme colour; hierarchy comes from size, weight
   and colour. Grey is kept only for a disabled control (the owner's standing rule).
9. **Public code, private life.** The repo is public, so it holds no personal facts. Profile values (birth year, weight)
   exist only on the phone.

---

## 2. The iPhone as a platform

What a home-screen web app can and cannot do on iOS, and how the design copes. Each "verify" item is checked on the real
phone in Phase 8 of [3-implementation.md](3-implementation.md).

| Topic | Fact or constraint | Design |
|---|---|---|
| Install | Safari → Share → Add to Home Screen; it then opens full screen as its own app. Safari offers no install button and cannot tell a page that the app is installed | The first run's install card gives written directions in Safari ([§3.8](#38-first-run)); `display: standalone` |
| Offline | A service worker caches the app | Precache everything at install; no runtime requests |
| Storage | IndexedDB on the device. WebKit counts days of use separately for home-screen web apps, so daily use keeps the data. The home-screen app keeps its own data, apart from Safari's (verify) | Ask for persistent storage; the Google Drive sync ([§10](#10-backup-and-restore)); the first run asks to install before starting ([§3.8](#38-first-run)) |
| The address is the data | Data belongs to the exact origin `https://tortoise.doctornova.net`; another address starts empty | The address was chosen once and never changes (decision D-010) |
| Sound | Web Audio starts only after a tap; the ring/silent switch may mute it (verify) | Unlock audio on the session's Start tap; every cue is also shown on screen |
| Speech | Safari's speech synthesis uses the phone's own voices and needs no network (verify in the home-screen app) | Spoken cues are on until switched off (D-072); tones and text always carry the cue |
| Vibration | Safari has no Vibration API | Visual and sound cues only |
| Screen awake | Screen Wake Lock API in Safari; older iOS versions had it broken in home-screen mode (verify) | Keep the screen on whenever the app is open (D-050): the wake lock, asked for again on every tap until held (Safari grants it only inside a tap), plus a tiny silent video looped in the app as a fallback, always on an iPhone or iPad (D-072). No notice and no Auto-Lock advice |
| Background | iOS suspends a web app in the background; timers stop firing | Timers run from timestamps and catch up on return; cues need the screen on |
| Updates | An installed web app gets a new version only when its service worker updates | The app updates by itself: a new version downloads in the background and the app reloads onto it at once, or, during a session, as soon as the player closes; no banner and no button (D-075). Settings shows the app and plan versions |
| Health data | A web app cannot read Apple Health | Steps and run distance are typed in (optional) |

---

## 3. Screens

A bottom tab bar, within thumb reach, floating as a glass bar (D-048), holds four tabs: **Today · Week · Progress · Settings** (D-056). Only the pill that marks the open tab moves; the bar
itself stays still (D-059). The session player
open full screen above the tabs.

**The back button (D-096):** the tabs are the top-level pages; a day page and the player are sub pages of the page that
opened them. Back from a sub page returns to that page; back from a tab leaves the app, never to another tab or a sub
page. So opening a tab (or the player's ✕, or "Week" on a day page) adds no history entry: from a sub page it first
goes back to the tab underneath, then shows the new one in its place (`src/lib/nav-history.ts`).

### 3.1 Today (home)

```
┌────────────────────────────────────────┐
│ Mon 23 Nov · Block 1 · Week 1          │  date, block, week (build / light)
│ 🐢 Tortoise streak 8 days              │
│ 🔥 About 31 kcal burned by today's …   │  today's finished sessions (D-100)
├────────────────────────────────────────┤
│ MORNING BLOCK                15 min  ✓ │  card: done in green
│ ◷ After waking                         │  when in the day (plan §4)
├────────────────────────────────────────┤
│ STRENGTH A                   35 min    │  card: main session, warm-up included
│ ◷ Lunch to mid-afternoon, 3–4 h after… │
│ The whole body, legs first: jumping …  │  what the session is for (D-094)
│ [ Start ]          [ Done as planned ] │
├────────────────────────────────────────┤
│ FRONT SPLIT BLOCK            10 min    │
│ ◷ Right after the main session, …      │
│ [ Start ]          [ Done as planned ] │
├────────────────────────────────────────┤
│ EATING                                 │  the daily eating check (D-079)
│ Healthy can be ticked from 21:00, …    │
│              [ Unhealthy ] [ Healthy ] │  Healthy disabled before 21:00
├────────────────────────────────────────┤
│ SLEEP                                  │  the nightly sleep check (D-080)
│ In bed, lights out, by 22:00.          │
│ Last night is not ticked yet.          │  a row until 12:00
│      [ Late ] [ In bed by 22:00 ]      │
│ Tonight can be ticked from 18:00.      │
└────────────────────────────────────────┘
```

- **Cards in the order of the day:** morning block, main session, split block. Tuesday's main card is the brisk walk,
  titled "optional" (D-090). Each card shows when in the day
  it belongs (plan §4: after waking; lunch to mid-afternoon; right after the main session, in the same sitting, D-052),
  its time, what the session is for in one line (D-094; the exercises and their levels are in the player and on the
  day page), **Start** (opens the player) and **Done as planned** (one tap). The main card includes the session's
  warm-up.
- **Continue (D-078):** a session left in the player before its summary was saved (by the ✕, a swipe, or the phone
  closing the app) shows **Continue** in place of Start, beside **Done as planned**. Continue opens the player at the
  first unfinished step; Done as planned drops the left session. Only today's cards offer it.
- **Run days** (Tuesday, Thursday, Saturday): an **Outdoor ☀ / Indoor / Pool** switch picks the variant; it starts at
  Outdoor (D-053). The pool version swims (D-098): for a knee that needs a rest, where a pool is at hand.
- **Sunday:** the split work is inside the Light session, so there is no split card; finishing the session records the
  split as well.
- **Light weeks** show a banner: "Light week: 2 sets, runs 30% shorter". There is no test (D-067).
- **Today's calories (D-100)**, under the streak: "About N kcal burned by today's training", from the sessions
  finished so far today and nothing else ([§8](#8-calculations), plan §15). It needs the weight, height, birth year
  and sex of Settings. While one of them is unset, the line reads "Want to see how many calories you burned today?
  Set your … in Settings", naming the unset ones, with a link to Settings.
- **No way to fold the day (D-099):** the "Short on time?" card and its fold button are gone; every card stays on the
  screen until it is done.
- No level suggestions on Today: the check-ins come after a session (§3.2, D-069).
- **The eating check (D-079)**, the last card: was the day's eating healthy? The user judges; the app does not define
  healthy food. Every time is the phone's local time, and each is *our rule*.
  - **Unhealthy** can be ticked at any time: one unhealthy meal settles the day.
  - **Healthy** can be ticked from 21:00, once the day's eating is done; before then its button is disabled and the
    card says when it opens.
  - A healthy day can still turn **Unhealthy after all** until the day closes; an unhealthy tap never turns into
    healthy by itself. For a mis-tap, **Undo** shows as long as the day is open (D-081; an Undo of "Unhealthy after
    all" brings the healthy mark back, an Undo of a lone mark clears it).
  - **Yesterday** stays open until 12:00 the next day: while it is not ticked, the card shows a second row with its
    own two buttons. A day closed with no tick is **unknown**; it counts for nothing.
  - **The reminder:** from 21:00, while today is not ticked, the card says "Today's eating is not ticked yet." There is
    no notification: a web app has none without a push server (§9).
  - The check has no part in the day's status or the tortoise streak (§5.2).
- **The sleep check (D-080)**, after the eating card: in bed, lights out, by 22:00 (the owner's rule; no source says
  22:00 is best). A night belongs to its evening's date. The app cannot tell when the user falls asleep; the user
  ticks it.
  - **In bed by 22:00** can be tapped at bedtime, from 18:00 (*our rule*) until 22:00, or the next morning until 12:00.
  - **Late** can be tapped from 22:00 until 12:00 the next day: being up after 22:00 settles the night.
  - A good night can turn **Late after all** until noon; **Undo** shows while the night is open (D-081).
  - Two rows: **last night**, until 12:00, and **tonight** (before 18:00 it only says when it opens). A night still
    unticked at noon is **unknown**.
  - **The reminder:** until 12:00, while last night is not ticked, its row says "Last night is not ticked yet." No
    notification (§9). No part in the day's status or the streak.

### 3.2 Session player (full screen)

- One step at a time: the exercise name and level, its purpose and, where it has one, its knee cue (D-097), the target
  (3 × 10, or 30 s), and a big timer or set tracker. The list before Start shows each step's purpose and knee cue too.
- **Step kinds**

  | Kind | Behaviour |
  |---|---|
  | Reps | Tap each set at the plan's dose; the rest timer starts on its own; nothing to count or weigh (D-069) |
  | Hold | A countdown per set, with "per side" handled automatically |
  | Interval | Work/rest cycles with start and end tones and a spoken cue ("Go. Run, 60 seconds", "Stop. Walk, 2 minutes") |
  | Timed | A run or walk: elapsed time; run–walk steps cue each switch |
  | Stretch | A hold timer per position and side |

- **One exercise per item (D-085, D-092):** every step is its own item, and all of its sets are done before the next
  exercise; two items are never shown as one.
- **Every countdown is read out (D-072):** its start, its last three seconds ("Three, Two, One", with a tick) and its
  end ("Go", "Stop", "Done"), while spoken cues are on (the default).
- **Preparation (D-084, D-092, D-093):** every Start that starts a timer is followed by the get-ready time of "Get
  ready" (timeline lead-ins, timed steps such as the rope, walks and runs, and holds to the maximum); the timer then
  begins by itself, and the preparation can be skipped. The pause to change sides in a per-side hold is the same time.
  It is a setting (Settings › Player: − and + by a second, 0 to 9 s; 0 means none), 6 s unless changed (D-095).
- **Every rest can be skipped (D-072):** "Skip the rest" between sets, and in a timeline a Skip button on every rest,
  walk, side change and lead-in.
- **Fixed doses (D-069):** no questions after an exercise and no rep or weight steppers; the session is the plan's.
- **Leaving keeps the session (D-078):** the ✕ at the top left goes back to Today with no question. The player keeps
  the session on this device after every finished step and when it closes (localStorage `tortoise.play.<date>.<slot>`:
  the session, the variant, the units' ids and the finished units' results, the start time; never synced). Continue
  comes back to the first unfinished step (a step left half way starts again), leaves the time away out of the
  session's time, and shows the summary again if it was left unsaved. Saving drops it; so does a session rebuilt
  differently (other levels), which starts over.
- **No lock layer (D-050).** The screen stays on for as long as the app is open, and only the phone's side button locks
  it. There is no pocket lock: on an outdoor run a stray touch in a pocket can tap a button, which the owner accepted.
- **Summary at the end:** total time and sets; the distance on an outdoor run (for the running badges); and the
  **check-ins** that are due (§5.3): per ladder "Harder" (the next level's name), "Keep" or "Easier" (the level below),
  "Easier" first after two weeks without the ladder. Save waits for every answer; saving marks the card done and moves
  the levels in the same transaction.

### 3.3 Week

- Seven rows, Monday to Sunday: each shows the main session (Tuesday's "Brisk walk (optional)"), the split block, and
  the day's status colour.
- The week's label: build or light.
- **Tapping any day** opens its page (D-057): each part (morning block, main session, split block) with its exercises,
  their level, dose and purpose, and each exercise's name opening its YouTube video. A day to come shows what to do; on a run
  day it also lists the indoor version (a longer brisk walk) and the pool version (a swim, D-098). Under an exercise's
  purpose, a "Knees:" line gives its knee cue where it has one (D-097). A day that has passed, and today once a part is done,
  marks each exercise done or not done, and a past day with nothing done says so. Tapping an exercise's name plays
  its video in a full-screen sheet inside the app, in YouTube's privacy-enhanced player, loaded only on that tap
  (D-060). The player records which steps were
  finished; a "Done as planned" tap counts the whole part. The page is for reading: nothing is edited there.

### 3.4 Progress

Since D-062 Progress holds only the numbers and the milestones with their badges: the Shell honeycomb, the
outdoor-sessions count, the photos, the test trends and the level charts went (the owner's ask), and with the test
the Tortoise Test button and the At-99 board (D-067).

- **Numbers:** the tortoise streak and the longest one; done days this month; healthy eating days in all
  and this month (D-079); nights in bed by 22:00, in all and this month (D-080); minutes per pillar (strength, aerobic, skills, mobility) this week against the plan.
- **Milestones:** "next up" with progress bars, and **badges** (D-058): every milestone is a tortoise-shell hexagon
  medal, its metal (bronze, gold, jade, sapphire) set by its step, with an icon (no ribbon or mark since D-070). Earned medals shine (a
  glint sweeps across, two sparkles twinkle); locked ones are grey with a lock. A tap opens the badge's card (D-066):
  the medal large, its full name, Earned with the date or Locked, how to earn it and, while locked, how far along; ✕,
  a tap outside or Escape closes it. No hover tooltips. Under each medal its name on one line: a real name
  (Hatchling, Heron, Atlas), never the rule that earns it, which only the card shows (D-070). A "Next up" row opens
  the same card. A badge counts as
  earned when stored or when its goal is reached now, so a reached goal never shows locked. The ability badges are
  ladder levels reached (the highest level ever, so a step back keeps them), split blocks done and runs (D-067). The
  eating badges count the days ticked healthy, in all (D-079); the sleep badges the nights in bed by 22:00 (D-080).

### 3.7 Settings

| Section | Contents |
|---|---|
| Plan | Start date (the Monday of Week 1); "Restart from Week 0" on a chosen Monday (keeps history) |
| Profile (on this phone only) | Birth year, sex, weight and height: all optional; with all four set, Today shows the calories the day's training burned (D-100) |
| Units | kg or lb; km or mi. One card |
| Player | The get-ready time before every timer and to change sides: − and + by a second, 0 to 9 s, 6 s unless changed (D-093, D-095) |
| Google Drive sync | The last sync's date and time, and nothing else to read; Sign in with Google, or Sync now and Sign out ([§10](#10-backup-and-restore), D-054, D-055) |
| About | App version (built from git: major.minor and the commit count, with the commit hash; D-065), plan version; **the equipment**: a yoga mat, a jump rope and one pair of fixed dumbbells (7–15 kg each), with what is already at home (a wall, a chair, a sofa, a stair), so nothing else is bought (D-063); the number of sources with a link to their list in the repo (opens outside the app); the privacy statement (Google only after sign-in, a YouTube video only on a tap); the runtime libraries' licences |
| Reset | Delete all data (type DELETE to confirm) |

### 3.8 First run

- **In a browser:** an install card that fits the browser (D-047), and always **Start in this browser instead**:
  - **Install Tortoise**, a button, where the browser offers its install prompt (Chrome, Edge, Samsung Internet, Opera);
  - "Tortoise is installed on this device" where the browser can tell (Chrome on Android; Chrome and Edge on desktop),
    with **Open Tortoise** on desktop, which opens the installed app, and on Android where the app is found;
  - written directions where there is no button: Share → Add to Home Screen on an iPhone or iPad (in any browser
    there), File → Add to Dock in Safari on a Mac, the menu in Firefox on Android, the address-bar button in Firefox on
    Windows, and the address bar or the menu in a Chromium browser that gave no prompt; then "Already installed? Open
    Tortoise from …", since these browsers cannot tell;
  - inside another app's browser, or in a browser that cannot install (Firefox on a Mac or Linux): the address, with a
    copy button, to open it elsewhere.
  - Apple's installed web apps keep their own data, apart from the browser's, so on an iPhone, iPad or Mac the plan is
    started in the installed app, not the tab. Chromium's installed app shares the browser's data.
- **In the installed app:** pick the Monday on which Week 0 begins: the coming Monday by default, or today on a
  Monday. Week 1 starts seven days later. Five start questions, answered by a tap and preset to the lowest choice,
  set the first levels (push-ups, the easy run, one leg 30 s, a wall handstand 30 s, lifting weights; plan §8,
  D-069); every other ladder starts at its floor: level 2 on the strength ladders (squat, bridge, push-up, row, back
  extension; D-091), level 1 elsewhere. A plan started before D-091 moves each strength ladder still at its start
  level 1 up to level 2 once; a level a check-in set stays.
- **Until Week 0 begins:** Today shows the days left. The morning block can be tried; days
  before Week 0 have no status and no streak.
- The profile is optional.
- A link leads to Settings → Google Drive sync: signing in there brings in the Drive copy instead of starting afresh (a
  new phone, or the move from the Safari tab to the home-screen app); a plan just chosen here gives way to Drive's
  progress (D-071).

---

## 4. Navigation map

```
First run ─ Install card → start Monday and the start questions
Today ──┬─ Session player (full screen)
        └─ Day detail (yesterday / any past day)
Week ───── Fixed schedule and day detail
Progress ─ Numbers, milestones and badges (a badge's card)
Settings ─ Profile / Units / Player / Google Drive sync / About
```

---

## 5. Rules the app enforces

### 5.1 The plan calendar

- **Week 1** starts on the Monday chosen as the start date; **Week 0** is the seven days before it.
- **Block** = ceil(week ÷ 4). **Week in block** = ((week − 1) mod 4) + 1.
- **Light week:** week in block = 4. There are no test weeks (D-067).
- **Week 0 changes:** half volume from Monday to Sunday: sets halved (rounded up), run and rope minutes halved,
  interval reps halved (rounded up), and every ladder at level 1.
- **Ramp changes:** strength at 2 sets in Weeks 1 and 2.
- **Light-week changes:** strength sets −1 (never below 2); run and rope minutes × 0.7; interval reps halved, rounded up.
  The morning block and the splits are unchanged.
- **Interval stage:** Block 1 → stage 1, 2 → 2, 3 → 3, 4 onward → the 4 × 4 ([plan §6.7](2-exercise-plan.md#67-intervals--thursday)).
- **Fixed schedule (D-086, D-088, D-090, D-098):** each weekday has its planned session; there are no swaps. The
  outdoor, indoor and pool versions of the walk and run days are the only alternative.

### 5.2 Day status and the tortoise streak

| Status | Rule | Colour | Mark |
|---|---|---|---|
| Done | Every part the day asks for is done: the morning block, the main session and the split block | Moss green | Filled |
| Missed | A day that is over with a part left out, or with nothing done | Brick | Outline |
| Ahead | A future day, or today until it is done | Pale beige | Faint fill |

- **All or nothing (D-099, the owner's rule):** a day with only some of its parts done is not done. There is no status
  in between, and nothing on Today marks a day as shortened.
- On Sunday the Light session is the main session; the day has no split block of its own, so the morning block and the
  Light session make it done.
- Tuesday's main session, the brisk walk, is optional (D-090): the morning block and the split block make the day
  done, with or without the walk.
- **Tortoise streak:** the number of done days in the current run.
  - Count back from today, or from yesterday until today is done.
  - One missed day does not end the run, but adds nothing to the count. Two missed days in a row end it.
  - The run never reaches back before Week 0.
- **Longest streak:** the largest such count in the history.

### 5.3 Check-ins (D-069)

- A ladder's check-in is due `askEveryDays` after its last check-in or level change, counted from Week 1's Monday
  (none in Week 0): strength 14 days, the handstand skill track and balance 21, the run–walk 7, jumps 28
  ([plan §7](2-exercise-plan.md#7-progression-ladders)).
- After "Easier" the next comes after 7 days. A ladder not done for 14 days or more is due at once, "Easier" first.
- It is asked after a session that uses the ladder, on the summary; no "Harder" at a ladder's top, no "Easier" at level 1.
- The app never changes a level by itself; the history keeps every change with its date. The levels record keeps the
  check-in's date (`askedAt`) and whether it was "Easier" (`eased`).

---

## 6. Data model (IndexedDB database `tortoise`)

| Store | Key | Fields |
|---|---|---|
| `settings` | `"settings"` | startDate; profile {birthYear, sex, weightKg, heightCm} (all optional); units {mass, distance}; spokenCues (D-071); prepS, the get-ready seconds (D-093, D-095; unset = 6, read as a whole number within 0–9, a non-number reads as unset). Records from before D-053 also held dumbbellKg, location, runDefault and reminders, and from before D-055 backup {lastAt, everyDays}; they are dropped when read |
| `days` | `YYYY-MM-DD` | morning {doneAt, steps}; main {doneAt, sessionId, variant (outdoor, indoor or pool since D-098; a value it does not know reads as unset), minutes, distanceKm, effort 1–10 and note (no longer written since D-069), asPlanned (a one-tap "Done as planned"), steps}; split {doneAt, kind (front, side, both or long), steps}; eating {mark (healthy or unhealthy), at, prev {mark, at} (the healthy mark an unhealthy tap replaced, for its Undo)}, null after an Undo of the only mark (D-079); sleep, for the night of this date's evening, {mark (onTime or late), at, prev {mark, at}} the same way (D-080). `steps` lists the step ids the player finished; without it the whole part counts (D-057). Records from before D-057 may hold paused; it is dropped when read Records from before D-099 also held folded (a tap that hid the open cards); it is dropped when read |
| `logs` | a random id, unique across devices; indexes on date and on ladder | date, sessionId, exerciseId, ladderId, level, sets [{seconds}] (reps, kg and feedback no longer written since D-069) |
| `levels` | ladderId | level, since, history [{level, date}], askedAt, eased (D-069) |
| `tests` | date of Day 1 | (no screen since D-067; the store keeps any test records taken before) results {rockport {minutes, heartRate, weightKg}, jumpReachCm, farmerS, heightCm, wallCm, sitRise {sit, rise}, oneLeg {openL, openR, closedL, closedR}, pushups, squatHoldS, splits {frontL, frontR, side}, handstand {wallS, freeS}, restingHr}; start answer {runMin} (Week 0 only); computed {vo2max, sitRiseScore} |
| `overrides` | Monday of the week | legacy swaps from earlier versions; retained in backups but ignored |
| `milestones` | milestoneId | earnedAt |
| `photos` | a random id; index on date | (no screen since D-062; the store and its Drive copy keep any photos taken before) date, dataUrl (a JPEG of at most 1280 px), note (optional); added by migration 2 (D-044) |
| `meta` | `"meta"` | schemaVersion, createdAt, appVersion |

- Every record carries `updatedAt`. It decides which record is newer when a backup is merged
  ([§10](#10-backup-and-restore)), and a log's random id keeps two phones from giving different logs the same key.
- Volume: one `days` record a day for 60 years is about 22,000 small records. IndexedDB handles that easily.
- Schema changes go through numbered migrations, each covered by a test with a fixture of the previous version.

---

## 7. Plan content model (static, shipped with the app)

One typed data module, validated by a schema in the tests and at start-up:

| Part | Holds |
|---|---|
| sources | id, citation, url, finding: mirrors [sources.md](sources.md) |
| exercises | id, name, area, purpose, knee cue (optional, D-097), video link (optional: url, title, channel, the day it was checked), unit (reps, seconds or minutes) |
| ladders | id, name, start level (the floor, D-091), levels [{level, exerciseId, target (sets × reps or seconds, per side), pass rule}] |
| sessions | id, kind (morning, strength, run, walk, intervals, long, light, split), minutes (in total and per pillar), steps [{ladderId or exerciseId, sets, reps / seconds / minutes, rest, purpose for intervals}], variants {outdoor, indoor, pool} (a step lists the variants it is in, D-098). A main session's steps begin with its warm-up |
| week template | Monday–Sunday → {morning, main, main optional (Tuesday, D-090), split (none on Sunday)} |
| block rules | block length, light week, Week 0 and ramp changes, light-week changes, interval stages |
| milestones | id, name, kind (streak, count, log or level), metric, ladder (for a level), threshold |
| start rules | the start answer → starting levels |
| plan version | a date, shown in About and written into every backup |

**Content rules, enforced by tests:**
- Every id is unique, and every reference resolves.
- Any text holding a digit names a source, or carries the "our rule" flag.
- Every source is used.
- The minutes per day match the ranges in the exercise plan.

---

## 8. Calculations

| What | Formula | Source |
|---|---|---|
| HRmax | 208 − 0.7 × age | [tanaka2001] |
| Easy ceiling / hard band | ≤ 0.70 × HRmax; 0.90–0.95 × HRmax | [helgerud2007] |
| Units | 1 kg = 2.20462 lb; 1 km = 0.621371 mi | — |
| Today's calories (D-100) | For each finished session, its done minutes per pillar × the kcal a minute above rest at that pillar's MET value: MET × 3.5 × weight in kg ÷ 200, less the Harris–Benedict resting rate ÷ 1440. The aerobic minutes take the MET value of the session and its place (walk, indoor walk, run, intervals, swim). Minutes: as for the pillar minutes below; without logged minutes, cut to the share of steps the player finished. Shown as a whole number, at least 1 once anything was burned. Needs weight, height, birth year (age = this year − birth year) and sex | [herrmann2024], [pacompendium2024]; the match and "above rest" are *our rule* (plan §15) |
| Pillar minutes | Four pillars: strength, aerobic, skills, mobility. Planned: each session template's minutes per pillar. Done: the logged minutes in the template's shares, or the template's own minutes for a "Done as planned" | — |

---

## 9. Reminders

No notifications since D-053: the owner removed the calendar-file reminders, and a web app has no push notifications
without a push server (D-013). The Today cards say when in the day each part belongs (plan §4). The one reminder is on
Today itself: from 21:00 the eating card says while today's eating is not ticked (D-079), and until 12:00 the sleep
card says while last night is not ticked (D-080); they show only when the app is open.

---

## 10. Backup and restore

**The Google Drive sync (D-054, D-055, D-071)**, after the French app's sync, is the only backup: the backup file, its import
and the Today reminder went with D-055.
- **Sign-in:** Google Identity Services' token model in the browser, no server; the scope `drive.appdata` (a hidden
  folder only this app sees) and the e-mail address. A token lasts an hour and there is no refresh token.
- **Renewal, with no tap (D-055):** an hour-old sign-in is renewed in a hidden frame (`prompt=none`), which lands on the
  app's own `oauth-silent.html` and posts Google's answer back (the `state` is checked); the service worker serves that
  page as itself, never as the app. Where the browser refuses the frame (Safari blocks Google's cookies in it), the
  user's next tap anywhere in the app renews it: a tap may open Google's window, which closes by itself once consent
  was given. That tap is armed only while a change waits to upload, and opens the window at most once per opening of
  the app (D-074). The sync card's own buttons are not that tap.
- **One shared file (D-071):** `tortoise.json` in the hidden folder, which every device signed in to the account syncs:
  a whole backup in one versioned JSON format (a format tag and version, the export time, the app and schema versions,
  a `generation`, every store). It carries everything: the plan, every day done or missed, logs, levels with their
  check-ins, badges, settings (spoken cues included). The per-device files of D-054 are merged into it once and deleted.
- **Both ways:** each sync reads the copy when it changed since this device last read or wrote it and merges it (the
  newer `updatedAt` wins, D-032), then writes the copy when this device holds something it lacks. A copy that is damaged
  or from a newer app is left as it is, with an error line.
- **By itself:** 20 s after the last change, when the app goes to the background or comes back, when the connection
  returns, and every 5 minutes while on screen. An opening with a dead sign-in renews it. No network is a wait, not an
  error.
- **The first sync after signing in (D-071)** compares the two sides. Progress (a day with a done part, or a logged set)
  outranks a plan alone, which outranks nothing, and the higher side replaces the other whole: a new phone where the
  plan was just chosen takes Drive's whole state. Both with progress on the same Week 1 Monday, or both with only a
  plan, are merged. Both with progress on different plans: a dialog over every screen shows both sides (Week 1, days
  done, first and last day, badges) and asks "Use Google Drive's", "Keep this device's" or "Sign out of Google
  instead"; a second step confirms, and when the side to be replaced holds more days, an earlier first day or more
  badges, REPLACE must be typed. The sync waits until then.
- **Lineage:** replacing the Drive copy gives it a new `generation`; a device that synced under the old one compares
  again at its next sync (and may ask the same question) instead of merging its old records back in.
- **No deletions:** records are never deleted while signed in, since a deleted record could come back from another
  device's copy. Legacy week-swap records are retained but no longer applied (D-086).
- **Safety:** a phone with no plan and no days never uploads; "Delete all data" forgets the sign-in on the phone and
  leaves the Drive copy.
- **The card** shows only the last sync's date and time (the owner: "you can just show last sync date time"), an error
  when there is one, and its buttons.
- **The owner's steps:** the Web client (the French app's, his picker) must list `https://tortoise.doctornova.net` as
  an authorised JavaScript origin, and `https://tortoise.doctornova.net/oauth-silent.html` as an authorised redirect
  URI. Without the first, Google's window says "origin_mismatch"; without the second, every renewal waits for a tap.

---

## 11. Privacy and security

- A Content Security Policy allows the app's own origin, and Google's sign-in and Drive hosts for the sync (D-054):
  `default-src 'self'`; `script-src 'self' https://accounts.google.com`;
  `connect-src 'self' https://www.googleapis.com https://accounts.google.com`;
  `frame-src 'self' https://accounts.google.com https://www.youtube-nocookie.com` (the silent renewal's frame ends on
  the app's own page, D-055; YouTube's privacy-enhanced player, framed only after a tap on an exercise's name, D-060);
  `img-src 'self' data: blob:`. Google's script loads only once the user has signed in. No other third-party
  scripts, fonts, analytics or cookies. `oauth-silent.html` carries its own policy: `default-src 'none'; script-src
  'self'`.
- The Drive sync uses the `drive.appdata` scope: one hidden folder that only this app can see, nothing else in the
  user's Drive. The sign-in token stays in this browser's storage for its hour.
- External links (videos, sources) open in the browser, outside the app.
- The repo holds no personal facts; a test scans committed text for banned personal terms. The list itself is
  committed only as keyed hashes ([3-implementation.md](3-implementation.md), §3 and Phase 0).

---

## 12. Visual design

**Theme tokens** (light / dark; never grey for text or icons):

| Token | Light | Dark | Use |
|---|---|---|---|
| background | `#FBF7EE` (cream) | `#0F1A12` (deep forest) | Page |
| surface | `#FFFFFF` | `#17251A` | Cards |
| text | `#1E2B1E` | `#F3ECDA` | All text, at full strength |
| primary | `#3E6B3F` (moss) | `#7FB77E` | Full days, buttons, headings |
| primary-strong | `#2E5230` | `#A6D3A3` | Secondary text, in place of grey |
| shell | `#9A6212` (amber) | `#E0A955` | Streaks, the "Knees:" label |
| sky | `#2A72AB` | `#6DB3E8` | Outdoor, daylight |
| brick | `#B23A2A` | `#E07A6A` | Missed days, warnings, delete |
| line | `#E4DCC8` (beige) | `#2C3B2E` | Borders, dividers, days ahead |

- **Contrast:** text, primary, primary-strong, shell, sky and brick each reach 4.5:1 or more on both the background and
  the surface, in both themes (computed with the WCAG formula).
- **Type:** the system font (SF Pro on iPhone), so nothing has to load. Timers are 64–96 px; headings 22–28 px semibold.
- **Icon:** a geometric tortoise whose shell is made of hexagons, matching the tortoise theme. App icons at 192 and
  512 px, a maskable version, and the 180 px Apple touch icon.
- **Layout:** one column; safe-area insets for the notch and the home indicator; tap targets of 44 pt or more.
- **Motion:** small and short; none when the system asks for reduced motion.

**Glass and the backdrop (D-048):**

- **Panels are glass:** cards, banners, the tab bar, the player's panel and fields are translucent, with a blur of what
  lies behind them, a bright top edge and a soft shadow tinted with the text colour. `surface` stays the solid panel
  colour, used when the phone asks for reduced transparency.
- **The backdrop:** the page colour with four soft colour fields (moss, sky, amber and a light) that drift to and fro over
  80 to 131 seconds each. They are pale in the light theme and deep in the dark, so that text, primary, primary-strong,
  shell, sky and brick keep 4.5:1 on the page and on every panel, over any overlap of the fields (the contrast guard
  computes every case).
- **Small motion:** the tab bar's pill glides to the open tab (the bar itself never moves, D-059); a screen settles in
  with a short lift; buttons press in; earned badges shine (D-058); the big timer glows softly.
- **Still:** reduced motion stops the drift. There is no switch in Settings and no raindrops since D-053.

---

## 13. Accessibility

- Contrast of 4.5:1 or more for text, in both themes.
- Every control has a label; timers announce changes to VoiceOver.
- Layouts hold up with larger text.
- Less transparency asked for: the glass panels turn solid (D-048).
- Colour is never the only signal: every day status has its own mark as well as its colour
  ([§5.2](#52-day-status-and-the-tortoise-streak)), and the ring shows a count.

---

## 14. Out of scope, and later

| Not in the app | Why |
|---|---|
| Nutrition tracking (food, calories), sleep tracking (hours, stages), medicine | The owner's scope: exercise, plus the two daily checks (D-001, D-079, D-080) |
| Accounts, cloud sync, sharing | Private, on-device design (D-012) |
| Push notifications | Would need a server (D-013) |
| Apple Health, GPS tracking | Not available to a web app (Health), or a battery drain with no background mode (GPS) |

| Later, optional | Condition |
|---|---|
| Weather hint for outdoor days | Only from an official source that browsers can call (Environment and Climate Change Canada), with a city-level location the user sets; off by default (D-020) |
| Spoken coaching for whole sessions | If the cues prove useful |
