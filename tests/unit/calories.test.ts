// The kcal a day's finished training burned above rest (plan §15, D-100). The expected numbers are worked by hand
// from the Compendium's constants: MET × 3.5 ml × kg ÷ 1000 × 5 kcal, less the Harris–Benedict resting rate.
import { describe, expect, it } from 'vitest'
import { plan } from '@/data/plan'
import { planDay } from '@/lib/calendar'
import {
  activeKcalPerMin,
  aerobicUse,
  type Body,
  bodyOf,
  dayKcal,
  kcalShown,
  missingBody,
  restingKcalPerMin,
  sessionKcal,
  stepShare,
} from '@/lib/calories'
import { sessionOf } from '@/lib/plan-view'
import type { DayRecord } from '@/lib/records'

const AT = '2026-12-07T12:00:00Z'
// An example body: neutral round numbers.
const man: Body = { sex: 'male', weightKg: 70, heightCm: 175, age: 40 }
const woman: Body = { sex: 'female', weightKg: 60, heightCm: 165, age: 40 }
// 66.473 + 5.0033 × 175 + 13.7516 × 70 − 6.755 × 40 = 1634.4625 kcal a day.
const MAN_REST = 1634.4625 / 1440
// 655.0955 + 1.8496 × 165 + 9.5634 × 60 − 4.6756 × 40 = 1347.0595 kcal a day.
const WOMAN_REST = 1347.0595 / 1440
/** A MET's gross kcal a minute: MET × 3.5 × kg ÷ 200. */
const gross = (met: number, kg: number) => (met * 3.5 * kg) / 200

const START = '2026-11-30' // Week 1's Monday
const day = (date: string) => planDay(START, date, plan.blockRules)
const tmpl = (wd: keyof typeof plan.week) => plan.week[wd]

describe('the body', () => {
  it('needs weight, height, birth year and sex, and names the ones still unset', () => {
    expect(bodyOf({}, 2026)).toBeNull()
    expect(missingBody({})).toEqual(['weight', 'height', 'birth year', 'sex'])
    expect(bodyOf({ weightKg: 70, heightCm: 175, birthYear: 1986 }, 2026)).toBeNull()
    expect(missingBody({ weightKg: 70, heightCm: 175, birthYear: 1986 })).toEqual(['sex'])
    expect(bodyOf({ weightKg: 70, heightCm: 175, birthYear: 1986, sex: 'male' }, 2026)).toEqual(man)
    expect(missingBody({ weightKg: 70, heightCm: 175, birthYear: 1986, sex: 'male' })).toEqual([])
  })
})

describe('the rates', () => {
  it('rest by the Harris–Benedict equation', () => {
    expect(restingKcalPerMin(man)).toBeCloseTo(MAN_REST, 10)
    expect(restingKcalPerMin(woman)).toBeCloseTo(WOMAN_REST, 10)
  })

  it('count an activity above rest, and never below zero', () => {
    expect(activeKcalPerMin(7.5, man)).toBeCloseTo(gross(7.5, 70) - MAN_REST, 10)
    expect(activeKcalPerMin(2.3, woman)).toBeCloseTo(gross(2.3, 60) - WOMAN_REST, 10)
    expect(activeKcalPerMin(0.5, man)).toBe(0)
  })

  it('pick the aerobic rate by the session and the place', () => {
    expect(aerobicUse('walk', 'outdoor')).toBe('walk')
    expect(aerobicUse('walk', undefined)).toBe('walk')
    expect(aerobicUse('walk', 'indoor')).toBe('walk-indoor')
    expect(aerobicUse('walk', 'pool')).toBe('swim')
    expect(aerobicUse('long', 'outdoor')).toBe('run')
    expect(aerobicUse('long', 'indoor')).toBe('walk-indoor')
    expect(aerobicUse('long', 'pool')).toBe('swim')
    expect(aerobicUse('intervals', 'outdoor')).toBe('intervals')
    expect(aerobicUse('intervals', 'indoor')).toBe('intervals')
    expect(aerobicUse('intervals', 'pool')).toBe('swim-intervals')
  })
})

describe('a session', () => {
  it('burns its planned minutes per pillar, each at its MET value', () => {
    // The morning block: 8 min of skills at 2.8 METs and 7 min of mobility at 2.3 METs.
    const expected = 8 * (gross(2.8, 70) - MAN_REST) + 7 * (gross(2.3, 70) - MAN_REST)
    expect(sessionKcal(sessionOf('morning'), man)).toBeCloseTo(expected, 8)
    expect(expected).toBeGreaterThan(30)
    expect(expected).toBeLessThan(32)
  })

  it('takes the logged minutes in the template’s shares when the player timed it', () => {
    // Strength A: 35 min of strength and 5 of mobility planned; 20 min logged keeps the 7 : 1 share.
    const expected = 17.5 * (gross(3.5, 70) - MAN_REST) + 2.5 * (gross(2.3, 70) - MAN_REST)
    expect(sessionKcal(sessionOf('strength-a'), man, { loggedMinutes: 20, share: 0.5 })).toBeCloseTo(
      expected,
      8,
    )
  })

  it('is cut to the share of steps finished when no minutes were logged', () => {
    const whole = sessionKcal(sessionOf('morning'), man)
    expect(sessionKcal(sessionOf('morning'), man, { share: 0.5 })).toBeCloseTo(whole / 2, 8)
    expect(sessionKcal(sessionOf('morning'), man, { share: 0 })).toBe(0)
  })

  it('swims, walks or runs the long session by its place', () => {
    const long = sessionOf('long')
    const minutes = 72.5
    expect(sessionKcal(long, man, { variant: 'outdoor' })).toBeCloseTo(
      minutes * (gross(7.5, 70) - MAN_REST),
      8,
    )
    expect(sessionKcal(long, man, { variant: 'indoor' })).toBeCloseTo(
      minutes * (gross(3.8, 70) - MAN_REST),
      8,
    )
    expect(sessionKcal(long, man, { variant: 'pool' })).toBeCloseTo(minutes * (gross(5.8, 70) - MAN_REST), 8)
  })

  it('counts the steps the player finished against the steps of the day', () => {
    const morning = sessionOf('morning')
    const ids = morning.steps.map((s) => s.id)
    expect(stepShare(morning, undefined, day('2026-12-07'), undefined)).toBe(1)
    expect(stepShare(morning, undefined, day('2026-12-07'), ids)).toBe(1)
    expect(stepShare(morning, undefined, day('2026-12-07'), ids.slice(0, 2))).toBeCloseTo(2 / ids.length, 10)
    expect(stepShare(morning, undefined, day('2026-12-07'), [])).toBe(0)
    // A pool day counts only the pool's steps.
    const intervals = sessionOf('intervals')
    const pool = intervals.steps.filter((s) => !s.variants || s.variants.includes('pool')).map((s) => s.id)
    expect(stepShare(intervals, 'pool', day('2026-12-10'), pool)).toBe(1)
  })
})

describe('a day', () => {
  const morning = sessionKcal(sessionOf('morning'), man)
  const strengthA = sessionKcal(sessionOf('strength-a'), man)
  const front = sessionKcal(sessionOf('split-front'), man)

  it('adds only the parts that are done', () => {
    const d = day('2026-12-07') // a Monday
    expect(dayKcal(undefined, tmpl('mon'), d, man)).toBe(0)
    const rec: DayRecord = { date: '2026-12-07', morning: { doneAt: AT }, updatedAt: AT }
    expect(dayKcal(rec, tmpl('mon'), d, man)).toBeCloseTo(morning, 8)
    rec.main = { doneAt: AT, sessionId: 'strength-a', asPlanned: true }
    expect(dayKcal(rec, tmpl('mon'), d, man)).toBeCloseTo(morning + strengthA, 8)
    rec.split = { doneAt: AT, kind: 'front' }
    expect(dayKcal(rec, tmpl('mon'), d, man)).toBeCloseTo(morning + strengthA + front, 8)
    // An undone part is stored as null.
    rec.main = null
    expect(dayKcal(rec, tmpl('mon'), d, man)).toBeCloseTo(morning + front, 8)
  })

  it('takes a played session’s logged minutes and place', () => {
    const d = day('2026-12-12') // a Saturday
    const rec: DayRecord = {
      date: '2026-12-12',
      main: { doneAt: AT, sessionId: 'long', variant: 'pool', minutes: 40, steps: ['pool-swim'] },
      updatedAt: AT,
    }
    expect(dayKcal(rec, tmpl('sat'), d, man)).toBeCloseTo(40 * (gross(5.8, 70) - MAN_REST), 8)
  })

  it('does not count Sunday’s split work twice: it is inside the Light session', () => {
    const d = day('2026-12-13')
    const rec: DayRecord = {
      date: '2026-12-13',
      main: { doneAt: AT, sessionId: 'light', asPlanned: true },
      split: { doneAt: AT, kind: 'long' },
      updatedAt: AT,
    }
    expect(dayKcal(rec, tmpl('sun'), d, man)).toBeCloseTo(sessionKcal(sessionOf('light'), man), 8)
  })

  it('adds nothing for a session the plan no longer has', () => {
    const rec: DayRecord = {
      date: '2026-12-08',
      main: { doneAt: AT, sessionId: 'easy-run', asPlanned: true },
      updatedAt: AT,
    }
    expect(dayKcal(rec, tmpl('tue'), day('2026-12-08'), man)).toBe(0)
  })
})

describe('the number shown', () => {
  it('is whole, and at least 1 as soon as anything was burned', () => {
    expect(kcalShown(0)).toBe(0)
    expect(kcalShown(0.2)).toBe(1)
    expect(kcalShown(31.4)).toBe(31)
    expect(kcalShown(31.5)).toBe(32)
  })
})
