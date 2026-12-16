import type { RegionId } from './regions'
import type { CourseItem } from './courses'
import { STRETCH_BY_ID, stretchesForRegion, type Stretch } from './stretches'

export interface Routine {
  id: string
  title: string
  blurb: string
  tone: 'orange' | 'yellow' | 'mint' | 'blue' | 'pink' | 'lilac'
  regions: RegionId[]
  items: CourseItem[]
}

const SIZE = 6
const OK_GEAR = new Set(['none', 'wall', 'support'])

/** Easy solo stretches for the zones, taken in turn so every zone gets covered. */
function pickFor(regions: RegionId[]): CourseItem[] {
  const lists = regions.map((r) => stretchesForRegion(r).primary.filter((s) => s.level < 3 && OK_GEAR.has(s.equipment)))
  const out: Stretch[] = []
  for (let k = 0; out.length < SIZE && lists.some((l) => l[k]); k++)
    for (const l of lists) if (l[k] && !out.includes(l[k]) && out.length < SIZE) out.push(l[k])
  return out.map((s) => ({ id: s.id }))
}

const quick = (id: string, title: string, blurb: string, tone: Routine['tone'], regions: RegionId[]): Routine => ({
  id,
  title,
  blurb,
  tone,
  regions,
  items: pickFor(regions),
})

export const ROUTINES: Routine[] = [
  {
    id: 'full-body',
    title: 'Full body reset',
    blurb: 'A bit of everything.',
    tone: 'lilac',
    regions: ['hips', 'hamstrings', 'upper-back', 'chest', 'calves'],
    items: ['worlds-greatest-stretch', 'cat-stretch', 'standing-lateral-stretch', 'hamstring-stretch', 'spinal-stretch']
      .filter((id) => STRETCH_BY_ID[id])
      .map((id) => ({ id })),
  },
  quick('desk-neck', 'Desk neck', 'Hunched shoulders, stiff neck.', 'blue', ['neck', 'chest', 'upper-back']),
  quick('tight-hips', 'Tight hips', 'Undo hours of sitting.', 'orange', ['hips', 'glutes']),
  quick('lower-back', 'Lower back', 'Gentle decompression.', 'mint', ['lower-back', 'core']),
  quick('runners-legs', 'Runner’s legs', 'Calves, hamstrings, quads.', 'yellow', ['calves', 'hamstrings', 'quads']),
  quick('upper-body', 'Upper body', 'Shoulders, lats, arms.', 'pink', ['shoulders', 'upper-back', 'arms']),
  quick('squat-deeper', 'Squat deeper', 'Ankles, calves, hips and glutes.', 'lilac', ['calves', 'hips', 'ankles', 'glutes']),
]

export const ROUTINE_BY_ID = Object.fromEntries(ROUTINES.map((r) => [r.id, r])) as Record<string, Routine>

/** Rough minutes: each hold (both sides when one-sided) plus a short rest. */
export function routineMinutes(r: Routine) {
  const secs = r.items.reduce((n, { id }) => {
    const s = STRETCH_BY_ID[id]
    return n + (s ? s.hold * (s.perSide ? 2 : 1) + 10 : 0)
  }, 0)
  return Math.max(1, Math.round(secs / 60))
}
