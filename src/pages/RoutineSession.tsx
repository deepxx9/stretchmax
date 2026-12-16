import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, PartyPopper } from 'lucide-react'
import { sessionMoves } from '../data/courses'
import { ROUTINES, ROUTINE_BY_ID } from '../data/routines'
import { SessionPlayer } from '../components/SessionPlayer'
import NotFound from './NotFound'

export default function RoutineSession() {
  const { id } = useParams<{ id: string }>()
  const r = id ? ROUTINE_BY_ID[id] : undefined
  const moves = useMemo(() => (r ? sessionMoves(r.items) : []), [r])

  useEffect(() => {
    if (r) document.title = `${r.title} routine · StretchMax`
  }, [r])

  if (!r || !moves.length) return <NotFound />
  const other = ROUTINES.find((o) => o.id !== r.id && o.regions.some((g) => !r.regions.includes(g))) ?? ROUTINES[0]

  return (
    <SessionPlayer
      key={r.id}
      moves={moves}
      tone={r.tone}
      label={`${r.title} routine`}
      eyebrow={r.title}
      exitTo="/"
      done={(logged, n) => (
        <section className={`session-done card block-toned tone-${r.tone}`} aria-live="polite">
          <PartyPopper size={48} aria-hidden="true" strokeWidth={2.2} />
          <h1>Routine done!</h1>
          <p>
            {logged} of {n} moves logged · {r.title}
          </p>
          <div className="session-done-actions">
            <Link to="/" className="btn btn-lg">
              Home
            </Link>
            <Link to={`/routine/${other.id}`} className="btn btn-primary btn-lg">
              Next: {other.title} <ArrowRight size={20} aria-hidden="true" strokeWidth={2.5} />
            </Link>
          </div>
        </section>
      )}
    />
  )
}
