// The kcal a day's finished training burned, above what the body burns at rest anyway (plan §15, design §8, D-100).
// The MET values, the oxygen and kcal constants and the resting equation are the plan's energy data
// [pacompendium2024]; which value stands for which minutes, and counting above rest, are our rule.
import { plan } from '@/data/plan'
import type { DayTemplate, EnergyUse, Pillar, Session } from '@/data/schema'
import { ageInYear } from './calc'
import type { PlanDay } from './calendar'
import { donePillars, PILLARS } from './pillars'
import { sessionsById, stepsFor } from './plan-view'
import type { DayRecord, SettingsRecord, Variant } from './records'

/** The body values the estimate needs. */
export interface Body {
  sex: 'male' | 'female'
  weightKg: number
  heightCm: number
  age: number
}

type Profile = SettingsRecord['profile']

/** The profile values still unset in Settings, by the names Settings gives them. */
export function missingBody(profile: Profile): string[] {
  return [
    ...(profile.weightKg === undefined ? ['weight'] : []),
    ...(profile.heightCm === undefined ? ['height'] : []),
    ...(profile.birthYear === undefined ? ['birth year'] : []),
    ...(profile.sex === undefined ? ['sex'] : []),
  ]
}

/** The body the profile describes in a given year, or null while a value is unset. */
export function bodyOf(profile: Profile, year: number): Body | null {
  const { sex, weightKg, heightCm, birthYear } = profile
  if (sex === undefined || weightKg === undefined || heightCm === undefined || birthYear === undefined)
    return null
  return { sex, weightKg, heightCm, age: ageInYear(birthYear, year) }
}

const MET: ReadonlyMap<EnergyUse, number> = new Map(plan.energy.mets.map((m) => [m.use, m.met]))

/** The Harris–Benedict resting rate, in kcal a minute. */
export function restingKcalPerMin(b: Body): number {
  const r = plan.energy.resting[b.sex]
  return (r.base + r.perCm * b.heightCm + r.perKg * b.weightKg - r.perYear * b.age) / 1440
}

/** The kcal a minute an activity of this MET value burns above rest; never below zero. */
export function activeKcalPerMin(met: number, b: Body): number {
  const litresPerMin = (met * plan.energy.metMlPerKgMin * b.weightKg) / 1000
  return Math.max(0, litresPerMin * plan.energy.kcalPerLitre - restingKcalPerMin(b))
}

/** Which rate a session's aerobic minutes take, by its kind and where it was done. */
export function aerobicUse(kind: Session['kind'], variant: Variant | undefined): EnergyUse {
  if (variant === 'pool') return kind === 'intervals' ? 'swim-intervals' : 'swim'
  if (kind === 'intervals') return 'intervals'
  // Indoors the long session is the walk around a room (plan §6.8).
  if (variant === 'indoor') return 'walk-indoor'
  return kind === 'walk' ? 'walk' : 'run'
}

function rateOf(pillar: Pillar, session: Session, variant: Variant | undefined): EnergyUse {
  return pillar === 'aerobic' ? aerobicUse(session.kind, variant) : pillar
}

/** The share of a session's steps the player finished; 1 for a "Done as planned" tap, which lists no steps. */
export function stepShare(
  session: Session,
  variant: Variant | undefined,
  day: PlanDay | undefined,
  steps: readonly string[] | undefined,
): number {
  if (!steps) return 1
  const all = stepsFor(session, variant ?? 'outdoor', day)
  if (all.length === 0) return 1
  return all.filter((s) => steps.includes(s.id)).length / all.length
}

/**
 * The kcal one finished session burned above rest: its minutes per pillar, each at its MET value. The minutes are the
 * logged ones when the player timed the session; otherwise the planned ones, cut to the share of steps finished.
 */
export function sessionKcal(
  session: Session,
  body: Body,
  done: { variant?: Variant; loggedMinutes?: number; share?: number } = {},
): number {
  const minutes = donePillars(session, done.loggedMinutes)
  const share = done.loggedMinutes === undefined ? (done.share ?? 1) : 1
  let kcal = 0
  for (const p of PILLARS) {
    const met = MET.get(rateOf(p, session, done.variant))
    if (met !== undefined) kcal += minutes[p] * share * activeKcalPerMin(met, body)
  }
  return kcal
}

/** The kcal the finished parts of one day burned above rest. Parts not done add nothing. */
export function dayKcal(
  rec: DayRecord | undefined,
  tmpl: DayTemplate,
  day: PlanDay | undefined,
  body: Body,
): number {
  if (!rec) return 0
  let kcal = 0
  const morning = sessionsById.get(tmpl.morning)
  if (rec.morning?.doneAt && morning)
    kcal += sessionKcal(morning, body, { share: stepShare(morning, undefined, day, rec.morning.steps) })
  const main = rec.main?.doneAt ? sessionsById.get(rec.main.sessionId) : undefined
  if (rec.main && main) {
    const { variant, steps } = rec.main
    kcal += sessionKcal(main, body, {
      ...(variant ? { variant } : {}),
      ...(rec.main.asPlanned || rec.main.minutes === undefined ? {} : { loggedMinutes: rec.main.minutes }),
      share: stepShare(main, variant, day, steps),
    })
  }
  // On Sunday the split work is inside the Light session, counted above.
  const split = tmpl.split ? sessionsById.get(tmpl.split) : undefined
  if (rec.split?.doneAt && split)
    kcal += sessionKcal(split, body, { share: stepShare(split, undefined, day, rec.split.steps) })
  return kcal
}

/** A whole number for the screen: at least 1 as soon as anything was burned. */
export function kcalShown(kcal: number): number {
  return kcal > 0 ? Math.max(1, Math.round(kcal)) : 0
}
