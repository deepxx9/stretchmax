import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Ban, Gauge, Info, ShieldAlert, Timer, Wrench, Zap } from 'lucide-react'
import { BodyMap } from '../components/BodyMap'
import { ATTACHMENTS, AVOID, BASICS, DONT_USE_IF, GUN_GOALS } from '../data/massage'
import { REGION_BY_ID } from '../data/regions'

export default function MassageGun() {
  const [goalId, setGoalId] = useState(GUN_GOALS[0].id)
  const g = GUN_GOALS.find((x) => x.id === goalId) ?? GUN_GOALS[0]

  useEffect(() => {
    document.title = 'Massage gun guide · StretchMax'
  }, [])

  return (
    <div className="container">
      <section className="gun-hero" aria-labelledby="gun-h">
        <p className="eyebrow">
          <Zap size={14} aria-hidden="true" /> Tools
        </p>
        <h1 id="gun-h">Massage gun guide</h1>
        <p className="gun-lead">
          Got a massage gun but not sure where to point it? Pick what you want help with and the map shows where to work. Then stretch the same
          areas: the gun loosens things up for a while, stretching and strength make it last.
        </p>
        <p className="experimental-note">
          <span className="tag is-toned tone-yellow">Experimental</span>
          <span>
            General guidance, not fully fact-checked and not medical advice. Research on massage guns is still thin: they help with short-term
            stiffness and soreness, they don’t “break up knots”.
          </span>
        </p>
      </section>

      <section className="section" aria-labelledby="goal-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Step 1</p>
            <h2 id="goal-h">What do you want help with?</h2>
          </div>
        </div>
        <div className="gun-goals" role="group" aria-label="Goal">
          {GUN_GOALS.map((x) => (
            <button key={x.id} type="button" className="chip" aria-pressed={x.id === g.id} onClick={() => setGoalId(x.id)}>
              {x.label}
            </button>
          ))}
        </div>

        <div className="gun-plan">
          <div className="gun-map card">
            <div className="gun-maps">
              <BodyMap side="front" primary={g.primary} secondary={g.secondary} labels={false} title={`Front: where to use the massage gun for ${g.label}`} />
              <BodyMap side="back" primary={g.primary} secondary={g.secondary} labels={false} title={`Back: where to use the massage gun for ${g.label}`} />
            </div>
            <ul className="target-list gun-legend">
              <li>
                <span className="legend-swatch is-primary" aria-hidden="true" /> Main areas: {g.primary.map((r) => REGION_BY_ID[r].name).join(', ')}
              </li>
              <li>
                <span className="legend-swatch is-secondary" aria-hidden="true" /> If you have time: {g.secondary.map((r) => REGION_BY_ID[r].name).join(', ')}
              </li>
            </ul>
          </div>

          <article className="gun-steps card">
            <p className="eyebrow">Step 2 · {g.when}</p>
            <h3>{g.label}</h3>
            <div className="tag-row">
              <span className="tag">
                <Timer size={13} aria-hidden="true" strokeWidth={2.5} /> {g.time}
              </span>
              <span className="tag">
                <Gauge size={13} aria-hidden="true" strokeWidth={2.5} /> {g.speed} speed
              </span>
            </div>
            <ol className="gun-step-list">
              {g.steps.map((s, i) => (
                <li key={s}>
                  <span className="step-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <p className="gun-then">Then stretch it:</p>
            <div className="gun-stretch-links">
              {[...g.primary, ...g.secondary].slice(0, 4).map((r) => (
                <Link key={r} to={`/explore/${r}`} className="chip chip-sm">
                  {REGION_BY_ID[r].name} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="basics-h">
        <div className="section-head">
          <div>
            <p className="eyebrow">Every time</p>
            <h2 id="basics-h">The basics</h2>
          </div>
        </div>
        <dl className="gun-basics">
          {BASICS.map((b) => (
            <div key={b.k} className="card">
              <dt>{b.k}</dt>
              <dd>{b.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="gun-two">
        <section className="card gun-heads" aria-labelledby="heads-h">
          <h2 id="heads-h" className="list-h">
            <Wrench size={20} aria-hidden="true" strokeWidth={2.5} /> Which head?
          </h2>
          <ul>
            {ATTACHMENTS.map((a) => (
              <li key={a.name}>
                <strong>{a.name}</strong>
                <span>{a.use}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card gun-avoid" aria-labelledby="avoid-h">
          <h2 id="avoid-h" className="list-h">
            <Ban size={20} aria-hidden="true" strokeWidth={2.5} /> Never use it on
          </h2>
          <ul>
            {AVOID.map((a) => (
              <li key={a.where}>
                <strong>{a.where}</strong>
                <span>{a.why}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="howto-caution gun-warn" aria-labelledby="warn-h">
        <ShieldAlert size={22} aria-hidden="true" strokeWidth={2.5} />
        <div>
          <h2 id="warn-h">Check with a doctor first if…</h2>
          <ul>
            {DONT_USE_IF.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <p className="credit">
        <Info size={14} aria-hidden="true" /> Compiled by StretchMax from manufacturer guides and physio advice. Your own physio knows your body
        better than any guide.
      </p>
    </div>
  )
}
