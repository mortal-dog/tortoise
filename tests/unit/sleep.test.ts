import { describe, expect, it } from 'vitest'
import { computeMetrics } from '@/lib/milestones'
import type { DayRecord } from '@/lib/records'
import {
  canMark,
  canUndo,
  goodNights,
  isOpen,
  lateAllowed,
  marked,
  needsReminder,
  onTimeAllowed,
  sleepStatus,
  undone,
} from '@/lib/sleep'

// Local times: the rules read the phone's clock, whatever its zone. The night of the 23rd is its evening.
const at = (day: number, h: number, m = 0) => new Date(2026, 10, day, h, m)
const N23 = '2026-11-23'
const rec = (date: string, sleep?: DayRecord['sleep']): DayRecord => ({
  date,
  updatedAt: '2026-11-23T00:00:00Z',
  ...(sleep !== undefined ? { sleep } : {}),
})

describe('the nightly sleep check (D-080)', () => {
  it('opens at 18:00 on the evening and closes at 12:00 the next day', () => {
    expect(isOpen(N23, at(23, 17, 59))).toBe(false)
    expect(isOpen(N23, at(23, 18))).toBe(true)
    expect(isOpen(N23, at(24, 11, 59))).toBe(true)
    expect(isOpen(N23, at(24, 12))).toBe(false)
  })

  it('takes "in bed by 22:00" at bedtime or the next morning, and "late" from 22:00', () => {
    expect(onTimeAllowed(N23, at(23, 21, 59))).toBe(true)
    expect(lateAllowed(N23, at(23, 21, 59))).toBe(false)
    expect(onTimeAllowed(N23, at(23, 22))).toBe(false)
    expect(lateAllowed(N23, at(23, 22))).toBe(true)
    expect(onTimeAllowed(N23, at(24, 7))).toBe(true)
    expect(lateAllowed(N23, at(24, 7))).toBe(true)
    expect(onTimeAllowed(N23, at(23, 12))).toBe(false)
  })

  it('calls a night closed with no tick unknown', () => {
    expect(sleepStatus(undefined, N23, at(23, 9))).toBe('open')
    expect(sleepStatus(undefined, N23, at(24, 11))).toBe('open')
    expect(sleepStatus(undefined, N23, at(24, 12))).toBe('unknown')
    expect(sleepStatus(rec(N23, { mark: 'late', at: at(23, 23).toISOString() }), N23, at(30, 9))).toBe('late')
  })

  it('lets a good night turn late, never the other way round', () => {
    const good = rec(N23, { mark: 'onTime', at: at(23, 21, 45).toISOString() })
    const late = rec(N23, { mark: 'late', at: at(23, 23).toISOString() })
    expect(canMark(good, N23, 'late', at(24, 8))).toBe(true)
    expect(canMark(late, N23, 'onTime', at(24, 8))).toBe(false)
  })

  it('undoes a tick while the night is open (D-081), and a late tap brings the good mark back', () => {
    const first = marked(undefined, 'onTime', at(23, 21, 45))
    const second = marked(rec(N23, first), 'late', at(24, 7))
    expect(second.prev).toEqual({ mark: 'onTime', at: at(23, 21, 45).toISOString() })
    expect(undone(rec(N23, second))).toEqual(first)
    expect(undone(rec(N23, first))).toBeNull()
    expect(canUndo(rec(N23, second), N23, at(24, 11, 59))).toBe(true)
    expect(canUndo(rec(N23, second), N23, at(24, 12))).toBe(false)
  })

  it('prompts in the morning while last night is not ticked', () => {
    expect(needsReminder(undefined, at(24, 8))).toBe(true)
    expect(needsReminder(undefined, at(24, 12))).toBe(false)
    expect(needsReminder(rec(N23, { mark: 'late', at: at(23, 23).toISOString() }), at(24, 8))).toBe(false)
  })

  it('counts the good nights in all for the badges', () => {
    const days = [
      rec('2026-11-23', { mark: 'onTime', at: 'x'.repeat(10) }),
      rec('2026-11-24', { mark: 'late', at: 'x'.repeat(10) }),
      rec('2026-11-25'),
      rec('2026-11-26', { mark: 'onTime', at: 'x'.repeat(10) }),
    ]
    expect(goodNights(days)).toBe(2)
    const metrics = computeMetrics({
      days,
      levels: [],
      longestStreak: 0,
      longestDoneRun: 0,
      kindOf: () => undefined,
    })
    expect(metrics.goodNights).toBe(2)
  })
})
