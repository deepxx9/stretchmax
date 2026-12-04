import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { hasPhotos, photos, type Stretch } from '../data/stretches'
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
}

/**
 * Build the walkthrough for a move: every step mapped to a picture.
 * Returns null when the move has neither photos nor diagrams.
 */
export function demoFrames(s: Stretch): DemoFrame[] | null {
  const diagrams = hasPhotos(s) ? null : diagramSteps(s)
  if (diagrams) {
    const meta = stepFrames(s.steps, s.kind)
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
  let steps = s.steps
  // Too few written steps to show both pictures: add the missing ones.
  if (steps.length === 0) steps = ['Get into the starting position shown.', `Move into the ${end} and hold it under control.`]
  else if (steps.length === 1) steps = ['Get into the starting position shown.', steps[0]]

  return stepFrames(steps, s.kind).map((f, i) => ({
    ...f,
    src: f.photo === 0 ? a : b,
    altSrc: f.loop ? (f.photo === 0 ? b : a) : undefined,
    text: steps[i],
    source: 'photo',
  }))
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
}

const LOOP_MS = 900

/**
 * State for a guided step-by-step demo. Lives in the page when the demo and
 * the step list need to stay in sync; StretchDemo creates its own otherwise.
 */
export function useWalkthrough(frames: DemoFrame[] | null, resetKey: string, opts: { enabled?: boolean; onLoop?: () => void } = {}): Walkthrough {
  const { enabled = true, onLoop } = opts
  const id = useId()
  const autoplay = useAutoplay()
  const reduced = usePrefersReducedMotion()
  const n = frames?.length ?? 0

  // Reset to step 1 whenever the move changes (derived, no effect needed).
  // `play` null = follow the autoplay setting; true/false = the user pressed play/pause.
  const [st, setSt] = useState<{ key: string; i: number; play: boolean | null }>({ key: resetKey, i: 0, play: null })
  const cur = st.key === resetKey ? st : { key: resetKey, i: 0, play: null }
  const i = Math.min(cur.i, Math.max(0, n - 1))
  const playing = (cur.play ?? autoplay) && enabled && n > 1

  const set = useCallback(
    (patch: Partial<{ i: number; play: boolean }>) =>
      setSt((p) => ({ ...(p.key === resetKey ? p : { key: resetKey, i: 0, play: null }), ...patch })),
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
    }),
    [id, i, n, frame, playing, looping, alt, reduced, set],
  )
}
