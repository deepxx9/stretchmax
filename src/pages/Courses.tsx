import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Check, Clock } from 'lucide-react'
import { COURSES, totalDays, type Course } from '../data/courses'
import { LevelPips } from '../components/LevelPips'
import { doneCount, doneToday, useCourses, type Enrollment } from '../lib/courseProgress'

function CourseCard({ c, e }: { c: Course; e?: Enrollment }) {
  const total = totalDays(c)
  const done = doneCount(e)
  return (
    <Link to={`/courses/${c.id}`} className={`course-card card tone-${c.tone}`}>
      <div className="course-card-top block-toned">
        <p className="course-card-kicker">
          <CalendarDays size={15} aria-hidden="true" strokeWidth={2.5} /> {total} days
          <span aria-hidden="true">·</span>
          <Clock size={15} aria-hidden="true" strokeWidth={2.5} /> {c.minutes} min
        </p>
        <h3>{c.title}</h3>
      </div>
      <div className="course-card-body">
        <p>{c.tagline}</p>
        {e ? (
          <div className="course-card-progress">
            <div className="rank-bar" aria-hidden="true">
              <i style={{ width: `${Math.max(4, (done / total) * 100)}%` }} />
            </div>
            <span className="tag">
              {doneToday(e) ? <Check size={13} aria-hidden="true" strokeWidth={3} /> : null}
              {done}/{total} days
            </span>
          </div>
        ) : (
          <div className="course-card-meta">
            <LevelPips level={c.level} />
            <span className="course-card-go">
              View course <ArrowRight size={16} aria-hidden="true" strokeWidth={2.5} />
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}

export default function Courses() {
  const enrolled = useCourses()
  useEffect(() => {
    document.title = 'Courses · StretchMax'
  }, [])
  const mine = COURSES.filter((c) => enrolled[c.id])
  const rest = COURSES.filter((c) => !enrolled[c.id])

  return (
    <div className="container">
      <header className="page-head">
        <p className="eyebrow">Courses</p>
        <h1>Commit to a course</h1>
        <p className="lede">Day-by-day plans with a guided session player. Commit, show up, tick off the days. Progress syncs when you’re signed in.</p>
      </header>

      {mine.length ? (
        <section aria-labelledby="mine-h" className="course-section">
          <h2 id="mine-h" className="list-h">
            Your courses
          </h2>
          <div className="course-grid">
            {mine.map((c) => (
              <CourseCard key={c.id} c={c} e={enrolled[c.id]} />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="all-h" className="course-section">
        <h2 id="all-h" className="list-h">
          {mine.length ? 'More courses' : 'All courses'}
        </h2>
        <div className="course-grid">
          {rest.map((c) => (
            <CourseCard key={c.id} c={c} />
          ))}
        </div>
      </section>
    </div>
  )
}
