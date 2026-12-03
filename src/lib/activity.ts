import { useSyncExternalStore } from 'react'

/**
 * Activity log — every completed stretch hold.
 *
 * Today this lives in localStorage. It's deliberately behind a tiny store
 * interface so that when accounts land, `LocalActivityStore` can be swapped for
 * a remote implementation (same shape) without touching any UI.
 */
export interface ActivityEntry {
  id: string
  stretchId: string
  /** ISO timestamp */
  at: string
  /** seconds actually held */
  seconds: number
}

export interface ActivityStore {
  all(): ActivityEntry[]
  add(entry: Omit<ActivityEntry, 'id' | 'at'>): ActivityEntry
  clear(): void
  subscribe(cb: () => void): () => void
}

const KEY = 'stretchmax:activity:v1'
const EMPTY: ActivityEntry[] = []

class LocalActivityStore implements ActivityStore {
  private cache: ActivityEntry[] | null = null
  private listeners = new Set<() => void>()

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === KEY) {
          this.cache = null
          this.emit()
        }
      })
    }
  }

  all(): ActivityEntry[] {
    if (this.cache) return this.cache
    try {
      const raw = localStorage.getItem(KEY)
      const parsed = raw ? (JSON.parse(raw) as ActivityEntry[]) : EMPTY
      this.cache = Array.isArray(parsed) ? parsed : EMPTY
    } catch {
      this.cache = EMPTY
    }
    return this.cache
  }

  add(entry: Omit<ActivityEntry, 'id' | 'at'>): ActivityEntry {
    const full: ActivityEntry = {
      ...entry,
      id: Math.random().toString(36).slice(2, 10),
      at: new Date().toISOString(),
    }
    this.cache = [...this.all(), full]
    this.persist()
    return full
  }

  clear() {
    this.cache = EMPTY
    this.persist()
  }

  subscribe(cb: () => void) {
    this.listeners.add(cb)
    return () => this.listeners.delete(cb)
  }

  private persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.cache))
    } catch {
      /* storage unavailable (private mode) — keep in memory */
    }
    this.emit()
  }

  private emit() {
    this.listeners.forEach((l) => l())
  }
}

export const activityStore: ActivityStore = new LocalActivityStore()

export function useActivity() {
  return useSyncExternalStore(
    (cb) => activityStore.subscribe(cb),
    () => activityStore.all(),
    () => EMPTY,
  )
}
