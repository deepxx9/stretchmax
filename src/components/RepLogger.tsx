import { useEffect, useRef, useState } from 'react'
import { Check, Pause, Play, RotateCcw } from 'lucide-react'
import type { Stretch } from '../data/stretches'
import { activityStore } from '../lib/activity'
import { cues, unlockAudio, useWakeLock } from '../lib/cues'
import { HoldTimer, type HoldInfo } from './HoldTimer'
import { QuickLog } from './QuickLog'
import { setsIn, timedDose } from '../lib/dose'

const REST_S = 5

/** For rep-based exercises: tick off sets, log once all are done. Timed sets count themselves down. */
export function RepLogger({ s, onDone, onStatus }: { s: Stretch; onDone?: () => void; onStatus?: (info: HoldInfo) => void }) {
  const timed = timedDose(s.dose)
  const total = timed ? timed.sets * timed.sides : setsIn(s.dose)
  const [done, setDone] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'hold' | 'rest' | 'paused'>('idle')
  const [resume, setResume] = useState<'hold' | 'rest'>('hold')
  const [left, setLeft] = useState(timed?.secs ?? 0)
  const finished = done >= total
  const counting = phase === 'hold' || phase === 'rest'

  useWakeLock(counting)

  useEffect(() => {
    onStatus?.({ status: finished ? 'done' : counting ? 'running' : phase === 'paused' ? 'paused' : 'idle', left, side: 1, sides: 1 })
  }, [onStatus, finished, counting, phase, left])

  const complete = (next: number) => {
    setDone(next)
    if (next >= total) {
      activityStore.add({ stretchId: s.id, seconds: s.hold * Math.max(1, setsIn(s.dose)) })
      cues.done()
      onDone?.()
      return true
    }
    cues.set()
    return false
  }

  // Timed sets count themselves down: hold → rest → next hold. The logic lives in the
  // interval callback (reading the latest values through a ref), not in an effect body.
  const live = useRef({ phase, left, done })
  useEffect(() => {
    live.current = { phase, left, done }
  })
  useEffect(() => {
    if (!counting || !timed) return
    const t = window.setInterval(() => {
      const { phase: ph, left: l, done: d } = live.current
      const nl = l - 1
      if (nl > 0) {
        if (ph === 'hold' && nl <= 3) cues.tick()
        live.current = { phase: ph, left: nl, done: d }
        setLeft(nl)
        return
      }
      // keep the ref in step synchronously, so back-to-back ticks never read stale values
      const go = (p: typeof ph, nextLeft: number, nd: number) => {
        live.current = { phase: p, left: nextLeft, done: nd }
        setPhase(p)
        setLeft(nextLeft)
      }
      if (ph === 'hold') {
        if (complete(d + 1)) go('idle', timed.secs, d + 1)
        else go('rest', REST_S, d + 1)
      } else {
        cues.rest()
        go('hold', timed.secs, d)
      }
    }, 1000)
    return () => window.clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [counting, timed?.secs])

  const start = () => {
    unlockAudio()
    setPhase('hold')
    setLeft(timed?.secs ?? 0)
  }
  const reset = () => {
    setDone(0)
    setPhase('idle')
    setLeft(timed?.secs ?? 0)
  }

  const side = timed && timed.sides > 1 ? (done % 2) + 1 : 0
  const sideWord = /each (leg|foot)/i.test(s.dose ?? '') ? 'Leg' : /each arm/i.test(s.dose ?? '') ? 'Arm' : 'Side'
  const setLabel = `Set ${Math.min(done + 1, total)} of ${total}`

  return (
    <section className="timer card" aria-labelledby="reps-h">
      <div className="timer-top">
        <h2 id="reps-h" className="timer-title">
          {timed ? 'Timed sets' : 'Sets'}
        </h2>
        {side ? (
          <span className="tag is-toned tone-yellow">
            {sideWord} {side}/2
          </span>
        ) : s.perSide ? (
          <span className="tag is-toned tone-yellow">Each side</span>
        ) : null}
      </div>
      <div className={`timer-readout rep-readout ${finished ? 'is-done' : ''}`} aria-hidden="true">
        {finished ? (
          <Check size={56} strokeWidth={3} />
        ) : timed && phase !== 'idle' ? (
          phase === 'rest' || (phase === 'paused' && resume === 'rest') ? (
            <span className="rep-rest">Rest {left}</span>
          ) : (
            <>0:{String(left).padStart(2, '0')}</>
          )
        ) : (
          s.dose
        )}
      </div>
      <span className="sr-only" role="timer" aria-live="off">
        {timed && counting ? `${left} ${left === 1 ? 'second' : 'seconds'} left` : ''}
      </span>
      <div className="timer-bar rep-bar" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <i key={i} className={i < done ? 'on' : ''} />
        ))}
      </div>
      <div className="timer-actions">
        {finished ? (
          <button type="button" className="btn btn-mint btn-lg" onClick={reset}>
            <RotateCcw size={20} aria-hidden="true" strokeWidth={2.5} /> Go again
          </button>
        ) : timed ? (
          <>
            {counting ? (
              <button
                type="button"
                className="btn btn-yellow btn-lg"
                onClick={() => {
                  setResume(phase === 'rest' ? 'rest' : 'hold')
                  setPhase('paused')
                }}
              >
                <Pause size={20} aria-hidden="true" strokeWidth={2.5} /> Pause
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-lg" onClick={phase === 'paused' ? () => setPhase(resume) : start}>
                <Play size={20} aria-hidden="true" strokeWidth={2.5} /> {phase === 'paused' ? 'Resume' : done ? `Start set ${done + 1}` : 'Start sets'}
              </button>
            )}
            {phase !== 'idle' || done ? (
              <button type="button" className="btn btn-icon" onClick={reset} aria-label="Reset sets">
                <RotateCcw size={20} aria-hidden="true" strokeWidth={2.5} />
              </button>
            ) : null}
          </>
        ) : (
          <button type="button" className="btn btn-primary btn-lg" onClick={() => complete(done + 1)}>
            <Check size={20} aria-hidden="true" strokeWidth={2.5} /> {total > 1 ? `Set ${done + 1} of ${total} done` : 'Done'}
          </button>
        )}
      </div>
      <p className="timer-msg" role="status" aria-live="polite">
        {finished
          ? `Logged ${s.name}. Strong work.`
          : timed
            ? phase === 'idle'
              ? `${timed.sets} × ${timed.secs}s${timed.sides > 1 ? ` each ${sideWord.toLowerCase()} (alternating)` : ''}, ${REST_S}s rest between sets. Counts itself down.`
              : phase === 'rest'
                ? `Rest. Next: ${setLabel.toLowerCase()}${side ? `, switch to ${sideWord.toLowerCase()} ${side}` : ''}.`
                : `${setLabel}${side ? ` · ${sideWord.toLowerCase()} ${side}` : ''}: hold it.`
            : 'Tap when each set is done. Counts toward your Stretch Score.'}
      </p>
    </section>
  )
}

/** Picks the right tracker for a move, plus a quick "already did it" log. */
export function MoveTracker({ s, onDone, onStatus, autoStart }: { s: Stretch; onDone?: () => void; onStatus?: (info: HoldInfo) => void; autoStart?: boolean }) {
  // Bumped after a quick log in a session, so a running timer can't log the same move twice.
  const [round, setRound] = useState(0)
  const auto = autoStart && round === 0
  const tracker =
    s.dose && setsIn(s.dose) > 1 ? (
      <RepLogger key={round} s={s} onDone={onDone} onStatus={onStatus} />
    ) : (
      <HoldTimer key={round} stretch={s} onDone={onDone} onStatus={onStatus} autoStart={auto} title={s.kind === 'exercise' ? 'Timer' : 'Hold timer'} />
    )
  return (
    <div className="move-tracker">
      {tracker}
      <QuickLog
        s={s}
        onLogged={
          onDone
            ? () => {
                setRound((r) => r + 1)
                onDone()
              }
            : undefined
        }
      />
    </div>
  )
}
