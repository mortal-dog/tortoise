// The starting levels from the start questions, asked when the plan starts (plan §8, D-069). Every ladder without a
// matching rule starts at level 1.
import type { Ladder, StartRule } from '@/data/schema'
import type { LocalDate } from './dates'

/** The start questions' answers (D-069): counts and minutes as numbers, a yes as 1 and a no as 0. */
export interface StartAnswers {
  /** Floor push-ups in a row. */
  pushups?: number
  /** How long an easy run is comfortable, in minutes. */
  runMin?: number
  /** Standing 30 s on each leg, eyes open. */
  oneLeg30?: number
  /** Holding a chest-to-wall handstand for 30 s. */
  handstandWall30?: number
  /** Lifting weights at least twice a week for 3 months or more. */
  trains?: number
}

/** The ladders the answers move above level 1, with their levels; the highest level wins when rules overlap. */
export function startingLevels(
  rules: readonly StartRule[],
  ladders: readonly Ladder[],
  answers: StartAnswers,
): Map<string, number> {
  const out = new Map<string, number>()
  for (const rule of rules) {
    const v = answers[rule.input]
    if (v === undefined || Number.isNaN(v)) continue
    const band = rule.bands.find((b) => v >= b.min && (b.max === null || v < b.max))
    if (!band) continue
    const level = ladders.find((l) => l.id === rule.ladderId)?.levels.find((l) => l.code === band.code)?.level
    if (level === undefined) continue
    out.set(rule.ladderId, Math.max(out.get(rule.ladderId) ?? 0, level))
  }
  return out
}

interface StoredLevel {
  level: number
  history: readonly { level: number; date: LocalDate }[]
}

/** A ladder's level: the stored one, or its floor while none is stored (D-091). */
export function levelOf(ladder: Pick<Ladder, 'startLevel'>, stored: StoredLevel | undefined): number {
  return stored?.level ?? ladder.startLevel
}

/**
 * The levels a plan started before D-091 moves up to, once: a stored level below its ladder's floor that no check-in
 * has changed (one history entry, the start) rises to the floor. A level a check-in set, "easier" included, stays.
 * It reads only the level records, so it runs once even when another device or an older version of the app syncs the
 * same records back: the raised record is the newer one, and it is no longer below the floor.
 */
export function levelsToRaise(
  ladders: readonly Ladder[],
  stored: ReadonlyMap<string, StoredLevel>,
): Map<string, number> {
  const out = new Map<string, number>()
  for (const ladder of ladders) {
    const rec = stored.get(ladder.id)
    if (rec && rec.level < ladder.startLevel && rec.history.length <= 1) out.set(ladder.id, ladder.startLevel)
  }
  return out
}
