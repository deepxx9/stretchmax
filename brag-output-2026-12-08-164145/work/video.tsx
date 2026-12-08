import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
import { ArrowRight, CalendarDays, Check, Clock, Gauge, Play, Repeat, ShieldCheck, Sparkles, Trophy, Wrench, Zap } from 'lucide-react'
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
import { COURSES, totalDays } from '/src/data/courses'
import { GUN_GOALS } from '/src/data/massage'
import { regionCounts } from '/src/lib/counts'
import { RANKS } from '/src/lib/score'

// ---------- time helpers: every frame is a pure function of t ----------
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const prog = (t: number, a: number, d: number) => clamp((t - a) / d)
const outCubic = (x: number) => 1 - Math.pow(1 - x, 3)
const outBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2)
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
function enter(t: number, a: number, d = 0.35, dy = 34) {
  const p = outCubic(prog(t, a, d))
  return { opacity: p, transform: `translateY(${(1 - p) * dy}px)` }
}
function pop(t: number, a: number, d = 0.4) {
  const p = prog(t, a, d)
  return { opacity: clamp(p * 3), transform: `scale(${0.86 + 0.14 * outBack(p)})` }
}
/** Dip through the background at scene edges (old out, then new in). */
function sceneStyle(t: number, a: number, b: number) {
  const i = a === 0 ? 1 : prog(t, a, 0.18)
  const o = 1 - prog(t, b - 0.16, 0.16)
  return { opacity: Math.min(i, o) }
}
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

function Cursor({ x, y, down }: { x: number; y: number; down: boolean }) {
  return (
    <div className="v-cursor" style={{ left: x, top: y, transform: `scale(${down ? 0.86 : 1})` }}>
      <svg width="52" height="62" viewBox="0 0 22 26" aria-hidden="true">
        <path d="M2 2 L2 21 L7 16.5 L10.5 24 L14 22.5 L10.6 15 L17.5 15 Z" fill="#f4ede0" stroke="#121110" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      {down && <span className="v-ripple" />}
    </div>
  )
}

function Caption({ t, a, children, top = 260 }: { t: number; a: number; children: React.ReactNode; top?: number }) {
  return (
    <h2 className="v-cap" style={{ top, ...enter(t, a) }}>
      {children}
    </h2>
  )
}

const counts = regionCounts()
const hams = stretchesForRegion('hamstrings', MAIN_KINDS)
const hamList = [...hams.primary, ...hams.secondary].slice(0, 4)
const WGS = STRETCH_BY_ID['worlds-greatest-stretch']
const [wgs0, wgs1] = photos(WGS)
const nStretch = STRETCHES.filter((s) => s.kind === 'stretch').length
const nIso = STRETCHES.filter((s) => s.kind === 'isometric').length
// Copied from src/pages/Home.tsx (not exported there).
const QUICK_FIXES = [
  { title: 'Desk Neck', blurb: 'Hunched shoulders, stiff neck.', tone: 'lilac' },
  { title: 'Runner’s Legs', blurb: 'Calves, hamstrings, quads.', tone: 'mint' },
  { title: 'Tight Hips', blurb: 'Undo eight hours of sitting.', tone: 'orange' },
  { title: 'Lower Back SOS', blurb: 'Gentle decompression.', tone: 'blue' },
  { title: 'Lifter’s Upper Body', blurb: 'Shoulders, lats, arms.', tone: 'pink' },
  { title: 'Squat Deeper', blurb: 'Ankles, hips and glutes.', tone: 'yellow' },
]
const COURSE_LIST = COURSES.slice(0, 4)
const GOAL = GUN_GOALS[0]

// ---------- 1 + 2: body map → results (0–8s) ----------
const TAPS: [number, RegionId, string][] = [
  [0.5, 'neck', 'neck'],
  [1.0, 'shoulders', 'shoulders'],
  [1.5, 'lower-back', 'lower back'],
  [2.0, 'glutes', 'glutes'],
  [2.5, 'hamstrings', 'hamstrings'],
]
function MapScenes({ t }: { t: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pts, setPts] = useState<Record<string, { x: number; y: number }>>({})
  useLayoutEffect(() => {
    // Measure each muscle's anchor dot once (layout is static), so the cursor lands on it.
    const el = ref.current
    if (!el || Object.keys(pts).length) return
    const out: Record<string, { x: number; y: number }> = {}
    el.querySelectorAll('.bm-label').forEach((g) => {
      const name = (g.textContent ?? '').toLowerCase()
      const dot = g.querySelector('.bm-dot')
      for (const [, id, label] of TAPS) {
        if (dot && name.startsWith(label)) {
          const r = dot.getBoundingClientRect()
          out[id] = { x: r.x + r.width / 2, y: r.y + r.height / 2 }
        }
      }
    })
    if (Object.keys(out).length === TAPS.length) setPts(out)
  })
  let sel: RegionId | null = null
  for (const [tt, r] of TAPS) if (t >= tt) sel = r
  const ready = Object.keys(pts).length === TAPS.length
  const keys: [number, number, number][] = [[0, 900, 1500]]
  if (ready) for (const [tt, r] of TAPS) keys.push([tt - 0.08, pts[r].x, pts[r].y], [tt + 0.15, pts[r].x, pts[r].y])
  keys.push([3.4, 980, 1700])
  const cur = path(t, keys)
  const down = TAPS.some(([tt]) => t >= tt - 0.03 && t < tt + 0.12)
  // map shrinks up to make room for the results at 4.0
  const mv = inOut(prog(t, 4.0, 0.45))
  const info = REGION_BY_ID['hamstrings']
  return (
    <div className="v-scene" style={sceneStyle(t, 0, 8)}>
      {t < 4.1 && (
        <Caption t={t} a={0} top={250}>
          Where’s it <span>tight?</span>
        </Caption>
      )}
      <div
        ref={ref}
        className="v-map card"
        style={{ transform: `translateY(${-mv * 160}px) scale(${1 - 0.08 * mv})`, transformOrigin: '50% 0', opacity: 1 - mv }}
      >
        <BodyMap side="back" selected={sel} counts={counts} />
      </div>
      {t >= 4.0 && (
        <>
          <Caption t={t} a={4.25} top={250}>
            Tap it. <span>Get the stretch.</span>
          </Caption>
          <div className="v-results">
            <div className={`finder-head block-toned tone-${info.tone}`} style={enter(t, 4.4)}>
              <p className="finder-muscles">{info.muscles}</p>
              <h3>{info.name}</h3>
              <p>{info.blurb}</p>
            </div>
            <ul className="finder-list">
              {hamList.map((s, i) => (
                <li key={s.id} style={enter(t, 4.9 + i * 0.5, 0.35, 40)}>
                  <StretchRow s={s} />
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      {t < 3.5 && <Cursor x={cur.x} y={cur.y} down={down} />}
    </div>
  )
}

// ---------- 3: real demo (8–12s) ----------
function DemoScene({ t }: { t: number }) {
  const lt = t - 8
  const ph = (lt % 2) / 2
  const fade = ph < 0.3 ? 0 : ph < 0.5 ? (ph - 0.3) / 0.2 : ph < 0.8 ? 1 : 1 - (ph - 0.8) / 0.2
  const showEnd = Math.floor(lt / 2) % 2 === 0 ? fade : 1 - fade
  const zoom = 1 + (0.06 * lt) / 4
  return (
    <div className="v-scene" style={sceneStyle(t, 8, 12)}>
      <Caption t={t} a={8.1}>
        A real person <span>shows you how.</span>
      </Caption>
      <div className="v-demo hero-demo card" style={pop(t, 8.05, 0.5)}>
        <div className="hero-demo-top">
          <span className="tag is-toned tone-yellow">
            <Sparkles size={13} strokeWidth={2.5} /> Real demos
          </span>
          <span className="hero-demo-dots">
            {[0, 1, 2, 3, 4].map((k) => (
              <i key={k} className={k === 0 ? 'on' : ''} />
            ))}
          </span>
        </div>
        <div className="v-photo">
          <img src={wgs0} alt="" style={{ transform: `scale(${zoom})` }} />
          <img src={wgs1} alt="" style={{ opacity: showEnd, transform: `scale(${zoom})` }} />
          <span className="tag v-step">{showEnd > 0.5 ? 'End position' : 'Start position'}</span>
        </div>
      </div>
      <div className="v-demo-copy">
        <p className="eyebrow" style={enter(t, 8.4)}>Hamstrings</p>
        <h3 className="v-title" style={enter(t, 8.5)}>World’s Greatest Stretch</h3>
        <div className="tag-row" style={enter(t, 8.8)}>
          <span className="tag"><Clock size={14} strokeWidth={2.5} /> 40s hold</span>
          <span className="tag"><Repeat size={14} strokeWidth={2.5} /> Each side</span>
          <span className="tag"><Wrench size={14} strokeWidth={2.5} /> No gear</span>
        </div>
      </div>
    </div>
  )
}

// ---------- 4: hold timer (12–16s) ----------
function TimerScene({ t }: { t: number }) {
  const start = 12.5
  const run = prog(t, start + 0.1, 1.9)
  const left = Math.ceil(40 * (1 - run))
  const done = run >= 1
  const running = t >= start && !done
  const filled = Math.floor(run * 12 + 1e-6)
  const cur = path(t, [
    [12.0, 900, 1500],
    [12.42, 520, 1120],
    [13.2, 520, 1120],
    [13.6, 900, 1560],
  ])
  const down = t >= start - 0.03 && t < start + 0.12
  return (
    <div className="v-scene" style={sceneStyle(t, 12, 16)}>
      <Caption t={t} a={12.1}>
        Hold it. <span>We count.</span>
      </Caption>
      <section className="v-timer timer card" style={pop(t, 12.05, 0.45)}>
        <div className="timer-top">
          <h2 className="timer-title">Hold timer</h2>
          <span className="tag is-toned tone-yellow">Side 1/2</span>
        </div>
        <div className={`timer-readout is-${done ? 'done' : running ? 'running' : 'idle'}`}>
          {done ? <Check size={110} strokeWidth={3} style={{ transform: `scale(${outBack(prog(t, start + 2.0, 0.3))})` }} /> : <>0:{String(left).padStart(2, '0')}</>}
        </div>
        <div className="timer-bar">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} className={i < filled || done ? 'on' : ''} />
          ))}
        </div>
        <div className="timer-actions">
          {done ? (
            <button type="button" className="btn btn-mint btn-lg">Nice hold · logged</button>
          ) : (
            <button type="button" className={`btn btn-lg ${running ? 'btn-yellow' : 'btn-primary'}`}>
              {running ? 'Holding… (×20 speed)' : <><Play size={24} strokeWidth={2.5} /> Start hold</>}
            </button>
          )}
        </div>
        <p className="timer-msg">40s per side · counts toward your Stretch Score</p>
      </section>
      {t < 13.7 && <Cursor x={cur.x} y={cur.y} down={down} />}
    </div>
  )
}

// ---------- 5: quick fixes (16–20s) ----------
function FixScene({ t }: { t: number }) {
  return (
    <div className="v-scene" style={sceneStyle(t, 16, 20)}>
      <Caption t={t} a={16.1}>
        Pick your <span>problem.</span>
      </Caption>
      <ul className="v-fixes">
        {QUICK_FIXES.map((f, i) => (
          <li key={f.title} style={pop(t, 16.5 + Math.floor(i / 2) * 0.5 + (i % 2) * 0.12, 0.4)}>
            <span className={`fix-tile block-toned tone-${f.tone}`}>
              <span>
                <strong>{f.title}</strong>
                <small>{f.blurb}</small>
              </span>
              <ArrowRight size={26} strokeWidth={2.5} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------- 6: courses (20–24s) ----------
function CourseScene({ t }: { t: number }) {
  return (
    <div className="v-scene" style={sceneStyle(t, 20, 24)}>
      <Caption t={t} a={20.1}>
        Commit to <span>a course.</span>
      </Caption>
      <div className="v-courses">
        {COURSE_LIST.map((c, i) => (
          <div key={c.id} className={`course-card card tone-${c.tone}`} style={enter(t, 20.5 + i * 0.5, 0.4, 50)}>
            <div className="course-card-top block-toned">
              <p className="course-card-kicker">
                <CalendarDays size={17} strokeWidth={2.5} /> {totalDays(c)} days <span>·</span> <Clock size={17} strokeWidth={2.5} /> {c.minutes} min
              </p>
              <h3>{c.title}</h3>
            </div>
            <div className="course-card-body">
              <p>{c.tagline}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- 7: massage gun guide (24–28s) ----------
function GunScene({ t }: { t: number }) {
  return (
    <div className="v-scene" style={sceneStyle(t, 24, 28)}>
      <Caption t={t} a={24.1}>
        Got a massage gun? <span>We map it.</span>
      </Caption>
      <div className="v-gun-goals" style={enter(t, 24.4)}>
        {GUN_GOALS.slice(0, 4).map((g, i) => (
          <span key={g.id} className="chip" aria-pressed={i === 0}>
            {g.label}
          </span>
        ))}
      </div>
      <div className="v-gun card" style={pop(t, 24.6, 0.45)}>
        <div className="v-gun-map">
          <BodyMap side="back" primary={GOAL.primary} secondary={GOAL.secondary} labels={false} />
        </div>
        <div className="v-gun-info">
          <p className="eyebrow">{GOAL.when}</p>
          <h3>{GOAL.label}</h3>
          <div className="tag-row">
            <span className="tag"><Clock size={15} strokeWidth={2.5} /> {GOAL.time}</span>
            <span className="tag"><Gauge size={15} strokeWidth={2.5} /> {GOAL.speed} speed</span>
          </div>
          <p className="v-gun-main" style={enter(t, 25.4)}>
            <i className="legend-swatch is-primary" /> {GOAL.primary.map((r) => REGION_BY_ID[r].name).join(', ')}
          </p>
        </div>
      </div>
    </div>
  )
}

// ---------- 8: score + ranks (28–34s) ----------
function ScoreScene({ t }: { t: number }) {
  const t0 = 29.0 // first rank-up, one per beat... every 0.75s for readability
  const step = 0.75
  const idx = clamp(Math.floor((t - t0) / step) + 1, 0, RANKS.length - 1)
  const rank = RANKS[idx]
  const next = RANKS[idx + 1]
  const target = [0, 120, 270, 480, 720, 930][idx]
  const at = t0 + (idx - 1) * step
  const score = Math.round(rank.min + (target - rank.min) * outCubic(prog(t, at, 0.3)))
  const bar = next ? clamp((score - rank.min) / (next.min - rank.min)) : 1
  const flip = idx > 0 ? outBack(prog(t, at, 0.28)) : 1
  const max = idx === RANKS.length - 1
  return (
    <div className="v-scene" style={sceneStyle(t, 28, 34)}>
      <Caption t={t} a={28.1}>
        From <s>Stiff Plank</s> <span>to Stretch MAX.</span>
      </Caption>
      <div className="v-score card" style={pop(t, 28.05, 0.45)}>
        <div className="v-score-top">
          <span className="v-avatar">{max ? <Trophy size={52} strokeWidth={2.5} /> : 'G'}</span>
          <div className="v-scorebox">
            <p className="v-mono">Stretch score</p>
            <strong>{score}</strong>
            <span className="v-mono">/ 1000</span>
          </div>
        </div>
        <p className="v-mono">Guest stretcher</p>
        <h3 className={max ? 'v-max' : ''} style={{ transform: `translateY(${(1 - flip) * 30}px)`, opacity: 0.4 + 0.6 * clamp(flip * 1.5) }}>
          {rank.name}
        </h3>
        <div className="v-progress"><i style={{ width: `${bar * 100}%` }} /></div>
        <small>{next ? `${Math.max(0, next.min - score)} pts to ${next.name}` : 'Top rank.'}</small>
      </div>
      <ul className="v-ladder" style={enter(t, 28.4)}>
        {RANKS.map((r, i) => (
          <li key={r.name} className={i === idx ? 'on' : i < idx ? 'past' : ''}>
            {i < idx ? <Check size={20} strokeWidth={3} /> : <Zap size={20} strokeWidth={2.5} />} {r.name}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------- 9: outro (34–40s) ----------
function Outro({ t }: { t: number }) {
  const hl = pop(t, 34.6, 0.4)
  return (
    <div className="v-scene v-outro" style={sceneStyle(t, 34, 41)}>
      <div style={pop(t, 34.05, 0.45)} className="v-logo logo logo-lg">
        <MinimalLogo />
      </div>
      <h1 className="hero-title v-outro-title">
        <span style={{ display: 'block', ...enter(t, 34.3) }}>Stretch more.</span>
        <span className="hero-hl" style={{ ...hl, transform: `${hl.transform} rotate(-1.5deg)` }}>Move better.</span>
      </h1>
      <ul className="v-facts" style={enter(t, 35.2)}>
        <li><strong>{nStretch}</strong> stretches</li>
        <li><strong>{nIso}</strong> isometric holds</li>
        <li><strong>{REGIONS.length}</strong> body zones</li>
        <li><strong>{COURSES.length}</strong> courses</li>
      </ul>
      <p className="v-free" style={enter(t, 35.6)}>
        <ShieldCheck size={34} strokeWidth={2.5} /> Free forever. No paywall.
      </p>
      <p className="v-url" style={enter(t, 36.0)}>deepxx9.github.io/stretchmax</p>
    </div>
  )
}

function Video() {
  const [t, setT] = useState(Number(new URLSearchParams(location.search).get('t') ?? 0))
  ;(window as any).__setT = (v: number) => flushSync(() => setT(v))
  return (
    <MemoryRouter>
      <div className="v-stage">
        {t < 8 && <MapScenes t={t} />}
        {t >= 8 && t < 12 && <DemoScene t={t} />}
        {t >= 12 && t < 16 && <TimerScene t={t} />}
        {t >= 16 && t < 20 && <FixScene t={t} />}
        {t >= 20 && t < 24 && <CourseScene t={t} />}
        {t >= 24 && t < 28 && <GunScene t={t} />}
        {t >= 28 && t < 34 && <ScoreScene t={t} />}
        {t >= 34 && <Outro t={t} />}
      </div>
    </MemoryRouter>
  )
}

createRoot(document.getElementById('root')!).render(<Video />)
;(window as any).__assets = [wgs0, wgs1, ...hamList.map((s) => photos(s)[1])]
