import { useSyncExternalStore } from 'react'

/**
 * User display preferences. Persisted in localStorage and applied as
 * data-attributes on <html> (index.html has a tiny inline copy of `apply` so
 * the very first paint already uses them).
 */
export type Mode = 'light' | 'dark' | 'system'
export type Palette = 'orange' | 'emerald' | 'gold' | 'ocean' | 'rose' | 'violet' | 'mono'
export type Style = 'bold' | 'rounded' | 'minimal' | 'glass'
export type TextSize = 'normal' | 'large' | 'xl'
export type Sound = 'off' | 'beeps' | 'voice'
export type RestSeconds = 5 | 10 | 15
export type LogoStyle = 'minimal' | 'classic'

export interface Settings {
  mode: Mode
  palette: Palette
  style: Style
  /** Header/footer logo: clean mark + type, or the figure-letter wordmark. */
  logo: LogoStyle
  text: TextSize
  /** Autoplay step-by-step demos. */
  autoplay: boolean
  /** Force reduced motion even if the OS doesn't ask for it. */
  reduceMotion: boolean
  /** Timer cues: generated beeps, or beeps + spoken prompts. */
  sound: Sound
  vibrate: boolean
  /** Screen wake lock while a hold or hands-free session runs. */
  keepAwake: boolean
  /** Course sessions advance and start the next hold on their own. */
  handsFree: boolean
  /** Rest between moves in hands-free sessions. */
  rest: RestSeconds
}

export const DEFAULTS: Settings = {
  mode: 'system',
  palette: 'violet',
  style: 'glass',
  logo: 'minimal',
  text: 'normal',
  autoplay: true,
  reduceMotion: false,
  sound: 'beeps',
  vibrate: true,
  keepAwake: true,
  handsFree: true,
  rest: 10,
}

export const MODES: Mode[] = ['light', 'dark', 'system']
export const PALETTES: Palette[] = ['orange', 'emerald', 'gold', 'ocean', 'rose', 'violet', 'mono']
export const STYLES: Style[] = ['minimal', 'bold', 'rounded', 'glass']
export const LOGOS: LogoStyle[] = ['minimal', 'classic']
export const TEXT_SIZES: TextSize[] = ['normal', 'large', 'xl']
export const SOUNDS: Sound[] = ['off', 'beeps', 'voice']
export const RESTS: RestSeconds[] = [5, 10, 15]

const KEY = 'stretchmax:settings'
/**
 * Saved-settings version. v2 made Ultra minimal the default look; v3 made
 * Violet + Glass the default. Settings saved before v3 get the new default
 * style and colour once (their other choices are kept).
 */
const VERSION = 3
/** Pre-settings key used by the old light/dark toggle. */
const LEGACY_THEME_KEY = 'stretchmax:theme'

const pick = <T extends string | number>(v: unknown, allowed: readonly T[], d: T): T => (allowed.includes(v as T) ? (v as T) : d)
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)

function sanitize(v: Partial<Record<keyof Settings, unknown>>): Settings {
  return {
    mode: pick(v.mode, MODES, DEFAULTS.mode),
    palette: pick(v.palette, PALETTES, DEFAULTS.palette),
    style: pick(v.style, STYLES, DEFAULTS.style),
    logo: pick(v.logo, LOGOS, DEFAULTS.logo),
    text: pick(v.text, TEXT_SIZES, DEFAULTS.text),
    autoplay: bool(v.autoplay, DEFAULTS.autoplay),
    reduceMotion: bool(v.reduceMotion, DEFAULTS.reduceMotion),
    // added in round 2: older saved settings simply fall back to the defaults
    sound: pick(v.sound, SOUNDS, DEFAULTS.sound),
    vibrate: bool(v.vibrate, DEFAULTS.vibrate),
    keepAwake: bool(v.keepAwake, DEFAULTS.keepAwake),
    handsFree: bool(v.handsFree, DEFAULTS.handsFree),
    rest: pick(v.rest, RESTS, DEFAULTS.rest),
  }
}

function read(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Settings> & { v?: number }
      if (!saved.v || saved.v < VERSION) {
        saved.style = DEFAULTS.style
        saved.palette = DEFAULTS.palette
      }
      return sanitize(saved)
    }
    const legacy = localStorage.getItem(LEGACY_THEME_KEY)
    if (legacy === 'light' || legacy === 'dark') return { ...DEFAULTS, mode: legacy }
  } catch {
    /* ignore */
  }
  return { ...DEFAULTS }
}

/** Mirror settings onto <html>. Keep in sync with the inline script in index.html. */
export function apply(s: Settings) {
  const root = document.documentElement
  const set = (name: string, value: string | null) => (value === null ? root.removeAttribute(name) : root.setAttribute(name, value))
  const dark = s.mode === 'dark' || (s.mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  set('data-theme', s.mode === 'system' ? null : s.mode)
  set('data-scheme', dark ? 'dark' : 'light')
  set('data-palette', s.palette === 'orange' ? null : s.palette)
  set('data-style', s.style === 'bold' ? null : s.style)
  set('data-text', s.text === 'normal' ? null : s.text)
  set('data-motion', s.reduceMotion ? 'reduce' : null)
  // Browser chrome colour follows the chosen background.
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim()
    if (bg) meta.setAttribute('content', bg)
  }
}

let state: Settings = typeof window === 'undefined' ? { ...DEFAULTS } : read()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, v: VERSION }))
    localStorage.removeItem(LEGACY_THEME_KEY)
  } catch {
    /* ignore */
  }
}

export const settingsStore = {
  get: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },
  update(patch: Partial<Settings>) {
    state = sanitize({ ...state, ...patch })
    persist()
    apply(state)
    listeners.forEach((l) => l())
  },
  reset() {
    state = { ...DEFAULTS }
    try {
      localStorage.removeItem(KEY)
      localStorage.removeItem(LEGACY_THEME_KEY)
    } catch {
      /* ignore */
    }
    apply(state)
    listeners.forEach((l) => l())
  },
}

if (typeof window !== 'undefined') {
  apply(state)
  // "System" follows the OS live.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => apply(state))
  // Other tabs
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return
    state = read()
    apply(state)
    listeners.forEach((l) => l())
  })
}

export function useSettings() {
  const s = useSyncExternalStore(settingsStore.subscribe, settingsStore.get, settingsStore.get)
  return [s, settingsStore.update] as const
}

function useMedia(query: string) {
  return useSyncExternalStore(
    (fn) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', fn)
      return () => mq.removeEventListener('change', fn)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Light/dark as actually shown (resolves "system"). Drives the header toggle. */
export function useTheme() {
  const [s, update] = useSettings()
  const systemDark = useMedia('(prefers-color-scheme: dark)')
  const isDark = s.mode === 'dark' || (s.mode === 'system' && systemDark)
  const toggle = () => update({ mode: isDark ? 'light' : 'dark' })
  return { pref: s.mode, isDark, toggle }
}

/** True when the OS asks for reduced motion OR the user turned it on in Settings. */
export function usePrefersReducedMotion() {
  const os = useMedia('(prefers-reduced-motion: reduce)')
  const [s] = useSettings()
  return os || s.reduceMotion
}

/** Whether demos should autoplay right now. */
export function useAutoplay() {
  const reduced = usePrefersReducedMotion()
  const [s] = useSettings()
  return s.autoplay && !reduced
}

/* ─── Labels + preview swatches for the Settings page ─────────────────── */
export const MODE_INFO: Record<Mode, { label: string; blurb: string }> = {
  light: { label: 'Light', blurb: 'Bright and warm' },
  dark: { label: 'Dark', blurb: 'Easy on the eyes' },
  system: { label: 'System', blurb: 'Follows your device' },
}

/** Swatch colours mirror the --pal-* tokens in tokens.css (preview only). */
export const PALETTE_INFO: Record<Palette, { label: string; primary: string; accent: string; onPrimary: string }> = {
  orange: { label: 'Orange', primary: '#ff6b35', accent: '#ffd23f', onPrimary: '#111111' },
  emerald: { label: 'Emerald', primary: '#2ec27e', accent: '#c6f4a6', onPrimary: '#111111' },
  gold: { label: 'Gold', primary: '#f2b705', accent: '#ffe08a', onPrimary: '#111111' },
  ocean: { label: 'Ocean', primary: '#38a3e8', accent: '#a8e6f0', onPrimary: '#111111' },
  rose: { label: 'Rose', primary: '#ff5d8f', accent: '#ffd0dc', onPrimary: '#111111' },
  violet: { label: 'Violet', primary: '#9d7dff', accent: '#dccfff', onPrimary: '#111111' },
  mono: { label: 'Graphite', primary: '#1a1a1a', accent: '#e4e4e1', onPrimary: '#ffffff' },
}

export const STYLE_INFO: Record<Style, { label: string; blurb: string }> = {
  bold: { label: 'Bold', blurb: 'Chunky borders, hard shadows. The classic.' },
  rounded: { label: 'Rounded', blurb: 'Soft corners and gentle shadows.' },
  minimal: { label: 'Ultra minimal', blurb: 'Hairlines, calm colours, lots of space.' },
  glass: { label: 'Glass', blurb: 'Frosted panels over a soft colour wash.' },
}

export const LOGO_INFO: Record<LogoStyle, { label: string; blurb: string }> = {
  minimal: { label: 'Minimal', blurb: 'A clean mark and plain type.' },
  classic: { label: 'Classic', blurb: 'Letters that double as stretch poses.' },
}

export const TEXT_INFO: Record<TextSize, { label: string; scale: number }> = {
  normal: { label: 'Normal', scale: 1 },
  large: { label: 'Large', scale: 1.125 },
  xl: { label: 'Extra large', scale: 1.25 },
}

export const SOUND_INFO: Record<Sound, { label: string; blurb: string }> = {
  off: { label: 'Off', blurb: 'Silent timers' },
  beeps: { label: 'Beeps', blurb: '3-2-1, switch, done' },
  voice: { label: 'Voice', blurb: 'Beeps + spoken cues' },
}

export const isDefault = (s: Settings) => (Object.keys(DEFAULTS) as (keyof Settings)[]).every((k) => s[k] === DEFAULTS[k])
