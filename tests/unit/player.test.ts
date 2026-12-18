import { describe, expect, it } from 'vitest'
import { plan, sessionById } from '@/data/plan'
import { planDay } from '@/lib/calendar'
import {
  buildUnits,
  clockText,
  elapsedMs,
  holdSegments,
  pauseClock,
  position,
  prepSeconds,
  repeatSegments,
  resumeClock,
  startClock,
  totalSeconds,
  type Unit,
  workingRange,
} from '@/lib/player'
import type { LevelRecord, Variant } from '@/lib/records'

// Week 1 begins on Monday 30 November 2026, so Week 0 is the week of 23 November.
const START = '2026-11-30'
const rules = plan.blockRules

function units(
  sessionId: string,
  date: string,
  levels: Record<string, number> = {},
  variant: Variant = 'outdoor',
) {
  const session = sessionById.get(sessionId)
  if (!session) throw new Error(sessionId)
  const map = new Map<string, LevelRecord>(
    Object.entries(levels).map(([ladderId, level]) => [
      ladderId,
      { ladderId, level, since: START, history: [], updatedAt: '2026-11-30T00:00:00Z' },
    ]),
  )
  return buildUnits({ session, variant, day: planDay(START, date, rules), levels: map, rules })
}

function byStep(list: Unit[], stepId: string): Unit {
  const u = list.find((x) => x.exercise.stepId === stepId)
  if (!u) throw new Error(`no unit for ${stepId}`)
  return u
}

describe('the step engine', () => {
  it('runs each exercise on its own and rests between its sets', () => {
    // Week 5: Block 2, a build week.
    const list = units('strength-a', '2026-12-28', { squat: 3, push: 3 })
    const squatUnit = byStep(list, 'a1')
    const pushUnit = byStep(list, 'a2')
    expect(squatUnit.exercise.stepId).toBe('a1')
    expect(squatUnit.exercise.title).toBe('Squat · L3')
    expect(squatUnit.kind).toBe('reps')
    expect(squatUnit.sets).toBe(3)
    expect(squatUnit.restS).toBe(75)
    expect(pushUnit.exercise.stepId).toBe('a2')
    expect(pushUnit.restS).toBe(75)
    // The working range runs from about a third below the level's pass number up to it.
    const squat = sessionById.get('strength-a') && plan.ladders.find((l) => l.id === 'squat')
    const pass = squat?.levels.find((l) => l.level === 3)?.pass.reps ?? 0
    expect(squatUnit.exercise.reps).toEqual(workingRange(pass))
  })

  it('starts with the warm-up and logs only the main work', () => {
    const list = units('strength-a', '2026-12-28')
    expect(list[0]?.part).toBe('warmup')
    expect(list[0]?.kind).toBe('timed')
    expect(list[0]?.logged).toBe(false)
    expect(byStep(list, 'a0').logged).toBe(true)
  })

  it('shows every step as its own item, even a warm-up squat and a squat (D-085, D-092)', () => {
    const list = units('strength-a', '2026-12-28')
    expect(list).toHaveLength(plan.sessions.find((x) => x.id === 'strength-a')?.steps.length ?? 0)
    expect(byStep(list, 'warmup-squat')).not.toBe(byStep(list, 'a1'))
  })

  it('runs the morning handstand at H1 as a 45-s high plank (D-089)', () => {
    const handstand = byStep(units('morning', '2026-12-28', { 'handstand-skill': 1 }), 'handstand')
    expect(handstand.kind).toBe('hold')
    expect(handstand.holdS).toBe(45)
    expect(handstand.sets).toBe(3)
    expect(handstand.restS).toBe(30)
    expect(handstand.exercise.title).toBe('Handstand: skill track · H1')
    expect(handstand.exercise.exerciseId).toBe('hand-plank')
  })

  it('applies Week 0, the ramp and the light week to strength sets', () => {
    expect(byStep(units('strength-a', '2026-11-23'), 'a1').sets).toBe(2) // 3 halved, rounded up
    expect(byStep(units('strength-a', '2026-11-30'), 'a1').sets).toBe(2) // the ramp
    expect(byStep(units('strength-a', '2026-12-21'), 'a1').sets).toBe(2) // light: 3 − 1
    expect(byStep(units('strength-a', '2026-12-28'), 'a1').sets).toBe(3)
  })

  it('keeps every ladder at level 1 in Week 0', () => {
    const list = units('strength-a', '2026-11-23', { squat: 5 })
    expect(byStep(list, 'a1').exercise.level).toBe(1)
  })

  it('runs every core level as a hold: the forearm plank at level 1, the hollow hold at level 2 (D-077)', () => {
    const plank = byStep(units('strength-a', '2026-12-28', { core: 1 }), 'c1')
    expect(plank.kind).toBe('hold')
    expect(plank.holdS).toBe(45)
    expect(plank.exercise.exerciseId).toBe('forearm-plank')
    const hold = byStep(units('strength-a', '2026-12-28', { core: 2 }), 'c1')
    expect(hold.kind).toBe('hold')
    expect(hold.holdS).toBe(30)
    expect(hold.segments?.filter((s) => s.kind === 'work')).toHaveLength(hold.sets)
  })

  it("does Friday's push-up one level above Monday's, capped at the top", () => {
    expect(byStep(units('strength-c', '2027-01-01', { push: 2 }), 'a1').exercise.level).toBe(3)
    const top = plan.ladders.find((l) => l.id === 'push')?.levels.length ?? 0
    expect(byStep(units('strength-c', '2027-01-01', { push: top }), 'a1').exercise.level).toBe(top)
  })

  it('runs the 4 × 4 from Block 4 and halves it in a light week', () => {
    // Week 13 is the first week of Block 4; its Thursday is 25 February 2027.
    const main = byStep(units('intervals', '2027-02-25'), 'main-set')
    expect(main.kind).toBe('interval')
    expect(main.target).toBe('4 × (4 min hard, 3 min easy)')
    expect(main.segments?.filter((s) => s.kind === 'work')).toHaveLength(4)
    expect(main.segments?.filter((s) => s.kind === 'rest')).toHaveLength(3)
    // Week 16 is Block 4's light week.
    const light = byStep(units('intervals', '2027-03-18'), 'main-set')
    expect(light.segments?.filter((s) => s.kind === 'work')).toHaveLength(2)
  })

  it('uses stage 1 in Week 0, halved', () => {
    const main = byStep(units('intervals', '2026-11-26'), 'main-set')
    expect(main.segments?.filter((s) => s.kind === 'work')).toHaveLength(5)
  })

  it('follows the run–walk level on run days, halved in Week 0', () => {
    const run = byStep(units('long', '2026-12-29', { run: 1 }), 'long-run')
    expect(run.kind).toBe('interval')
    expect(run.target).toBe('8 × (1 min run, 2 min walk)')
    const week0 = byStep(units('long', '2026-11-24'), 'long-run')
    expect(week0.segments?.filter((s) => s.kind === 'work')).toHaveLength(4)
  })

  it('walks indoors instead of running (D-056)', () => {
    const list = units('long', '2026-12-29', {}, 'indoor')
    expect(list.some((u) => u.exercise.stepId === 'indoor-walk' && u.exercise.exerciseId === 'walk')).toBe(
      true,
    )
    expect(list.some((u) => u.exercise.ladderId === 'run')).toBe(false)
  })

  it('swims in the pool on every run and walk day, with no rope, run, walk or jumps (D-098)', () => {
    for (const id of ['brisk-walk', 'intervals', 'long']) {
      const list = units(id, '2026-12-29', {}, 'pool')
      expect(list.length, id).toBeGreaterThan(0)
      for (const u of list)
        expect(u.exercise.exerciseId === 'swim' || u.kind === 'interval', `${id} ${u.id}`).toBe(true)
    }
    const intervals = units('intervals', '2027-03-04', {}, 'pool')
    expect(intervals.map((u) => u.exercise.stepId)).toEqual(['pool-warmup', 'main-set', 'pool-cool-down'])
  })

  it("carries the exercise's knee cue into its unit (D-097)", () => {
    const list = units('strength-a', '2026-12-28')
    expect(byStep(list, 'a0').exercise.knees).toMatch(/Land softly/)
    expect(byStep(list, 'a2').exercise.knees).toBeUndefined()
  })

  it('makes split blocks stretches, per side where the plan says so', () => {
    const list = units('split-front', '2026-12-28')
    const first = list[0]
    expect(first?.kind).toBe('stretch')
    expect(first?.perSide).toBe(true)
    expect(first?.segments?.map((s) => s.side).filter(Boolean)).toEqual(['left', 'right'])
  })

  it('gives every exercise its video link, except the everyday ones (D-056)', () => {
    const list = units('strength-a', '2026-12-28')
    for (const u of list) {
      if (u.exercise.exerciseId === 'rope-basics')
        expect(u.exercise.videoUrl, u.exercise.stepId).toBeUndefined()
      else expect(u.exercise.videoUrl, u.exercise.stepId).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/)
    }
  })

  it('gives every session of the plan units with a target', () => {
    for (const s of plan.sessions) {
      for (const v of ['outdoor', 'indoor', 'pool'] as const) {
        const list = units(s.id, '2027-02-25', {}, v)
        expect(list.length, s.id).toBeGreaterThan(0)
        for (const u of list) expect(u.target, `${s.id} ${u.id}`).not.toBe('')
      }
    }
  })
})

describe('timelines', () => {
  const segs = repeatSegments({ repeats: 2, workS: 60, restS: 30, workLabel: 'run', restLabel: 'walk' })

  it('lead in with the default get-ready time, 6 s, then alternate work and rest, without a rest after the last', () => {
    expect(segs.map((s) => `${s.kind}:${s.seconds}`)).toEqual(['ready:6', 'work:60', 'rest:30', 'work:60'])
    expect(segs[1]?.label).toBe('Run')
    expect(totalSeconds(segs)).toBe(156)
  })

  it('take the get-ready time from Settings for the lead-in and the side change (D-093)', () => {
    const h = holdSegments(1, 30, true, 20, 3)
    expect(h.map((s) => `${s.kind}:${s.seconds}`)).toEqual(['ready:3', 'work:30', 'switch:3', 'work:30'])
    expect(repeatSegments({ repeats: 1, workS: 60, restS: 0 }, 10)[0]?.seconds).toBe(10)
  })

  it('read the stored get-ready time leniently: whole seconds within 0–9, anything else 6 s (D-093, D-095)', () => {
    expect(prepSeconds(undefined)).toBe(6)
    expect(prepSeconds(0)).toBe(0)
    expect(prepSeconds(3)).toBe(3)
    expect(prepSeconds(9)).toBe(9)
    expect(prepSeconds(4.6)).toBe(5)
    expect(prepSeconds(-1)).toBe(0)
    expect(prepSeconds(12)).toBe(9)
    expect(prepSeconds(Number.NaN)).toBe(6)
  })

  it('leave out the lead-in and the side change at a get-ready time of 0 s (D-095)', () => {
    const h = holdSegments(1, 30, true, 20, 0)
    expect(h.map((s) => s.kind)).toEqual(['work', 'work'])
  })

  it('find the position from elapsed time alone, so a phone back from the background lands right', () => {
    expect(position(segs, 0).index).toBe(0)
    const p = position(segs, 6_000 + 70_000) // 70 s after the lead-in: 10 s into the walk
    expect(p.segment.kind).toBe('rest')
    expect(p.remainingMs).toBe(20_000)
    expect(p.workS).toBe(60)
    const end = position(segs, 1_000_000)
    expect(end.done).toBe(true)
    expect(end.workS).toBe(120)
  })

  it('hold each side in turn with a change between', () => {
    const h = holdSegments(2, 30, true, 20)
    expect(h.map((s) => s.kind)).toEqual([
      'ready',
      'work',
      'switch',
      'work',
      'rest',
      'work',
      'switch',
      'work',
    ])
  })

  it('pause without losing time', () => {
    let c = startClock(1_000)
    c = pauseClock(c, 6_000)
    expect(elapsedMs(c, 60_000)).toBe(5_000)
    c = resumeClock(c, 60_000)
    expect(elapsedMs(c, 62_000)).toBe(7_000)
  })

  it('read as a clock', () => {
    expect(clockText(0)).toBe('0:00')
    expect(clockText(59_001)).toBe('1:00')
    expect(clockText(65_000)).toBe('1:05')
    expect(clockText(3_723_000)).toBe('1:02:03')
  })
})

describe('spoken coaching', () => {
  it('says the step and its target in words', async () => {
    const { coachingText } = await import('@/lib/player')
    const list = units('strength-a', '2026-12-28', { squat: 3, push: 3 })
    const text = coachingText(byStep(list, 'a1'))
    expect(text).toBe('Squat, L3. 3 times 8 to 12 per side.')
    expect(coachingText(byStep(units('split-front', '2026-12-28'), 'front-1'))).toContain(
      '45 seconds per side',
    )
  })
})
