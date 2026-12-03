import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { hasPhotos, photos, type Stretch } from '../data/stretches'
import { MoveMap } from './MoveMap'

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

const FRAME_MS = [1600, 2600] // linger longer on the stretch itself

/**
 * Real-person demonstration: flips between the start position and the stretch.
 * Autoplays unless the user prefers reduced motion; always controllable.
 */
export function StretchDemo(props: { s: Stretch; controls?: boolean; eager?: boolean; onLoop?: () => void }) {
  if (!hasPhotos(props.s)) {
    return (
      <figure className="demo">
        <div className="demo-frame is-map">
          <MoveMap s={props.s} />
          <span className="demo-step tag is-toned tone-yellow">Target muscles</span>
        </div>
        {props.controls !== false ? <p className="demo-note">No photo for this drill yet. Follow the numbered steps; the highlighted muscles are what should be working.</p> : null}
      </figure>
    )
  }
  return <PhotoDemo {...props} />
}

function PhotoDemo({ s, controls = true, eager = false, onLoop }: { s: Stretch; controls?: boolean; eager?: boolean; onLoop?: () => void }) {
  const reduced = usePrefersReducedMotion()
  const [frame, setFrame] = useState<0 | 1>(0)
  const [playing, setPlaying] = useState(!reduced)
  const [a, b] = photos(s)

  useEffect(() => setPlaying(!reduced), [reduced])
  useEffect(() => setFrame(0), [s.id])

  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => {
      setFrame((f) => (f === 0 ? 1 : 0))
      if (frame === 1) onLoop?.()
    }, FRAME_MS[frame])
    return () => window.clearTimeout(t)
  }, [playing, frame, onLoop])

  return (
    <figure className="demo">
      <div className="demo-frame">
        <img src={a} alt={`${s.name}: starting position`} className={frame === 0 ? 'is-on' : ''} loading={eager ? 'eager' : 'lazy'} width={720} height={480} />
        <img src={b} alt={`${s.name}: ${s.kind === 'stretch' ? 'stretch' : 'end'} position`} className={frame === 1 ? 'is-on' : ''} loading={eager ? 'eager' : 'lazy'} width={720} height={480} aria-hidden={frame !== 1} />
        <span className="demo-step tag is-toned tone-yellow" aria-live="off">
          {frame === 0 ? '1 · Start' : s.kind === 'stretch' ? '2 · Stretch' : '2 · Finish'}
        </span>
      </div>
      {controls ? (
        <div className="demo-controls">
          <button type="button" className="btn btn-icon" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause demonstration' : 'Play demonstration'}>
            {playing ? <Pause size={18} aria-hidden="true" strokeWidth={2.5} /> : <Play size={18} aria-hidden="true" strokeWidth={2.5} />}
          </button>
          <div className="seg demo-seg" role="group" aria-label="Show position">
            <button type="button" aria-pressed={frame === 0} onClick={() => { setPlaying(false); setFrame(0) }}>
              Start
            </button>
            <button type="button" aria-pressed={frame === 1} onClick={() => { setPlaying(false); setFrame(1) }}>
              Stretch
            </button>
          </div>
          <div className="demo-progress" aria-hidden="true">
            <i className={frame === 0 ? 'on' : ''} />
            <i className={frame === 1 ? 'on' : ''} />
          </div>
        </div>
      ) : null}
    </figure>
  )
}
