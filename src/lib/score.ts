import { REGIONS, type RegionId } from '../data/regions'
import { STRETCH_BY_ID } from '../data/stretches'
import type { ActivityEntry } from './activity'

const DAY = 86_400_000
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

export interface Stats {
  sessions: number
  minutes: number
  uniqueStretches: number
  streak: number
  regionSeconds: Record<RegionId, number>
  /** 0–100: how evenly your last 30 days cover all 15 body regions */
  diversity: number
  /** 0–1000 composite rating */
  score: number
  rank: { name: string; next: number | null; min: number }
}

export const RANKS = [
  { name: 'Stiff Plank', min: 0 },
  { name: 'Loose Noodle', min: 100 },
  { name: 'Bendy Block', min: 250 },
  { name: 'Mobility Machine', min: 450 },
  { name: 'Rubber Legend', min: 700 },
  { name: 'Stretch MAX', min: 900 },
]

export function computeStats(log: ActivityEntry[], now = new Date()): Stats {
  const regionSeconds = Object.fromEntries(REGIONS.map((r) => [r.id, 0])) as Record<RegionId, number>
  const recent = log.filter((e) => now.getTime() - new Date(e.at).getTime() < 30 * DAY)

  for (const e of recent) {
    const s = STRETCH_BY_ID[e.stretchId]
    if (!s) continue
    s.regions.forEach((r) => (regionSeconds[r] += e.seconds))
    s.secondary.forEach((r) => (regionSeconds[r] += e.seconds * 0.4))
  }

  // Diversity = coverage × evenness (normalised Shannon entropy across regions)
  const values = Object.values(regionSeconds)
  const total = values.reduce((a, b) => a + b, 0)
  let diversity = 0
  if (total > 0) {
    const covered = values.filter((v) => v > 0).length
    const entropy = values.reduce((h, v) => (v > 0 ? h - (v / total) * Math.log(v / total) : h), 0)
    const evenness = entropy / Math.log(REGIONS.length)
    diversity = Math.round(((covered / REGIONS.length) * 0.5 + evenness * 0.5) * 100)
  }

  // Streak: consecutive days (ending today or yesterday) with ≥1 entry
  const days = new Set(log.map((e) => dayKey(new Date(e.at))))
  let streak = 0
  const cursor = new Date(now)
  if (!days.has(dayKey(cursor))) cursor.setTime(cursor.getTime() - DAY)
  while (days.has(dayKey(cursor))) {
    streak++
    cursor.setTime(cursor.getTime() - DAY)
  }

  const minutes = Math.round(log.reduce((a, e) => a + e.seconds, 0) / 60)
  const uniqueStretches = new Set(log.map((e) => e.stretchId)).size

  // Composite: volume (log-scaled) + diversity + consistency
  const volume = Math.min(1, Math.log10(1 + recent.reduce((a, e) => a + e.seconds, 0) / 60) / Math.log10(1 + 300))
  const consistency = Math.min(1, streak / 14)
  const score = Math.round(volume * 400 + (diversity / 100) * 400 + consistency * 200)

  const idx = RANKS.reduce((acc, r, i) => (score >= r.min ? i : acc), 0)
  const rank = { name: RANKS[idx].name, min: RANKS[idx].min, next: RANKS[idx + 1]?.min ?? null }

  return { sessions: log.length, minutes, uniqueStretches, streak, regionSeconds, diversity, score, rank }
}
