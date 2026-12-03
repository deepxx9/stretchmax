import { createClient, type Session } from '@supabase/supabase-js'
import { activityStore, type ActivityEntry } from './activity'
import { getAuth, patchAuth, setAuth } from './auth'

// The anon key is designed to be public: Row Level Security (supabase/schema.sql)
// is what restricts each user to their own rows.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://wcaaafvzscepenjbdeqz.supabase.co'
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndjYWFhZnZ6c2NlcGVuamJkZXF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyODMzMzAsImV4cCI6MjExMTg1OTMzMH0.e1vboBl6W-IIKChaX0sLmRtbIOEK84Vzu-tTK_GwsEw'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

type HoldRow = { id: string; stretch_id: string; seconds: number; at: string }

const toRow = (e: ActivityEntry) => ({ id: e.id, stretch_id: e.stretchId, seconds: Math.max(1, Math.round(e.seconds)), at: e.at })
const fromRow = (r: HoldRow): ActivityEntry => ({ id: r.id, stretchId: r.stretch_id, seconds: r.seconds, at: r.at })

let currentUser: string | null = null
let started = false

/** Merge local + cloud holds, upload anything the cloud is missing. */
async function syncAll() {
  patchAuth({ syncing: true, syncError: null })
  try {
    const { data, error } = await supabase.from('holds').select('id, stretch_id, seconds, at').order('at').limit(5000)
    if (error) throw error
    const remote = (data as HoldRow[]).map(fromRow)
    const remoteIds = new Set(remote.map((e) => e.id))
    const missing = activityStore.all().filter((e) => !remoteIds.has(e.id))
    if (missing.length) {
      const { error: upErr } = await supabase.from('holds').upsert(missing.map(toRow), { onConflict: 'user_id,id', ignoreDuplicates: true })
      if (upErr) throw upErr
    }
    activityStore.replace([...remote, ...missing])
    patchAuth({ syncing: false })
  } catch (e) {
    patchAuth({ syncing: false, syncError: e instanceof Error ? e.message : 'Sync failed' })
  }
}

async function loadProfile() {
  const { data } = await supabase.from('profiles').select('username').maybeSingle()
  patchAuth({ username: (data?.username as string | null) ?? null })
}

function applySession(session: Session | null) {
  const user = session?.user
  if (!user) {
    if (currentUser) activityStore.replace([]) // signed out: don't leave someone's log on a shared device
    currentUser = null
    setAuth({ status: 'signed-out' })
    return
  }
  if (user.id === currentUser) return
  currentUser = user.id
  setAuth({ status: 'signed-in', userId: user.id, email: user.email ?? '', username: null, syncing: true, syncError: null })
  // Defer out of the auth callback (Supabase recommends not awaiting inside it).
  setTimeout(() => {
    void loadProfile()
    void syncAll()
  }, 0)
}

export function start() {
  if (started) return
  started = true
  activityStore.onAdd = (entry) => {
    if (!currentUser) return
    void supabase
      .from('holds')
      .insert(toRow(entry))
      .then(({ error }) => {
        // Not fatal: the next syncAll() uploads anything that failed here.
        if (error) patchAuth({ syncError: error.message })
      })
  }
  activityStore.onClear = () => {
    if (currentUser) void supabase.from('holds').delete().eq('user_id', currentUser)
  }
  supabase.auth.onAuthStateChange((_event, session) => applySession(session))
}

export async function signInWithEmail(email: string) {
  const redirect = `${window.location.origin}${import.meta.env.BASE_URL}me`
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect, shouldCreateUser: true } })
  if (error) throw error
}

export async function signOut() {
  await supabase.auth.signOut()
}

export async function setUsername(username: string) {
  const a = getAuth()
  if (a.status !== 'signed-in') throw new Error('Not signed in')
  const { error } = await supabase.from('profiles').update({ username }).eq('id', a.userId)
  if (error) {
    if (error.code === '23505') throw new Error('That username is taken.')
    if (error.code === '23514') throw new Error('3–20 letters, numbers or underscores.')
    throw error
  }
  patchAuth({ username })
}

export const resync = syncAll
