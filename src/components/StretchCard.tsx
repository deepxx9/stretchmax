import { Link } from 'react-router-dom'
import { Clock, Repeat, Users } from 'lucide-react'
import { KIND_LABEL, hasPhotos, photos, type Stretch } from '../data/stretches'
import { MoveMap } from './MoveMap'
import { diagramSteps } from '../data/diagrams'
import { REGION_BY_ID } from '../data/regions'
import { LevelPips } from './LevelPips'
import { prefetchStretchDetail } from '../lib/prefetch'

export function StretchCard({ s }: { s: Stretch }) {
  const home = REGION_BY_ID[s.regions[0]]
  const d = hasPhotos(s) ? null : diagramSteps(s)
  const [start, end] = d ? [d[0], d[1] ?? d[0]] : photos(s)
  return (
    <Link to={`/stretch/${s.id}`} className={`stretch-card card tone-${home.tone}`} onPointerEnter={prefetchStretchDetail} onTouchStart={prefetchStretchDetail} onFocus={prefetchStretchDetail}>
      <div className="stretch-card-photo">
        {hasPhotos(s) || d ? (
          <>
            <img src={end} alt="" loading="lazy" width={720} height={480} />
            <img src={start} alt="" loading="lazy" width={720} height={480} className="alt" />
          </>
        ) : (
          <MoveMap s={s} className="is-thumb" />
        )}
        <span className="tag is-toned stretch-card-region">{home.name}</span>
        {s.kind !== 'stretch' ? <span className={`tag stretch-card-kind kind-${s.kind}`}>{KIND_LABEL[s.kind]}</span> : null}
      </div>
      <div className="stretch-card-body">
        <h3>{s.name}</h3>
        <p className="stretch-card-muscles">{[...new Set([...s.muscles, ...s.secondaryMuscles])].join(' · ')}</p>
        <div className="stretch-card-meta">
          <LevelPips level={s.level} />
          {s.dose ? (
            <span className="tag">{s.dose.replace(' each side', '')}</span>
          ) : (
            <span className="tag">
              <Clock size={13} aria-hidden="true" strokeWidth={2.5} />
              {s.hold}s
            </span>
          )}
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
  const d = hasPhotos(s) ? null : diagramSteps(s)
  const end = d ? d[1] ?? d[0] : photos(s)[1]
  return (
    <Link to={`/stretch/${s.id}`} className="stretch-row" onPointerEnter={prefetchStretchDetail} onTouchStart={prefetchStretchDetail} onFocus={prefetchStretchDetail}>
      {hasPhotos(s) || d ? (
        <img src={end} alt="" loading="lazy" width={120} height={80} />
      ) : (
        <span className={`row-drill block-toned tone-${REGION_BY_ID[s.regions[0]].tone}`} aria-hidden="true">
          Drill
        </span>
      )}
      <span className="stretch-row-text">
        <strong>{s.name}</strong>
        <small>{s.muscles.join(' · ')}</small>
      </span>
      <LevelPips level={s.level} showLabel={false} />
    </Link>
  )
}
