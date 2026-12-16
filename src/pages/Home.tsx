import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarCheck, Dumbbell, Play, PersonStanding, Search, ShieldCheck, Zap } from 'lucide-react'
import { LIBRARY, MAIN_KINDS, STRETCHES, stretchesForRegion } from '../data/stretches'
import { REGIONS, REGION_BY_ID, type RegionId } from '../data/regions'
import { BodyMap, REGIONS_ON_SIDE, type MapSide } from '../components/BodyMap'
import { StretchCard, StretchRow } from '../components/StretchCard'
import { regionCounts } from '../lib/counts'
import { COURSES, COURSE_BY_ID, dayPlan, sessionMoves, totalDays } from '../data/courses'
import { ROUTINES, routineMinutes } from '../data/routines'
import { doneToday, nextDay, useCourses } from '../lib/courseProgress'

/** The course you're on: the one with the most recent activity that isn't finished. */
function ContinueCourse() {
  const enrolled = useCourses()
  const last = (e: (typeof enrolled)[string]) => Math.max(Date.parse(e.startedAt), ...Object.values(e.completed).map((t) => Date.parse(t)))
  const e = Object.values(enrolled)
    .filter((x) => COURSE_BY_ID[x.courseId] && nextDay(x, totalDays(COURSE_BY_ID[x.courseId])) < totalDays(COURSE_BY_ID[x.courseId]))
    .sort((a, b) => last(b) - last(a))[0]
  if (!e) return null
  const c = COURSE_BY_ID[e.courseId]
  const day = nextDay(e, totalDays(c))
  const moves = sessionMoves(dayPlan(c, day).phase.session).length
  return (
    <Link to={`/courses/${c.id}/day/${day + 1}`} className={`continue-tile card block-toned tone-${c.tone}`}>
      <span>
        <small>{doneToday(e) ? 'Done for today · keep going?' : 'Continue your course'}</small>
        <strong>
          {c.title}: Day {day + 1}
        </strong>
        <small>
          {moves} moves · ~{c.minutes} min
        </small>
      </span>
      <span className="continue-go">
        <Play size={20} aria-hidden="true" strokeWidth={2.5} /> Start
      </span>
    </Link>
  )
}

function StartPanel() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  return (
    <section className="start container" aria-labelledby="start-h">
      <p className="eyebrow">Stretch more. Move better.</p>
      <h1 id="start-h" className="start-title">
        What do you want to do?
      </h1>

      <ContinueCourse />

      <form
        className="start-search"
        role="search"
        onSubmit={(ev) => {
          ev.preventDefault()
          navigate(q.trim() ? `/library?q=${encodeURIComponent(q.trim())}` : '/library')
        }}
      >
        <label className="search" htmlFor="home-search">
          <span className="sr-only">Find a stretch</span>
          <Search size={20} aria-hidden="true" strokeWidth={2.5} />
          <input
            id="home-search"
            type="search"
            placeholder="Find a stretch: “hamstring”, “neck”, “wall”…"
            value={q}
            onChange={(ev) => setQ(ev.target.value)}
            autoComplete="off"
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      <h2 className="start-sub" id="routines-h">
        Start a routine now
      </h2>
      <p className="start-hint">Pick what’s bugging you. We guide you through each stretch with a timer.</p>
      <ul className="routine-grid" aria-labelledby="routines-h">
        {ROUTINES.map((r) => (
          <li key={r.id}>
            <Link to={`/routine/${r.id}`} className={`routine-tile block-toned tone-${r.tone}`}>
              <span>
                <strong>{r.title}</strong>
                <small>{r.blurb}</small>
                <small className="routine-meta">
                  {r.items.length} stretches · ~{routineMinutes(r)} min
                </small>
              </span>
              <span className="routine-play" aria-hidden="true">
                <Play size={20} strokeWidth={2.5} />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <nav className="start-links" aria-label="Other ways in">
        <a href="#finder" className="btn">
          <PersonStanding size={18} aria-hidden="true" strokeWidth={2.5} /> Pick on a body map
        </a>
        <Link to="/library" className="btn">
          <BookOpen size={18} aria-hidden="true" strokeWidth={2.5} /> All {LIBRARY.length} stretches
        </Link>
        <Link to="/courses" className="btn">
          <CalendarCheck size={18} aria-hidden="true" strokeWidth={2.5} /> Day-by-day courses
        </Link>
        <Link to="/exercises" className="btn">
          <Dumbbell size={18} aria-hidden="true" strokeWidth={2.5} /> Exercises
        </Link>
      </nav>
    </section>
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
      <StartPanel />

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

      <p className="container free-note">
        <ShieldCheck size={18} aria-hidden="true" strokeWidth={2.5} /> Free forever, no core features behind a paywall. <Link to="/about">Why we’re free</Link>
      </p>
    </>
  )
}
