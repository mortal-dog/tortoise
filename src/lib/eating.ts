// The daily eating check (D-079): two buttons on Today say whether the day's eating was healthy. Unhealthy can be ticked
// at any time, since one unhealthy meal settles the day; healthy only from 21:00, when the day's eating is done. A
// healthy day can still turn unhealthy until the day closes, never the other way round, except an Undo just after the
// tap. Yesterday stays open until 12:00 the next day; a day closed with no tick is unknown. Every time is the phone's
// local time, and every number here is our rule.
import { addDays, compareDates, type LocalDate, today } from './dates'
import type { DayRecord } from './records'

export type EatingMark = 'healthy' | 'unhealthy'
export type EatingStatus = EatingMark | 'open' | 'unknown'

/** Healthy can be ticked from this time on the day itself (21:00). */
export const HEALTHY_FROM_MIN = 21 * 60
/** Yesterday can still be ticked until this time (12:00). */
export const LATE_UNTIL_MIN = 12 * 60
/** An Undo is offered this long after a tap, for a mis-tap. */
export const UNDO_MS = 60_000

function minuteOfDay(now: Date): number {
  return now.getHours() * 60 + now.getMinutes()
}

/** Whether a day can still be ticked: today, and yesterday until 12:00. */
export function isOpen(date: LocalDate, now: Date): boolean {
  const t = today(now)
  if (date === t) return true
  return date === addDays(t, -1) && minuteOfDay(now) < LATE_UNTIL_MIN
}

/** Whether healthy can be ticked for a day: from 21:00 on the day itself, at any time while yesterday is open. */
export function healthyAllowed(date: LocalDate, now: Date): boolean {
  if (!isOpen(date, now)) return false
  return date !== today(now) || minuteOfDay(now) >= HEALTHY_FROM_MIN
}

/** The day's mark, open while it can still be ticked, unknown once it closed with none. */
export function eatingStatus(rec: DayRecord | undefined, date: LocalDate, now: Date): EatingStatus {
  const mark = rec?.eating?.mark
  if (mark) return mark
  return compareDates(date, today(now)) > 0 || isOpen(date, now) ? 'open' : 'unknown'
}

/**
 * Whether a tap may set the mark: the day is open; healthy needs its time and an empty day (an unhealthy day never
 * turns healthy); unhealthy may replace healthy.
 */
export function canMark(rec: DayRecord | undefined, date: LocalDate, mark: EatingMark, now: Date): boolean {
  if (!isOpen(date, now)) return false
  const current = rec?.eating?.mark
  if (current === mark) return false
  if (mark === 'healthy') return !current && healthyAllowed(date, now)
  return true
}

/** Whether the last tap can be undone: within a minute of it, while the day is open. */
export function canUndo(rec: DayRecord | undefined, date: LocalDate, now: Date): boolean {
  const e = rec?.eating
  if (!e || !isOpen(date, now)) return false
  const age = now.getTime() - Date.parse(e.at)
  return age >= 0 && age < UNDO_MS
}

/**
 * Whether Today shows the reminder: after 21:00 with today not ticked. There is no push notification: a web app has
 * none without a push server (D-013, D-079).
 */
export function needsReminder(rec: DayRecord | undefined, now: Date): boolean {
  return !rec?.eating?.mark && minuteOfDay(now) >= HEALTHY_FROM_MIN
}

/** The day's eating after a tap: unhealthy over healthy keeps the healthy mark for an Undo. */
export function marked(
  rec: DayRecord | undefined,
  mark: EatingMark,
  now: Date,
): NonNullable<DayRecord['eating']> {
  const at = now.toISOString()
  const e = rec?.eating
  if (mark === 'unhealthy' && e?.mark === 'healthy') return { mark, at, prev: { mark: 'healthy', at: e.at } }
  return { mark, at }
}

/** The day's eating after an Undo: the replaced healthy mark, or none. */
export function undone(rec: DayRecord | undefined): DayRecord['eating'] {
  const prev = rec?.eating?.prev
  return prev ? { mark: prev.mark, at: prev.at } : null
}

/** The days marked healthy, for the badges. */
export function healthyDays(days: readonly DayRecord[]): number {
  return days.filter((d) => d.eating?.mark === 'healthy').length
}
