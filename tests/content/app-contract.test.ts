// What the app's logic and screens rely on in the plan data.
import { describe, expect, it } from 'vitest'
import { plan } from '@/data/plan'
import { rules } from '../fixtures/rules'

describe('the plan data and the app', () => {
  it('has the block rules of design §5.1 (the calendar tests use the same values)', () => {
    const { intervalStages, sources: _s, ourRule: _o, ...rest } = plan.blockRules
    const { intervalStages: fixtureStages, sources: _fs, ourRule: _fo, ...fixtureRest } = rules
    expect(rest).toEqual(fixtureRest)
    expect(
      intervalStages.map((s) => [s.stage, s.fromBlock, s.set.repeats, s.set.workS, s.set.restS]),
    ).toEqual(fixtureStages.map((s) => [s.stage, s.fromBlock, s.set.repeats, s.set.workS, s.set.restS]))
  })

  it('names the split sessions the Today screen records by kind', () => {
    const splits = new Set(Object.values(plan.week).map((d) => d.split))
    expect(splits).toEqual(new Set(['split-front', 'split-side', 'split-short', null]))
    expect(plan.week.sun.main).toBe('light')
  })

  it('uses one morning block every day', () => {
    expect(new Set(Object.values(plan.week).map((d) => d.morning)).size).toBe(1)
  })

  it('gives run and walk days their outdoor, indoor and pool variants (D-098)', () => {
    for (const day of ['tue', 'thu', 'sat'] as const) {
      const s = plan.sessions.find((x) => x.id === plan.week[day].main)
      expect(s?.hasVariants, day).toBe(true)
      for (const where of ['outdoor', 'indoor', 'pool'] as const) {
        const own = s?.steps.filter((st) => !st.variants || st.variants.includes(where)) ?? []
        expect(
          own.some((st) => st.part === 'main'),
          `${day} ${where}`,
        ).toBe(true)
      }
      // The pool version swims: no rope, run, walk or jumps in it.
      const pool = s?.steps.filter((st) => !st.variants || st.variants.includes('pool')) ?? []
      for (const st of pool)
        expect(st.exerciseId === 'swim' || st.intervalStage, `${day} ${st.id}`).toBe(true)
    }
  })
})
