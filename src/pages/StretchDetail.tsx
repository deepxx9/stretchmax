import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ChevronRight, Clock, Eye, EyeOff, Lightbulb, Pause, Play, Repeat, Wrench } from 'lucide-react'
import { STRETCHES, STRETCH_BY_ID, EQUIPMENT_LABEL, POSITION_LABEL } from '../data/stretches'
import { REGION_BY_ID } from '../data/regions'
import { StretchFigure, usePoseLoop, usePrefersReducedMotion, type Phase } from '../figure/StretchFigure'
import { BodyMap } from '../components/BodyMap'
import { HoldTimer } from '../components/HoldTimer'
import { LevelPips } from '../components/LevelPips'
import { StretchCard } from '../components/StretchCard'
import NotFound from './NotFound'

const PHASES: { id: Phase; label: string }[] = [
  { id: 'start', label: 'Start' },
  { id: 'ease', label: 'Ease in' },
  { id: 'hold', label: 'Hold' },
  { id: 'release', label: 'Release' },
]

export default function StretchDetail() {
  const { id } = useParams<{ id: string }>()
  const s = id ? STRETCH_BY_ID[id] : undefined
  const reduced = usePrefersReducedMotion()
  const [playing, setPlaying] = useState(!reduced)
  const [ghost, setGhost] = useState(false)
  const [staticPose, setStaticPose] = useState<0 | 1>(1)
  const poses = useMemo(() => s?.poses ?? STRETCHES[0].poses, [s])
  const { pose, phase } = usePoseLoop(poses, playing && !!s)

  useEffect(() => {
    if (s) document.title = `${s.name} · StretchMax`
    window.scrollTo({ top: 0 })
  }, [s])
  useEffect(() => setPlaying(!reduced), [reduced])

  if (!s) return <NotFound />

  const home = REGION_BY_ID[s.regions[0]]
  const related = STRETCHES.filter(
    (o) => o.id !== s.id && (o.regions.some((r) => s.regions.includes(r)) || o.secondary.includes(s.regions[0])),
  ).slice(0, 4)
  const shownPose = playing ? pose : s.poses[staticPose]
  const shownPhase: Phase = playing ? phase : staticPose === 0 ? 'start' : 'hold'

  return (
    <div className="container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/library">Library</Link>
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
        {/* ── Demo stage ── */}
        <section className={`detail-stage card tone-${home.tone}`} aria-label="Animated demonstration">
          <div className="detail-stage-canvas">
            <StretchFigure
              pose={shownPose}
              view={s.view}
              highlight={s.highlight}
              mat={s.mat}
              ghost={ghost ? s.poses[0] : undefined}
              fitTo={s.poses}
              title={`Animated demonstration of ${s.name}. Highlighted blocks show where you should feel the stretch.`}
            />
          </div>
          <div className="phase-row" aria-hidden={playing ? 'true' : undefined}>
            {PHASES.map((p) => (
              <span key={p.id} className={`phase ${shownPhase === p.id ? 'is-on' : ''}`}>
                {p.label}
              </span>
            ))}
          </div>
          <div className="stage-controls">
            <button
              type="button"
              className="btn"
              onClick={() => setPlaying((v) => !v)}
              aria-label={playing ? 'Pause animation' : 'Play animation'}
            >
              {playing ? <Pause size={18} aria-hidden="true" strokeWidth={2.5} /> : <Play size={18} aria-hidden="true" strokeWidth={2.5} />}
              {playing ? 'Pause' : 'Play'}
            </button>
            {!playing ? (
              <div className="seg" role="group" aria-label="Show position">
                <button type="button" aria-pressed={staticPose === 0} onClick={() => setStaticPose(0)}>
                  Start
                </button>
                <button type="button" aria-pressed={staticPose === 1} onClick={() => setStaticPose(1)}>
                  Stretch
                </button>
              </div>
            ) : null}
            <button type="button" className="btn" aria-pressed={ghost} onClick={() => setGhost((g) => !g)}>
              {ghost ? <EyeOff size={18} aria-hidden="true" strokeWidth={2.5} /> : <Eye size={18} aria-hidden="true" strokeWidth={2.5} />}
              Ghost
            </button>
          </div>
          <p className="stage-key">
            <i aria-hidden="true" /> Highlighted = where you feel it
          </p>
        </section>

        {/* ── Info ── */}
        <div className="detail-info">
          <p className="eyebrow">{home.name}</p>
          <h1 className="detail-title">{s.name}</h1>
          <p className="detail-summary">{s.summary}</p>
          <div className="tag-row">
            <LevelPips level={s.level} />
            <span className="tag">
              <Clock size={13} aria-hidden="true" strokeWidth={2.5} /> {s.hold}s hold
            </span>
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
          <p className="detail-desc">{s.description}</p>
          <div className="target-chips">
            <span className="target-label">Targets</span>
            {s.regions.map((r) => (
              <Link key={r} to={`/explore/${r}`} className={`tag is-toned tone-${REGION_BY_ID[r].tone}`}>
                {REGION_BY_ID[r].name}
              </Link>
            ))}
            {s.secondary.map((r) => (
              <Link key={r} to={`/explore/${r}`} className="tag">
                + {REGION_BY_ID[r].name}
              </Link>
            ))}
          </div>
          <HoldTimer key={s.id} stretch={s} />
        </div>
      </div>

      {/* ── How-to ── */}
      <div className="howto">
        <section className="card howto-steps" aria-labelledby="steps-h">
          <h2 id="steps-h">How to do it</h2>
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
        </section>

        <div className="howto-side">
          <section className="card howto-cues block-toned tone-yellow" aria-labelledby="cues-h">
            <h2 id="cues-h">
              <Lightbulb size={22} aria-hidden="true" strokeWidth={2.5} /> Form cues
            </h2>
            <ul>
              {s.cues.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
          <section className="card howto-caution" aria-labelledby="caution-h">
            <h2 id="caution-h">
              <AlertTriangle size={22} aria-hidden="true" strokeWidth={2.5} /> Careful
            </h2>
            <p>{s.caution}</p>
            <p className="fineprint">Stretch to mild tension, never pain. Not medical advice.</p>
          </section>
        </div>

        <section className="card howto-map" aria-labelledby="map-h">
          <h2 id="map-h">Muscle map</h2>
          <div className="howto-maps">
            <figure>
              <BodyMap side="front" primary={s.regions} secondary={s.secondary} labels="highlighted" title={`Front body map: ${s.name} targets`} />
              <figcaption>Front</figcaption>
            </figure>
            <figure>
              <BodyMap side="back" primary={s.regions} secondary={s.secondary} labels="highlighted" title={`Back body map: ${s.name} targets`} />
              <figcaption>Back</figcaption>
            </figure>
          </div>
          <div className="legend">
            <span>
              <i className="lg-primary" /> Primary
            </span>
            <span>
              <i className="lg-secondary" /> Secondary
            </span>
          </div>
        </section>
      </div>

      {related.length ? (
        <section className="section" aria-labelledby="rel-h">
          <div className="section-head">
            <h2 id="rel-h">Pairs well with</h2>
          </div>
          <div className="card-grid">
            {related.map((r) => (
              <StretchCard key={r.id} s={r} compact />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
