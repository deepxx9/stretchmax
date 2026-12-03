import { REGIONS, type RegionId } from '../data/regions'
import { STRETCHES } from '../data/stretches'

/** Number of stretches that target each region (primary or secondary). */
export function regionCounts(): Record<RegionId, number> {
  const out = Object.fromEntries(REGIONS.map((r) => [r.id, 0])) as Record<RegionId, number>
  for (const s of STRETCHES) if (s.kind === "stretch") for (const r of new Set([...s.regions, ...s.secondary])) out[r]++
  return out
}
