// The daily eating check on Today (D-079, design §3.1): two buttons say whether the day's eating was healthy. The
// rules are in lib/eating.ts; this card only shows them.
import { Check, Salad, Undo2 } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { addDays, compareDates, type LocalDate, today } from '@/lib/dates'
import {
  canMark,
  canUndo,
  type EatingMark,
  HEALTHY_FROM_MIN,
  healthyAllowed,
  isOpen,
  marked,
  needsReminder,
  undone,
} from '@/lib/eating'
import type { DayRecord } from '@/lib/records'
import { updateDay } from '@/lib/repo'
import { useNow } from '@/lib/use-now'

const HEALTHY_FROM = `${String(HEALTHY_FROM_MIN / 60).padStart(2, '0')}:00`

export function EatingCard({ days, week0 }: { days: ReadonlyMap<LocalDate, DayRecord>; week0: LocalDate }) {
  // Its own clock: the 21:00 gate, noon for yesterday and the minute's Undo all turn while Today stays open.
  const now = new Date(useNow(true, 5_000))
  const t = today(now)
  const y = addDays(t, -1)
  const rec = days.get(t)
  const yRec = days.get(y)
  const mark = rec?.eating?.mark
  const showYesterday =
    compareDates(y, week0) >= 0 && isOpen(y, now) && (!yRec?.eating?.mark || canUndo(yRec, y, now))

  const tick = (date: LocalDate, m: EatingMark) =>
    void updateDay(date, (d) => ({ ...d, eating: marked(d, m, new Date()) }))
  const undo = (date: LocalDate) => void updateDay(date, (d) => ({ ...d, eating: undone(d) }))

  return (
    <Card data-testid="card-eating" tone={mark === 'healthy' ? 'primary' : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold tracking-wide text-primary uppercase">Eating</h2>
        <Salad aria-hidden className="size-5 text-primary" />
      </div>
      {needsReminder(rec, now) && (
        <p role="status" className="mt-1 font-semibold text-shell" data-testid="eating-reminder">
          Today's eating is not ticked yet.
        </p>
      )}
      <p className="mt-1 flex items-center gap-1 text-sm" data-testid="eating-today">
        {mark === 'healthy' && (
          <>
            <Check aria-hidden className="size-4 text-primary" strokeWidth={3} /> Ate healthy today.
          </>
        )}
        {mark === 'unhealthy' && <>Ate unhealthy today. Tomorrow is a new day.</>}
        {!mark &&
          (healthyAllowed(t, now)
            ? 'How did today go?'
            : `Healthy can be ticked from ${HEALTHY_FROM}, once the day's eating is done.`)}
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        {canUndo(rec, t, now) && (
          <Button variant="quiet" onClick={() => undo(t)} aria-label="Undo today's eating tick">
            <Undo2 aria-hidden className="size-4" /> Undo
          </Button>
        )}
        {canMark(rec, t, 'unhealthy', now) && (
          <Button variant="quiet" onClick={() => tick(t, 'unhealthy')} aria-label="Ate unhealthy today">
            {mark === 'healthy' ? 'Unhealthy after all' : 'Unhealthy'}
          </Button>
        )}
        {!mark && (
          <Button
            onClick={() => tick(t, 'healthy')}
            disabled={!canMark(rec, t, 'healthy', now)}
            aria-label="Ate healthy today"
          >
            Healthy
          </Button>
        )}
      </div>
      {showYesterday && (
        <div className="mt-3 border-edge border-t pt-3" data-testid="eating-yesterday">
          <p className="text-sm">
            {yRec?.eating?.mark
              ? `Yesterday: ate ${yRec.eating.mark}.`
              : 'Yesterday is not ticked yet; it can be until 12:00.'}
          </p>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            {canUndo(yRec, y, now) ? (
              <Button variant="quiet" onClick={() => undo(y)} aria-label="Undo yesterday's eating tick">
                <Undo2 aria-hidden className="size-4" /> Undo
              </Button>
            ) : (
              <>
                <Button
                  variant="quiet"
                  onClick={() => tick(y, 'unhealthy')}
                  aria-label="Ate unhealthy yesterday"
                >
                  Unhealthy
                </Button>
                <Button onClick={() => tick(y, 'healthy')} aria-label="Ate healthy yesterday">
                  Healthy
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
