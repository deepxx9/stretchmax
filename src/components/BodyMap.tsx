import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { bodyFront } from '../data/anatomy/bodyFront'
import { bodyBack } from '../data/anatomy/bodyBack'
import { OUTLINE_BACK, OUTLINE_FRONT } from '../data/anatomy/outline'
import { REGION_BY_ID, SLUG_TO_REGION, type RegionId } from '../data/regions'

export type MapSide = 'front' | 'back'

/** Which regions appear on each side, and which label column they use. */
const LAYOUT: Record<MapSide, { L: RegionId[]; R: RegionId[] }> = {
  front: { L: ['neck', 'shoulders', 'arms', 'wrists', 'hips', 'ankles'], R: ['chest', 'core', 'quads', 'calves'] },
  back: { L: ['neck', 'shoulders', 'arms', 'wrists', 'hips', 'ankles'], R: ['upper-back', 'lower-back', 'glutes', 'hamstrings', 'calves'] },
}

export const REGIONS_ON_SIDE: Record<MapSide, RegionId[]> = {
  front: [...LAYOUT.front.L, ...LAYOUT.front.R],
  back: [...LAYOUT.back.L, ...LAYOUT.back.R],
}

// Source art is 724×1448 per side; the back view is drawn at x+724.
const ART_W = 724
const BODY_TOP = 150
const BODY_H = 1220
const GUTTER = 330
const PILL_W = 280
const PILL_H = 58
const MIN_GAP = 70

interface Anchor {
  r: RegionId
  side: 'L' | 'R'
  ax: number
  ay: number
  y: number
}

function useCompact() {
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 599px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 599px)')
    const on = () => setCompact(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return compact
}

interface BodyMapProps {
  side: MapSide
  selected?: RegionId | null
  onSelect?: (r: RegionId) => void
  /** Static highlight mode (detail pages) */
  primary?: RegionId[]
  secondary?: RegionId[]
  /** Show leader-line labels (wide screens only) */
  labels?: boolean
  counts?: Partial<Record<RegionId, number>>
  /** Heat values 0–1 per region (profile coverage) */
  heat?: Partial<Record<RegionId, number>>
  className?: string
  title?: string
}

export function BodyMap({
  side,
  selected = null,
  onSelect,
  primary = [],
  secondary = [],
  labels = true,
  counts,
  heat,
  className,
  title,
}: BodyMapProps) {
  const uid = useId().replace(/:/g, '')
  const [hover, setHover] = useState<RegionId | null>(null)
  const [anchors, setAnchors] = useState<Anchor[]>([])
  const gRef = useRef<SVGGElement>(null)
  const compact = useCompact()
  const interactive = !!onSelect
  const showLabels = labels && !compact
  const active = hover ?? selected
  const parts = side === 'front' ? bodyFront : bodyBack
  const x0 = side === 'front' ? 0 : ART_W
  const mid = x0 + ART_W / 2

  const viewBox = showLabels
    ? `${x0 - GUTTER} ${BODY_TOP - 20} ${ART_W + GUTTER * 2} ${BODY_H + 40}`
    : `${x0 + 20} ${BODY_TOP - 10} ${ART_W - 40} ${BODY_H + 20}`

  // Measure each region's real muscle shapes to place label anchors + leader lines.
  useLayoutEffect(() => {
    if (!showLabels || !gRef.current) return
    const boxes = new Map<string, { x1: number; y1: number; x2: number; y2: number }>()
    gRef.current.querySelectorAll<SVGPathElement>('path[data-region]').forEach((el) => {
      const b = el.getBBox()
      const half = b.x + b.width / 2 < mid ? 'L' : 'R'
      const key = `${el.dataset.region}|${half}`
      const cur = boxes.get(key)
      boxes.set(
        key,
        cur
          ? { x1: Math.min(cur.x1, b.x), y1: Math.min(cur.y1, b.y), x2: Math.max(cur.x2, b.x + b.width), y2: Math.max(cur.y2, b.y + b.height) }
          : { x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height },
      )
    })
    const build = (col: 'L' | 'R') => {
      const list: Anchor[] = []
      for (const r of LAYOUT[side][col]) {
        const b = boxes.get(`${r}|${col}`) ?? boxes.get(`${r}|${col === 'L' ? 'R' : 'L'}`)
        if (!b) continue
        const ax = (b.x1 + b.x2) / 2
        const ay = (b.y1 + b.y2) / 2
        list.push({ r, side: col, ax, ay, y: ay })
      }
      // de-collide vertically, keeping order
      list.sort((a, b) => a.ay - b.ay)
      for (let i = 1; i < list.length; i++) list[i].y = Math.max(list[i].y, list[i - 1].y + MIN_GAP)
      return list
    }
    setAnchors([...build('L'), ...build('R')])
  }, [side, showLabels, mid])

  const stateOf = (r: RegionId | undefined) => {
    if (!r) return 'base'
    if (heat) return 'heat'
    if (r === selected) return 'selected'
    if (r === hover) return 'hover'
    if (primary.includes(r)) return 'primary'
    if (secondary.includes(r)) return 'secondary'
    return interactive ? 'idle' : 'muted'
  }

  const shapes = useMemo(
    () =>
      parts.flatMap((p) => {
        const r = SLUG_TO_REGION[p.slug]
        const ds = [...(p.path.left ?? []), ...(p.path.right ?? []), ...(p.path.common ?? [])]
        return ds.map((d, i) => ({ key: `${p.slug}-${i}`, d, r, slug: p.slug }))
      }),
    [parts],
  )

  const onKey = (e: KeyboardEvent, r: RegionId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect?.(r)
    }
  }

  const caption = active ?? (primary.length === 1 ? primary[0] : null)

  return (
    <div className={`bodymap-wrap ${className ?? ''}`}>
      <svg
        viewBox={viewBox}
        className={`bodymap ${interactive ? 'is-interactive' : ''} ${showLabels ? 'has-labels' : ''}`}
        role={interactive ? 'group' : 'img'}
        aria-label={title ?? `${side === 'front' ? 'Front' : 'Back'} body map`}
      >
        <defs>
          <pattern id={`hatch-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="16" height="16" className="bm-hatch-bg" />
            <line x1="0" y1="0" x2="0" y2="16" className="bm-hatch-line" />
          </pattern>
        </defs>

        <path d={side === 'front' ? OUTLINE_FRONT : OUTLINE_BACK} className="bm-silhouette" aria-hidden="true" />

        <g ref={gRef} aria-hidden="true">
          {shapes.map((s) => {
            const st = stateOf(s.r)
            const region = s.r ? REGION_BY_ID[s.r] : null
            const heatV = s.r && heat ? (heat[s.r] ?? 0) : 0
            return (
              <path
                key={s.key}
                d={s.d}
                data-region={s.r}
                className={`bm-part bm-${st} ${region ? `tone-${region.tone}` : `bm-slug-${s.slug}`}`}
                style={
                  st === 'secondary'
                    ? { fill: `url(#hatch-${uid})` }
                    : st === 'heat'
                      ? ({ '--heat': heatV.toFixed(2) } as React.CSSProperties)
                      : undefined
                }
                onMouseEnter={interactive && s.r ? () => setHover(s.r) : undefined}
                onMouseLeave={interactive && s.r ? () => setHover(null) : undefined}
                onClick={interactive && s.r ? () => onSelect!(s.r) : undefined}
              />
            )
          })}
        </g>

        <path d={side === 'front' ? OUTLINE_FRONT : OUTLINE_BACK} className="bm-outline" aria-hidden="true" />

        {showLabels
          ? anchors.map((a) => {
              const region = REGION_BY_ID[a.r]
              const isOn = active === a.r || (!interactive && primary.includes(a.r))
              const px = a.side === 'L' ? x0 - GUTTER + 10 : x0 + ART_W + GUTTER - 10 - PILL_W
              const edge = a.side === 'L' ? px + PILL_W : px
              const elbow = a.side === 'L' ? edge + 26 : edge - 26
              const n = counts?.[a.r]
              return (
                <g
                  key={a.r}
                  className={`bm-label tone-${region.tone} ${isOn ? 'is-on' : ''} ${!interactive ? 'is-static' : ''}`}
                  role={interactive ? 'button' : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-pressed={interactive ? selected === a.r : undefined}
                  aria-label={interactive ? `${region.name}${n !== undefined ? `, ${n} stretches` : ''}` : undefined}
                  onClick={interactive ? () => onSelect!(a.r) : undefined}
                  onKeyDown={interactive ? (e) => onKey(e, a.r) : undefined}
                  onMouseEnter={interactive ? () => setHover(a.r) : undefined}
                  onMouseLeave={interactive ? () => setHover(null) : undefined}
                  onFocus={interactive ? () => setHover(a.r) : undefined}
                  onBlur={interactive ? () => setHover(null) : undefined}
                >
                  <polyline points={`${edge},${a.y} ${elbow},${a.y} ${a.ax},${a.ay}`} className="bm-leader" />
                  <circle cx={a.ax} cy={a.ay} r={9} className="bm-dot" />
                  <rect x={px} y={a.y - PILL_H / 2} width={PILL_W} height={PILL_H} rx={10} className="bm-pill" />
                  <text x={px + 22} y={a.y + 9} className="bm-text">
                    {region.name.split(' & ')[0]}
                  </text>
                  {n !== undefined ? (
                    <text x={px + PILL_W - 22} y={a.y + 9} textAnchor="end" className="bm-text bm-count">
                      {n}
                    </text>
                  ) : null}
                </g>
              )
            })
          : null}
      </svg>
      {interactive && !showLabels ? (
        <p className="bm-caption" aria-hidden="true">
          {caption ? (
            <span className={`tag is-toned tone-${REGION_BY_ID[caption].tone}`}>{REGION_BY_ID[caption].name}</span>
          ) : (
            <span className="bm-caption-hint">Tap a muscle</span>
          )}
        </p>
      ) : null}
    </div>
  )
}
