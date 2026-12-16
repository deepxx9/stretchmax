import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  ExternalLink,
  Footprints,
  Info,
  Play,
  PersonStanding,
  Sparkles,
} from 'lucide-react'
import { COURSE_BY_ID, dayPlan, sessionMoves, totalDays, type NoteSection } from '../data/courses'
import { LevelPips } from '../components/LevelPips'
import { StretchRow } from '../components/StretchCard'
import { courseStore, doneCount, doneToday, nextDay, useCourses } from '../lib/courseProgress'
import { useAuth } from '../lib/auth'
import NotFound from './NotFound'

const NOTE_ICON: Record<NoteSection['kind'], typeof Info> = {
  about: Sparkles,
  walk: Footprints,
  stand: PersonStanding,
  gym: Dumbbell,
  warn: AlertTriangle,
  info: Info,
}

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>()
  const c = id ? COURSE_BY_ID[id] : undefined
  const enrolled = useCourses()
  const auth = useAuth()
  const navigate = useNavigate()
  const [confirmLeave, setConfirmLeave] = useState(false)

  useEffect(() => {
    if (c) document.title = `${c.title} · StretchMax`
  }, [c])

  if (!c) return <NotFound />

  const e = enrolled[c.id]
  const total = totalDays(c)
  const done = doneCount(e)
  const next = nextDay(e, total)
  const finished = next >= total
  const today = doneToday(e)
  const plan = dayPlan(c, Math.min(next, total - 1))
  const todayMoves = sessionMoves(plan.phase.session)

  let dayCursor = 0

  return (
    <div className="container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/courses">Courses</Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight size={14} />
          </li>
          <li aria-current="page">{c.title}</li>
        </ol>
      </nav>

      <div className="course-top">
        <section className={`course-hero card block-toned tone-${c.tone}`} aria-labelledby="course-h">
          <p className="course-card-kicker">
            <CalendarDays size={16} aria-hidden="true" strokeWidth={2.5} /> {total} days
            <span aria-hidden="true">·</span>
            <Clock size={16} aria-hidden="true" strokeWidth={2.5} /> ~{c.minutes} min a day
          </p>
          <h1 id="course-h">{c.title}</h1>
          <p className="course-hero-tagline">{c.tagline}</p>
          <p className="course-hero-who">
            <strong>For:</strong> {c.who}
          </p>
          <LevelPips level={c.level} />
        </section>

        <section className="course-commit card" aria-labelledby="commit-h">
          {e ? (
            <>
              <h2 id="commit-h">{finished ? 'Course complete!' : today ? 'Done for today' : `Day ${next + 1} is ready`}</h2>
              <div className="course-progress">
                <div className="rank-bar" role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
                  <i style={{ width: `${Math.max(3, (done / total) * 100)}%` }} />
                </div>
                <span className="course-progress-num">
                  {done}/{total}
                </span>
              </div>
              {!finished ? (
                <p className="course-commit-sub">
                  {plan.phase.title} · {sessionMoves(plan.phase.session).length} moves
                </p>
              ) : (
                <p className="course-commit-sub">All {total} days done. Run it again any time, or start another course.</p>
              )}
              <Link to={`/courses/${c.id}/day/${Math.min(next, total - 1) + 1}`} className="btn btn-primary btn-lg">
                <Play size={20} aria-hidden="true" strokeWidth={2.5} />
                {finished ? 'Repeat final day' : today ? `Start day ${next + 1} early` : `Start day ${next + 1}`}
              </Link>
              {confirmLeave ? (
                <div className="course-leave">
                  <span>Leave and erase progress?</span>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      courseStore.leave(c.id)
                      setConfirmLeave(false)
                    }}
                  >
                    Yes, leave
                  </button>
                  <button type="button" className="btn" onClick={() => setConfirmLeave(false)}>
                    Keep going
                  </button>
                </div>
              ) : (
                <button type="button" className="link-btn" onClick={() => setConfirmLeave(true)}>
                  Leave course
                </button>
              )}
            </>
          ) : (
            <>
              <h2 id="commit-h">Commit to it</h2>
              <p className="course-commit-sub">
                One session a day, {total} days. Miss a day? It waits for you.
                {auth.status === 'signed-in' ? ' Progress syncs to your account.' : ' Sign in to sync progress across devices.'}
              </p>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  courseStore.enroll(c.id)
                  navigate(`/courses/${c.id}/day/1`)
                }}
              >
                <Check size={20} aria-hidden="true" strokeWidth={2.5} /> Commit &amp; start day 1
              </button>
              <button type="button" className="link-btn" onClick={() => courseStore.enroll(c.id)}>
                Commit, start later
              </button>
            </>
          )}
          {e ? (
            <ol className="day-grid" aria-label="Days">
              {Array.from({ length: total }).map((_, d) => (
                <li key={d}>
                  <Link
                    to={`/courses/${c.id}/day/${d + 1}`}
                    className={`day-cell ${e.completed[d] ? 'is-done' : ''} ${d === next ? 'is-next' : ''}`}
                    aria-label={`Day ${d + 1}${e.completed[d] ? ', done' : ''}`}
                  >
                    {e.completed[d] ? <Check size={12} strokeWidth={3} aria-hidden="true" /> : d + 1}
                  </Link>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      </div>

      {c.disclaimer ? (
        <p className="course-disclaimer">
          <Info size={18} aria-hidden="true" strokeWidth={2.5} />
          <span>{c.disclaimer}</span>
        </p>
      ) : null}

      {!finished ? (
        <section className="section" aria-labelledby="today-h">
          <div className="section-head">
            <div>
              <p className="eyebrow">{e ? (today ? 'Up next' : 'Today') : 'Day 1'}</p>
              <h2 id="today-h">
                Day {next + 1}: {todayMoves.length} moves, ~{c.minutes} min
              </h2>
            </div>
          </div>
          <div className="today-session card strength">
            <p className="strength-intro">{plan.phase.focus}</p>
            <ol className="phase-moves">
              {todayMoves.map(({ item, move }, k) => (
                <li key={`${move.id}-${k}`}>
                  <StretchRow s={move} />
                  <p className="phase-dose">
                    <strong>{item.dose ?? move.dose ?? `${move.hold}s${move.perSide ? ' each side' : ''}`}</strong>
                    {item.cue ? <span> · {item.cue}</span> : null}
                  </p>
                </li>
              ))}
            </ol>
            {e ? (
              <Link to={`/courses/${c.id}/day/${next + 1}`} className="btn btn-primary btn-lg">
                <Play size={20} aria-hidden="true" strokeWidth={2.5} /> Start day {next + 1}
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  courseStore.enroll(c.id)
                  navigate(`/courses/${c.id}/day/1`)
                }}
              >
                <Play size={20} aria-hidden="true" strokeWidth={2.5} /> Commit &amp; start day 1
              </button>
            )}
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="plan-h">
        <details className="plan-fold card">
          <summary id="plan-h">
            <span>
              Full plan: {c.phases.length} phases, {total} days
            </span>
          </summary>
        <div className="phase-list">
          {c.phases.map((p, i) => {
            const from = dayCursor + 1
            dayCursor += p.days
            const moves = sessionMoves(p.session)
            return (
              <article key={p.title} className={`phase card ${e && i === plan.phaseIndex && !finished ? 'is-current' : ''}`}>
                <header className="phase-head">
                  <span className={`phase-num block-toned tone-${c.tone}`}>{i + 1}</span>
                  <div>
                    <h3>{p.title}</h3>
                    <p className="phase-days">
                      Days {from}–{dayCursor} · {moves.length} moves
                    </p>
                  </div>
                </header>
                <p className="phase-focus">{p.focus}</p>
                <ol className="phase-moves">
                  {moves.map(({ item, move }, k) => (
                    <li key={`${move.id}-${k}`}>
                      <StretchRow s={move} />
                      <p className="phase-dose">
                        <strong>{item.dose ?? move.dose ?? `${move.hold}s${move.perSide ? ' each side' : ''}`}</strong>
                        {item.cue ? <span> · {item.cue}</span> : null}
                      </p>
                    </li>
                  ))}
                </ol>
              </article>
            )
          })}
        </div>
        </details>
      </section>

      {c.strength ? (
        <section className="section" aria-labelledby="strength-h">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <Dumbbell size={14} aria-hidden="true" /> Strength
              </p>
              <h2 id="strength-h">Add to your next workout</h2>
            </div>
            <Link to="/exercises" className="btn">
              Exercise library <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
            </Link>
          </div>
          <div className="strength card">
            <p className="strength-intro">{c.strength.intro}</p>
            <ol className="strength-list">
              {sessionMoves(c.strength.items).map(({ item, move }) => (
                <li key={move.id}>
                  <StretchRow s={move} />
                  <p className="phase-dose">
                    <strong>{item.dose ?? move.dose}</strong>
                    {item.cue ? <span> · {item.cue}</span> : null}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="notes-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Coaching notes</p>
            <h2 id="notes-h">Beyond the exercises</h2>
          </div>
        </div>
        <div className="note-grid">
          {c.notes.map((n) => {
            const Icon = NOTE_ICON[n.kind]
            return (
              <article key={n.title} className={`note card note-${n.kind}`}>
                <h3>
                  <Icon size={20} aria-hidden="true" strokeWidth={2.5} /> {n.title}
                </h3>
                <ul>
                  {n.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </section>

      {c.sources?.length ? (
        <section className="section course-sources" aria-labelledby="src-h">
          <h2 id="src-h" className="list-h">
            <BookOpen size={20} aria-hidden="true" strokeWidth={2.5} /> Sources &amp; further reading
          </h2>
          <ul>
            {c.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label} <ExternalLink size={12} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="course-bottom-cta">
        <Link to="/courses" className="btn">
          All courses <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
        </Link>
      </div>
    </div>
  )
}
