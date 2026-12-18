import { cn } from '@/lib/cn'

/** An exercise's reminder for the knees (D-097), under its purpose on the day page and in the player. */
export function KneeNote({ text, className }: { text?: string; className?: string }) {
  if (!text) return null
  return (
    <p className={cn('text-sm', className)} data-testid="exercise-knees">
      <span className="font-semibold text-shell">Knees:</span> {text}
    </p>
  )
}
