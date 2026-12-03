import { useSyncExternalStore } from 'react'

/** Per-course commitment + which days are done (day index → ISO completion time). */
export interface Enrollment {
  courseId: string
  startedAt: string
  completed: Record<number, string>
}

type State = Record<string, Enrollment>

const KEY = 'stretchmax:courses:v1'
const EMPTY: State = {}
let cache: State | null = null
const listeners = new Set<() => void>()

/** Set by lib/cloud.ts to mirror changes to Supabase. */
export const courseHooks: { onChange?: (e: Enrollment | null, courseId: string) => void } = {}

function read(): State {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? (JSON.parse(raw) as State) : EMPTY
  } catch {
    cache = EMPTY
  }
  return cache
}

function write(next: State) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l())
}

export const courseStore = {
  all: read,
  get: (id: string) => read()[id] as Enrollment | undefined,
  enroll(courseId: string) {
    if (read()[courseId]) return
    const e: Enrollment = { courseId, startedAt: new Date().toISOString(), completed: {} }
    write({ ...read(), [courseId]: e })
    courseHooks.onChange?.(e, courseId)
  },
  leave(courseId: string) {
    const next = { ...read() }
    delete next[courseId]
    write(next)
    courseHooks.onChange?.(null, courseId)
  },
  completeDay(courseId: string, day: number) {
    const cur = read()[courseId] ?? { courseId, startedAt: new Date().toISOString(), completed: {} }
    const e: Enrollment = { ...cur, completed: { ...cur.completed, [day]: new Date().toISOString() } }
    write({ ...read(), [courseId]: e })
    courseHooks.onChange?.(e, courseId)
  },
  /** Replace everything (used by cloud sync). */
  replace(next: State) {
    write(next)
  },
  subscribe(cb: () => void) {
    listeners.add(cb)
    return () => listeners.delete(cb)
  },
}

export function useCourses() {
  return useSyncExternalStore(courseStore.subscribe, read, () => EMPTY)
}

/** First day not yet completed (0-based), capped at the last day. */
export function nextDay(e: Enrollment | undefined, total: number) {
  if (!e) return 0
  for (let d = 0; d < total; d++) if (!e.completed[d]) return d
  return total
}

export function doneToday(e: Enrollment | undefined) {
  if (!e) return false
  const today = new Date().toDateString()
  return Object.values(e.completed).some((iso) => new Date(iso).toDateString() === today)
}

export function doneCount(e: Enrollment | undefined) {
  return e ? Object.keys(e.completed).length : 0
}

/** Merge two enrollment maps: union of days, earliest start. */
export function mergeCourses(a: State, b: State): State {
  const out: State = { ...a }
  for (const [id, e] of Object.entries(b)) {
    const cur = out[id]
    out[id] = cur
      ? { courseId: id, startedAt: cur.startedAt < e.startedAt ? cur.startedAt : e.startedAt, completed: { ...e.completed, ...cur.completed } }
      : e
  }
  return out
}
