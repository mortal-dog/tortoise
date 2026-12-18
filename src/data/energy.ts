// The energy cost of the plan's training (plan §15, D-100). The MET values, their codes and descriptions, the 3.5 ml
// of oxygen, the 5 kcal a litre and the Harris–Benedict equation are the 2024 Adult Compendium's [pacompendium2024];
// which value stands for which part of a session is our rule (src/lib/calories.ts).
import type { z } from 'zod'
import type { Energy } from './schema'

type EnergyInput = z.input<typeof Energy>

export const energy: EnergyInput = {
  metMlPerKgMin: 3.5,
  kcalPerLitre: 5,
  resting: {
    male: { base: 66.473, perCm: 5.0033, perKg: 13.7516, perYear: 6.755 },
    female: { base: 655.0955, perCm: 1.8496, perKg: 9.5634, perYear: 4.6756 },
  },
  mets: [
    {
      use: 'strength',
      code: '02054',
      met: 3.5,
      activity: 'Resistance (weight) training, multiple exercises, 8-15 reps at varied resistance',
    },
    {
      use: 'skills',
      code: '02024',
      met: 2.8,
      activity: 'Calisthenics (e.g., curl ups, abdominal crunches, plank), light effort',
    },
    { use: 'mobility', code: '02101', met: 2.3, activity: 'Stretching, mild' },
    {
      use: 'walk',
      code: '17200',
      met: 4.8,
      activity: 'Walking, 3.5 to 3.9 mph, level, brisk, firm surface, walking for exercise',
    },
    {
      use: 'walk-indoor',
      code: '17190',
      met: 3.8,
      activity: 'Walking, 2.8 to 3.4 mph, level, moderate pace, firm surface',
    },
    { use: 'run', code: '12020', met: 7.5, activity: 'Jogging, general, self-selected pace' },
    { use: 'intervals', code: '12150', met: 8.0, activity: 'Running (Taylor Code 200)' },
    { use: 'swim', code: '18240', met: 5.8, activity: 'Swimming laps, freestyle, slow, recreational' },
    {
      use: 'swim-intervals',
      code: '18290',
      met: 8.0,
      activity: 'Swimming, crawl, medium speed, ~50 yards/minute, vigorous effort',
    },
  ],
  sources: ['herrmann2024', 'pacompendium2024'],
}
