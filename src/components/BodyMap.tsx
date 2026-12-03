import { useId, useState, type KeyboardEvent } from 'react'
import { REGION_BY_ID, type RegionId } from '../data/regions'

export type MapSide = 'front' | 'back'

interface Block {
  r: RegionId | null
  x: number
  y: number
  w: number
  h: number
  rx?: number
}

interface Label {
  r: RegionId
  side: 'L' | 'R'
  y: number
  /** anchor point on the body (figure space) */
  ax: number
  ay: number
}

// Figure space is 200 wide; it's centred inside a 360-wide viewBox (offset 80).
const OX = 80

const SHARED: Block[] = [
  { r: null, x: 80, y: 6, w: 40, h: 44, rx: 10 },
  { r: 'neck', x: 89, y: 52, w: 22, h: 14 },
  { r: 'shoulders', x: 46, y: 68, w: 32, h: 26, rx: 8 },
  { r: 'shoulders', x: 122, y: 68, w: 32, h: 26, rx: 8 },
  { r: 'arms', x: 42, y: 96, w: 22, h: 54 },
  { r: 'arms', x: 136, y: 96, w: 22, h: 54 },
  { r: 'arms', x: 38, y: 152, w: 20, h: 50 },
  { r: 'arms', x: 142, y: 152, w: 20, h: 50 },
  { r: 'wrists', x: 35, y: 204, w: 22, h: 24, rx: 6 },
  { r: 'wrists', x: 143, y: 204, w: 22, h: 24, rx: 6 },
]

const FRONT: Block[] = [
  ...SHARED,
  { r: 'chest', x: 80, y: 68, w: 40, h: 44 },
  { r: 'core', x: 82, y: 114, w: 36, h: 50 },
  { r: 'hips', x: 76, y: 166, w: 48, h: 24 },
  { r: 'quads', x: 76, y: 192, w: 23, h: 72 },
  { r: 'quads', x: 101, y: 192, w: 23, h: 72 },
  { r: 'knees', x: 77, y: 266, w: 21, h: 18, rx: 6 },
  { r: 'knees', x: 102, y: 266, w: 21, h: 18, rx: 6 },
  { r: 'ankles', x: 78, y: 286, w: 19, h: 56 },
  { r: 'ankles', x: 103, y: 286, w: 19, h: 56 },
  { r: 'ankles', x: 70, y: 344, w: 28, h: 14, rx: 4 },
  { r: 'ankles', x: 102, y: 344, w: 28, h: 14, rx: 4 },
]

const BACK: Block[] = [
  ...SHARED,
  { r: 'upper-back', x: 80, y: 68, w: 40, h: 50 },
  { r: 'lower-back', x: 82, y: 120, w: 36, h: 44 },
  { r: 'glutes', x: 76, y: 166, w: 23, h: 32, rx: 8 },
  { r: 'glutes', x: 101, y: 166, w: 23, h: 32, rx: 8 },
  { r: 'hamstrings', x: 76, y: 200, w: 23, h: 70 },
  { r: 'hamstrings', x: 101, y: 200, w: 23, h: 70 },
  { r: 'calves', x: 78, y: 272, w: 20, h: 70 },
  { r: 'calves', x: 102, y: 272, w: 20, h: 70 },
  { r: 'ankles', x: 76, y: 344, w: 22, h: 14, rx: 4 },
  { r: 'ankles', x: 102, y: 344, w: 22, h: 14, rx: 4 },
]

const FRONT_LABELS: Label[] = [
  { r: 'neck', side: 'L', y: 40, ax: 92, ay: 59 },
  { r: 'shoulders', side: 'L', y: 81, ax: 54, ay: 81 },
  { r: 'arms', side: 'L', y: 130, ax: 50, ay: 130 },
  { r: 'wrists', side: 'L', y: 216, ax: 44, ay: 216 },
  { r: 'ankles', side: 'L', y: 330, ax: 86, ay: 330 },
  { r: 'chest', side: 'R', y: 88, ax: 112, ay: 88 },
  { r: 'core', side: 'R', y: 140, ax: 112, ay: 140 },
  { r: 'hips', side: 'R', y: 178, ax: 118, ay: 178 },
  { r: 'quads', side: 'R', y: 228, ax: 114, ay: 228 },
  { r: 'knees', side: 'R', y: 275, ax: 114, ay: 275 },
]

const BACK_LABELS: Label[] = [
  { r: 'neck', side: 'L', y: 40, ax: 92, ay: 59 },
  { r: 'shoulders', side: 'L', y: 81, ax: 54, ay: 81 },
  { r: 'arms', side: 'L', y: 130, ax: 50, ay: 130 },
  { r: 'wrists', side: 'L', y: 216, ax: 44, ay: 216 },
  { r: 'ankles', side: 'L', y: 340, ax: 86, ay: 351 },
  { r: 'upper-back', side: 'R', y: 92, ax: 112, ay: 92 },
  { r: 'lower-back', side: 'R', y: 142, ax: 112, ay: 142 },
  { r: 'glutes', side: 'R', y: 182, ax: 114, ay: 182 },
  { r: 'hamstrings', side: 'R', y: 235, ax: 114, ay: 235 },
  { r: 'calves', side: 'R', y: 300, ax: 112, ay: 300 },
]

export const REGIONS_ON_SIDE: Record<MapSide, RegionId[]> = {
  front: [...new Set(FRONT.map((b) => b.r).filter(Boolean))] as RegionId[],
  back: [...new Set(BACK.map((b) => b.r).filter(Boolean))] as RegionId[],
}

interface BodyMapProps {
  side: MapSide
  selected?: RegionId | null
  onSelect?: (r: RegionId) => void
  /** Static highlight mode (detail pages) */
  primary?: RegionId[]
  secondary?: RegionId[]
  /** Show only labels for highlighted regions */
  labels?: 'all' | 'highlighted' | 'none'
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
  labels = 'all',
  counts,
  heat,
  className,
  title,
}: BodyMapProps) {
  const [hover, setHover] = useState<RegionId | null>(null)
  const uid = useId().replace(/:/g, '')
  const blocks = side === 'front' ? FRONT : BACK
  const allLabels = side === 'front' ? FRONT_LABELS : BACK_LABELS
  const interactive = !!onSelect
  const active = hover ?? selected

  const stateOf = (r: RegionId | null) => {
    if (!r) return 'none'
    if (heat) return 'heat'
    if (r === selected) return 'selected'
    if (r === hover) return 'hover'
    if (primary.includes(r)) return 'primary'
    if (secondary.includes(r)) return 'secondary'
    return 'idle'
  }

  const shownLabels = allLabels.filter((l) => {
    if (labels === 'none') return false
    if (labels === 'all') return true
    return primary.includes(l.r) || secondary.includes(l.r)
  })

  const onKey = (e: KeyboardEvent, r: RegionId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect?.(r)
    }
  }

  return (
    <svg
      viewBox="0 0 360 366"
      className={`bodymap ${interactive ? 'is-interactive' : ''} ${className ?? ''}`}
      role={interactive ? 'group' : 'img'}
      aria-label={title ?? `${side === 'front' ? 'Front' : 'Back'} body map`}
    >
      <defs>
        <pattern id={`hatch-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" className="bm-hatch-bg" />
          <line x1="0" y1="0" x2="0" y2="6" className="bm-hatch-line" />
        </pattern>
      </defs>

      {/* body blocks */}
      <g transform={`translate(${OX} 0)`} aria-hidden="true">
        {blocks.map((b, i) => {
          const st = stateOf(b.r)
          const region = b.r ? REGION_BY_ID[b.r] : null
          const heatV = b.r && heat ? (heat[b.r] ?? 0) : 0
          return (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={b.rx ?? 4}
              className={`bm-block bm-${st} ${region ? `tone-${region.tone}` : ''} ${active && b.r === active ? 'is-active' : ''}`}
              style={
                st === 'secondary'
                  ? { fill: `url(#hatch-${uid})` }
                  : st === 'heat'
                    ? ({ '--heat': heatV.toFixed(2) } as React.CSSProperties)
                    : undefined
              }
              onMouseEnter={interactive && b.r ? () => setHover(b.r) : undefined}
              onMouseLeave={interactive && b.r ? () => setHover(null) : undefined}
              onClick={interactive && b.r ? () => onSelect!(b.r!) : undefined}
            />
          )
        })}
        {/* face on the front view, a simple hair block on the back */}
        {side === 'front' ? (
          <g className="bm-face">
            <rect x={90} y={22} width={6} height={6} />
            <rect x={104} y={22} width={6} height={6} />
            <rect x={94} y={36} width={12} height={4} />
          </g>
        ) : (
          <rect x={80} y={6} width={40} height={18} rx={10} className="bm-hair" />
        )}
      </g>

      {/* labels + leader lines */}
      {shownLabels.map((l) => {
        const region = REGION_BY_ID[l.r]
        const isOn = active === l.r || (!interactive && primary.includes(l.r))
        const pw = 82
        const px = l.side === 'L' ? 2 : 360 - 2 - pw
        const edgeX = l.side === 'L' ? px + pw : px
        const n = counts?.[l.r]
        return (
          <g
            key={l.r}
            className={`bm-label tone-${region.tone} ${!interactive ? 'is-static' : ''} ${isOn ? 'is-on' : ''} ${selected === l.r ? 'is-selected' : ''}`}
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-pressed={interactive ? selected === l.r : undefined}
            aria-label={interactive ? `${region.name}${n !== undefined ? `, ${n} stretches` : ''}` : undefined}
            onClick={interactive ? () => onSelect!(l.r) : undefined}
            onKeyDown={interactive ? (e) => onKey(e, l.r) : undefined}
            onMouseEnter={interactive ? () => setHover(l.r) : undefined}
            onMouseLeave={interactive ? () => setHover(null) : undefined}
            onFocus={interactive ? () => setHover(l.r) : undefined}
            onBlur={interactive ? () => setHover(null) : undefined}
          >
            <polyline
              points={`${edgeX},${l.y} ${l.side === 'L' ? edgeX + 8 : edgeX - 8},${l.y} ${l.ax + OX},${l.ay}`}
              className="bm-leader"
            />
            <rect x={l.ax + OX - 3.5} y={l.ay - 3.5} width={7} height={7} className="bm-dot" />
            <rect x={px} y={l.y - 11} width={pw} height={22} rx={4} className="bm-pill" />
            <text x={px + pw / 2} y={l.y + 4} textAnchor="middle" className="bm-text">
              {region.name.replace(' & Feet', '')}
              {n !== undefined ? <tspan className="bm-count">{` ${n}`}</tspan> : null}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
