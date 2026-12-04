import type { CSSProperties } from 'react'
import type { Stretch } from '../data/stretches'
import type { DemoFrame, Walkthrough } from '../lib/walkthrough'
import { CueIcon } from './StretchDemo'

/**
 * "How to do it": every step with its own picture, synced with the demo
 * player — clicking a step jumps the player there; the active step is highlighted.
 * Falls back to a plain numbered list for moves with no pictures at all.
 */
export function StepList({ s, frames, walk, compact = false }: { s: Stretch; frames: DemoFrame[] | null; walk?: Walkthrough; compact?: boolean }) {
  if (!frames) {
    return (
      <ol className="step-list is-plain">
        {s.steps.map((step, i) => (
          <li key={i} className="step-plain">
            <span className="step-n" aria-hidden="true">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    )
  }

  const pick = (k: number) => {
    if (!walk) return
    walk.seek(k)
    // On phones the player sits above the list: bring it back into view.
    const el = document.getElementById(walk.id)
    if (!el) return
    const r = el.getBoundingClientRect()
    const header = 80
    if (r.bottom < header + 120 || r.top > window.innerHeight - 120) {
      el.scrollIntoView({ block: 'start', behavior: walk.reduced ? 'auto' : 'smooth' })
    }
    el.focus({ preventScroll: true })
  }

  return (
    <ol className={`step-list${compact ? ' is-compact' : ''}`}>
      {frames.map((f, i) => {
        const on = walk?.i === i
        return (
          <li key={i} className={on ? 'is-on' : undefined}>
            <button type="button" className="step-item" onClick={() => pick(i)} aria-current={on ? 'step' : undefined} disabled={!walk}>
              <span className={`step-thumb${f.source === 'diagram' ? ' is-diagram' : ''}`}>
                <img
                  src={f.src}
                  alt={`Step ${i + 1} (${f.label})`}
                  loading="lazy"
                  width={720}
                  height={480}
                  style={f.flip ? ({ transform: 'scaleX(-1)' } as CSSProperties) : undefined}
                />
                {f.cue ? (
                  <span className="step-cue" title={f.cue === 'repeat' ? 'Repeat' : 'Switch sides'}>
                    <CueIcon cue={f.cue} size={13} />
                  </span>
                ) : null}
              </span>
              <span className="step-body">
                <span className="step-head">
                  <span className="step-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="sr-only">Step {i + 1}: </span>
                  <span className={`step-role role-${f.role}`}>{f.label}</span>
                  {on ? <span className="step-now">{walk?.playing ? 'Playing' : 'Showing'}</span> : null}
                </span>
                <span className="step-text">{f.text}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
