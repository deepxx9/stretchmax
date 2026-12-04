import { useState } from 'react'
import { Minus, NotebookPen, Plus, Undo2 } from 'lucide-react'
import type { Stretch } from '../data/stretches'
import { activityStore } from '../lib/activity'
import { setsIn } from '../lib/dose'

const MAX = 10

/** Seconds one full round of this move is worth (both sides / all sets). */
export function roundSeconds(s: Pick<Stretch, 'hold' | 'perSide' | 'dose'>) {
  if (s.dose && setsIn(s.dose) > 1) return s.hold * setsIn(s.dose)
  return s.hold * (s.perSide ? 2 : 1)
}

/**
 * Log a move without running the timer: "I already did this, N times."
 * Each time is its own entry, so the profile's counts and score stay honest.
 */
export function QuickLog({ s, onLogged }: { s: Pick<Stretch, 'id' | 'name' | 'hold' | 'perSide' | 'dose'>; onLogged?: () => void }) {
  const [times, setTimes] = useState(1)
  const [last, setLast] = useState<{ ids: string[]; times: number } | null>(null)
  const secs = roundSeconds(s)

  const log = () => {
    const ids = Array.from({ length: times }, () => activityStore.add({ stretchId: s.id, seconds: secs }).id)
    setLast({ ids, times })
    setTimes(1)
    onLogged?.()
  }
  const undo = () => {
    last?.ids.forEach((id) => activityStore.remove(id))
    setLast(null)
  }

  return (
    <section className="quicklog card" aria-labelledby={`ql-${s.id}`}>
      <div className="quicklog-head">
        <NotebookPen size={20} aria-hidden="true" strokeWidth={2.5} />
        <div>
          <h2 id={`ql-${s.id}`} className="quicklog-title">
            Already did it?
          </h2>
          <p className="quicklog-sub">Log it without the timer.</p>
        </div>
      </div>
      <div className="quicklog-row">
        <div className="stepper" role="group" aria-label="How many times">
          <button type="button" className="btn btn-icon" onClick={() => setTimes((n) => Math.max(1, n - 1))} disabled={times <= 1} aria-label="One fewer time">
            <Minus size={18} aria-hidden="true" strokeWidth={2.5} />
          </button>
          <output className="stepper-value" aria-live="polite">
            {times}×
          </output>
          <button type="button" className="btn btn-icon" onClick={() => setTimes((n) => Math.min(MAX, n + 1))} disabled={times >= MAX} aria-label="One more time">
            <Plus size={18} aria-hidden="true" strokeWidth={2.5} />
          </button>
        </div>
        <button type="button" className="btn btn-primary quicklog-btn" onClick={log}>
          Log {times > 1 ? `${times} times` : 'it'}
        </button>
      </div>
      <p className="quicklog-msg" role="status" aria-live="polite">
        {last ? (
          <>
            Logged {s.name}
            {last.times > 1 ? ` × ${last.times}` : ''}.{' '}
            <button type="button" className="link-btn" onClick={undo}>
              <Undo2 size={14} aria-hidden="true" strokeWidth={2.5} /> Undo
            </button>
          </>
        ) : (
          <>Each time counts as one full round{s.perSide ? ' (both sides)' : ''} toward your Stretch Score.</>
        )}
      </p>
    </section>
  )
}
