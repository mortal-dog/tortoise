// The nightly sleep check on Today (D-080, design §3.1): was the user in bed, lights out, by 22:00? Two rows: last
// night, while it can still be ticked (until 12:00), and tonight. The rules are in lib/sleep.ts.
import { Check, Moon, Undo2 } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { addDays, compareDates, type LocalDate, today } from '@/lib/dates'
import type { DayRecord } from '@/lib/records'
import { updateDay } from '@/lib/repo'
import {
  BEDTIME_MIN,
  canMark,
  canUndo,
  isOpen,
  lateAllowed,
  marked,
  NIGHT_FROM_MIN,
  needsReminder,
  onTimeAllowed,
  type SleepMark,
  undone,
} from '@/lib/sleep'
import { useNow } from '@/lib/use-now'

const hhmm = (min: number) => `${String(min / 60).padStart(2, '0')}:00`
const BEDTIME = hhmm(BEDTIME_MIN)

export function SleepCard({ days, week0 }: { days: ReadonlyMap<LocalDate, DayRecord>; week0: LocalDate }) {
  // Its own clock: 18:00, 22:00 and noon all turn while Today stays open.
  const now = new Date(useNow(true, 5_000))
  const t = today(now)
  const y = addDays(t, -1)
  const showLastNight = compareDates(y, week0) >= 0 && isOpen(y, now)
  const good = days.get(t)?.sleep?.mark === 'onTime'

  return (
    <Card data-testid="card-sleep" tone={good ? 'primary' : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold tracking-wide text-primary uppercase">Sleep</h2>
        <Moon aria-hidden className="size-5 text-primary" />
      </div>
      <p className="mt-0.5 text-xs font-semibold">In bed, lights out, by {BEDTIME}.</p>
      {showLastNight && <NightRow night={y} which="last night" rec={days.get(y)} now={now} />}
      <NightRow night={t} which="tonight" rec={days.get(t)} now={now} divided={showLastNight} />
    </Card>
  )
}

function NightRow({
  night,
  which,
  rec,
  now,
  divided = false,
}: {
  night: LocalDate
  which: 'last night' | 'tonight'
  rec: DayRecord | undefined
  now: Date
  divided?: boolean
}) {
  const mark = rec?.sleep?.mark
  const Which = which === 'tonight' ? 'Tonight' : 'Last night'
  const tick = (m: SleepMark) => void updateDay(night, (d) => ({ ...d, sleep: marked(d, m, new Date()) }))
  const undo = () => void updateDay(night, (d) => ({ ...d, sleep: undone(d) }))
  const open = isOpen(night, now)

  let text: string
  if (mark === 'onTime') text = `${Which}: in bed by ${BEDTIME}.`
  else if (mark === 'late') text = `${Which}: late.`
  else if (!open) text = `Tonight can be ticked from ${hhmm(NIGHT_FROM_MIN)}.`
  else if (which === 'last night') text = 'Last night is not ticked yet.'
  else text = onTimeAllowed(night, now) ? 'Going to bed?' : `Still up after ${BEDTIME}?`
  const reminder = which === 'last night' && needsReminder(rec, now)

  return (
    <div
      className={divided ? 'mt-3 border-edge border-t pt-3' : 'mt-1'}
      data-testid={which === 'tonight' ? 'sleep-tonight' : 'sleep-last-night'}
    >
      <p
        className={
          reminder ? 'flex items-center gap-1 font-semibold text-shell' : 'flex items-center gap-1 text-sm'
        }
        {...(reminder ? { role: 'status', 'data-testid': 'sleep-reminder' } : {})}
      >
        {mark === 'onTime' && <Check aria-hidden className="size-4 text-primary" strokeWidth={3} />}
        {text}
      </p>
      {open && (
        <div className="mt-2 flex flex-wrap justify-end gap-2">
          {canUndo(rec, night, now) && (
            <Button variant="quiet" onClick={undo} aria-label={`Undo ${which}'s sleep tick`}>
              <Undo2 aria-hidden className="size-4" /> Undo
            </Button>
          )}
          {mark !== 'late' && (
            <Button
              variant="quiet"
              onClick={() => tick('late')}
              disabled={!canMark(rec, night, 'late', now)}
              aria-label={`Late ${which}`}
            >
              {mark === 'onTime' ? 'Late after all' : 'Late'}
            </Button>
          )}
          {!mark && (
            <Button
              onClick={() => tick('onTime')}
              disabled={!canMark(rec, night, 'onTime', now)}
              aria-label={`In bed by ${BEDTIME} ${which}`}
            >
              In bed by {BEDTIME}
            </Button>
          )}
        </div>
      )}
      {which === 'tonight' && open && !mark && !lateAllowed(night, now) && (
        <p className="mt-1 text-right text-xs">Late opens at {BEDTIME}.</p>
      )}
    </div>
  )
}
