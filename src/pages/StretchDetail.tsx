import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ChevronRight, Clock, Dumbbell, ExternalLink, Lightbulb, Repeat, Wrench } from 'lucide-react'
import { STRETCHES, STRETCH_BY_ID, EQUIPMENT_LABEL, POSITION_LABEL, isMain, summary } from '../data/stretches'
import { REGION_BY_ID } from '../data/regions'
import { BodyMap } from '../components/BodyMap'
import { MoveTracker } from '../components/RepLogger'
import { LevelPips } from '../components/LevelPips'
import { StretchCard } from '../components/StretchCard'
import { StretchDemo } from '../components/StretchDemo'
import { ExperimentalNote, VideoSearch } from '../components/VideoSearch'
import { diagramSteps } from '../data/diagrams'
import NotFound from './NotFound'

export default function StretchDetail() {
  const { id } = useParams<{ id: string }>()
  const s = id ? STRETCH_BY_ID[id] : undefined

  useEffect(() => {
    if (s) document.title = `${s.name} · StretchMax`
  }, [s])

  if (!s) return <NotFound />

  const home = REGION_BY_ID[s.regions[0]]
  const diagrams = s.media === 'none' ? diagramSteps(s) : null
  const pool = STRETCHES.filter((o) => o.id !== s.id && o.kind === s.kind)
  const related = pool.filter((o) => o.regions[0] === s.regions[0])
    .concat(pool.filter((o) => o.regions[0] !== s.regions[0] && o.regions.some((r) => s.regions.includes(r))))
    .slice(0, 4)

  return (
    <div className="container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            {isMain(s) ? <Link to="/library">Library</Link> : <Link to="/exercises">Exercise library</Link>}
          </li>
          <li aria-hidden="true">
            <ChevronRight size={14} />
          </li>
          <li>
            <Link to={`/explore/${home.id}`}>{home.name}</Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight size={14} />
          </li>
          <li aria-current="page">{s.name}</li>
        </ol>
      </nav>

      <div className="detail">
        <section className={`detail-stage card tone-${home.tone}`} aria-label="Demonstration">
          <StretchDemo s={s} eager />
        </section>

        <div className="detail-info">
          <p className="eyebrow">{home.name}</p>
          <h1 className="detail-title">{s.name}</h1>
          <p className="detail-summary">{summary(s)}</p>
          <div className="tag-row">
            <LevelPips level={s.level} />
            {s.dose ? (
              <span className="tag">
                <Dumbbell size={13} aria-hidden="true" strokeWidth={2.5} /> {s.dose}
              </span>
            ) : (
              <span className="tag">
                <Clock size={13} aria-hidden="true" strokeWidth={2.5} /> {s.hold}s {s.dynamic ? 'set' : 'hold'}
              </span>
            )}
            {s.perSide ? (
              <span className="tag">
                <Repeat size={13} aria-hidden="true" strokeWidth={2.5} /> Each side
              </span>
            ) : null}
            <span className="tag">{POSITION_LABEL[s.position]}</span>
            <span className="tag">
              <Wrench size={13} aria-hidden="true" strokeWidth={2.5} /> {EQUIPMENT_LABEL[s.equipment]}
            </span>
          </div>
          <MoveTracker key={s.id} s={s} />
        </div>
      </div>

      <div className="howto">
        <section className="card howto-steps" aria-labelledby="steps-h">
          <h2 id="steps-h">{diagrams ? 'Step by step' : 'How to do it'}</h2>
          {diagrams ? <ExperimentalNote /> : null}
          {diagrams ? (
            <ol className="diagram-steps">
              {s.steps.map((step, i) => (
                <li key={i} className="diagram-step">
                  {diagrams[i] ? <img src={diagrams[i]} alt={`Step ${i + 1} diagram: ${step}`} loading="lazy" width={720} height={480} /> : null}
                  <p>
                    <span className="step-n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span>
                      <strong className="diagram-step-h">Step {i + 1}</strong>
                      {step}
                    </span>
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <ol>
              {s.steps.map((step, i) => (
                <li key={i}>
                  <span className="step-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          )}
          {s.tips?.length ? (
            <ul className="howto-tips">
              {s.tips.map((t) => (
                <li key={t}>
                  <Lightbulb size={18} aria-hidden="true" strokeWidth={2.5} />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <VideoSearch name={s.name} lead={diagrams ? 'No video for this one yet.' : undefined} />
          <div className="howto-caution">
            <AlertTriangle size={20} aria-hidden="true" strokeWidth={2.5} />
            <p>Ease in to mild tension — never pain — and breathe slowly. Not medical advice; check with a professional if you’re injured.</p>
          </div>
        </section>

        <section className="card howto-map" aria-labelledby="map-h">
          <h2 id="map-h">What it targets</h2>
          <div className="howto-maps">
            <BodyMap side="front" primary={s.regions} secondary={s.secondary} labels={false} title={`Front: ${s.name} targets`} />
            <BodyMap side="back" primary={s.regions} secondary={s.secondary} labels={false} title={`Back: ${s.name} targets`} />
          </div>
          <ul className="target-list">
            {s.regions.map((r) => (
              <li key={r}>
                <span className="legend-swatch is-primary" aria-hidden="true" />
                <Link to={`/explore/${r}`}>{REGION_BY_ID[r].name}</Link>
                <span className="target-kind">Primary</span>
              </li>
            ))}
            {s.secondary.map((r) => (
              <li key={r}>
                <span className="legend-swatch is-secondary" aria-hidden="true" />
                <Link to={`/explore/${r}`}>{REGION_BY_ID[r].name}</Link>
                <span className="target-kind">Secondary</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {related.length ? (
        <section className="section" aria-labelledby="rel-h">
          <div className="section-head">
            <h2 id="rel-h">{s.kind === 'stretch' ? 'Pairs well with' : s.kind === 'isometric' ? 'More holds' : 'Similar exercises'}</h2>
          </div>
          <div className="card-grid">
            {related.map((r) => (
              <StretchCard key={r.id} s={r} />
            ))}
          </div>
        </section>
      ) : null}

      {s.source === 'stretchmax' ? (
        <p className="credit">Instructions written by StretchMax from physio-style programming. Not a substitute for your own physio’s advice.</p>
      ) : (
        <p className="credit">
          Photos &amp; instructions:{' '}
          <a href={`https://github.com/yuhonas/free-exercise-db/tree/main/exercises/${s.source}`} target="_blank" rel="noreferrer">
            free-exercise-db <ExternalLink size={12} aria-hidden="true" />
          </a>{' '}
          (public domain).
        </p>
      )}
    </div>
  )
}
