// The session kept on leaving the player (D-078): written, read back, matched to its session, pruned by day.
import { beforeEach, describe, expect, it } from 'vitest'
import type { LocalDate } from '@/lib/dates'
import {
  clearProgress,
  loadProgress,
  type PlayProgress,
  progressFor,
  pruneProgress,
  saveProgress,
} from '@/lib/play-progress'

const d = (s: string): LocalDate => s

const sample: PlayProgress = {
  sessionId: 'strength-a',
  variant: 'indoor',
  unitIds: ['u1', 'u2', 'u3'],
  startedAt: 1_000,
  savedAt: 2_000,
  done: [{ result: [{}, {}, {}] }, { result: [], skipped: true }],
}

describe('the kept session', () => {
  beforeEach(() => localStorage.clear())

  it('reads back what was written, per day and card', () => {
    saveProgress(d('2026-12-28'), 'main', sample)
    expect(loadProgress(d('2026-12-28'), 'main')).toEqual(sample)
    expect(loadProgress(d('2026-12-28'), 'morning')).toBeNull()
    expect(loadProgress(d('2026-12-29'), 'main')).toBeNull()
  })

  it('belongs only to its own session', () => {
    saveProgress(d('2026-12-28'), 'main', sample)
    expect(progressFor(d('2026-12-28'), 'main', 'strength-a')).toEqual(sample)
    expect(progressFor(d('2026-12-28'), 'main', 'strength-b')).toBeNull()
  })

  it('ignores what does not parse', () => {
    localStorage.setItem('tortoise.play.2026-12-28.main', '{not json')
    expect(loadProgress(d('2026-12-28'), 'main')).toBeNull()
    localStorage.setItem('tortoise.play.2026-12-28.main', JSON.stringify({ sessionId: 3 }))
    expect(loadProgress(d('2026-12-28'), 'main')).toBeNull()
  })

  it('flattens the saved result of an older single-exercise unit', () => {
    localStorage.setItem(
      'tortoise.play.2026-12-28.main',
      JSON.stringify({
        ...sample,
        done: [{ result: [[{}, {}, {}]] }],
      }),
    )
    expect(loadProgress(d('2026-12-28'), 'main')?.done[0]?.result).toEqual([{}, {}, {}])
  })

  it('is dropped when cleared, and on a later day', () => {
    saveProgress(d('2026-12-27'), 'main', sample)
    saveProgress(d('2026-12-28'), 'main', sample)
    saveProgress(d('2026-12-28'), 'split', sample)
    localStorage.setItem('tortoise.other', 'kept')
    pruneProgress(d('2026-12-28'))
    expect(loadProgress(d('2026-12-27'), 'main')).toBeNull()
    expect(loadProgress(d('2026-12-28'), 'main')).not.toBeNull()
    expect(localStorage.getItem('tortoise.other')).toBe('kept')
    clearProgress(d('2026-12-28'), 'main')
    expect(loadProgress(d('2026-12-28'), 'main')).toBeNull()
    expect(loadProgress(d('2026-12-28'), 'split')).not.toBeNull()
  })
})
