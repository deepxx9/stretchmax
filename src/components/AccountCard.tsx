import { useState, type FormEvent } from 'react'
import { Check, Cloud, CloudOff, LogOut, Mail, RefreshCw } from 'lucide-react'
import { cloud, displayName, useAuth } from '../lib/auth'

export function AccountCard() {
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [nameMsg, setNameMsg] = useState<string | null>(null)

  const sendLink = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErr(null)
    try {
      // Don't leave the button stuck on "Sending…" if the network never answers.
      let timer = 0
      const timeout = new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('The sign-in server didn’t answer in 15 seconds. Check your connection and try again.')), 15000)
      })
      try {
        await Promise.race([(async () => (await cloud()).signInWithEmail(email.trim()))(), timeout])
      } finally {
        window.clearTimeout(timer)
      }
      setSent(true)
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Could not send the link. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const saveName = async (e: FormEvent) => {
    e.preventDefault()
    setNameMsg(null)
    try {
      await (await cloud()).setUsername(name.trim())
      setName('')
      setNameMsg('Saved!')
    } catch (x) {
      setNameMsg(x instanceof Error ? x.message : 'Could not save.')
    }
  }

  if (auth.status === 'loading') {
    return (
      <section className="card account-card block-toned tone-lilac" aria-label="Account">
        <p className="account-kicker">Account</p>
        <p>Checking sign-in…</p>
      </section>
    )
  }

  if (auth.status === 'signed-out') {
    return (
      <section id="account" className="card account-card block-toned tone-lilac" aria-labelledby="acct-h">
        <p className="account-kicker">
          <CloudOff size={16} aria-hidden="true" strokeWidth={2.5} /> Not signed in
        </p>
        <h2 id="acct-h">Sync across devices</h2>
        <p className="account-email">Right now your stretches live in this browser only. Sign in to keep them on every phone and computer.</p>
        {sent ? (
          <p className="account-sent" role="status">
            <Mail size={18} aria-hidden="true" strokeWidth={2.5} /> Check <strong>{email}</strong> and open the link <em>in this browser</em>. Your stretches here come with you.
          </p>
        ) : (
          <form className="account-form" onSubmit={sendLink}>
            <label htmlFor="acct-email">Email: we’ll send a sign-in link, no password</label>
            <div className="account-row">
              <input
                id="acct-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Sending…' : 'Send link'}
              </button>
            </div>
            {err ? (
              <p className="account-err" role="alert">
                {err}
              </p>
            ) : null}
          </form>
        )}
      </section>
    )
  }

  return (
    <section id="account" className="card account-card block-toned tone-mint" aria-labelledby="acct-h">
      <p className="account-kicker">
        {auth.syncError ? (
          <>
            <CloudOff size={16} aria-hidden="true" strokeWidth={2.5} /> Sync paused
          </>
        ) : auth.syncing ? (
          <>
            <RefreshCw size={16} aria-hidden="true" strokeWidth={2.5} /> Syncing…
          </>
        ) : (
          <>
            <Cloud size={16} aria-hidden="true" strokeWidth={2.5} /> Signed in · synced on all your devices
          </>
        )}
      </p>
      <h2 id="acct-h">{displayName(auth)}</h2>
      <p className="account-email">{auth.email}</p>
      <form className="account-form" onSubmit={saveName}>
        <label htmlFor="acct-name">{auth.username ? 'Change username' : 'Pick a username for the leaderboard'}</label>
        <div className="account-row">
          <input
            id="acct-name"
            required
            pattern="[A-Za-z0-9_]{3,20}"
            title="3–20 letters, numbers or underscores"
            placeholder={auth.username ?? 'stretchlord_99'}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn">
            <Check size={18} aria-hidden="true" strokeWidth={2.5} /> Save
          </button>
        </div>
        {nameMsg ? (
          <p className="account-err" role="status">
            {nameMsg}
          </p>
        ) : null}
      </form>
      <div className="account-actions">
        {auth.syncError ? (
          <button type="button" className="btn" onClick={() => void cloud().then((m) => m.resync())}>
            <RefreshCw size={18} aria-hidden="true" strokeWidth={2.5} /> Retry sync
          </button>
        ) : null}
        <button type="button" className="btn" onClick={() => void cloud().then((m) => m.signOut())}>
          <LogOut size={18} aria-hidden="true" strokeWidth={2.5} /> Sign out
        </button>
      </div>
    </section>
  )
}
