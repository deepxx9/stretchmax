import { useSyncExternalStore } from 'react'

/**
 * Activity log — every completed stretch hold.
 *
 * localStorage is always the fast local copy. When signed in, `lib/cloud.ts`
 * merges it with the user's Supabase rows and mirrors new writes via the
 * onAdd / onClear hooks, so the UI never needs to know about the network.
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
  /** Remove one entry (undo a mistaken log). */
  remove(id: string): void
  clear(): void
  /** Replace the whole log (used when syncing with the cloud). */
  replace(entries: ActivityEntry[]): void
  subscribe(cb: () => void): () => void
  /** Optional hooks so a sync layer can mirror writes. */
  onAdd?: (entry: ActivityEntry) => void
  onRemove?: (id: string) => void
  onClear?: () => void
}

const KEY = 'stretchmax:activity:v1'
const EMPTY: ActivityEntry[] = []

class LocalActivityStore implements ActivityStore {
  private cache: ActivityEntry[] | null = null
  private listeners = new Set<() => void>()
  onAdd?: (entry: ActivityEntry) => void
  onRemove?: (id: string) => void
  onClear?: () => void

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
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2, 12),
      at: new Date().toISOString(),
    }
    this.cache = [...this.all(), full]
    this.persist()
    this.onAdd?.(full)
    return full
  }

  remove(id: string) {
    this.cache = this.all().filter((e) => e.id !== id)
    this.persist()
    this.onRemove?.(id)
  }

  clear() {
    this.cache = EMPTY
    this.persist()
    this.onClear?.()
  }

  replace(entries: ActivityEntry[]) {
    this.cache = [...entries].sort((a, b) => a.at.localeCompare(b.at))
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
