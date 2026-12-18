// A session left before its summary was saved (D-078): the player keeps where it was, per day and card, so Today can
// offer "Continue" instead of starting over. Kept on this device only (localStorage): a session half done is no
// record, so it never syncs. The finished units and their results are kept; a unit left half way starts again.
import { z } from 'zod'
import { compareDates, isLocalDate, type LocalDate } from './dates'

const PREFIX = 'tortoise.play.'

const SetResult = z.object({
  reps: z.number().optional(),
  seconds: z.number().optional(),
  kg: z.number().optional(),
})

const UnitResult = z.union([
  z.array(SetResult),
  z
    .array(z.array(SetResult))
    .refine((results) => results.length <= 1)
    .transform((results) => results[0] ?? []),
])

const PlayProgress = z.object({
  sessionId: z.string(),
  variant: z.enum(['outdoor', 'indoor', 'pool']).optional(),
  /** The ids of the units it was built with: a session rebuilt differently starts over. */
  unitIds: z.array(z.string()),
  startedAt: z.number(),
  /** The last time it was written: the time away is left out of the session's time on return. */
  savedAt: z.number(),
  done: z.array(z.object({ result: UnitResult, skipped: z.boolean().optional() })),
})
export type PlayProgress = z.infer<typeof PlayProgress>

function key(date: LocalDate, slot: string): string {
  return `${PREFIX}${date}.${slot}`
}

export function loadProgress(date: LocalDate, slot: string): PlayProgress | null {
  try {
    const raw = localStorage.getItem(key(date, slot))
    if (!raw) return null
    const parsed = PlayProgress.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export function saveProgress(date: LocalDate, slot: string, p: PlayProgress): void {
  try {
    localStorage.setItem(key(date, slot), JSON.stringify(p))
  } catch {
    // Storage full or refused: the session still runs, it only cannot be continued.
  }
}

export function clearProgress(date: LocalDate, slot: string): void {
  try {
    localStorage.removeItem(key(date, slot))
  } catch {
    // Nothing to clear.
  }
}

/** Drops the sessions left on days before `today`: only today's cards offer Continue. */
export function pruneProgress(today: LocalDate): void {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (!k?.startsWith(PREFIX)) continue
      const date = k.slice(PREFIX.length, PREFIX.length + 10)
      if (!isLocalDate(date) || compareDates(date, today) < 0) localStorage.removeItem(k)
    }
  } catch {
    // Storage unreadable: nothing to prune.
  }
}

/** The kept session for a card, if it belongs to this session. */
export function progressFor(date: LocalDate, slot: string, sessionId: string): PlayProgress | null {
  const p = loadProgress(date, slot)
  return p && p.sessionId === sessionId ? p : null
}
