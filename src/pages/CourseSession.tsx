import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, PartyPopper } from 'lucide-react'
import { COURSE_BY_ID, dayPlan, sessionMoves, totalDays } from '../data/courses'
import { SessionPlayer } from '../components/SessionPlayer'
import { courseStore } from '../lib/courseProgress'
import NotFound from './NotFound'

export default function CourseSession() {
  const { id, day } = useParams<{ id: string; day: string }>()
  const c = id ? COURSE_BY_ID[id] : undefined
  const total = c ? totalDays(c) : 0
  const dayIndex = Math.max(0, Math.min(total - 1, Number(day) - 1 || 0))

  useEffect(() => {
    if (c) document.title = `Day ${dayIndex + 1} · ${c.title} · StretchMax`
  }, [c, dayIndex])

  const plan = c ? dayPlan(c, dayIndex) : null
  const moves = useMemo(() => {
    const p = c ? dayPlan(c, dayIndex) : null
    return p ? sessionMoves(p.phase.session) : []
  }, [c, dayIndex])

  if (!c || !plan) return <NotFound />
  const isLast = dayIndex + 1 >= total

  return (
    <SessionPlayer
      key={`${c.id}-${dayIndex}`}
      moves={moves}
      tone={c.tone}
      label={`${c.title} · Day ${dayIndex + 1}`}
      eyebrow={plan.phase.title}
      exitTo={`/courses/${c.id}`}
      onFinished={() => {
        courseStore.enroll(c.id)
        courseStore.completeDay(c.id, dayIndex)
      }}
      done={(logged, n) => (
        <section className={`session-done card block-toned tone-${c.tone}`} aria-live="polite">
          <PartyPopper size={48} aria-hidden="true" strokeWidth={2.2} />
          <h1>Day {dayIndex + 1} done!</h1>
          <p>
            {logged} of {n} moves logged · {c.title}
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
      )}
    />
  )
}
