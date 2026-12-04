import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { hasPhotos, isSinglePhoto, photos, type Stretch } from '../data/stretches'
import { demoOverride } from '../data/demoOverrides'
import { diagramSteps } from '../data/diagrams'
import { dwellMs, stepFrames, type StepFrame } from './stepFrames'
import { useAutoplay, usePrefersReducedMotion } from './settings'

/** One step of a guided demo: the instruction plus the picture that goes with it. */
export interface DemoFrame extends StepFrame {
  src: string
  /** the photo shown on the *other* half of a repeat ping-pong */
  altSrc?: string
  text: string
  /** 'photo' = real start/end photos, 'diagram' = one mannequin image per step */
  source: 'photo' | 'diagram'
  /** single-photo demos: an overlay explaining the still picture */
  badge?: 'hold' | 'circle'
}

const MOVE_LABEL = { stretch: 'Stretch', isometric: 'Hold', exercise: 'Move', drill: 'Move' } as const

/** Apply a forced photo per step (demoOverrides `stepPhotos`), keeping roles consistent. */
function forcePhotos(frames: StepFrame[], forced: (0 | 1)[] | undefined, kind: Stretch['kind']): StepFrame[] {
  if (!forced) return frames
  let moved = false
  return frames.map((f, i) => {
    const p = forced[i]
    let out = f
    if (p !== undefined && p !== f.photo) {
      out =
        p === 1
          ? { ...f, photo: 1, role: 'move', label: MOVE_LABEL[kind], flip: false, loop: false }
          : moved
            ? { ...f, photo: 0, role: 'return', label: 'Return', flip: false, loop: false }
            : { ...f, photo: 0, role: i === 0 ? 'setup' : 'start', label: i === 0 ? 'Set up' : 'Start position', flip: false, loop: false }
    }
    if (out.photo === 1) moved = true
    return out
  })
}

/**
 * Build the walkthrough for a move: every step mapped to a picture.
 * Returns null when the move has neither photos nor diagrams (or its photos are hidden).
 */
export function demoFrames(s: Stretch): DemoFrame[] | null {
  const o = demoOverride(s.id)
  const diagrams = hasPhotos(s) ? null : diagramSteps(s)
  if (diagrams) {
    const meta = forcePhotos(stepFrames(s.steps, s.kind), o?.stepPhotos, s.kind)
    return s.steps.map((text, i) => ({
      ...meta[i],
      flip: false,
      loop: false,
      src: diagrams[Math.min(i, diagrams.length - 1)],
      text,
      source: 'diagram',
    }))
  }
  if (!hasPhotos(s)) return null

  const [a, b] = photos(s)
  const end = s.kind === 'stretch' ? 'stretch' : 'end position'
  // Safety net only: every photo move has ≥ 2 real steps (scripts/check_demo_photos.mjs).
  const steps = s.steps.length ? s.steps : ['Get into the starting position shown.', `Move into the ${end} and hold it under control.`]
  const meta = forcePhotos(stepFrames(steps, s.kind), o?.stepPhotos, s.kind)

  if (isSinglePhoto(s)) {
    // One trustworthy photo: same picture for every step, no fake motion, never "Start position".
    const badge = o?.circle ? 'circle' : 'hold'
    return meta.map((f, i) => ({
      ...f,
      role: f.role === 'start' || f.role === 'setup' ? 'setup' : f.role === 'return' || f.role === 'switch' ? f.role : 'hold',
      label: f.role === 'start' || f.role === 'setup' ? 'Get set' : f.role === 'move' || f.role === 'hold' ? (o?.circle ? 'Circle' : MOVE_LABEL[s.kind] === 'Move' ? 'Move' : 'Hold') : f.label,
      photo: 1,
      flip: false,
      loop: false,
      src: b,
      text: steps[i],
      source: 'photo',
      badge,
    }))
  }

  return meta.map((f, i) => ({
    ...f,
    src: f.photo === 0 ? a : b,
    altSrc: f.loop ? (f.photo === 0 ? b : a) : undefined,
    text: steps[i],
    source: 'photo',
  }))
}

/** The step to show while the user is holding: the last "stretch/hold" step (photo 1), else the last step. */
export function holdIndex(frames: DemoFrame[] | null): number {
  if (!frames?.length) return 0
  for (let i = frames.length - 1; i >= 0; i--) {
    const f = frames[i]
    if ((f.role === 'hold' || f.role === 'move') && f.photo === 1) return i
  }
  return frames.length - 1
}

export interface Walkthrough {
  /** DOM id of the player, so step lists can scroll it into view */
  id: string
  i: number
  n: number
  frame: DemoFrame | undefined
  playing: boolean
  /** true while a repeat step is showing its "other" photo */
  alt: boolean
  reduced: boolean
  toggle: () => void
  setPlaying: (p: boolean) => void
  /** Jump to a step (pauses autoplay). */
  seek: (k: number) => void
  next: () => void
  prev: () => void
  /** a hold timer is running/paused/switching: autoplay is off and the demo is pinned */
  holding: boolean
}

const LOOP_MS = 900

/**
 * State for a guided step-by-step demo. Lives in the page when the demo and
 * the step list need to stay in sync; StretchDemo creates its own otherwise.
 */
export function useWalkthrough(
  frames: DemoFrame[] | null,
  resetKey: string,
  opts: { enabled?: boolean; onLoop?: () => void; holding?: boolean } = {},
): Walkthrough {
  const { enabled = true, onLoop, holding = false } = opts
  const id = useId()
  const autoplay = useAutoplay()
  const reduced = usePrefersReducedMotion()
  const n = frames?.length ?? 0
  const hi = holdIndex(frames)

  // Reset whenever the move changes (derived, no effect needed).
  // `i` null = default step: step 1 when autoplaying, else the main stretch/hold step.
  // `play` null = follow the autoplay setting; true/false = the user pressed play/pause.
  type St = { key: string; i: number | null; play: boolean | null; holding: boolean }
  const fresh = (): St => ({ key: resetKey, i: null, play: null, holding: false })
  const [st, setSt] = useState<St>(fresh)
  const cur = st.key === resetKey ? st : fresh()

  // A hold just started: pin the demo to the stretch step and stop autoplay.
  // (Adjusting state while rendering, React's pattern for reacting to a prop change.)
  if (holding !== cur.holding) {
    setSt({ ...cur, holding, ...(holding ? { i: hi, play: false } : {}) })
  }

  const i = Math.min(cur.i ?? (autoplay ? 0 : hi), Math.max(0, n - 1))
  const playing = (cur.play ?? autoplay) && enabled && n > 1 && !holding

  const set = useCallback(
    (patch: Partial<{ i: number; play: boolean }>) =>
      setSt((p) => ({ ...(p.key === resetKey ? p : { key: resetKey, i: null, play: null, holding: false }), ...patch })),
    [resetKey],
  )

  const text = frames?.[i]?.text ?? ''
  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => {
      const nx = (i + 1) % n
      set({ i: nx })
      if (nx === 0) onLoop?.()
    }, dwellMs(text))
    return () => window.clearTimeout(t)
  }, [playing, i, n, text, set, onLoop])

  // Repeat steps ping-pong between the two photos so they read as "again and again".
  const frame = frames?.[i]
  const looping = !!frame?.loop && !reduced && enabled
  const [alt, setAlt] = useState(false)
  useEffect(() => {
    if (!looping) return
    const t = window.setInterval(() => setAlt((a) => !a), LOOP_MS)
    return () => {
      window.clearInterval(t)
      setAlt(false)
    }
  }, [looping, i])

  return useMemo(
    () => ({
      id,
      i,
      n,
      frame,
      playing,
      alt: looping && alt,
      reduced,
      toggle: () => set({ play: !playing }),
      setPlaying: (p: boolean) => set({ play: p }),
      seek: (k: number) => set({ i: Math.max(0, Math.min(n - 1, k)), play: false }),
      next: () => set({ i: (i + 1) % Math.max(1, n), play: false }),
      prev: () => set({ i: (i - 1 + n) % Math.max(1, n), play: false }),
      holding,
    }),
    [id, i, n, frame, playing, looping, alt, reduced, set, holding],
  )
}
