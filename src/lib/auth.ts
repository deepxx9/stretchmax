import { useSyncExternalStore } from 'react'

/**
 * Auth state, kept free of the Supabase SDK so the UI can read it without
 * pulling the SDK into the main bundle. `lib/cloud.ts` writes to it.
 */
export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; userId: string; email: string; username: string | null; syncing: boolean; syncError: string | null }

let state: AuthState = { status: 'loading' }
const listeners = new Set<() => void>()

export function getAuth() {
  return state
}

export function setAuth(next: AuthState) {
  state = next
  listeners.forEach((l) => l())
}

export function patchAuth(patch: Partial<Extract<AuthState, { status: 'signed-in' }>>) {
  if (state.status === 'signed-in') setAuth({ ...state, ...patch })
}

export function useAuth() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}

export function displayName(a: AuthState) {
  if (a.status !== 'signed-in') return 'Guest stretcher'
  return a.username ?? a.email.split('@')[0]
}

/** Lazy-load the cloud module (and Supabase SDK) only when needed. */
export const cloud = () => import('./cloud')
