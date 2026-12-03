import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Crown, Lock, Sparkles, Trophy, Users } from 'lucide-react'
import { STRETCHES, STRETCH_BY_ID } from '../data/stretches'
import { REGIONS, type RegionId } from '../data/regions'
import { BodyMap, type MapSide } from '../components/BodyMap'
import { StretchCard } from '../components/StretchCard'
import { StretchFigure, usePoseLoop, usePrefersReducedMotion } from '../figure/StretchFigure'
import { useActivity } from '../lib/activity'
import { computeStats } from '../lib/score'
import { regionCounts } from '../lib/counts'

const HERO_ROTATION = ['worlds-greatest', 'side-bend', 'downward-dog', 'kneeling-hip-flexor', 'deep-squat']
  .map((id) => STRETCH_BY_ID[id])
  .filter(Boolean)

const QUICK_FIXES: { title: string; blurb: string; regions: RegionId[]; tone: string }[] = [
  { title: 'Desk Neck', blurb: 'For screen-hunched shoulders and a stiff neck.', regions: ['neck', 'upper-back', 'chest'], tone: 'lilac' },
  { title: 'Runner’s Legs', blurb: 'Calves, hamstrings and quads after miles.', regions: ['calves', 'hamstrings', 'quads'], tone: 'mint' },
  { title: 'Tight Hips', blurb: 'Undo eight hours of sitting.', regions: ['hips', 'glutes'], tone: 'orange' },
  { title: 'Lower Back SOS', blurb: 'Gentle decompression and release.', regions: ['lower-back'], tone: 'blue' },
  { title: 'Gamer Wrists', blurb: 'Forearms and wrists that click all day.', regions: ['wrists', 'arms'], tone: 'pink' },
  { title: 'Squat Deeper', blurb: 'Ankles, hips and knees for full depth.', regions: ['ankles', 'hips', 'knees'], tone: 'yellow' },
]

function HeroStage() {
  const reduced = usePrefersReducedMotion()
  const [i, setI] = useState(0)
  const s = HERO_ROTATION[i % HERO_ROTATION.length]
  const { pose } = usePoseLoop(s.poses, !reduced, (phase) => {
    // advance to the next stretch at the end of each loop
    if (phase === 'start') setI((n) => n + 1)
  })
  return (
    <figure className="hero-stage card">
      <div className="hero-stage-top">
        <span className="tag is-toned tone-yellow">
          <Sparkles size={13} aria-hidden="true" strokeWidth={2.5} /> Live demo
        </span>
        <span className="hero-stage-dots" aria-hidden="true">
          {HERO_ROTATION.map((_, k) => (
            <i key={k} className={k === i % HERO_ROTATION.length ? 'on' : ''} />
          ))}
        </span>
      </div>
      <StretchFigure pose={reduced ? s.poses[1] : pose} fitTo={s.poses} view={s.view} highlight={s.highlight} mat={s.mat} title={`${s.name} demonstration`} />
      <figcaption>
        <Link to={`/stretch/${s.id}`} className="hero-stage-link">
          <span>
            <small>Now demoing</small>
            {s.name}
          </span>
          <ArrowRight size={20} aria-hidden="true" strokeWidth={2.5} />
        </Link>
      </figcaption>
    </figure>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [side, setSide] = useState<MapSide>('front')
  const log = useActivity()
  const stats = useMemo(() => computeStats(log), [log])
  const counts = useMemo(() => regionCounts(), [])
  const noGear = STRETCHES.filter((s) => s.equipment === 'none').length

  const today = useMemo(() => {
    const d = new Date()
    const n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()
    return STRETCHES[n % STRETCHES.length]
  }, [])

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow">Mobility, gamified</p>
          <h1 className="hero-title">
            Stretch more.
            <span className="hero-hl">Move better.</span>
          </h1>
          <p className="lede">
            Tap where it’s tight, learn the stretch from a moving demo, hold it with the timer and watch your Stretch Score climb.
          </p>
          <div className="hero-ctas">
            <Link to="/explore" className="btn btn-primary btn-lg">
              Open the body map <ArrowRight size={20} aria-hidden="true" strokeWidth={2.5} />
            </Link>
            <Link to="/library" className="btn btn-lg">
              Browse {STRETCHES.length} stretches
            </Link>
          </div>
          <dl className="hero-stats">
            <div className="block-toned tone-mint">
              <dt>Stretches</dt>
              <dd>{STRETCHES.length}</dd>
            </div>
            <div className="block-toned tone-blue">
              <dt>Body zones</dt>
              <dd>{REGIONS.length}</dd>
            </div>
            <div className="block-toned tone-pink">
              <dt>Need no gear</dt>
              <dd>{noGear}</dd>
            </div>
          </dl>
        </div>
        <HeroStage />
      </section>

      {/* ── Body map ── */}
      <section className="section container" aria-labelledby="map-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Body map</p>
            <h2 id="map-h">Where’s it tight?</h2>
          </div>
          <Link to="/explore" className="btn">
            Full explorer <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
          </Link>
        </div>
        <div className="home-map card">
          <div className="home-map-figure">
            <div className="seg" role="group" aria-label="Body side">
              <button type="button" aria-pressed={side === 'front'} onClick={() => setSide('front')}>
                Front
              </button>
              <button type="button" aria-pressed={side === 'back'} onClick={() => setSide('back')}>
                Back
              </button>
            </div>
            <BodyMap side={side} onSelect={(r) => navigate(`/explore/${r}`)} counts={counts} />
          </div>
          <div className="home-map-side">
            <h3>Tap a zone. Get the fix.</h3>
            <p className="lede">Every block on the body is a region. Pick one to see the stretches that target it — with the muscles labelled.</p>
            <ul className="region-grid" aria-label="All body regions">
              {REGIONS.map((r) => (
                <li key={r.id}>
                  <Link to={`/explore/${r.id}`} className={`region-tile tone-${r.tone}`}>
                    <span className="region-swatch" aria-hidden="true" />
                    <span className="region-tile-name">{r.name}</span>
                    <span className="region-tile-count">{counts[r.id]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Quick fixes ── */}
      <section className="section container" aria-labelledby="fix-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Quick fixes</p>
            <h2 id="fix-h">Pick your problem</h2>
          </div>
        </div>
        <ul className="fix-grid">
          {QUICK_FIXES.map((f) => (
            <li key={f.title}>
              <Link to={`/library?regions=${f.regions.join(',')}`} className={`fix-tile card block-toned tone-${f.tone}`}>
                <h3>{f.title}</h3>
                <p>{f.blurb}</p>
                <span className="fix-go">
                  See stretches <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Stretch of the day + featured ── */}
      <section className="section container" aria-labelledby="today-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <CalendarCheck size={14} aria-hidden="true" /> Daily pick
            </p>
            <h2 id="today-h">Stretch of the day</h2>
          </div>
          <Link to="/library" className="btn">
            All stretches <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
          </Link>
        </div>
        <div className="today-grid">
          <StretchCard s={today} />
          {STRETCHES.filter((s) => s.id !== today.id && s.level === 1)
            .slice(0, 3)
            .map((s) => (
              <StretchCard key={s.id} s={s} compact />
            ))}
        </div>
      </section>

      {/* ── Roadmap teaser ── */}
      <section className="section container" aria-labelledby="soon-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Coming soon</p>
            <h2 id="soon-h">Stretch with your squad</h2>
          </div>
        </div>
        <div className="soon-grid">
          <article className="soon-card card">
            <div className="soon-icon block-toned tone-yellow" aria-hidden="true">
              <Trophy size={26} strokeWidth={2.5} />
            </div>
            <h3>Friends leaderboard</h3>
            <p>Weekly rankings by minutes stretched and diversity. Bragging rights included.</p>
            <ol className="mini-board" aria-label="Leaderboard preview">
              <li>
                <span className="mini-rank">1</span>
                <span className="mini-name">
                  <Crown size={14} aria-hidden="true" /> You
                </span>
                <span className="mini-score">{stats.score}</span>
              </li>
              <li className="is-locked">
                <span className="mini-rank">2</span>
                <span className="mini-name">Your friend</span>
                <span className="mini-score">???</span>
              </li>
              <li className="is-locked">
                <span className="mini-rank">3</span>
                <span className="mini-name">Another friend</span>
                <span className="mini-score">???</span>
              </li>
            </ol>
          </article>
          <article className="soon-card card">
            <div className="soon-icon block-toned tone-mint" aria-hidden="true">
              <CalendarCheck size={26} strokeWidth={2.5} />
            </div>
            <h3>Custom plans</h3>
            <p>Build your own routines from the library — morning wake-ups, post-run cool-downs, desk breaks.</p>
            <span className="tag">
              <Lock size={13} aria-hidden="true" /> Needs an account
            </span>
          </article>
          <article className="soon-card card">
            <div className="soon-icon block-toned tone-pink" aria-hidden="true">
              <Users size={26} strokeWidth={2.5} />
            </div>
            <h3>Your stretch profile</h3>
            <p>
              Your Stretch Score and Diversity rating are already tracking on this device — accounts will sync them everywhere.
            </p>
            <Link to="/me" className="btn">
              See my profile <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
            </Link>
          </article>
        </div>
      </section>
    </>
  )
}
