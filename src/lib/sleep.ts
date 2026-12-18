// The nightly sleep check (D-080): was the user in bed, lights out, by 22:00? A night belongs to its evening's date.
// "In bed by 22:00" can be tapped at bedtime (from 18:00 until 22:00) or the next morning until 12:00; "Late" from
// 22:00 until 12:00 the next day, since being awake after 22:00 settles the night. A good night can still turn late
// until noon; a tap can be undone while the night is open (D-081), and an Undo of "Late after all" brings the good
// mark back. A night still unticked at noon is unknown. Every time is the phone's local time. 22:00 is the owner's
// rule; 18:00 is our rule.
import { addDays, type LocalDate, today } from './dates'
import type { DayRecord } from './records'

export type SleepMark = 'onTime' | 'late'
export type SleepStatus = SleepMark | 'open' | 'unknown'

/** The line: in bed, lights out, by 22:00. */
export const BEDTIME_MIN = 22 * 60
/** A night can be ticked from this time on its evening. */
export const NIGHT_FROM_MIN = 18 * 60
/** A night can be ticked until this time the next morning. */
export const NIGHT_UNTIL_MIN = 12 * 60

function minuteOfDay(now: Date): number {
  return now.getHours() * 60 + now.getMinutes()
}

/** Where `now` stands for the night of `date`: before it opens, its evening, or the next morning. */
function phase(night: LocalDate, now: Date): 'before' | 'evening' | 'late-evening' | 'morning' | 'closed' {
  const t = today(now)
  const m = minuteOfDay(now)
  if (night === t) {
    if (m < NIGHT_FROM_MIN) return 'before'
    return m < BEDTIME_MIN ? 'evening' : 'late-evening'
  }
  if (night === addDays(t, -1) && m < NIGHT_UNTIL_MIN) return 'morning'
  return night > t ? 'before' : 'closed'
}

/** Whether a night can still be ticked: from 18:00 on its evening until 12:00 the next day. */
export function isOpen(night: LocalDate, now: Date): boolean {
  const p = phase(night, now)
  return p !== 'before' && p !== 'closed'
}

/** Whether "In bed by 22:00" can be tapped now: at bedtime before 22:00, or the next morning. */
export function onTimeAllowed(night: LocalDate, now: Date): boolean {
  const p = phase(night, now)
  return p === 'evening' || p === 'morning'
}

/** Whether "Late" can be tapped now: from 22:00 until noon the next day. */
export function lateAllowed(night: LocalDate, now: Date): boolean {
  const p = phase(night, now)
  return p === 'late-evening' || p === 'morning'
}

/** The night's mark, open while it can still be ticked or is still to come, unknown once it closed with none. */
export function sleepStatus(rec: DayRecord | undefined, night: LocalDate, now: Date): SleepStatus {
  const mark = rec?.sleep?.mark
  if (mark) return mark
  return phase(night, now) === 'closed' ? 'unknown' : 'open'
}

/** Whether a tap may set the mark: its time has come, and a late night never turns good. */
export function canMark(rec: DayRecord | undefined, night: LocalDate, mark: SleepMark, now: Date): boolean {
  const current = rec?.sleep?.mark
  if (current === mark) return false
  if (mark === 'onTime') return !current && onTimeAllowed(night, now)
  return lateAllowed(night, now)
}

/** Whether the tick can be undone: any time while the night is open (D-081). */
export function canUndo(rec: DayRecord | undefined, night: LocalDate, now: Date): boolean {
  return !!rec?.sleep?.mark && isOpen(night, now)
}

/**
 * Whether Today shows the morning prompt: before 12:00 with last night not ticked. There is no push notification: a
 * web app has none without a push server (D-013).
 */
export function needsReminder(lastNight: DayRecord | undefined, now: Date): boolean {
  return !lastNight?.sleep?.mark && minuteOfDay(now) < NIGHT_UNTIL_MIN
}

/** The night's sleep after a tap: late over on time keeps the good mark for an Undo. */
export function marked(
  rec: DayRecord | undefined,
  mark: SleepMark,
  now: Date,
): NonNullable<DayRecord['sleep']> {
  const at = now.toISOString()
  const s = rec?.sleep
  if (mark === 'late' && s?.mark === 'onTime') return { mark, at, prev: { mark: 'onTime', at: s.at } }
  return { mark, at }
}

/** The night's sleep after an Undo: the replaced good mark, or none. */
export function undone(rec: DayRecord | undefined): DayRecord['sleep'] {
  const prev = rec?.sleep?.prev
  return prev ? { mark: prev.mark, at: prev.at } : null
}

/** The nights in bed by 22:00, for the badges. */
export function goodNights(days: readonly DayRecord[]): number {
  return days.filter((d) => d.sleep?.mark === 'onTime').length
}
