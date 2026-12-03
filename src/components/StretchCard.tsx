import { Link } from 'react-router-dom'
import { Clock, Repeat, Users } from 'lucide-react'
import { photos, type Stretch } from '../data/stretches'
import { REGION_BY_ID } from '../data/regions'
import { LevelPips } from './LevelPips'

export function StretchCard({ s }: { s: Stretch }) {
  const home = REGION_BY_ID[s.regions[0]]
  const [start, end] = photos(s)
  return (
    <Link to={`/stretch/${s.id}`} className={`stretch-card card tone-${home.tone}`}>
      <div className="stretch-card-photo">
        <img src={end} alt="" loading="lazy" width={720} height={480} />
        <img src={start} alt="" loading="lazy" width={720} height={480} className="alt" />
        <span className="tag is-toned stretch-card-region">{home.name}</span>
      </div>
      <div className="stretch-card-body">
        <h3>{s.name}</h3>
        <p className="stretch-card-muscles">{[...new Set([...s.muscles, ...s.secondaryMuscles])].join(' · ')}</p>
        <div className="stretch-card-meta">
          <LevelPips level={s.level} />
          <span className="tag">
            <Clock size={13} aria-hidden="true" strokeWidth={2.5} />
            {s.hold}s
          </span>
          {s.perSide ? (
            <span className="tag" title="Repeat on each side">
              <Repeat size={13} aria-hidden="true" strokeWidth={2.5} />
              <span className="sr-only">Each side</span>
            </span>
          ) : null}
          {s.equipment === 'partner' ? (
            <span className="tag" title="Needs a partner">
              <Users size={13} aria-hidden="true" strokeWidth={2.5} />
              <span className="sr-only">Partner</span>
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}

/** Compact row used in finder result lists. */
export function StretchRow({ s }: { s: Stretch }) {
  const [, end] = photos(s)
  return (
    <Link to={`/stretch/${s.id}`} className="stretch-row">
      <img src={end} alt="" loading="lazy" width={120} height={80} />
      <span className="stretch-row-text">
        <strong>{s.name}</strong>
        <small>{s.muscles.join(' · ')}</small>
      </span>
      <LevelPips level={s.level} showLabel={false} />
    </Link>
  )
}
