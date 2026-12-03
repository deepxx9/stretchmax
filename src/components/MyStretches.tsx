import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Plus, Timer, Trash2 } from 'lucide-react'
import { REGIONS, REGION_BY_ID, type RegionId } from '../data/regions'
import { cloud, useAuth } from '../lib/auth'
import { useCustomMoves } from '../lib/customMoves'

/** Account-only: add your own stretches by name, time them, count them. */
export function MyStretches() {
  const auth = useAuth()
  const moves = useCustomMoves()
  const [name, setName] = useState('')
  const [region, setRegion] = useState<RegionId | ''>('')
  const [hold, setHold] = useState(30)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  if (auth.status !== 'signed-in') {
    return (
      <section className="my-stretches card is-locked" aria-labelledby="mine-h">
        <h2 id="mine-h">
          <Lock size={20} aria-hidden="true" strokeWidth={2.5} /> My stretches
        </h2>
        <p>Got a stretch your physio or coach gave you? Sign in to add your own by name. They get a timer and count toward your score.</p>
        <Link to="/me#account" className="btn btn-yellow">
          Sign in to add yours
        </Link>
      </section>
    )
  }

  const add = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setErr(null)
    try {
      await (await cloud()).addCustomMove(name, region || null, hold)
      setName('')
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Could not save.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="my-stretches card" aria-labelledby="mine-h">
      <h2 id="mine-h">My stretches</h2>
      {moves.length ? (
        <ul className="my-list">
          {moves.map((m) => (
            <li key={m.id}>
              <span className={`recent-swatch block-toned tone-${m.region ? REGION_BY_ID[m.region].tone : 'yellow'}`} aria-hidden="true" />
              <span className="my-name">
                <strong>{m.name}</strong>
                <small>
                  {m.region ? REGION_BY_ID[m.region].name : 'No zone'} · {m.hold}s
                </small>
              </span>
              <Link to={`/custom/${m.id}`} className="btn btn-primary" aria-label={`Time ${m.name}`}>
                <Timer size={18} aria-hidden="true" strokeWidth={2.5} /> Go
              </Link>
              <button
                type="button"
                className="btn btn-icon"
                aria-label={`Delete ${m.name}`}
                onClick={() => void cloud().then((c) => c.deleteCustomMove(m.id))}
              >
                <Trash2 size={18} aria-hidden="true" strokeWidth={2.5} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="my-empty">No custom stretches yet. Add one your physio or coach gave you.</p>
      )}
      <form className="my-form" onSubmit={add}>
        <label className="my-field my-field-name">
          <span>Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required placeholder="e.g. Physio’s doorway stretch" />
        </label>
        <label className="my-field">
          <span>Zone (optional)</span>
          <select value={region} onChange={(e) => setRegion(e.target.value as RegionId | '')}>
            <option value="">None</option>
            {REGIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <label className="my-field my-field-hold">
          <span>Hold (s)</span>
          <input type="number" min={5} max={600} step={5} value={hold} onChange={(e) => setHold(Number(e.target.value) || 30)} />
        </label>
        <button type="submit" className="btn" disabled={busy}>
          <Plus size={18} aria-hidden="true" strokeWidth={2.5} /> {busy ? 'Adding…' : 'Add'}
        </button>
      </form>
      {err ? (
        <p className="account-err" role="alert">
          {err}
        </p>
      ) : null}
    </section>
  )
}
