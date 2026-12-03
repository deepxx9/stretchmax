import { useSyncExternalStore } from 'react'
import type { RegionId } from '../data/regions'
import { STRETCH_BY_ID, type Stretch } from '../data/stretches'

/** A user's own stretch: just a name (plus optional zone + hold). Account-only. */
export interface CustomMove {
  id: string
  name: string
  region: RegionId | null
  hold: number
}

export const CUSTOM_PREFIX = 'custom:'
const KEY = 'stretchmax:custom:v1'
const EMPTY: CustomMove[] = []
let cache: CustomMove[] | null = null
const listeners = new Set<() => void>()

function read(): CustomMove[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? (JSON.parse(raw) as CustomMove[]) : EMPTY
  } catch {
    cache = EMPTY
  }
  return cache
}

export const customStore = {
  all: read,
  replace(next: CustomMove[]) {
    cache = next
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l())
  },
  subscribe(cb: () => void) {
    listeners.add(cb)
    return () => listeners.delete(cb)
  },
}

export function useCustomMoves() {
  return useSyncExternalStore(customStore.subscribe, read, () => EMPTY)
}

/** Look up any move by the id stored in the activity log (library or custom). */
export function lookupMove(id: string): { name: string; regions: RegionId[]; secondary: RegionId[]; stretch?: Stretch } | null {
  const s = STRETCH_BY_ID[id]
  if (s) return { name: s.name, regions: s.regions, secondary: s.secondary, stretch: s }
  if (id.startsWith(CUSTOM_PREFIX)) {
    const c = read().find((m) => m.id === id.slice(CUSTOM_PREFIX.length))
    if (c) return { name: c.name, regions: c.region ? [c.region] : [], secondary: [] }
    return { name: 'Custom stretch', regions: [], secondary: [] }
  }
  return null
}
