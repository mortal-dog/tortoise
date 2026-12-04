import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { StatusMark, statusLabel } from '@/components/StatusMark'
import { Screen } from '@/components/ui'
import { plan } from '@/data/plan'
import { dayTemplate } from '@/lib/calendar'
import { cn } from '@/lib/cn'
import { addDays, compareDates, dayName, formatShort, mondayOf } from '@/lib/dates'
import { sessionOf } from '@/lib/plan-view'
import { planDayOf, useHistory, useSettings, useToday } from '@/lib/use-app'

export const Route = createFileRoute('/week')({
  component: Week,
})

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

function Week() {
  const settings = useSettings()
  const t = useToday()
  const history = useHistory(settings?.startDate, t)
  const [offset, setOffset] = useState(0)
  const monday = addDays(mondayOf(t), offset * 7)

  if (!settings || !history) return <Screen title="Week">{null}</Screen>
  if (!settings.startDate) {
    return (
      <Screen title="Week">
        <p>Start the plan on the Today tab first.</p>
      </Screen>
    )
  }
  const start = settings.startDate
  const pd = planDayOf(start, monday)
  const label =
    pd.kind === 'before'
      ? 'Before Week 0'
      : pd.kind === 'week0'
        ? 'Week 0 · learn'
        : `Week ${pd.week} · Block ${pd.block} · ${pd.kind === 'light' ? 'light' : 'build'}`

  return (
    <Screen
      title="Week"
      action={
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Previous week"
            onClick={() => setOffset((o) => o - 1)}
            className="glass flex size-11 items-center justify-center rounded-xl border border-edge text-primary"
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Next week"
            onClick={() => setOffset((o) => o + 1)}
            className="glass flex size-11 items-center justify-center rounded-xl border border-edge text-primary"
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      }
    >
      <p className="mb-3 text-sm font-semibold text-primary-strong" data-testid="week-label">
        {label} · {formatShort(monday)}
      </p>

      <ol className="space-y-2">
        {DAYS.map((wd, i) => {
          const date = addDays(monday, i)
          const dpd = planDayOf(start, date)
          const tmpl = dayTemplate(dpd, plan.week)
          const status = history.statusOf(date)
          const mainName = tmpl
            ? `${sessionOf(tmpl.main).name}${tmpl.mainOptional ? ' (optional)' : ''}`
            : '—'
          const splitName = tmpl?.split ? sessionOf(tmpl.split).name : 'In the session'
          const body = (
            <div className="flex items-center gap-3">
              <StatusMark status={status} size={22} />
              <div className="w-12 shrink-0">
                <p className="font-semibold">{dayName(wd)}</p>
                <p className="text-xs">{date.slice(8)}</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{mainName}</p>
                {splitName && <p className="truncate text-sm text-primary-strong">{splitName}</p>}
              </div>
              <span className="sr-only">{statusLabel(status)}</span>
            </div>
          )
          const rowClass = cn(
            'glass block w-full rounded-2xl border p-3 text-left transition-transform duration-150 active:scale-[0.98]',
            date === t ? 'border-primary' : 'border-edge',
          )
          return (
            <li key={wd} data-testid={`week-row-${wd}`} data-status={status}>
              {compareDates(date, history.week0) >= 0 ? (
                <Link to="/day/$date" params={{ date }} className={rowClass}>
                  {body}
                </Link>
              ) : (
                <div className={rowClass}>{body}</div>
              )}
            </li>
          )
        })}
      </ol>

      <Legend />
    </Screen>
  )
}

function Legend() {
  return (
    <ul className="mt-6 grid grid-cols-2 gap-2 text-sm" aria-label="Status key">
      {(['full', 'shell', 'missed', 'ahead'] as const).map((s) => (
        <li key={s} className="flex items-center gap-2">
          <StatusMark status={s} />
          {statusLabel(s)}
        </li>
      ))}
    </ul>
  )
}
