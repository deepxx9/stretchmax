import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Hand, Lightbulb, Pause, PartyPopper, Play, SkipForward, X } from 'lucide-react'
import { COURSE_BY_ID, dayPlan, sessionMoves, totalDays } from '../data/courses'
import { REGION_BY_ID } from '../data/regions'
import type { Stretch } from '../data/stretches'
import { StretchDemo } from '../components/StretchDemo'
import { StepList } from '../components/StepList'
import { demoFrames, holdIndex, useWalkthrough } from '../lib/walkthrough'
import { MoveTracker } from '../components/RepLogger'
import type { HoldInfo } from '../components/HoldTimer'
import { courseStore } from '../lib/courseProgress'
import { isHolding, usesHoldTimer } from '../lib/dose'
import { useSettings } from '../lib/settings'
import { cues, useWakeLock } from '../lib/cues'
import NotFound from './NotFound'

type Rest = { next: number; left: number; paused: boolean }

const doseText = (move: Stretch, dose: string | null | undefined) => dose ?? `${move.hold}s${move.perSide ? ' each side' : ''}`

export default function CourseSession() {
  const { id, day } = useParams<{ id: string; day: string }>()
  const c = id ? COURSE_BY_ID[id] : undefined
  const total = c ? totalDays(c) : 0
  const dayIndex = Math.max(0, Math.min(total - 1, Number(day) - 1 || 0))
  const [settings] = useSettings()
  const [step, setStep] = useState(0)
  const [doneSteps, setDoneSteps] = useState<Set<number>>(new Set())
  const [handsFree, setHandsFree] = useState(settings.handsFree)
  const [rest, setRest] = useState<Rest | null>(null)
  const [autoStart, setAutoStart] = useState<number | null>(null)
  const [hold, setHold] = useState<HoldInfo | null>(null)
  const marked = useRef(false)
  const topRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const advanced = useRef(false)

  useEffect(() => {
    if (c) document.title = `Day ${dayIndex + 1} · ${c.title} · StretchMax`
  }, [c, dayIndex])

  const plan = c ? dayPlan(c, dayIndex) : null
  const moves = useMemo(() => {
    const p = c ? dayPlan(c, dayIndex) : null
    return p ? sessionMoves(p.phase.session) : []
  }, [c, dayIndex])
  const finished = step >= moves.length && moves.length > 0
  const current = !finished ? moves[step]?.move : undefined
  const frames = current ? demoFrames(current) : null
  const walk = useWalkthrough(frames, `${step}-${current?.id ?? ''}`, { holding: isHolding(hold) })

  useWakeLock(!!rest && !rest.paused)

  useEffect(() => {
    if (finished && c && !marked.current) {
      marked.current = true
      courseStore.enroll(c.id)
      courseStore.completeDay(c.id, dayIndex)
    }
  }, [finished, c, dayIndex])

  // Every advance: back to the top, and move focus to the new move's title.
  useEffect(() => {
    if (!advanced.current) return
    topRef.current?.scrollIntoView({ block: 'start', behavior: settings.reduceMotion ? 'auto' : 'smooth' })
    titleRef.current?.focus({ preventScroll: true })
  }, [step, rest === null, settings.reduceMotion]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback(
    (n: number, opts: { auto?: boolean } = {}) => {
      advanced.current = true
      const target = Math.max(0, Math.min(moves.length, n))
      setRest(null)
      setHold(null)
      setAutoStart(opts.auto && target < moves.length && usesHoldTimer(moves[target].move) ? target : null)
      setStep(target)
    },
    [moves],
  )

  // Rest countdown between moves (hands-free). The callback owns the transition.
  const restRef = useRef(rest)
  useEffect(() => {
    restRef.current = rest
  })
  const restRunning = !!rest && !rest.paused
  useEffect(() => {
    if (!restRunning) return
    const t = window.setInterval(() => {
      const r = restRef.current
      if (!r || r.paused) return
      if (r.left <= 1) {
        restRef.current = null
        go(r.next, { auto: true })
      } else {
        if (r.left <= 4) cues.tick()
        const nextRest = { ...r, left: r.left - 1 }
        restRef.current = nextRest
        setRest(nextRest)
      }
    }, 1000)
    return () => window.clearInterval(t)
  }, [restRunning, go])

  if (!c || !plan) return <NotFound />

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

  const onMoveDone = () => {
    setDoneSteps((d) => new Set(d).add(step))
    const next = step + 1
    advanced.current = true
    if (handsFree && next < moves.length) {
      const n = moves[next]
      setRest({ next, left: settings.rest, paused: false })
      cues.next(n.move.name)
    } else window.setTimeout(() => go(next), 1200)
  }

  const nextUp = rest ? moves[rest.next] : null
  const nextFrames = nextUp ? demoFrames(nextUp.move) : null
  const nextPhoto = nextFrames?.[holdIndex(nextFrames)]?.src

  return (
    <div className="container session" ref={topRef}>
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
        <button
          type="button"
          className={`btn session-hf${handsFree ? ' is-on' : ''}`}
          aria-pressed={handsFree}
          onClick={() => setHandsFree((v) => !v)}
          title="Hands-free: rest, then start the next hold automatically"
        >
          <Hand size={18} aria-hidden="true" strokeWidth={2.5} />
          <span className="session-hf-text">Hands-free</span>
        </button>
        <ol className="session-steps" aria-hidden="true">
          {moves.map((_, k) => (
            <li key={k} className={k < step ? (doneSteps.has(k) ? 'is-done' : 'is-skip') : k === step ? 'is-on' : ''} />
          ))}
        </ol>
      </div>

      {rest && nextUp ? (
        <section className={`card session-rest tone-${c.tone}`} aria-labelledby="rest-h" aria-live="polite">
          <div className="session-rest-photo">
            {nextPhoto ? (
              <img src={nextPhoto} alt="" width={720} height={480} />
            ) : (
              <span className={`session-rest-tile block-toned tone-${REGION_BY_ID[nextUp.move.regions[0]].tone}`}>{REGION_BY_ID[nextUp.move.regions[0]].name}</span>
            )}
          </div>
          <div className="session-rest-body">
            <p className="eyebrow">Nice. Rest, then next up</p>
            <h1 id="rest-h" className="session-rest-title" ref={titleRef} tabIndex={-1}>
              {nextUp.move.name}
            </h1>
            <p className="session-dose">{doseText(nextUp.move, nextUp.item.dose ?? nextUp.move.dose)}</p>
            <p className="session-rest-count" aria-hidden="true">
              {rest.left}
            </p>
            <p className="sr-only">
              {usesHoldTimer({ dose: nextUp.item.dose ?? nextUp.move.dose }) ? `Starts automatically in ${rest.left} seconds.` : 'Next up. Tap when done with each set.'}
            </p>
            <p className="session-rest-hint">
              {usesHoldTimer({ dose: nextUp.item.dose ?? nextUp.move.dose }) ? 'The hold starts automatically.' : 'Sets move: tap when each set is done.'}
            </p>
            <div className="session-rest-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => go(rest.next, { auto: true })}>
                <SkipForward size={20} aria-hidden="true" strokeWidth={2.5} /> Skip rest
              </button>
              <button type="button" className="btn btn-lg" onClick={() => setRest({ ...rest, paused: !rest.paused })} aria-pressed={rest.paused}>
                {rest.paused ? <Play size={20} aria-hidden="true" strokeWidth={2.5} /> : <Pause size={20} aria-hidden="true" strokeWidth={2.5} />}
                {rest.paused ? 'Resume' : 'Pause'}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="detail session-main">
            <div className="session-title">
              <p className="eyebrow">{plan.phase.title}</p>
              <h1 className="detail-title" ref={titleRef} tabIndex={-1}>
                {move.name}
              </h1>
              <p className="session-dose">{doseText(move, dosed.dose)}</p>
              {item.cue ? (
                <p className="session-cue">
                  <Lightbulb size={18} aria-hidden="true" strokeWidth={2.5} /> {item.cue}
                </p>
              ) : null}
            </div>
            <section className={`detail-stage card tone-${c.tone}`} aria-label="Demonstration">
              <StretchDemo key={move.id} s={move} eager walk={walk} frames={frames} hold={hold} />
            </section>
            <div className="session-track">
              <MoveTracker key={`${step}-${move.id}`} s={dosed} onDone={onMoveDone} onStatus={setHold} autoStart={autoStart === step} />
            </div>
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
        </>
      )}
    </div>
  )
}
