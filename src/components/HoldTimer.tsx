import { useEffect, useRef, useState } from 'react'
import { Check, Pause, Play, RotateCcw } from 'lucide-react'
import type { Stretch } from '../data/stretches'
import { activityStore } from '../lib/activity'
import { cues, unlockAudio, useWakeLock } from '../lib/cues'

export type HoldStatus = 'idle' | 'running' | 'paused' | 'switch' | 'done'
type Status = HoldStatus
/** What the page needs to know about a running hold (to pin the demo, etc.). */
export interface HoldInfo {
  status: HoldStatus
  left: number
  side: number
  sides: number
}

const SEGMENTS = 12

export function HoldTimer({
  stretch,
  onDone,
  onStatus,
  autoStart = false,
  title = 'Hold timer',
}: {
  stretch: Pick<Stretch, 'id' | 'name' | 'hold' | 'perSide'>
  onDone?: () => void
  onStatus?: (info: HoldInfo) => void
  /** start counting as soon as it mounts (hands-free sessions) */
  autoStart?: boolean
  title?: string
}) {
  const sides = stretch.perSide ? 2 : 1
  const [side, setSide] = useState(1)
  const [left, setLeft] = useState(stretch.hold)
  const [status, setStatus] = useState<Status>(autoStart ? 'running' : 'idle')
  const [message, setMessage] = useState(autoStart ? 'Started automatically. Pause any time.' : '')
  const held = useRef(0)

  useWakeLock(status === 'running' || status === 'switch')

  useEffect(() => {
    onStatus?.({ status, left, side, sides })
  }, [onStatus, status, left, side, sides])

  // 3-2-1 beeps
  useEffect(() => {
    if (status === 'running' && left > 0 && left <= 3) cues.tick()
  }, [status, left])

  useEffect(() => {
    if (status !== 'running') return
    const t = window.setInterval(() => {
      held.current += 1
      setLeft((l) => Math.max(0, l - 1))
    }, 1000)
    return () => window.clearInterval(t)
  }, [status])

  // a side finished
  useEffect(() => {
    if (status !== 'running' || left > 0) return
    if (side < sides) {
      setStatus('switch')
      setMessage('Switch sides! Side 2 starts in 3 seconds.')
      cues.switchSides()
    } else {
      finish()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, status])

  // auto-start the next side after a short break
  useEffect(() => {
    if (status !== 'switch') return
    const t = window.setTimeout(() => {
      setSide((s) => s + 1)
      setLeft(stretch.hold)
      setStatus('running')
      setMessage('Side 2 — go.')
    }, 3000)
    return () => window.clearTimeout(t)
  }, [status, stretch.hold])

  function finish() {
    const seconds = Math.max(held.current, 5)
    activityStore.add({ stretchId: stretch.id, seconds })
    setStatus('done')
    setMessage(`Logged ${seconds}s of ${stretch.name}. Nice work.`)
    cues.done()
    onDone?.()
  }

  const reset = () => {
    setSide(1)
    setLeft(stretch.hold)
    setStatus('idle')
    setMessage('')
    held.current = 0
  }

  const progress = 1 - left / stretch.hold
  const filled = Math.round(progress * SEGMENTS)
  const mm = Math.floor(left / 60)
  const ss = String(left % 60).padStart(2, '0')

  return (
    <section className="timer card" aria-labelledby="timer-h">
      <div className="timer-top">
        <h2 id="timer-h" className="timer-title">
          {title}
        </h2>
        {sides > 1 ? (
          <span className="tag is-toned tone-yellow">
            Side {side}/{sides}
          </span>
        ) : null}
      </div>

      <div className={`timer-readout is-${status}`} aria-hidden="true">
        {status === 'done' ? (
          <Check size={56} strokeWidth={3} />
        ) : status === 'switch' ? (
          <span className="timer-switch">SWITCH</span>
        ) : (
          <>
            {mm}:{ss}
          </>
        )}
      </div>
      <span className="sr-only" role="timer" aria-live="off">
        {left} {left === 1 ? 'second' : 'seconds'} left
      </span>

      <div className="timer-bar" aria-hidden="true">
        {Array.from({ length: SEGMENTS }).map((_, i) => (
          <i key={i} className={i < filled || status === 'done' ? 'on' : ''} />
        ))}
      </div>

      <div className="timer-actions">
        {status === 'running' ? (
          <button type="button" className="btn btn-yellow btn-lg" onClick={() => setStatus('paused')}>
            <Pause size={20} aria-hidden="true" strokeWidth={2.5} /> Pause
          </button>
        ) : status === 'done' ? (
          <button type="button" className="btn btn-mint btn-lg" onClick={reset}>
            <RotateCcw size={20} aria-hidden="true" strokeWidth={2.5} /> Go again
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => {
              unlockAudio()
              setStatus('running')
            }}
            disabled={status === 'switch'}
          >
            <Play size={20} aria-hidden="true" strokeWidth={2.5} /> {status === 'paused' ? 'Resume' : 'Start hold'}
          </button>
        )}
        {status !== 'idle' && status !== 'done' ? (
          <button type="button" className="btn btn-icon" onClick={reset} aria-label="Reset timer">
            <RotateCcw size={20} aria-hidden="true" strokeWidth={2.5} />
          </button>
        ) : null}
      </div>

      <p className="timer-msg" role="status" aria-live="polite">
        {message || (status === 'idle' ? `${stretch.hold}s${sides > 1 ? ' per side' : ''} · counts toward your Stretch Score` : '')}
      </p>
    </section>
  )
}
