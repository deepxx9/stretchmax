import { useEffect, useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowLeftRight, ChevronLeft, ChevronRight, Columns2, Hand, ListOrdered, Pause, Play, Repeat, RotateCw } from 'lucide-react'
import { hasPhotos, isSinglePhoto, photoMode, photos, type Stretch } from '../data/stretches'
import type { HoldInfo } from './HoldTimer'
import { MoveMap } from './MoveMap'
import { demoFrames, useWalkthrough, type DemoFrame, type Walkthrough } from '../lib/walkthrough'
import { dwellMs, type StepRole } from '../lib/stepFrames'
import { useAutoplay } from '../lib/settings'

type DemoProps = {
  s: Stretch
  /** false = lightweight card/hero version: no controls, no captions */
  controls?: boolean
  eager?: boolean
  onLoop?: () => void
  /** Shared walkthrough state, when a step list elsewhere on the page stays in sync. */
  walk?: Walkthrough
  frames?: DemoFrame[] | null
  /** live hold-timer state: pins the demo to the stretch photo while holding */
  hold?: HoldInfo | null
}

/**
 * Guided, step-by-step demonstration. Every written step gets a picture
 * (real start/end photos, or mannequin diagrams), a caption and controls.
 */
export function StretchDemo(props: DemoProps) {
  const { s, controls = true } = props
  if (!controls && hasPhotos(s)) return <CompactDemo {...props} />
  const frames = !controls ? null : props.frames !== undefined ? props.frames : demoFrames(s)
  if (!frames) {
    return (
      <figure className="demo">
        <div className="demo-frame is-map">
          <MoveMap s={s} />
          <span className="demo-step tag is-toned tone-yellow">Target muscles</span>
        </div>
        {controls ? (
          <p className="demo-note">
            {photoMode(s) === 'none'
              ? 'Photo coming soon: follow the steps. The highlighted muscles are what should be working.'
              : 'No photo for this drill yet. Follow the numbered steps; the highlighted muscles are what should be working.'}
          </p>
        ) : null}
      </figure>
    )
  }
  return <GuidedDemo {...props} frames={frames} />
}

const COMPACT_MS = [1600, 2600] // linger longer on the stretch itself

/** Cards and the home hero: a light start ↔ stretch flip with no chrome. */
function CompactDemo({ s, eager = false, onLoop }: DemoProps) {
  const autoplay = useAutoplay()
  const [state, setState] = useState({ id: s.id, frame: 0 as 0 | 1 })
  const frame = state.id === s.id ? state.frame : 0
  const [a, b] = photos(s)
  const single = isSinglePhoto(s)

  useEffect(() => {
    if (!autoplay) return
    const t = window.setTimeout(() => {
      setState({ id: s.id, frame: frame === 0 ? 1 : 0 })
      if (frame === 1) onLoop?.()
    }, COMPACT_MS[frame])
    return () => window.clearTimeout(t)
  }, [autoplay, frame, onLoop, s.id])

  return (
    <figure className="demo">
      <div className="demo-frame">
        <img src={a} alt={`${s.name}: starting position`} className={frame === 0 ? 'is-on' : ''} loading={eager ? 'eager' : 'lazy'} width={720} height={480} />
        <img src={b} alt={`${s.name}: ${s.kind === 'stretch' ? 'stretch' : 'end'} position`} className={frame === 1 ? 'is-on' : ''} loading={eager ? 'eager' : 'lazy'} width={720} height={480} aria-hidden={frame !== 1} />
        <span className="demo-step tag is-toned tone-yellow">
          {single ? 'Hold this position' : frame === 0 ? '1 · Start' : s.kind === 'stretch' ? '2 · Stretch' : '2 · Finish'}
        </span>
      </div>
    </figure>
  )
}

/** Gentle zoom per step so start → stretch reads like movement, not a slideshow. */
const ZOOM: Record<StepRole, number> = { setup: 1, start: 1.02, move: 1.06, hold: 1.09, return: 1, repeat: 1.04, switch: 1.02 }

/** Zoom is transitioned (CSS `scale`); the mirror for "switch sides" is instant (`transform`). */
function frameStyle(f: Pick<DemoFrame, 'role' | 'flip'>, reduced: boolean): CSSProperties {
  return { scale: String(reduced ? 1 : ZOOM[f.role]), transform: f.flip ? 'scaleX(-1)' : undefined }
}

export function CueIcon({ cue, size = 14 }: { cue: DemoFrame['cue']; size?: number }) {
  if (cue === 'repeat') return <Repeat size={size} aria-hidden="true" strokeWidth={2.5} />
  if (cue === 'switch') return <ArrowLeftRight size={size} aria-hidden="true" strokeWidth={2.5} />
  return null
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

function GuidedDemo({ s, frames, eager = false, walk, onLoop, hold }: DemoProps & { frames: DemoFrame[] }) {
  const holding = !!hold && (hold.status === 'running' || hold.status === 'paused' || hold.status === 'switch')
  const own = useWalkthrough(frames, s.id, { enabled: !walk, onLoop, holding })
  const w = walk ?? own
  const [compare, setCompare] = useState(false)
  const isPhoto = frames[0]?.source === 'photo'
  const single = isPhoto && isSinglePhoto(s)
  const canCompare = isPhoto && !single
  const showCompare = compare && canCompare && !holding
  const base = w.frame ?? frames[0]
  // During a hold: switch sides shows the stretch mirrored; side 2 stays mirrored.
  const mirrored = holding && hold && (hold.status === 'switch' || hold.side > 1) && isPhoto
  const f: DemoFrame = mirrored ? { ...base, flip: !base.flip } : base
  const n = frames.length
  const endWord = s.kind === 'stretch' ? 'Stretch' : 'Finish'

  // Distinct images (2 for photos, one per step for diagrams), stacked for the crossfade.
  const srcs = useMemo(() => [...new Set(frames.map((x) => x.src))], [frames])
  const visible = w.alt && f.altSrc ? f.altSrc : f.src

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowRight') w.next()
    else if (e.key === 'ArrowLeft') w.prev()
    else if (e.key === 'Home') w.seek(0)
    else if (e.key === 'End') w.seek(n - 1)
    else if ((e.key === ' ' || e.key === 'k') && e.target === e.currentTarget) w.toggle()
    else return
    e.preventDefault()
  }

  const stepLabel = `Step ${w.i + 1} of ${n}`

  return (
    <figure
      className="demo is-guided"
      id={w.id}
      tabIndex={0}
      onKeyDown={onKey}
      aria-roledescription="step-by-step demonstration"
      aria-label={`${s.name}: step-by-step demonstration. Use the left and right arrow keys to change step.`}
    >
      {showCompare ? (
        <div className="demo-compare">
          {photos(s).map((src, k) => (
            <div key={src} className="demo-frame">
              <img src={src} alt={`${s.name}: ${k === 0 ? 'starting position' : `${endWord.toLowerCase()} position`}`} className="is-on" width={720} height={480} />
              <span className="demo-step tag is-toned tone-yellow">{k === 0 ? '1 · Start' : `2 · ${endWord}`}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className={`demo-frame${isPhoto ? ' is-photo' : ''}`}>
          {srcs.map((src, k) => {
            const on = src === visible
            return (
              <img
                key={src}
                src={src}
                alt={on ? `${s.name}, ${stepLabel.toLowerCase()} (${f.label}): ${f.text}` : ''}
                aria-hidden={!on}
                className={on ? 'is-on' : ''}
                data-source={isPhoto ? 'photo' : 'diagram'}
                style={on && isPhoto ? frameStyle(w.alt ? { role: 'return' } : f, w.reduced) : undefined}
                loading={eager || k < 2 ? 'eager' : 'lazy'}
                width={720}
                height={480}
              />
            )
          })}
          <span className={`demo-step tag is-toned tone-yellow${holding ? ' is-holding' : ''}`}>
            {holding && hold
              ? hold.status === 'switch'
                ? 'Switch sides'
                : `Hold this${hold.status === 'running' ? ` · ${fmt(hold.left)}` : ' · paused'}`
              : `${stepLabel} · ${f.label}`}
          </span>
          {holding && hold?.status === 'switch' ? (
            <span className="demo-cue is-switch">
              <ArrowLeftRight size={16} aria-hidden="true" strokeWidth={2.5} /> Switch sides
            </span>
          ) : f.badge === 'circle' ? (
            <span className="demo-cue is-circle">
              <RotateCw size={16} aria-hidden="true" strokeWidth={2.5} /> Circle slowly
            </span>
          ) : f.cue ? (
            <span className={`demo-cue is-${f.cue}`}>
              <CueIcon cue={f.cue} size={16} /> {f.cue === 'repeat' ? 'Repeat' : 'Switch sides'}
            </span>
          ) : f.badge === 'hold' && (f.role === 'hold' || f.role === 'setup') ? (
            <span className="demo-cue is-hold">
              <Hand size={16} aria-hidden="true" strokeWidth={2.5} /> Hold this position
            </span>
          ) : null}
          {f.badge === 'circle' ? <span className="demo-orbit" aria-hidden="true" /> : null}
          {f.source === 'diagram' ? <span className="demo-exp tag">Experimental diagram</span> : null}
        </div>
      )}

      <div className="demo-controls">
        {!showCompare ? (
          <>
            <button type="button" className="btn btn-icon" onClick={w.prev} aria-label="Previous step">
              <ChevronLeft size={20} aria-hidden="true" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              className="btn btn-icon btn-primary"
              onClick={w.toggle}
              disabled={holding}
              title={holding ? 'Paused while you hold' : undefined}
              aria-label={holding ? 'Walkthrough paused while you hold' : w.playing ? 'Pause walkthrough' : 'Play walkthrough'}
              aria-pressed={w.playing}
            >
              {w.playing ? <Pause size={20} aria-hidden="true" strokeWidth={2.5} /> : <Play size={20} aria-hidden="true" strokeWidth={2.5} />}
            </button>
            <button type="button" className="btn btn-icon" onClick={w.next} aria-label="Next step">
              <ChevronRight size={20} aria-hidden="true" strokeWidth={2.5} />
            </button>
          </>
        ) : (
          <p className="demo-compare-note">Start and finish, side by side.</p>
        )}
        {canCompare && !holding ? (
          <div className="seg demo-seg" role="group" aria-label="Demo view">
            <button type="button" aria-pressed={!showCompare} onClick={() => setCompare(false)} aria-label="Step-by-step view" title="Step by step">
              <ListOrdered size={18} aria-hidden="true" strokeWidth={2.5} />
              <span className="demo-seg-text">Steps</span>
            </button>
            <button
              type="button"
              aria-pressed={showCompare}
              onClick={() => {
                w.setPlaying(false)
                setCompare(true)
              }}
              aria-label="Start and finish side by side"
              title="Start / finish side by side"
            >
              <Columns2 size={18} aria-hidden="true" strokeWidth={2.5} />
              <span className="demo-seg-text">Compare</span>
            </button>
          </div>
        ) : null}
      </div>

      {!showCompare ? (
        <>
          <ol className="demo-steps" aria-label="Steps">
            {frames.map((x, k) => (
              <li key={k} className={k < w.i ? 'is-past' : k === w.i ? 'is-on' : ''}>
                <button type="button" onClick={() => w.seek(k)} aria-label={`Go to step ${k + 1}: ${x.label}`} aria-current={k === w.i ? 'step' : undefined}>
                  <i style={k === w.i && w.playing ? ({ '--dwell': `${dwellMs(x.text)}ms` } as CSSProperties) : undefined} className={k === w.i && w.playing ? 'is-timing' : ''} />
                </button>
              </li>
            ))}
          </ol>
          <figcaption className="demo-caption" aria-live={w.playing ? 'off' : 'polite'}>
            <span className="demo-caption-h">
              <span className="step-n" aria-hidden="true">
                {w.i + 1}
              </span>
              <strong>{f.label}</strong>
              <span className="demo-caption-of">
                {w.i + 1}/{n}
              </span>
            </span>
            <span className="demo-caption-text">{f.text}</span>
          </figcaption>
        </>
      ) : null}
    </figure>
  )
}
