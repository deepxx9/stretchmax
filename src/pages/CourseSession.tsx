import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Lightbulb, PartyPopper, SkipForward, X } from 'lucide-react'
import { COURSE_BY_ID, dayPlan, sessionMoves, totalDays } from '../data/courses'
import { StretchDemo } from '../components/StretchDemo'
import { StepList } from '../components/StepList'
import { demoFrames, useWalkthrough } from '../lib/walkthrough'
import { MoveTracker } from '../components/RepLogger'
import { courseStore } from '../lib/courseProgress'
import NotFound from './NotFound'

export default function CourseSession() {
  const { id, day } = useParams<{ id: string; day: string }>()
  const c = id ? COURSE_BY_ID[id] : undefined
  const total = c ? totalDays(c) : 0
  const dayIndex = Math.max(0, Math.min(total - 1, Number(day) - 1 || 0))
  const [step, setStep] = useState(0)
  const [doneSteps, setDoneSteps] = useState<Set<number>>(new Set())
  const marked = useRef(false)
  const topRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (c) document.title = `Day ${dayIndex + 1} · ${c.title} · StretchMax`
  }, [c, dayIndex])

  const plan = c ? dayPlan(c, dayIndex) : null
  const moves = plan ? sessionMoves(plan.phase.session) : []
  const finished = step >= moves.length && moves.length > 0
  const current = !finished ? moves[step]?.move : undefined
  const frames = current ? demoFrames(current) : null
  const walk = useWalkthrough(frames, `${step}-${current?.id ?? ''}`)

  useEffect(() => {
    if (finished && c && !marked.current) {
      marked.current = true
      courseStore.enroll(c.id)
      courseStore.completeDay(c.id, dayIndex)
    }
  }, [finished, c, dayIndex])

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [step])

  if (!c || !plan) return <NotFound />

  const go = (n: number) => setStep(Math.max(0, Math.min(moves.length, n)))

  if (finished) {
    const isLast = dayIndex + 1 >= total
    return (
      <div className="container">
        <section className={`session-done card block-toned tone-${c.tone}`} aria-live="polite">
          <PartyPopper size={48} aria-hidden="true" strokeWidth={2.2} />
          <h1>Day {dayIndex + 1} done!</h1>
          <p>
            {doneSteps.size} of {moves.length} moves logged · {c.title}
          </p>
          <div className="session-done-actions">
            <Link to={`/courses/${c.id}`} className="btn btn-lg">
              Back to course
            </Link>
            {isLast ? (
              <Link to="/courses" className="btn btn-primary btn-lg">
                Pick your next course <ArrowRight size={20} aria-hidden="true" strokeWidth={2.5} />
              </Link>
            ) : (
              <Link to="/me" className="btn btn-primary btn-lg">
                See my score <ArrowRight size={20} aria-hidden="true" strokeWidth={2.5} />
              </Link>
            )}
          </div>
        </section>
      </div>
    )
  }

  const { item, move } = moves[step]
  const dosed = { ...move, dose: item.dose ?? move.dose }

  return (
    <div className="container" ref={topRef}>
      <div className="session-bar">
        <Link to={`/courses/${c.id}`} className="btn btn-icon" aria-label="Exit session">
          <X size={20} aria-hidden="true" strokeWidth={2.5} />
        </Link>
        <div className="session-bar-text">
          <span className="eyebrow">
            {c.title} · Day {dayIndex + 1}
          </span>
          <strong>
            Move {step + 1} of {moves.length}
          </strong>
        </div>
        <ol className="session-steps" aria-hidden="true">
          {moves.map((_, k) => (
            <li key={k} className={k < step ? (doneSteps.has(k) ? 'is-done' : 'is-skip') : k === step ? 'is-on' : ''} />
          ))}
        </ol>
      </div>

      <div className="detail session-main">
        <section className={`detail-stage card tone-${c.tone}`} aria-label="Demonstration">
          <StretchDemo key={move.id} s={move} eager walk={walk} frames={frames} />
        </section>
        <div className="detail-info">
          <p className="eyebrow">{plan.phase.title}</p>
          <h1 className="detail-title">{move.name}</h1>
          <p className="session-dose">{dosed.dose ?? `${move.hold}s${move.perSide ? ' each side' : ''}`}</p>
          {item.cue ? (
            <p className="session-cue">
              <Lightbulb size={18} aria-hidden="true" strokeWidth={2.5} /> {item.cue}
            </p>
          ) : null}
          <MoveTracker
            key={`${step}-${move.id}`}
            s={dosed}
            onDone={() => {
              setDoneSteps((d) => new Set(d).add(step))
              window.setTimeout(() => go(step + 1), 1200)
            }}
          />
          <div className="session-nav">
            <button type="button" className="btn" onClick={() => go(step - 1)} disabled={step === 0}>
              <ArrowLeft size={18} aria-hidden="true" strokeWidth={2.5} /> Back
            </button>
            <button type="button" className="btn" onClick={() => go(step + 1)}>
              {doneSteps.has(step) ? (
                <>
                  Next <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
                </>
              ) : (
                <>
                  Skip <SkipForward size={18} aria-hidden="true" strokeWidth={2.5} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <details className="card session-steps-card">
        <summary>
          <Check size={18} aria-hidden="true" strokeWidth={2.5} /> All steps with pictures
        </summary>
        <StepList s={move} frames={frames} walk={walk} compact />
        {move.tips?.length ? (
          <ul className="howto-tips">
            {move.tips.map((t) => (
              <li key={t}>
                <Lightbulb size={18} aria-hidden="true" strokeWidth={2.5} />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </details>
    </div>
  )
}
