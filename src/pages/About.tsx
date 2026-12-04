import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, GraduationCap, HandHeart, HeartPulse, LockOpen, ShieldCheck, Sparkles, Sprout, Users } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { STRETCHES, isMain } from '../data/stretches'
import { COURSES } from '../data/courses'

const MISSION = [
  {
    icon: HeartPulse,
    tone: 'orange',
    title: 'Get people stretching more',
    body: 'A few minutes a day is enough to feel looser, stand taller and move with less stiffness. We make that few minutes easy to start and easy to keep.',
  },
  {
    icon: Sprout,
    tone: 'mint',
    title: 'Help everyone feel better in their body',
    body: 'Better mobility means more blood flow, less tension and more confidence in how you move, whether you sit at a desk all day or train every evening.',
  },
  {
    icon: Users,
    tone: 'blue',
    title: 'Keep older adults moving',
    body: 'Gentle, chair-friendly and standing options with large, clear instructions, so moving a little more every day feels safe and doable at any age.',
  },
  {
    icon: HandHeart,
    tone: 'pink',
    title: 'Back young athletes and anyone in rehab',
    body: 'If you’re coming back from an injury or trying to level up in your sport and don’t know where to start, you get a free library of stretches, isometrics and drills, step by step.',
  },
  {
    icon: GraduationCap,
    tone: 'lilac',
    title: 'Teach the bigger picture',
    body: 'Courses that explain different approaches to moving well, like GOATA-style foundations, knee stability and desk recovery, so you understand the why, not just the how.',
  },
] as const

export default function About() {
  useEffect(() => {
    document.title = 'About us · StretchMax'
  }, [])

  const moves = STRETCHES.length
  const stretches = STRETCHES.filter(isMain).length

  return (
    <div className="container about">
      <section className="about-hero" aria-labelledby="about-h">
        <div className="about-hero-copy">
          <p className="eyebrow">About us</p>
          <h1 id="about-h">
            Stretching, <span className="about-hl">free for everyone.</span>
          </h1>
          <p className="lede">
            StretchMax exists to bring good stretching and mobility to the public, for free. No gym, no subscription, no confusing jargon: just clear,
            step-by-step guidance for every body part, at every age and every level.
          </p>
          <div className="about-stats" aria-label="What’s inside">
            <span>
              <strong>{moves}</strong> moves
            </span>
            <span>
              <strong>{stretches}</strong> stretches & holds
            </span>
            <span>
              <strong>{COURSES.length}</strong> courses
            </span>
            <span>
              <strong>100%</strong> free
            </span>
          </div>
        </div>
        <div className="about-mark card" aria-hidden="true">
          <span className="about-mark-block">
            <LogoMark />
          </span>
          <p className="about-mark-cap">Stand tall. Reach further.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="mission-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Our mission</p>
            <h2 id="mission-h">What we’re here to do</h2>
          </div>
        </div>
        <ol className="about-mission">
          {MISSION.map((m, i) => (
            <li key={m.title} className="card about-goal">
              <span className={`about-goal-icon block-toned tone-${m.tone}`} aria-hidden="true">
                <m.icon size={24} strokeWidth={2.5} />
              </span>
              <span className="about-goal-n" aria-hidden="true">
                0{i + 1}
              </span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="promise-h">
        <div className="about-promise card">
          <span className="about-promise-icon" aria-hidden="true">
            <ShieldCheck size={36} strokeWidth={2.5} />
          </span>
          <div>
            <p className="eyebrow">Our guarantee</p>
            <h2 id="promise-h">No core feature will ever be locked behind a paywall.</h2>
            <p className="lede">
              The full stretch and exercise library, the body map, the step-by-step demos, the hold timer, courses and progress tracking are free, and
              they stay free. That’s a promise.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="money-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Keeping the lights on</p>
            <h2 id="money-h">How we’ll stay free</h2>
          </div>
        </div>
        <div className="about-money">
          <article className="card about-money-card">
            <LockOpen size={24} aria-hidden="true" strokeWidth={2.5} />
            <h3>Free, today and tomorrow</h3>
            <p>Everything you can use right now is free, and you don’t even need an account to get started.</p>
          </article>
          <article className="card about-money-card">
            <HandHeart size={24} aria-hidden="true" strokeWidth={2.5} />
            <h3>Donations, maybe later</h3>
            <p>Later on we may add a way to donate, for people who want to help keep StretchMax running and growing. Always optional.</p>
          </article>
          <article className="card about-money-card">
            <Sparkles size={24} aria-hidden="true" strokeWidth={2.5} />
            <h3>An optional premium, maybe later</h3>
            <p>
              If we ever add a premium membership, it will only be extras on top. Nothing you rely on today will move behind it.
            </p>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="start-h">
        <div className="about-cta card">
          <div>
            <h2 id="start-h">Ready to move?</h2>
            <p>Tap the spot that feels tight and we’ll show you what to do, step by step.</p>
          </div>
          <div className="about-cta-actions">
            <Link to="/explore" className="btn btn-primary btn-lg">
              Find my stretch <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
            </Link>
            <Link to="/courses" className="btn btn-lg">
              <BookOpen size={18} aria-hidden="true" strokeWidth={2.5} /> Browse courses
            </Link>
          </div>
        </div>
      </section>

      <p className="fineprint about-fine">
        StretchMax is general guidance, not medical advice. If you’re injured or recovering from surgery, check with a physio or doctor first.
      </p>
    </div>
  )
}
