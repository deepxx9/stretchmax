import type { Stretch } from '../data/stretches'

/** Number of sets in a dose like "3 × 12 each side" (defaults to 1). */
export function setsIn(dose: string | null) {
  const m = dose?.match(/^(\d+)\s*×/)
  return m ? Math.min(10, Number(m[1])) : 1
}

/** "10 × 10s each leg" → 10 sets of a 10 s hold, on 2 sides (alternating). */
export function timedDose(dose: string | null) {
  const m = dose?.match(/(\d+)\s*[×x]\s*(\d+)\s*s\b/i)
  if (!m) return null
  return { sets: Math.min(10, Number(m[1])), secs: Number(m[2]), sides: /each (leg|side|arm|foot)/i.test(dose ?? '') ? 2 : 1 }
}


/** True when this move uses the hold timer (and so can auto-start hands-free). */
export const usesHoldTimer = (s: Pick<Stretch, 'dose'>) => !(s.dose && setsIn(s.dose) > 1)

/** A hold (or timed set) is in progress: running, paused or switching sides. */
export const isHolding = (h: { status: string } | null | undefined) => !!h && (h.status === 'running' || h.status === 'paused' || h.status === 'switch')
