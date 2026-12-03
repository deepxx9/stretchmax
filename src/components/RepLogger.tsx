import { useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import type { Stretch } from '../data/stretches'
import { activityStore } from '../lib/activity'
import { HoldTimer } from './HoldTimer'

/** Number of sets in a dose like "3 × 12 each side" (defaults to 1). */
export function setsIn(dose: string | null) {
  const m = dose?.match(/^(\d+)\s*×/)
  return m ? Math.min(10, Number(m[1])) : 1
}

/** For rep-based exercises: tick off sets, log once all are done. */
export function RepLogger({ s, onDone }: { s: Stretch; onDone?: () => void }) {
  const total = setsIn(s.dose)
  const [done, setDone] = useState(0)
  const finished = done >= total

  const tick = () => {
    const next = done + 1
    setDone(next)
    if (next >= total) {
      activityStore.add({ stretchId: s.id, seconds: s.hold * total })
      navigator.vibrate?.([80, 60, 80])
      onDone?.()
    } else navigator.vibrate?.(60)
  }

  return (
    <section className="timer card" aria-labelledby="reps-h">
      <div className="timer-top">
        <h2 id="reps-h" className="timer-title">
          Sets
        </h2>
        {s.perSide ? <span className="tag is-toned tone-yellow">Each side</span> : null}
      </div>
      <div className={`timer-readout rep-readout ${finished ? 'is-done' : ''}`} aria-hidden="true">
        {finished ? <Check size={56} strokeWidth={3} /> : s.dose}
      </div>
      <div className="timer-bar rep-bar" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <i key={i} className={i < done ? 'on' : ''} />
        ))}
      </div>
      <div className="timer-actions">
        {finished ? (
          <button type="button" className="btn btn-mint btn-lg" onClick={() => setDone(0)}>
            <RotateCcw size={20} aria-hidden="true" strokeWidth={2.5} /> Go again
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-lg" onClick={tick}>
            <Check size={20} aria-hidden="true" strokeWidth={2.5} /> {total > 1 ? `Set ${done + 1} of ${total} done` : 'Done'}
          </button>
        )}
      </div>
      <p className="timer-msg" role="status" aria-live="polite">
        {finished ? `Logged ${s.name}. Strong work.` : 'Tick each set as you finish it. Counts toward your Stretch Score.'}
      </p>
    </section>
  )
}

/** Picks the right tracker for a move. */
export function MoveTracker({ s, onDone }: { s: Stretch; onDone?: () => void }) {
  if (s.dose && setsIn(s.dose) > 1) return <RepLogger s={s} onDone={onDone} />
  return <HoldTimer stretch={s} onDone={onDone} title={s.kind === 'exercise' ? 'Timer' : 'Hold timer'} />
}
