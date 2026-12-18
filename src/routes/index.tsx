import { createFileRoute, Link } from '@tanstack/react-router'
import { Check, Clock, Play, Undo2 } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { EatingCard } from '@/components/EatingCard'
import { FirstRun } from '@/components/FirstRun'
import { SleepCard } from '@/components/SleepCard'
import { Banner, Button, Card } from '@/components/ui'
import { plan } from '@/data/plan'
import type { Session } from '@/data/schema'
import { dayTimes } from '@/data/week'
import { adjustDose, dayTemplate, type PlanDay } from '@/lib/calendar'
import { type Body, bodyOf, dayKcal, kcalShown, missingBody } from '@/lib/calories'
import { cn } from '@/lib/cn'
import { compareDates, daysBetween, formatShort, type LocalDate } from '@/lib/dates'
import { minutesText, sessionOf, splitKind, stepsFor, whereName } from '@/lib/plan-view'
import { clearProgress, progressFor, pruneProgress } from '@/lib/play-progress'
import { type DayRecord, nowIso, type SettingsRecord, type Variant } from '@/lib/records'
import { raiseToStartLevels, type Slot, updateDay } from '@/lib/repo'
import { type History, planDayOf, useHistory, useSettings, useToday } from '@/lib/use-app'

export const Route = createFileRoute('/')({
  component: Today,
})

function Today() {
  const settings = useSettings()
  const t = useToday()
  const history = useHistory(settings?.startDate, t)
  if (!settings) return <main className="p-4" aria-busy="true" />
  if (!settings.startDate) return <FirstRun />
  if (!history) return <main className="p-4" aria-busy="true" />
  if (compareDates(t, history.week0) < 0) return <BeforeWeek0 week0={history.week0} t={t} />
  return <TodayPlan startDate={settings.startDate} profile={settings.profile} history={history} t={t} />
}

function weekLabel(pd: PlanDay): string {
  if (pd.kind === 'week0') return 'Week 0 · learn'
  const extra = pd.kind === 'light' ? ' · light week' : ''
  return `Block ${pd.block} · Week ${pd.week}${extra}`
}

function BeforeWeek0({ week0, t }: { week0: LocalDate; t: LocalDate }) {
  const n = daysBetween(t, week0)
  const morning = sessionOf(plan.week.mon.morning)
  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 pt-4 pb-28">
      <h1 className="text-2xl font-semibold text-primary">Tortoise</h1>
      <Card>
        <p className="text-lg font-semibold" data-testid="days-left">
          Week 0 begins on {formatShort(week0)}, in {n} {n === 1 ? 'day' : 'days'}.
        </p>
        <p className="mt-2 text-sm text-primary-strong">
          Days before Week 0 have no status and no streak. The morning block can be tried now.
        </p>
      </Card>
      <Card>
        <h2 className="font-semibold tracking-wide text-primary uppercase">{morning.name}</h2>
        <p className="mt-1 text-sm">{morning.purpose}</p>
      </Card>
    </main>
  )
}

interface TodayProps {
  startDate: LocalDate
  profile: SettingsRecord['profile']
  history: History
  t: LocalDate
}

function TodayPlan({ startDate, profile, history, t }: TodayProps) {
  const pd = planDayOf(startDate, t)
  const tmpl = dayTemplate(pd, plan.week)
  const day = history.days.get(t)
  const [variantChoice, setVariantChoice] = useState<Variant | null>(null)
  // Sessions left on earlier days are no longer offered (D-078).
  useEffect(() => pruneProgress(t), [t])
  // A plan started before D-091 moves its untouched level-1 strength ladders up to level 2, once.
  useEffect(() => void raiseToStartLevels(t), [t])
  if (!tmpl) return null

  const morning = sessionOf(tmpl.morning)
  const main = sessionOf(tmpl.main)
  const split = tmpl.split ? sessionOf(tmpl.split) : null
  const morningDone = !!day?.morning?.doneAt
  const mainDone = !!day?.main?.doneAt
  const splitDone = !!day?.split?.doneAt
  const variant: Variant = day?.main?.variant ?? variantChoice ?? 'outdoor'

  const markMain = (sessionId: string, v?: Variant) =>
    updateDay(t, (d) => {
      const next: DayRecord = {
        ...d,
        main: { doneAt: nowIso(), sessionId, asPlanned: true, ...(v ? { variant: v } : {}) },
      }
      // On Sunday the split work is inside the Light session, so finishing it records the split as well.
      if (!tmpl.split) next.split = { doneAt: nowIso(), kind: 'long' }
      return next
    })

  return (
    <main className="mx-auto max-w-xl space-y-3 px-4 pt-4 pb-28">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-primary-strong" data-testid="today-label">
            {formatShort(t)} · {weekLabel(pd)}
          </p>
          <p className="mt-1 text-lg font-semibold">
            <span aria-hidden>🐢 </span>Tortoise streak <span data-testid="streak">{history.streak}</span>{' '}
            {history.streak === 1 ? 'day' : 'days'}
          </p>
          <Calories
            profile={profile}
            kcal={(body) => dayKcal(day, tmpl, pd, body)}
            year={Number(t.slice(0, 4))}
          />
        </div>
      </header>

      {pd.kind === 'week0' && (
        <Banner tone="sky">Week 0: learn the movements at half volume, every ladder at level 1.</Banner>
      )}
      {pd.isLight && <Banner tone="sky">Light week: 2 sets, runs 30% shorter, half the intervals.</Banner>}

      <PlanCard
        testId="card-morning"
        title={morning.name}
        when={dayTimes.morning}
        minutes={minutesText(morning.minutes)}
        lines={[morning.purpose]}
        done={morningDone}
        onDone={() => void updateDay(t, (d) => ({ ...d, morning: { doneAt: nowIso() } }))}
        onUndo={() => void updateDay(t, (d) => ({ ...d, morning: null }))}
        start={{ date: t, slot: 'morning', sessionId: morning.id }}
      />

      <PlanCard
        testId="card-main"
        title={tmpl.mainOptional ? `${main.name} · optional` : main.name}
        when={dayTimes.main}
        minutes={minutesText(sessionMinutes(main, pd, variant))}
        lines={[main.purpose]}
        done={mainDone}
        onDone={() => void markMain(main.id, main.hasVariants ? variant : undefined)}
        start={{ date: t, slot: 'main', sessionId: main.id, ...(main.hasVariants ? { variant } : {}) }}
        onUndo={() =>
          void updateDay(t, (d) => ({ ...d, main: null, ...(tmpl.split ? {} : { split: null }) }))
        }
      >
        {main.hasVariants && !mainDone && <VariantSwitch value={variant} onChange={setVariantChoice} />}
      </PlanCard>

      {split && (
        <PlanCard
          testId="card-split"
          title={split.name}
          when={dayTimes.split}
          minutes={minutesText(split.minutes)}
          lines={[split.purpose]}
          done={splitDone}
          onDone={() =>
            void updateDay(t, (d) => ({ ...d, split: { doneAt: nowIso(), kind: splitKind(split.id) } }))
          }
          onUndo={() => void updateDay(t, (d) => ({ ...d, split: null }))}
          start={{ date: t, slot: 'split', sessionId: split.id }}
        />
      )}

      <EatingCard days={history.days} week0={history.week0} />
      <SleepCard days={history.days} week0={history.week0} />

      <p className="pt-1 text-center">
        <Link to="/day/$date" params={{ date: t }} className="text-sm font-semibold text-primary underline">
          Details, sick or injured
        </Link>
      </p>
    </main>
  )
}

/** Today's kcal, from the sessions done so far; or, while the profile lacks a value, where to set it (D-100). */
function Calories({
  profile,
  kcal,
  year,
}: {
  profile: SettingsRecord['profile']
  kcal: (body: Body) => number
  year: number
}) {
  const body = bodyOf(profile, year)
  if (!body) {
    const missing = missingBody(profile)
    const last = missing.at(-1)
    const names = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${last}` : last
    return (
      <p className="mt-1 text-sm" data-testid="kcal-prompt">
        Want to see how many calories you burned today?{' '}
        <Link to="/settings" className="font-semibold text-primary underline">
          Set your {names} in Settings
        </Link>
        .
      </p>
    )
  }
  return (
    <p className="mt-1 text-sm font-semibold" data-testid="kcal-today">
      <span aria-hidden>🔥 </span>About <span data-testid="kcal">{kcalShown(kcal(body))}</span> kcal burned by
      today's training
    </p>
  )
}

function sessionMinutes(session: Session, pd: PlanDay, variant: Variant): { min: number; max: number } {
  // The week's changes shorten runs; the card shows the shortened total.
  const steps = stepsFor(session, variant, pd)
  let delta = { min: 0, max: 0 }
  for (const s of steps) {
    if (!s.minutes) continue
    const adj = adjustDose(s, session, pd, plan.blockRules).minutes
    if (adj) delta = { min: delta.min + adj.min - s.minutes.min, max: delta.max + adj.max - s.minutes.max }
  }
  return {
    min: Math.round(session.minutes.min + delta.min),
    max: Math.round(session.minutes.max + delta.max),
  }
}

interface PlanCardProps {
  testId: string
  title: string
  /** When in the day (plan §4). */
  when: string
  minutes: string
  lines: string[]
  done: boolean
  onDone: () => void
  onUndo: () => void
  /** Opens the player for this card (design §3.1), or continues the session left on it (D-078). */
  start?: { date: LocalDate; slot: Slot; sessionId: string; variant?: Variant }
  children?: ReactNode
}

function PlanCard({
  testId,
  title,
  when,
  minutes,
  lines,
  done,
  onDone,
  onUndo,
  start,
  children,
}: PlanCardProps) {
  // A session left half way (D-078): Continue picks it up where it was; Done as planned drops it.
  const [left, setLeft] = useState(() =>
    start ? progressFor(start.date, start.slot, start.sessionId) : null,
  )
  const playVariant = left ? left.variant : start?.variant
  return (
    <Card data-testid={testId} tone={done ? 'primary' : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold tracking-wide text-primary uppercase">{title}</h2>
        <span className="flex shrink-0 items-center gap-1 text-sm">
          {minutes}
          {done && <Check aria-label="done" className="size-5 text-primary" strokeWidth={3} />}
        </span>
      </div>
      <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold" data-testid={`${testId}-when`}>
        <Clock aria-hidden className="size-3.5 text-sky" /> {when}
      </p>
      {lines.map((l) => (
        <p key={l} className="mt-1 text-sm">
          {l}
        </p>
      ))}
      {children}
      <div className="mt-3 flex justify-end gap-2">
        {done ? (
          <Button variant="quiet" onClick={onUndo} aria-label={`Undo ${title}`}>
            <Undo2 aria-hidden className="size-4" /> Undo
          </Button>
        ) : (
          <>
            <Button
              variant="quiet"
              onClick={() => {
                if (start) clearProgress(start.date, start.slot)
                setLeft(null)
                onDone()
              }}
              aria-label={`Done as planned: ${title}`}
            >
              Done as planned
            </Button>
            {start && (
              <Link
                to="/play/$date/$slot"
                params={{ date: start.date, slot: start.slot }}
                search={playVariant ? { v: playVariant } : {}}
                aria-label={`${left ? 'Continue' : 'Start'} ${title}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary"
              >
                <Play aria-hidden className="size-4" /> {left ? 'Continue' : 'Start'}
              </Link>
            )}
          </>
        )}
      </div>
    </Card>
  )
}

function VariantSwitch({ value, onChange }: { value: Variant; onChange: (v: Variant) => void }) {
  return (
    <fieldset className="mt-3 flex rounded-xl border border-edge bg-field p-1" aria-label="Where">
      {(['outdoor', 'indoor', 'pool'] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            'min-h-10 flex-1 rounded-lg text-sm font-semibold',
            value === v
              ? v === 'outdoor'
                ? 'bg-sky text-on-primary'
                : 'bg-primary text-on-primary'
              : 'text-text',
          )}
        >
          {v === 'outdoor' ? 'Outdoor ☀' : whereName(v)}
        </button>
      ))}
    </fieldset>
  )
}
