import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { hasPhotos, photos, type Stretch } from '../data/stretches'
import { MoveMap } from './MoveMap'
import { diagramSteps } from '../data/diagrams'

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
  const steps = hasPhotos(props.s) ? null : diagramSteps(props.s)
  if (steps) return <DiagramDemo {...props} frames={steps} />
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

const STEP_MS = 3200

/** Experimental mannequin diagrams: steps through one image per instruction. */
function DiagramDemo({ s, frames, controls = true, eager = false }: { s: Stretch; frames: string[]; controls?: boolean; eager?: boolean }) {
  const reduced = usePrefersReducedMotion()
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(!reduced && controls)
  const n = frames.length

  useEffect(() => setPlaying(!reduced && controls), [reduced, controls])
  useEffect(() => setI(0), [s.id])
  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setI((x) => (x + 1) % n), STEP_MS)
    return () => window.clearTimeout(t)
  }, [playing, i, n])

  const go = (d: number) => {
    setPlaying(false)
    setI((x) => (x + d + n) % n)
  }

  return (
    <figure className="demo">
      <div className="demo-frame">
        {frames.map((src, k) => (
          <img
            key={src}
            src={src}
            alt={k === i ? `${s.name}, step ${k + 1}: ${s.steps[k] ?? ''}` : ''}
            aria-hidden={k !== i}
            className={k === i ? 'is-on' : ''}
            loading={eager || k === 0 ? 'eager' : 'lazy'}
            width={720}
            height={480}
          />
        ))}
        <span className="demo-step tag is-toned tone-yellow" aria-live="off">
          Step {i + 1} of {n}
        </span>
        <span className="demo-exp tag">Experimental diagram</span>
      </div>
      {controls ? (
        <>
          <div className="demo-controls">
            <button type="button" className="btn btn-icon" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause steps' : 'Play steps'}>
              {playing ? <Pause size={18} aria-hidden="true" strokeWidth={2.5} /> : <Play size={18} aria-hidden="true" strokeWidth={2.5} />}
            </button>
            <button type="button" className="btn btn-icon" onClick={() => go(-1)} aria-label="Previous step">
              <ChevronLeft size={18} aria-hidden="true" strokeWidth={2.5} />
            </button>
            <button type="button" className="btn btn-icon" onClick={() => go(1)} aria-label="Next step">
              <ChevronRight size={18} aria-hidden="true" strokeWidth={2.5} />
            </button>
            <div className="demo-progress" aria-hidden="true">
              {frames.map((f, k) => (
                <i key={f} className={k === i ? 'on' : ''} />
              ))}
            </div>
          </div>
          <p className="demo-caption">
            <strong>Step {i + 1}.</strong> {s.steps[i]}
          </p>
        </>
      ) : null}
    </figure>
  )
}
