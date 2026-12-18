// The exercises (plan Appendix A): each has one purpose and, where needed, a teaching video. A harder or easier
// variant lives in its base exercise, so ladder levels point at the base id and name the variant themselves. The videos
// live in videos.ts and are joined here; only the exercises in NO_VIDEO go without one.
import type { z } from 'zod'
import type { Exercise } from './schema'
import { videos } from './videos'

type ExerciseInput = z.input<typeof Exercise>
type Row = Omit<ExerciseInput, 'video'>

/** The appendix rows, by section, in the order of the plan. */
const rows: Row[] = [
  // Spine and posture
  {
    id: 'cat-camel',
    name: 'Cat–camel',
    area: 'spine',
    purpose: 'Feel it along the whole spine, moving gently: it loosens the back for the day.',
    unit: 'reps',
  },
  {
    id: 'chin-tuck',
    name: 'Chin tuck',
    area: 'spine',
    purpose:
      'Feel it in the deep muscles at the front of the neck: they hold the head back over the shoulders.',
    unit: 'reps',
  },
  {
    id: 'wall-angel',
    name: 'Wall angel',
    area: 'spine',
    purpose:
      'Feel it between the shoulder blades and in the upper back: it opens the chest for an upright posture.',
    unit: 'reps',
  },
  {
    id: 'prone-chest-lift',
    name: 'Back extension',
    area: 'spine',
    purpose: 'Feel it in the muscles along the spine, the upper back most: they hold the back straight.',
    unit: 'reps',
  },
  {
    id: 'hip-flexor-stretch',
    name: 'Half-kneeling hip-flexor stretch',
    area: 'spine',
    purpose:
      "Feel the stretch at the front of the back leg's hip: it undoes sitting and opens the front split.",
    unit: 'seconds',
    knees: 'Kneel on the folded mat, never on a bare floor.',
  },
  {
    id: 'one-leg-stance',
    name: 'Single-leg balance',
    area: 'spine',
    purpose:
      'Feel it in the foot, the ankle and the side of the hip of the standing leg: balance that prevents falls.',
    unit: 'seconds',
    knees: 'Keep the standing knee soft, never locked.',
  },
  // Wrists and handstand
  {
    id: 'wrist-prep',
    name: 'Wrist warm-up',
    area: 'handstand',
    purpose: 'Feel it in the wrists and forearms: it readies them to carry body weight.',
    unit: 'seconds',
  },
  {
    id: 'hand-plank',
    name: 'High plank',
    area: 'handstand',
    purpose:
      'Feel it in the shoulders, chest and abdominals, arms straight: the straight body line a handstand stands on.',
    unit: 'seconds',
  },
  {
    id: 'pike-hold',
    name: 'Downward dog',
    area: 'handstand',
    purpose:
      'Feel it in the shoulders and the backs of the legs: the arms-overhead pike line of the handstand.',
    unit: 'seconds',
  },
  {
    id: 'wall-plank',
    name: 'L-shape handstand',
    area: 'handstand',
    purpose: 'Feel it in the shoulders and triceps, hips over the hands: carrying body weight upside down.',
    unit: 'seconds',
  },
  {
    id: 'wall-walk',
    name: 'Wall walk',
    area: 'handstand',
    purpose: 'Feel it in the shoulders, triceps and abdominals: moving toward a handstand under control.',
    unit: 'reps',
  },
  {
    id: 'chest-to-wall-handstand',
    name: 'Chest-to-wall handstand',
    area: 'handstand',
    purpose: 'Feel it in the shoulders, abdominals and glutes: the straight handstand line.',
    unit: 'seconds',
  },
  {
    id: 'kick-up',
    name: 'Handstand kick-up',
    area: 'handstand',
    purpose:
      "Feel it in the shoulders and the kicking leg's hip: getting into a handstand, and safely out of it.",
    unit: 'reps',
  },
  {
    id: 'freestanding-handstand',
    name: 'Freestanding handstand',
    area: 'handstand',
    purpose: 'Feel it in the fingers, wrists and shoulders: balancing without the wall.',
    unit: 'seconds',
  },
  {
    id: 'pike-push-up',
    name: 'Pike push-up hold',
    area: 'handstand',
    purpose: 'Feel it in the shoulders and triceps: the overhead pressing strength a handstand stands on.',
    unit: 'seconds',
  },
  // Strength
  {
    id: 'goblet-squat',
    name: 'Goblet squat',
    area: 'strength',
    purpose:
      'Feel it in the front of the thighs and the glutes: getting up from a chair and climbing stairs.',
    unit: 'reps',
    knees:
      'Point the knees the same way as the toes, never caving in; no twisting at the bottom; a sharp or catching pain ends the set.',
  },
  {
    id: 'split-squat',
    name: 'Split squat',
    area: 'strength',
    purpose:
      "Feel it in the front leg's thigh and glute: one leg at a time, as in climbing and getting up off the floor.",
    unit: 'reps',
    knees:
      'The front knee follows the toes, never caving in; no twisting; a sharp or catching pain ends the set.',
  },
  {
    id: 'push-up',
    name: 'Push-up',
    area: 'strength',
    purpose:
      'Feel it in the chest, the front of the shoulders and the triceps, the body in one line: pushing strength.',
    unit: 'reps',
  },
  {
    id: 'one-arm-row',
    name: 'One-arm dumbbell row',
    area: 'strength',
    purpose:
      'Feel it between the shoulder blades and along the side of the back: it pulls the shoulders back.',
    unit: 'reps',
  },
  {
    id: 'glute-bridge',
    name: 'Glute bridge',
    area: 'strength',
    purpose:
      'Feel it in the glutes and the backs of the thighs, not the lower back: hip strength for walking and lifting.',
    unit: 'reps',
  },
  {
    id: 'farmer-carry',
    name: "Farmer's hold",
    area: 'strength',
    purpose:
      'Feel it in the grip, forearms, shoulders and trunk, standing tall: the grip for carrying heavy things.',
    unit: 'seconds',
    knees: 'Stand still: walking with a heavy load is left out of the plan to spare the knees.',
  },
  {
    id: 'side-plank',
    name: 'Side plank',
    area: 'strength',
    purpose: 'Feel it along the side of the trunk and the outer hip: it keeps the body steady sideways.',
    unit: 'seconds',
  },
  {
    id: 'calf-raise',
    name: 'Single-leg calf raise',
    area: 'strength',
    purpose: 'Feel it in the calf and the Achilles tendon: the spring in running and jumping.',
    unit: 'reps',
  },
  {
    id: 'forearm-plank',
    name: 'Forearm plank',
    area: 'strength',
    purpose:
      'Feel it in the abdominals, the body straight from head to heels: a trunk that holds the back steady.',
    unit: 'seconds',
  },
  {
    id: 'hollow-hold',
    name: 'Hollow body hold',
    area: 'strength',
    purpose:
      'Feel it in the abdominals, the lower back flat on the floor: the body tension a handstand needs.',
    unit: 'seconds',
  },
  // Jumps, rope, running and walking
  {
    id: 'jump-and-reach',
    name: 'Jump and reach',
    area: 'cardio',
    purpose:
      'Feel it in the thighs, glutes and calves, landing softly: leg power, and landings that load the bones.',
    unit: 'reps',
    knees: 'Land softly on both feet, the knees over the toes, never caving in.',
  },
  {
    id: 'rope-basics',
    name: 'Jump rope',
    area: 'cardio',
    purpose:
      'Feel it in the calves and ankles, light on the balls of the feet: rhythm, light impacts and the heart.',
    unit: 'minutes',
    knees: 'Small, quiet hops on the balls of the feet, the knees soft.',
  },
  {
    id: 'run',
    name: 'Run',
    area: 'cardio',
    purpose: 'Feel it in the heart and lungs, at a pace you can still talk at: aerobic endurance.',
    unit: 'minutes',
    knees: 'Short, quick steps, on soft ground where you can; walk down steep hills.',
  },
  {
    id: 'walk',
    name: 'Walk',
    area: 'cardio',
    purpose: 'Feel it in the heart and lungs, at a pace that warms you: easy aerobic work.',
    unit: 'minutes',
  },
  {
    id: 'swim',
    name: 'Swim',
    area: 'cardio',
    purpose:
      'Feel it in the heart and lungs, the body carried by the water: aerobic work with almost no load on the knees.',
    unit: 'minutes',
    knees:
      "A flutter kick, as in front crawl or backstroke, is kindest to the knees; the breaststroke's whip kick twists the inner knee.",
  },
  // Splits and flexibility
  {
    id: 'worlds-greatest-stretch',
    name: "World's greatest stretch",
    area: 'splits',
    purpose:
      'Feel it in the front of the hip, the backs of the legs and the upper back: one movement warms them all.',
    unit: 'reps',
  },
  {
    id: 'half-split',
    name: 'Half split',
    area: 'splits',
    purpose:
      "Feel the stretch in the back of the front leg's thigh: the hamstring length of the front split.",
    unit: 'seconds',
    knees: 'Keep the front knee soft, never pushed straight; the back knee on the folded mat.',
  },
  {
    id: 'supported-front-split',
    name: 'Supported front split',
    area: 'splits',
    purpose:
      "Feel the stretch in the front leg's hamstring and the back leg's hip: the front split itself, supported.",
    unit: 'seconds',
    knees: 'Keep the front knee soft, never pushed straight; the back knee on the folded mat.',
  },
  {
    id: 'straddle-lean',
    name: 'Pancake stretch',
    area: 'splits',
    purpose: 'Feel the stretch in the inner thighs and the backs of the legs: the range of the side split.',
    unit: 'seconds',
    knees: 'Kneecaps and toes point up; the stretch belongs in the inner thighs, never at the inner knee.',
  },
  {
    id: 'supported-side-split',
    name: 'Supported side split',
    area: 'splits',
    purpose: 'Feel the stretch in the inner thighs: the side split itself, supported.',
    unit: 'seconds',
    knees: 'Kneecaps and toes point up; the stretch belongs in the inner thighs, never at the inner knee.',
  },
  {
    id: 'deep-squat-hold',
    name: 'Deep squat',
    area: 'splits',
    purpose: 'Feel the stretch in the hips, groin and ankles: a deep squat held with ease.',
    unit: 'seconds',
    knees: 'No weight; hold a door frame or a chair, and come up if a knee pinches.',
  },
]

/** Everyday movements everyone knows: no video (D-056). */
export const NO_VIDEO: readonly string[] = ['rope-basics', 'run', 'walk', 'swim']

/** Every exercise with its video; the content tests fail a missing one that is not in NO_VIDEO. */
export const exercises: ExerciseInput[] = rows.map((e) => {
  const video = NO_VIDEO.includes(e.id) ? undefined : videos[e.id]
  return video ? { ...e, video } : e
})
