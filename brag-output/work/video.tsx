import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
import { Check, Clock, Play, Repeat, Sparkles, Wrench, ShieldCheck, Trophy } from 'lucide-react'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import '/src/styles/global.css'
import '/src/styles/components.css'
import './video.css'
import { BodyMap } from '/src/components/BodyMap'
import { StretchRow } from '/src/components/StretchCard'
import { MinimalLogo } from '/src/components/Logo'
import { STRETCH_BY_ID, STRETCHES, stretchesForRegion, MAIN_KINDS, photos } from '/src/data/stretches'
import { REGION_BY_ID, REGIONS, type RegionId } from '/src/data/regions'
import { regionCounts } from '/src/lib/counts'
import { RANKS } from '/src/lib/score'

// ---------- time helpers (every frame is a pure function of t) ----------
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const prog = (t: number, a: number, d: number) => clamp((t - a) / d)
const outCubic = (x: number) => 1 - Math.pow(1 - x, 3)
const outBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2)
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
/** Enter: fade + rise. Exit handled by scene windows. */
function enter(t: number, a: number, d = 0.35, dy = 28) {
  const p = outCubic(prog(t, a, d))
  return { opacity: p, transform: `translateY(${(1 - p) * dy}px)` }
}
function pop(t: number, a: number, d = 0.4) {
  const p = prog(t, a, d)
  return { opacity: clamp(p * 3), transform: `scale(${0.85 + 0.15 * outBack(p)})` }
}
/** Scene wrapper: dips through the background at its edges (old out, then new in). */
function sceneStyle(t: number, a: number, b: number, fadeIn = 0.18, fadeOut = 0.16) {
  const i = a === 0 ? 1 : prog(t, a, fadeIn)
  const o = 1 - prog(t, b - fadeOut, fadeOut)
  return { opacity: Math.min(i, o) }
}

const counts = regionCounts()
const hams = stretchesForRegion('hamstrings', MAIN_KINDS)
const hamList = [...hams.primary, ...hams.secondary].slice(0, 4)
const WGS = STRETCH_BY_ID['worlds-greatest-stretch']
const [wgs0, wgs1] = photos(WGS)
const nStretch = STRETCHES.filter((s) => s.kind === 'stretch').length

function Cursor({ x, y, down }: { x: number; y: number; down: boolean }) {
  return (
    <div className="v-cursor" style={{ left: x, top: y, transform: `scale(${down ? 0.86 : 1})` }}>
      <svg width="44" height="52" viewBox="0 0 22 26" aria-hidden="true">
        <path d="M2 2 L2 21 L7 16.5 L10.5 24 L14 22.5 L10.6 15 L17.5 15 Z" fill="#f4ede0" stroke="#121110" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      {down && <span className="v-ripple" />}
    </div>
  )
}

/** Cursor path through keyframes [t, x, y]. */
function path(t: number, keys: [number, number, number][]) {
  if (t <= keys[0][0]) return { x: keys[0][1], y: keys[0][2] }
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, x0, y0] = keys[i]
    const [t1, x1, y1] = keys[i + 1]
    if (t <= t1) {
      const p = inOut(clamp((t - t0) / (t1 - t0)))
      return { x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p }
    }
  }
  const k = keys[keys.length - 1]
  return { x: k[1], y: k[2] }
}

// ---------- Scene 1 + 2: body map → results (0 – 7s) ----------
function MapScenes({ t }: { t: number }) {
  // taps on beats 0.5 / 1.0 / 1.5 / 2.0
  const taps: [number, RegionId][] = [
    [0.5, 'hips'],
    [1.0, 'glutes'],
    [1.5, 'lower-back'],
    [2.0, 'hamstrings'],
  ]
  let sel: RegionId | null = null
  for (const [tt, r] of taps) if (t >= tt) sel = r
  // map card moves from centre to left at 3.0
  const mv = inOut(prog(t, 3.0, 0.4))
  const mapX = 860 * (1 - mv) + 110 * mv
  // cursor coordinates are in screen px; target points measured from the map layout
  const cur = path(t, [
    [0.0, 1700, 960],
    [0.42, 1270, 490],
    [0.92, 1320, 417],
    [1.42, 1320, 338],
    [1.92, 1330, 522],
    [2.6, 1330, 522],
    [3.0, 1500, 980],
  ])
  const down = taps.some(([tt]) => t >= tt - 0.03 && t < tt + 0.12)
  const info = REGION_BY_ID['hamstrings']
  return (
    <div className="v-scene" style={sceneStyle(t, 0, 7)}>
      <div className="v-maphead" style={{ opacity: 1 - prog(t, 2.85, 0.15), left: 110 }}>
        <p className="eyebrow" style={enter(t, 0.0, 0.3)}>Body map</p>
        <h2 className="v-big" style={enter(t, 0.05, 0.35)}>
          Where’s
          <br />
          it tight?
        </h2>
      </div>
      <div className="v-map card" style={{ left: mapX }}>
        <BodyMap side="back" selected={sel} counts={counts} />
      </div>
      {t >= 3.0 && (
        <div className="v-results">
          <p className="v-caption" style={enter(t, 3.4, 0.35)}>
            Tap the muscle. <span>Get the stretch.</span>
          </p>
          <div className={`finder-head block-toned tone-${info.tone}`} style={enter(t, 3.55, 0.35)}>
            <p className="finder-muscles">{info.muscles}</p>
            <h3>{info.name}</h3>
            <p>{info.blurb}</p>
          </div>
          <ul className="finder-list">
            {hamList.map((s, i) => (
              <li key={s.id} style={enter(t, 4.0 + i * 0.5, 0.35, 40)}>
                <StretchRow s={s} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {t < 3.2 && <Cursor x={cur.x} y={cur.y} down={down} />}
    </div>
  )
}

// ---------- Scene 3: real demo (7 – 11s) ----------
function DemoScene({ t }: { t: number }) {
  const lt = t - 7
  // crossfade start ↔ end each bar (2s)
  const ph = (lt % 2) / 2
  const fade = ph < 0.3 ? 0 : ph < 0.5 ? (ph - 0.3) / 0.2 : ph < 0.8 ? 1 : 1 - (ph - 0.8) / 0.2
  const showEnd = Math.floor(lt / 2) % 2 === 0 ? fade : 1 - fade
  const zoom = 1 + 0.05 * lt / 4
  return (
    <div className="v-scene" style={sceneStyle(t, 7, 11)}>
      <div className="v-demo-copy">
        <p className="eyebrow" style={enter(t, 7.1)}>Real demos</p>
        <h2 className="v-big v-upper" style={enter(t, 7.15)}>
          World’s
          <br />
          Greatest
          <br />
          Stretch
        </h2>
        <div className="tag-row" style={enter(t, 7.5)}>
          <span className="tag"><Clock size={14} strokeWidth={2.5} /> 40s hold</span>
          <span className="tag"><Repeat size={14} strokeWidth={2.5} /> Each side</span>
          <span className="tag"><Wrench size={14} strokeWidth={2.5} /> No gear</span>
        </div>
        <p className="v-caption" style={enter(t, 7.9)}>
          A real person <span>shows you how.</span>
        </p>
      </div>
      <div className="v-demo hero-demo card" style={pop(t, 7.05, 0.5)}>
        <div className="hero-demo-top">
          <span className="tag is-toned tone-yellow">
            <Sparkles size={13} strokeWidth={2.5} /> Real demos
          </span>
          <span className="hero-demo-dots">
            {[0, 1, 2, 3, 4].map((k) => <i key={k} className={k === 0 ? 'on' : ''} />)}
          </span>
        </div>
        <div className="v-photo">
          <img src={wgs0} alt="" style={{ transform: `scale(${zoom})` }} />
          <img src={wgs1} alt="" style={{ opacity: showEnd, transform: `scale(${zoom})` }} />
          <span className="tag v-step">{showEnd > 0.5 ? 'End position' : 'Start position'}</span>
        </div>
      </div>
    </div>
  )
}

// ---------- Scene 4: hold timer (11 – 14s) ----------
function TimerScene({ t }: { t: number }) {
  const start = 11.5 // click on a beat
  const run = prog(t, start + 0.1, 1.9) // 40s fast-forwarded over 1.9s
  const left = Math.ceil(40 * (1 - run))
  const done = run >= 1
  const running = t >= start && !done
  const filled = Math.floor(run * 12 + 1e-6)
  const cur = path(t, [
    [11.0, 1350, 960],
    [11.42, 960, 650],
    [12.2, 960, 650],
    [12.6, 1250, 1000],
  ])
  const down = t >= start - 0.03 && t < start + 0.12
  return (
    <div className="v-scene" style={sceneStyle(t, 11, 14)}>
      <p className="v-caption v-center" style={enter(t, 11.1)}>
        Hold it. <span>We count.</span>
      </p>
      <section className="v-timer timer card" style={pop(t, 11.05, 0.45)}>
        <div className="timer-top">
          <h2 className="timer-title">Hold timer</h2>
          <span className="tag is-toned tone-yellow">Side 1/2</span>
        </div>
        <div className={`timer-readout is-${done ? 'done' : running ? 'running' : 'idle'}`}>
          {done ? (
            <Check size={84} strokeWidth={3} style={{ transform: `scale(${outBack(prog(t, start + 2.0, 0.3))})` }} />
          ) : (
            <>0:{String(left).padStart(2, '0')}</>
          )}
        </div>
        <div className="timer-bar">
          {Array.from({ length: 12 }, (_, i) => <i key={i} className={i < filled || done ? 'on' : ''} />)}
        </div>
        <div className="timer-actions">
          {done ? (
            <button type="button" className="btn btn-mint btn-lg">Nice hold · logged</button>
          ) : (
            <button type="button" className={`btn btn-lg ${running ? 'btn-yellow' : 'btn-primary'}`}>
              {running ? 'Holding… (×20 speed)' : <><Play size={20} strokeWidth={2.5} /> Start hold</>}
            </button>
          )}
        </div>
        <p className="timer-msg">40s per side · counts toward your Stretch Score</p>
      </section>
      {t < 12.7 && <Cursor x={cur.x} y={cur.y} down={down} />}
    </div>
  )
}

// ---------- Scene 5: score + ranks (14 – 17s) ----------
function ScoreScene({ t }: { t: number }) {
  // one rank per beat from 14.5
  const idx = clamp(Math.floor((t - 14.5) / 0.5) + 1, 0, RANKS.length - 1)
  const rank = RANKS[idx]
  const next = RANKS[idx + 1]
  const target = [0, 120, 270, 480, 720, 930][idx]
  const prev = rank.min
  const score = Math.round(prev + (target - prev) * outCubic(prog(t, 14.5 + (idx - 1) * 0.5, 0.3)))
  const bar = next ? clamp((score - rank.min) / (next.min - rank.min)) : 1
  const flip = idx > 0 ? outBack(prog(t, 14.5 + (idx - 1) * 0.5, 0.28)) : 1
  const max = idx === RANKS.length - 1
  return (
    <div className="v-scene" style={sceneStyle(t, 14, 17)}>
      <p className="v-caption v-center v-punch" style={enter(t, 14.1)}>
        From <s>Stiff Plank</s> <span>to Stretch MAX.</span>
      </p>
      <div className="v-score card" style={pop(t, 14.05, 0.45)}>
        <div className="v-score-id">
          <span className="v-avatar">{max ? <Trophy size={44} strokeWidth={2.5} /> : 'G'}</span>
          <div className="v-score-text">
            <p className="v-mono">Guest stretcher</p>
            <h3 style={{ transform: `translateY(${(1 - flip) * 30}px)`, opacity: 0.4 + 0.6 * clamp(flip * 1.5) }} className={max ? 'v-max' : ''}>
              {rank.name}
            </h3>
            <div className="v-progress"><i style={{ width: `${bar * 100}%` }} /></div>
            <small>{next ? `${next.min - score > 0 ? next.min - score : 0} pts to ${next.name}` : 'Top rank. Absolute unit.'}</small>
          </div>
        </div>
        <div className="v-scorebox">
          <p className="v-mono">Stretch score</p>
          <strong>{score}</strong>
          <span className="v-mono">/ 1000</span>
        </div>
      </div>
      <ul className="v-ladder" style={enter(t, 14.3)}>
        {RANKS.map((r, i) => (
          <li key={r.name} className={i === idx ? 'on' : i < idx ? 'past' : ''}>{r.name}</li>
        ))}
      </ul>
    </div>
  )
}

// ---------- Scene 6: outro (17 – 20s) ----------
function Outro({ t }: { t: number }) {
  return (
    <div className="v-scene v-outro" style={sceneStyle(t, 17, 20.5)}>
      <div style={pop(t, 17.05, 0.45)} className="v-wm logo-lg"><MinimalLogo /></div>
      <h1 className="hero-title v-outro-title">
        <span style={{ display: 'block', ...enter(t, 17.3) }}>Stretch more.</span>
        <span className="hero-hl" style={{ ...pop(t, 17.55, 0.4), transform: `${pop(t, 17.55, 0.4).transform} rotate(-1.5deg)` }}>Move better.</span>
      </h1>
      <p className="v-facts" style={enter(t, 18.0)}>
        <ShieldCheck size={26} strokeWidth={2.5} /> Free forever · <strong>{nStretch}</strong> stretches · <strong>{REGIONS.length}</strong> body zones
      </p>
      <p className="v-url" style={enter(t, 18.3)}>deepxx9.github.io/stretchmax</p>
    </div>
  )
}

function Video() {
  const [t, setT] = useState(Number(new URLSearchParams(location.search).get('t') ?? 0))
  ;(window as any).__setT = (v: number) => flushSync(() => setT(v))
  return (
    <MemoryRouter>
      <div className="v-stage">
        {t < 7 && <MapScenes t={t} />}
        {t >= 7 && t < 11 && <DemoScene t={t} />}
        {t >= 11 && t < 14 && <TimerScene t={t} />}
        {t >= 14 && t < 17 && <ScoreScene t={t} />}
        {t >= 17 && <Outro t={t} />}
      </div>
    </MemoryRouter>
  )
}

createRoot(document.getElementById('root')!).render(<Video />)
;(window as any).__assets = [wgs0, wgs1, ...hamList.map((s) => photos(s)[1])]
