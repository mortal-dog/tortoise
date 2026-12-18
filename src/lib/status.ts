// Day status and the tortoise streak (design §5.2, D-014, D-029, D-099).
import { addDays, compareDates, type LocalDate } from './dates'

export type DayStatus = 'done' | 'missed' | 'ahead' | 'none'

/** The parts of a day record the status reads. */
export interface DayFacts {
  morning?: { doneAt: string } | null
  /** On Sunday, the Light session. */
  main?: { doneAt: string } | null
  split?: { doneAt: string } | null
}

/** The parts a day asks for besides the morning block, which every day has. */
export interface DayNeeds {
  /** False on a day whose main session is optional (Tuesday's walk, D-090). */
  main: boolean
  /** False on a day with no split block of its own (Sunday, where the split work is inside the Light session). */
  split: boolean
}

export const ALL_PARTS: DayNeeds = { main: true, split: true }

/**
 * - Done: every part the day asks for is done: the morning block, the main session and the split block (D-099).
 *   A day with only some of them done is not done; there is no status in between.
 * - Missed: a past day that is not done.
 * - Ahead: a future day, or today until it is done.
 * - None: a day before Week 0, which has no status.
 */
export function dayStatus(
  facts: DayFacts | undefined,
  date: LocalDate,
  todayDate: LocalDate,
  week0: LocalDate,
  needs: DayNeeds = ALL_PARTS,
): DayStatus {
  if (compareDates(date, week0) < 0) return 'none'
  const done =
    !!facts?.morning?.doneAt &&
    (!needs.main || !!facts?.main?.doneAt) &&
    (!needs.split || !!facts?.split?.doneAt)
  if (done) return 'done'
  if (compareDates(date, todayDate) >= 0) return 'ahead'
  return 'missed'
}

export function isDone(s: DayStatus): boolean {
  return s === 'done'
}

/**
 * The tortoise streak: the done days of the current run. Counted back from today, or from yesterday
 * while today is not done yet. One missed day adds nothing but does not end the run; two missed days in a row end it.
 * The run never reaches back before Week 0. There is no pause (D-057): the app counts what was done, not why not.
 */
export function currentStreak(
  statusOf: (date: LocalDate) => DayStatus,
  todayDate: LocalDate,
  week0: LocalDate,
): number {
  let d = isDone(statusOf(todayDate)) ? todayDate : addDays(todayDate, -1)
  let count = 0
  let missedInARow = 0
  while (compareDates(d, week0) >= 0) {
    const s = statusOf(d)
    if (isDone(s)) {
      count++
      missedInARow = 0
    } else if (s === 'missed') {
      missedInARow++
      if (missedInARow >= 2) break
    }
    d = addDays(d, -1)
  }
  return count
}

/** The largest streak count in the history, from Week 0 to today. */
export function longestStreak(
  statusOf: (date: LocalDate) => DayStatus,
  todayDate: LocalDate,
  week0: LocalDate,
): number {
  let best = 0
  let count = 0
  let missedInARow = 0
  for (let d = week0; compareDates(d, todayDate) <= 0; d = addDays(d, 1)) {
    const s = statusOf(d)
    if (isDone(s)) {
      count++
      missedInARow = 0
      if (count > best) best = count
    } else if (s === 'missed') {
      missedInARow++
      if (missedInARow >= 2) count = 0
    }
  }
  return best
}

/** The longest run of days in a row with none missed: every day done (the Hatchling milestone). */
export function longestDoneRun(
  statusOf: (date: LocalDate) => DayStatus,
  todayDate: LocalDate,
  week0: LocalDate,
): number {
  let best = 0
  let run = 0
  for (let d = week0; compareDates(d, todayDate) <= 0; d = addDays(d, 1)) {
    const s = statusOf(d)
    if (isDone(s)) {
      run++
      if (run > best) best = run
    } else if (s !== 'ahead') {
      run = 0
    }
  }
  return best
}
