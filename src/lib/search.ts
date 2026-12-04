import { REGIONS, REGION_BY_ID, type RegionId } from '../data/regions'
import type { Stretch } from '../data/stretches'

/** Words that describe the feeling, not the body part: "sore neck" means "neck". */
const FILLERS = new Set(['sore', 'pain', 'painful', 'tight', 'tightness', 'stiff', 'stiffness', 'ache', 'aches', 'aching', 'achy', 'hurts', 'hurting', 'my', 'for', 'the', 'a', 'an', 'and', 'in', 'of', 'to', 'stretch', 'stretches', 'stretching', 'exercise', 'exercises'])

/** Everyday words → a region id. */
const REGION_WORDS: Record<string, RegionId> = {
  neck: 'neck', traps: 'neck', trap: 'neck', trapezius: 'neck',
  shoulder: 'shoulders', shoulders: 'shoulders', delts: 'shoulders', deltoid: 'shoulders', deltoids: 'shoulders',
  chest: 'chest', pecs: 'chest', pec: 'chest', pectorals: 'chest',
  lats: 'upper-back', lat: 'upper-back', 'upper-back': 'upper-back', rhomboids: 'upper-back',
  arm: 'arms', arms: 'arms', biceps: 'arms', bicep: 'arms', triceps: 'arms', tricep: 'arms',
  wrist: 'wrists', wrists: 'wrists', forearm: 'wrists', forearms: 'wrists',
  core: 'core', abs: 'core', obliques: 'core', stomach: 'core',
  'lower-back': 'lower-back',
  hip: 'hips', hips: 'hips', groin: 'hips', adductors: 'hips', 'hip-flexor': 'hips',
  glute: 'glutes', glutes: 'glutes', butt: 'glutes', bum: 'glutes', piriformis: 'glutes',
  quad: 'quads', quads: 'quads', thigh: 'quads', thighs: 'quads',
  hamstring: 'hamstrings', hamstrings: 'hamstrings', hammies: 'hamstrings',
  calf: 'calves', calves: 'calves',
  ankle: 'ankles', ankles: 'ankles', foot: 'ankles', feet: 'ankles', shin: 'ankles', shins: 'ankles',
}

/** Split a query into meaningful tokens (fillers dropped, two-word body parts kept together). */
export function queryTokens(q: string): string[] {
  const t = q
    .toLowerCase()
    .replace(/lower\s+back/g, 'lower-back')
    .replace(/upper\s+back/g, 'upper-back')
    .replace(/hip\s+flexors?/g, 'hip-flexor')
    .replace(/[^a-z0-9-\s]/g, ' ')
  return t.split(/\s+/).filter((w) => w && !FILLERS.has(w))
}

/**
 * Relevance of a move for a query: OR across tokens, with name and region
 * matches ranked above muscles, and step text last. 0 = no match.
 */
export function searchScore(s: Stretch, tokens: string[]): number {
  if (!tokens.length) return 1
  const name = s.name.toLowerCase()
  const muscles = [...s.muscles, ...s.secondaryMuscles].join(' ').toLowerCase()
  const steps = s.steps.join(' ').toLowerCase()
  let score = 0
  for (const tok of tokens) {
    const word = tok.replace(/-/g, ' ')
    const region = REGION_WORDS[tok] ?? REGIONS.find((r) => r.name.toLowerCase() === word)?.id
    if (name.includes(word)) score += 6
    if (region) {
      if (s.regions[0] === region) score += 6
      else if (s.regions.includes(region)) score += 4
      else if (s.secondary.includes(region)) score += 2
    } else if (s.regions.some((r) => REGION_BY_ID[r].name.toLowerCase().includes(word))) score += 4
    if (muscles.includes(word)) score += 3
    if (word.length > 2 && steps.includes(word)) score += 1
  }
  return score
}
