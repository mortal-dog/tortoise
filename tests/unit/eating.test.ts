import { describe, expect, it } from 'vitest'
import {
  canMark,
  canUndo,
  eatingStatus,
  healthyAllowed,
  healthyDays,
  isOpen,
  marked,
  needsReminder,
  undone,
} from '@/lib/eating'
import { computeMetrics } from '@/lib/milestones'
import type { DayRecord } from '@/lib/records'

// Local times: the rules read the phone's clock, whatever its zone.
const at = (day: number, h: number, m = 0, s = 0) => new Date(2026, 10, day, h, m, s)
const D23 = '2026-11-23'
const D24 = '2026-11-24'
const rec = (date: string, eating?: DayRecord['eating']): DayRecord => ({
  date,
  updatedAt: '2026-11-23T00:00:00Z',
  ...(eating !== undefined ? { eating } : {}),
})

describe('the daily eating check (D-079)', () => {
  it('opens healthy at 21:00 on the day, and unhealthy at any time', () => {
    expect(canMark(undefined, D23, 'unhealthy', at(23, 7))).toBe(true)
    expect(canMark(undefined, D23, 'healthy', at(23, 20, 59))).toBe(false)
    expect(healthyAllowed(D23, at(23, 20, 59))).toBe(false)
    expect(canMark(undefined, D23, 'healthy', at(23, 21))).toBe(true)
  })

  it('keeps yesterday open until 12:00, for both marks', () => {
    expect(isOpen(D23, at(24, 11, 59))).toBe(true)
    expect(canMark(undefined, D23, 'healthy', at(24, 8))).toBe(true)
    expect(canMark(undefined, D23, 'unhealthy', at(24, 8))).toBe(true)
    expect(isOpen(D23, at(24, 12))).toBe(false)
    expect(canMark(undefined, D23, 'healthy', at(24, 12))).toBe(false)
    expect(isOpen(D23, at(25, 8))).toBe(false)
  })

  it('calls a day closed with no tick unknown, and a day still open open', () => {
    expect(eatingStatus(undefined, D23, at(23, 22))).toBe('open')
    expect(eatingStatus(undefined, D23, at(24, 11))).toBe('open')
    expect(eatingStatus(undefined, D23, at(24, 12))).toBe('unknown')
    expect(eatingStatus(undefined, D24, at(23, 12))).toBe('open')
    expect(eatingStatus(rec(D23, { mark: 'healthy', at: at(23, 21).toISOString() }), D23, at(30, 9))).toBe(
      'healthy',
    )
  })

  it('lets healthy turn unhealthy, never the other way round', () => {
    const healthy = rec(D23, { mark: 'healthy', at: at(23, 21).toISOString() })
    const unhealthy = rec(D23, { mark: 'unhealthy', at: at(23, 13).toISOString() })
    expect(canMark(healthy, D23, 'unhealthy', at(23, 23))).toBe(true)
    expect(canMark(unhealthy, D23, 'healthy', at(23, 23))).toBe(false)
    expect(canMark(unhealthy, D23, 'unhealthy', at(23, 23))).toBe(false)
  })

  it('undoes a tap while the day is open (D-081), and an unhealthy tap brings the healthy mark back', () => {
    const first = marked(undefined, 'healthy', at(23, 21))
    expect(first).toEqual({ mark: 'healthy', at: at(23, 21).toISOString() })
    const r1 = rec(D23, first)
    expect(canUndo(r1, D23, at(23, 23, 59))).toBe(true)
    expect(canUndo(r1, D23, at(24, 11, 59))).toBe(true)
    expect(canUndo(undefined, D23, at(23, 22))).toBe(false)
    expect(undone(r1)).toBeNull()

    // A mis-tapped unhealthy, hours later, can still be undone the same day.
    const unhealthy = rec(D23, marked(undefined, 'unhealthy', at(23, 8)))
    expect(canUndo(unhealthy, D23, at(23, 20))).toBe(true)
    expect(undone(unhealthy)).toBeNull()

    const second = marked(r1, 'unhealthy', at(23, 22, 30))
    expect(second).toEqual({
      mark: 'unhealthy',
      at: at(23, 22, 30).toISOString(),
      prev: { mark: 'healthy', at: at(23, 21).toISOString() },
    })
    expect(undone(rec(D23, second))).toEqual(first)
    // A day already closed has no Undo.
    expect(canUndo(rec(D23, second), D23, at(24, 12))).toBe(false)
  })

  it('reminds from 21:00 while today is not ticked', () => {
    expect(needsReminder(undefined, at(23, 20, 59))).toBe(false)
    expect(needsReminder(undefined, at(23, 21))).toBe(true)
    expect(needsReminder(rec(D23, { mark: 'unhealthy', at: at(23, 9).toISOString() }), at(23, 22))).toBe(
      false,
    )
    expect(needsReminder(rec(D23, null), at(23, 22))).toBe(true)
  })

  it('counts the healthy days in all for the badges, whatever lies between', () => {
    const days = [
      rec('2026-11-23', { mark: 'healthy', at: 'x'.repeat(10) }),
      rec('2026-11-24', { mark: 'unhealthy', at: 'x'.repeat(10) }),
      rec('2026-11-25'),
      rec('2026-11-26', { mark: 'healthy', at: 'x'.repeat(10) }),
      rec('2026-11-27', null),
    ]
    expect(healthyDays(days)).toBe(2)
    const metrics = computeMetrics({
      days,
      levels: [],
      longestStreak: 0,
      longestDoneRun: 0,
      kindOf: () => undefined,
    })
    expect(metrics.healthyDays).toBe(2)
  })
})
