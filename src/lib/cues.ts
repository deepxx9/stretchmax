import { useEffect } from 'react'
import { settingsStore } from './settings'

/**
 * Session cues: generated WebAudio beeps (no audio files), optional speech,
 * vibration, and a screen wake lock. All of it fails silently when unsupported.
 *
 * iOS only lets audio start inside a user gesture, so `unlock()` must be called
 * from the Start click; later beeps reuse that AudioContext.
 */
let ctx: AudioContext | null = null

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext }

export function unlockAudio() {
  if (settingsStore.get().sound === 'off') return
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext
      if (!AC) return
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

function tone(freq: number, start: number, dur: number, gain = 0.18) {
  if (!ctx) return
  const t0 = ctx.currentTime + start
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

const soundOn = () => settingsStore.get().sound !== 'off' && ctx !== null

function say(text: string) {
  if (settingsStore.get().sound !== 'voice') return
  try {
    const synth = window.speechSynthesis
    if (!synth) return
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 1
    synth.speak(u)
  } catch {
    /* ignore */
  }
}

function vibrate(pattern: number | number[]) {
  if (!settingsStore.get().vibrate) return
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* ignore */
  }
}

export const cues = {
  /** Short tick for the last 3 seconds. */
  tick() {
    if (soundOn()) tone(880, 0, 0.12)
  },
  /** Two-tone + "Switch sides". */
  switchSides() {
    if (soundOn()) {
      tone(660, 0, 0.18)
      tone(990, 0.2, 0.25)
    }
    vibrate(120)
    say('Switch sides')
  },
  /** Rising chord + "Done". */
  done() {
    if (soundOn()) {
      tone(523, 0, 0.5, 0.12)
      tone(659, 0.06, 0.5, 0.12)
      tone(784, 0.12, 0.6, 0.12)
    }
    vibrate([80, 60, 80])
    say('Done')
  },
  /** A set or rest finished inside a rep counter. */
  set() {
    if (soundOn()) tone(740, 0, 0.2)
    vibrate(60)
  },
  rest() {
    if (soundOn()) tone(520, 0, 0.18)
  },
  next(name: string) {
    say(`Next: ${name}`)
  },
}

type WakeLockSentinelLike = { release: () => Promise<void>; released?: boolean }
type NavigatorWithWakeLock = Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } }

/** Keep the screen on while `active` (and the Keep screen awake setting is on). */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !settingsStore.get().keepAwake) return
    const nav = navigator as NavigatorWithWakeLock
    if (!nav.wakeLock) return
    let lock: WakeLockSentinelLike | null = null
    let cancelled = false
    const acquire = () => {
      if (document.visibilityState !== 'visible') return
      nav.wakeLock
        ?.request('screen')
        .then((l) => {
          if (cancelled) void l.release().catch(() => {})
          else lock = l
        })
        .catch(() => {})
    }
    const onVis = () => {
      if (document.visibilityState === 'visible' && (!lock || lock.released)) acquire()
    }
    acquire()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVis)
      void lock?.release().catch(() => {})
    }
  }, [active])
}
