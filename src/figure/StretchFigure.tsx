import { useEffect, useMemo, useRef, useState } from 'react'
import { buildRig, easeInOut, lerpPose, rigBounds, type Pose, type Segment, type SegmentId, type View } from './skeleton'

const VB_W = 240
const VB_H = 200
const GROUND = 176

export type Phase = 'start' | 'ease' | 'hold' | 'release'

/** Timeline (ms): settle in start pose → ease into stretch → hold → release. */
const TIMELINE: { phase: Phase; ms: number }[] = [
  { phase: 'start', ms: 800 },
  { phase: 'ease', ms: 1400 },
  { phase: 'hold', ms: 2200 },
  { phase: 'release', ms: 1200 },
]
const LOOP_MS = TIMELINE.reduce((a, b) => a + b.ms, 0)

function sample(poses: [Pose, Pose], tMs: number): { pose: Pose; phase: Phase } {
  let t = tMs % LOOP_MS
  for (const step of TIMELINE) {
    if (t < step.ms) {
      const k = easeInOut(t / step.ms)
      switch (step.phase) {
        case 'start':
          return { pose: poses[0], phase: 'start' }
        case 'ease':
          return { pose: lerpPose(poses[0], poses[1], k), phase: 'ease' }
        case 'hold':
          return { pose: poses[1], phase: 'hold' }
        case 'release':
          return { pose: lerpPose(poses[1], poses[0], k), phase: 'release' }
      }
    }
    t -= step.ms
  }
  return { pose: poses[0], phase: 'start' }
}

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

/** Drives the pose loop with requestAnimationFrame. */
export function usePoseLoop(poses: [Pose, Pose], playing: boolean, onPhase?: (p: Phase) => void) {
  const [state, setState] = useState(() => ({ pose: poses[1], phase: 'hold' as Phase }))
  const elapsed = useRef(0)
  const last = useRef<number | null>(null)
  const phaseRef = useRef<Phase>('start')
  const onPhaseRef = useRef(onPhase)
  onPhaseRef.current = onPhase

  useEffect(() => {
    elapsed.current = 0
    setState({ pose: poses[playing ? 0 : 1], phase: playing ? 'start' : 'hold' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poses])

  useEffect(() => {
    if (!playing) {
      last.current = null
      return
    }
    let raf = 0
    const tick = (now: number) => {
      if (last.current !== null) elapsed.current += now - last.current
      last.current = now
      const s = sample(poses, elapsed.current)
      setState(s)
      if (s.phase !== phaseRef.current) {
        phaseRef.current = s.phase
        onPhaseRef.current?.(s.phase)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      last.current = null
    }
  }, [playing, poses])

  return state
}

interface FigureProps {
  pose: Pose
  view: View
  highlight?: SegmentId[]
  /** draw a yoga mat under the figure */
  mat?: boolean
  className?: string
  title?: string
  /** Optional ghost pose drawn faintly behind (e.g. start position) */
  ghost?: Pose
  /** Keyframes used to compute a stable scale/centre (defaults to the pose itself) */
  fitTo?: Pose[]
  maxScale?: number
}

function SegmentShape({ s, mode }: { s: Segment; mode: 'outline' | 'fill' | 'ghost'; }) {
  const isHead = s.id === 'head'
  const isHand = s.id === 'handN' || s.id === 'handF'
  const overhang = isHead ? 0 : s.width * 0.42
  const w = s.width
  const len = s.length + overhang * 2
  const rx = isHead ? 6 : isHand ? 3 : 3.5
  const outline = mode === 'outline'
  const extra = outline ? 3 : 0
  return (
    <rect
      x={-w / 2 - extra}
      y={-overhang - extra}
      width={w + extra * 2}
      height={len + extra * 2}
      rx={rx + (outline ? 2 : 0)}
      transform={`translate(${s.x1.toFixed(2)} ${s.y1.toFixed(2)}) rotate(${(-s.angle).toFixed(2)})`}
      className={mode === 'outline' ? 'fig-outline' : mode === 'ghost' ? 'fig-ghost' : undefined}
    />
  )
}

/**
 * Scale + centre using the union of all keyframes (so the figure never
 * "zoom-pulses" mid-animation), but ground each frame on its own lowest point.
 */
function fit(segs: Segment[], frame: Segment[], maxScale: number) {
  const b = rigBounds(segs)
  const f = rigBounds(frame)
  const w = b.maxX - b.minX
  const h = b.maxY - b.minY
  const scale = Math.min(maxScale, (VB_W - 28) / w, (GROUND - 10) / h)
  const tx = VB_W / 2 - ((b.minX + b.maxX) / 2) * scale
  const ty = GROUND - f.maxY * scale
  return { scale, tx, ty }
}

export function StretchFigure({ pose, view, highlight = [], mat, className, title, ghost, fitTo, maxScale = 1.3 }: FigureProps) {
  const segs = useMemo(() => buildRig(pose, view), [pose, view])
  const ghostSegs = useMemo(() => (ghost ? buildRig(ghost, view) : null), [ghost, view])
  const fitSegs = useMemo(() => (fitTo ? fitTo.flatMap((p) => buildRig(p, view)) : null), [fitTo, view])
  const { scale, tx, ty } = fit([...(fitSegs ?? segs), ...(ghostSegs ?? [])], segs, maxScale)
  const hl = new Set(highlight)
  const layers = [0, 1, 2] as const

  const fillClass = (s: Segment) => {
    if (hl.has(s.id)) return 'fig-target'
    if (s.id === 'head') return 'fig-head'
    return s.layer === 0 ? 'fig-far' : 'fig-body'
  }

  const head = segs.find((s) => s.id === 'head')!
  // eye: on the forward-facing side of the head for side view
  const eye = (() => {
    const cx = (head.x1 + head.x2) / 2
    const cy = (head.y1 + head.y2) / 2
    if (view === 'front') return null
    const a = ((head.angle - 90) * Math.PI) / 180 // forward perpendicular
    return { x: cx + Math.sin(a) * 5, y: cy + Math.cos(a) * 5 }
  })()

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className={`stretch-figure ${className ?? ''}`}
      role="img"
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      {/* floor */}
      <g className="fig-floor">
        {mat ? <rect x={24} y={GROUND} width={VB_W - 48} height={7} rx={2} className="fig-mat" /> : null}
        <line x1={8} x2={VB_W - 8} y1={GROUND + 7} y2={GROUND + 7} className="fig-ground" />
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={14 + i * 16} y1={GROUND + 11} x2={8 + i * 16} y2={GROUND + 19} className="fig-hatch" />
        ))}
      </g>
      <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(3)})`}>
        {ghostSegs ? (
          <g className="fig-ghost-layer" aria-hidden="true">
            {ghostSegs.map((s) => (
              <SegmentShape key={'g' + s.id} s={s} mode="ghost" />
            ))}
          </g>
        ) : null}
        {layers.map((layer) => {
          const ls = segs.filter((s) => s.layer === layer)
          return (
            <g key={layer}>
              <g>
                {ls.map((s) => (
                  <SegmentShape key={'o' + s.id} s={s} mode="outline" />
                ))}
              </g>
              <g>
                {ls.map((s) => (
                  <g key={'f' + s.id} className={fillClass(s)}>
                    <SegmentShape s={s} mode="fill" />
                  </g>
                ))}
              </g>
              {layer === 1 && eye ? <rect x={eye.x - 2} y={eye.y - 2} width={4} height={4} className="fig-eye" /> : null}
            </g>
          )
        })}
      </g>
    </svg>
  )
}
