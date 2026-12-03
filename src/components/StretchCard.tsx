import { Link } from 'react-router-dom'
import { Clock, Repeat } from 'lucide-react'
import type { Stretch } from '../data/stretches'
import { REGION_BY_ID } from '../data/regions'
import { StretchFigure } from '../figure/StretchFigure'
import { LevelPips } from './LevelPips'

export function StretchCard({ s, compact }: { s: Stretch; compact?: boolean }) {
  const home = REGION_BY_ID[s.regions[0]]
  return (
    <Link to={`/stretch/${s.id}`} className={`stretch-card card tone-${home.tone} ${compact ? 'is-compact' : ''}`}>
      <div className="stretch-card-stage">
        <StretchFigure pose={s.poses[1]} view={s.view} highlight={s.highlight} mat={s.mat} />
        <span className="tag is-toned stretch-card-region">{home.name}</span>
      </div>
      <div className="stretch-card-body">
        <h3>{s.name}</h3>
        {!compact ? <p className="stretch-card-summary">{s.summary}</p> : null}
        <div className="stretch-card-meta">
          <LevelPips level={s.level} showLabel={!compact} />
          <span className="tag">
            <Clock size={13} aria-hidden="true" strokeWidth={2.5} />
            {s.hold}s
          </span>
          {s.perSide ? (
            <span className="tag" title="Repeat on each side">
              <Repeat size={13} aria-hidden="true" strokeWidth={2.5} />
              Each side
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
