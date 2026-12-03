import manifest from './diagrams.json'
import type { Stretch } from './stretches'

/**
 * Step-by-step mannequin diagrams, rendered offline from tools/poses.ts by
 * scripts/render_diagrams.cjs. One image per step, in step order.
 */
const COUNTS = manifest as Record<string, number>

export function diagramSteps(s: Pick<Stretch, 'id'>): string[] | null {
  const n = COUNTS[s.id]
  if (!n) return null
  const base = `${import.meta.env.BASE_URL}diagrams/${s.id}/`
  return Array.from({ length: n }, (_, i) => `${base}${i}.webp`)
}

const q = (name: string) => encodeURIComponent(`${name} how to`)
export const youtubeSearch = (name: string) => `https://www.youtube.com/results?search_query=${q(name)}`
export const googleSearch = (name: string) => `https://www.google.com/search?q=${q(name)}`
