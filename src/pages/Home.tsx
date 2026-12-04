import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Crown, Lock, Sparkles, Trophy, UserRound, ShieldCheck, Zap } from 'lucide-react'
import { LIBRARY, MAIN_KINDS, STRETCHES, STRETCH_BY_ID, stretchesForRegion } from '../data/stretches'
import { REGIONS, REGION_BY_ID, type RegionId } from '../data/regions'
import { BodyMap, REGIONS_ON_SIDE, type MapSide } from '../components/BodyMap'
import { StretchCard, StretchRow } from '../components/StretchCard'
import { StretchDemo } from '../components/StretchDemo'
import { useActivity } from '../lib/activity'
import { computeStats } from '../lib/score'
import { regionCounts } from '../lib/counts'
import { COURSES, totalDays } from '../data/courses'

const FEATURED = ['worlds-greatest-stretch', 'cat-stretch', 'standing-lateral-stretch', 'hamstring-stretch', 'spinal-stretch']
  .map((id) => STRETCH_BY_ID[id])
  .filter(Boolean)

const QUICK_FIXES: { title: string; blurb: string; regions: RegionId[]; tone: string }[] = [
  { title: 'Desk Neck', blurb: 'Hunched shoulders, stiff neck.', regions: ['neck', 'chest', 'upper-back'], tone: 'lilac' },
  { title: 'Runner’s Legs', blurb: 'Calves, hamstrings, quads.', regions: ['calves', 'hamstrings', 'quads'], tone: 'mint' },
  { title: 'Tight Hips', blurb: 'Undo eight hours of sitting.', regions: ['hips', 'glutes'], tone: 'orange' },
  { title: 'Lower Back SOS', blurb: 'Gentle decompression.', regions: ['lower-back', 'core'], tone: 'blue' },
  { title: 'Lifter’s Upper Body', blurb: 'Shoulders, lats, arms.', regions: ['shoulders', 'upper-back', 'arms'], tone: 'pink' },
  { title: 'Squat Deeper', blurb: 'Ankles, hips and glutes.', regions: ['ankles', 'hips', 'glutes'], tone: 'yellow' },
]

function HeroDemo() {
  const [i, setI] = useState(0)
  const s = FEATURED[i % FEATURED.length]
  const next = useCallback(() => setI((n) => n + 1), [])
  return (
    <div className="hero-demo card">
      <div className="hero-demo-top">
        <span className="tag is-toned tone-yellow">
          <Sparkles size={13} aria-hidden="true" strokeWidth={2.5} /> Real demos
        </span>
        <span className="hero-demo-dots" aria-hidden="true">
          {FEATURED.map((_, k) => (
            <i key={k} className={k === i % FEATURED.length ? 'on' : ''} />
          ))}
        </span>
      </div>
      <StretchDemo s={s} controls={false} eager onLoop={next} />
      <Link to={`/stretch/${s.id}`} className="hero-demo-link">
        <span>
          <small>Now showing</small>
          {s.name}
        </span>
        <ArrowRight size={20} aria-hidden="true" strokeWidth={2.5} />
      </Link>
    </div>
  )
}

function Finder() {
  const [side, setSide] = useState<MapSide>('back')
  const [region, setRegion] = useState<RegionId>('hamstrings')
  const counts = useMemo(() => regionCounts(), [])
  const info = REGION_BY_ID[region]
  const { primary, secondary } = stretchesForRegion(region, MAIN_KINDS)
  const list = [...primary, ...secondary]

  const pick = (r: RegionId) => {
    setRegion(r)
    if (!REGIONS_ON_SIDE[side].includes(r)) setSide(side === 'front' ? 'back' : 'front')
  }

  return (
    <div className="finder card">
      <div className="finder-map">
        <div className="seg" role="group" aria-label="Body side">
          <button type="button" aria-pressed={side === 'front'} onClick={() => setSide('front')}>
            Front
          </button>
          <button type="button" aria-pressed={side === 'back'} onClick={() => setSide('back')}>
            Back
          </button>
        </div>
        <BodyMap side={side} selected={region} onSelect={pick} counts={counts} />
      </div>

      <div className="finder-results" aria-live="polite">
        <div className={`finder-head block-toned tone-${info.tone}`}>
          <p className="finder-muscles">{info.muscles}</p>
          <h3>{info.name}</h3>
          <p>{info.blurb}</p>
        </div>
        <ul className="finder-list">
          {list.slice(0, 5).map((s) => (
            <li key={s.id}>
              <StretchRow s={s} />
            </li>
          ))}
        </ul>
        <Link to={`/explore/${region}`} className="btn btn-primary finder-all">
          All {list.length} {info.name.toLowerCase()} stretches <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
        </Link>
        <div className="finder-chips" role="group" aria-label="Or pick a body part">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`chip chip-sm tone-${r.tone}`}
              aria-pressed={r.id === region}
              style={{ '--chip-on': `var(--${r.tone})` } as React.CSSProperties}
              onClick={() => pick(r.id)}
            >
              {r.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const log = useActivity()
  const stats = useMemo(() => computeStats(log), [log])

  const picks = useMemo(() => {
    const d = new Date()
    const seed = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()
    const pool = STRETCHES.filter((s) => s.kind === 'stretch' && s.equipment !== 'partner')
    const out = new Set<number>()
    for (let k = 0; out.size < 4; k++) out.add((seed * 7 + k * 17) % pool.length)
    return [...out].map((i) => pool[i])
  }, [])

  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow">Mobility, gamified</p>
          <h1 className="hero-title">
            Stretch more.
            <span className="hero-hl">Move better.</span>
          </h1>
          <p className="lede">
            Tap the muscle that’s tight, watch a real person demo the stretch, hold it with the timer — and watch your Stretch Score climb.
          </p>
          <div className="hero-ctas">
            <a href="#finder" className="btn btn-primary btn-lg">
              Find my stretch <ArrowRight size={20} aria-hidden="true" strokeWidth={2.5} />
            </a>
            <Link to="/library" className="btn btn-lg">
              Browse all {LIBRARY.length}
            </Link>
          </div>
          <ul className="hero-facts" aria-label="At a glance">
            <li>
              <strong>{STRETCHES.filter((s) => s.kind === 'stretch').length}</strong> stretches
            </li>
            <li>
              <strong>{STRETCHES.filter((s) => s.kind === 'isometric').length}</strong> isometric holds
            </li>
            <li>
              <strong>{REGIONS.length}</strong> body zones
            </li>
          </ul>
          <p className="free-note">
            <ShieldCheck size={18} aria-hidden="true" strokeWidth={2.5} /> Free forever, no core features behind a paywall.{' '}
            <Link to="/about">Why we’re free</Link>
          </p>
        </div>
        <HeroDemo />
      </section>

      <section id="finder" className="section container" aria-labelledby="finder-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Body map</p>
            <h2 id="finder-h">Where’s it tight?</h2>
          </div>
          <Link to="/explore" className="btn">
            Open full map <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
          </Link>
        </div>
        <Finder />
      </section>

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
              <Link to={`/library?regions=${f.regions.join(',')}`} className={`fix-tile block-toned tone-${f.tone}`}>
                <span>
                  <strong>{f.title}</strong>
                  <small>{f.blurb}</small>
                </span>
                <ArrowRight size={22} aria-hidden="true" strokeWidth={2.5} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section container" aria-labelledby="courses-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Courses</p>
            <h2 id="courses-h">Commit to a plan</h2>
          </div>
          <Link to="/courses" className="btn">
            All courses <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
          </Link>
        </div>
        <ul className="fix-grid">
          {COURSES.map((c) => (
            <li key={c.id}>
              <Link to={`/courses/${c.id}`} className={`fix-tile block-toned tone-${c.tone}`}>
                <span>
                  <strong>{c.title}</strong>
                  <small>
                    {totalDays(c)} days · {c.minutes} min a day
                  </small>
                </span>
                <ArrowRight size={22} aria-hidden="true" strokeWidth={2.5} />
              </Link>
            </li>
          ))}
          <li>
            <Link to="/massage-gun" className="fix-tile block-toned tone-pink">
              <span>
                <strong>Massage gun guide</strong>
                <small>Where to point it, for how long</small>
              </span>
              <Zap size={22} aria-hidden="true" strokeWidth={2.5} />
            </Link>
          </li>
        </ul>
      </section>

      <section className="section container" aria-labelledby="today-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <CalendarCheck size={14} aria-hidden="true" /> Today’s picks
            </p>
            <h2 id="today-h">Fresh stretches, every day</h2>
          </div>
          <Link to="/library" className="btn">
            Full library <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
          </Link>
        </div>
        <div className="card-grid">
          {picks.map((s) => (
            <StretchCard key={s.id} s={s} />
          ))}
        </div>
      </section>

      <section className="section container" aria-labelledby="soon-h">
        <div className="soon card">
          <div className="soon-copy">
            <p className="eyebrow">Coming soon</p>
            <h2 id="soon-h">Friends leaderboard: coming soon</h2>
            <p className="lede">
              Soon you’ll be able to compare Stretch Scores with friends. Your score and diversity are already tracking, and they sync when you sign in.
            </p>
            <Link to="/me" className="btn btn-yellow">
              <UserRound size={18} aria-hidden="true" strokeWidth={2.5} /> See my profile
            </Link>
          </div>
          <ol className="mini-board" aria-label="Leaderboard preview">
            <li>
              <span className="mini-rank">1</span>
              <span className="mini-name">
                <Crown size={16} aria-hidden="true" /> You
              </span>
              <span className="mini-score">{stats.score}</span>
            </li>
            <li className="is-locked">
              <span className="mini-rank">2</span>
              <span className="mini-name">
                <Lock size={14} aria-hidden="true" /> Invite a friend
              </span>
              <span className="mini-score">—</span>
            </li>
            <li className="is-locked">
              <span className="mini-rank">3</span>
              <span className="mini-name">
                <Trophy size={14} aria-hidden="true" /> Weekly crown
              </span>
              <span className="mini-score">—</span>
            </li>
          </ol>
        </div>
      </section>
    </>
  )
}
