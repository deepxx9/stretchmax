import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Hand, Monitor, Moon, Play, RotateCcw, Smartphone, Sun, Vibrate, Volume2, VolumeX, Wind } from 'lucide-react'
import {
  LOGOS,
  LOGO_INFO,
  MODES,
  MODE_INFO,
  PALETTES,
  RESTS,
  SOUNDS,
  SOUND_INFO,
  PALETTE_INFO,
  STYLES,
  STYLE_INFO,
  TEXT_SIZES,
  TEXT_INFO,
  isDefault,
  settingsStore,
  useSettings,
  useTheme,
  type Style,
} from '../lib/settings'
import { MinimalLogo, Wordmark } from '../components/Logo'

/** Per-style look for the little preview cards (mirrors the [data-style] token overrides). */
const STYLE_PREVIEW: Record<Style, CSSProperties> = {
  bold: { '--pv-bw': '2px', '--pv-r': '4px', '--pv-shadow': '3px 3px 0 var(--shadow-ink)', '--pv-line': 'var(--ink)', '--pv-grid': '1' } as CSSProperties,
  rounded: { '--pv-bw': '1.5px', '--pv-r': '12px', '--pv-shadow': '0 4px 12px var(--soft-shadow)', '--pv-line': 'color-mix(in srgb, var(--ink) 70%, transparent)', '--pv-grid': '0' } as CSSProperties,
  minimal: { '--pv-bw': '1px', '--pv-r': '8px', '--pv-shadow': 'none', '--pv-line': 'color-mix(in srgb, var(--ink) 16%, transparent)', '--pv-grid': '0' } as CSSProperties,
  glass: { '--pv-bw': '1px', '--pv-r': '14px', '--pv-shadow': '0 6px 18px var(--soft-shadow)', '--pv-line': 'color-mix(in srgb, var(--surface) 60%, white)', '--pv-grid': '0' } as CSSProperties,
}

function Option({ name, checked, onChange, children, className = '' }: { name: string; checked: boolean; onChange: () => void; children: ReactNode; className?: string }) {
  return (
    <label className={`set-option ${className}${checked ? ' is-on' : ''}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
      <span className="set-check" aria-hidden="true">
        <Check size={14} strokeWidth={3} />
      </span>
    </label>
  )
}

function Toggle({ label, hint, checked, onChange, icon }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void; icon: ReactNode }) {
  return (
    <label className="set-toggle">
      <span className="set-toggle-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="set-toggle-text">
        <strong>{label}</strong>
        <small>{hint}</small>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="set-switch" />
    </label>
  )
}

export default function Settings() {
  const [s, update] = useSettings()
  const { isDark } = useTheme()
  const osReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    document.title = 'Settings · StretchMax'
  }, [])

  return (
    <div className="container settings">
      <header className="page-head">
        <p className="eyebrow">Settings</p>
        <h1>Make it yours</h1>
        <p className="lede">Pick a look, a colour and a text size that suit you. Changes apply straight away and are saved on this device.</p>
      </header>

      <div className="settings-grid">
        <div className="settings-main">
          <section className="card set-section" aria-labelledby="mode-h">
            <h2 id="mode-h">Mode</h2>
            <div className="set-options is-3" role="radiogroup" aria-labelledby="mode-h">
              {MODES.map((m) => (
                <Option key={m} name="mode" checked={s.mode === m} onChange={() => update({ mode: m })}>
                  <span className={`set-mode-pv is-${m}`} aria-hidden="true">
                    <i />
                    <i />
                  </span>
                  <span className="set-option-label">
                    {m === 'light' ? <Sun size={16} aria-hidden="true" strokeWidth={2.5} /> : m === 'dark' ? <Moon size={16} aria-hidden="true" strokeWidth={2.5} /> : <Monitor size={16} aria-hidden="true" strokeWidth={2.5} />}
                    {MODE_INFO[m].label}
                  </span>
                  <span className="set-option-blurb">{MODE_INFO[m].blurb}</span>
                </Option>
              ))}
            </div>
          </section>

          <section className="card set-section" aria-labelledby="pal-h">
            <h2 id="pal-h">Colour theme</h2>
            <div className="set-options is-palettes" role="radiogroup" aria-labelledby="pal-h">
              {PALETTES.map((p) => {
                const info = PALETTE_INFO[p]
                const mono = p === 'mono' && isDark
                const style = {
                  '--sw-primary': mono ? '#f2efe9' : info.primary,
                  '--sw-on': mono ? '#111111' : info.onPrimary,
                  '--sw-accent': info.accent,
                } as CSSProperties
                return (
                  <Option key={p} name="palette" checked={s.palette === p} onChange={() => update({ palette: p })} className="is-swatch">
                    <span className="set-swatch" style={style} aria-hidden="true">
                      <span className="set-swatch-btn">Go</span>
                      <span className="set-swatch-dot" />
                    </span>
                    <span className="set-option-label">{info.label}</span>
                  </Option>
                )
              })}
            </div>
          </section>

          <section className="card set-section" aria-labelledby="style-h">
            <h2 id="style-h">Style</h2>
            <div className="set-options is-2" role="radiogroup" aria-labelledby="style-h">
              {STYLES.map((st) => (
                <Option key={st} name="style" checked={s.style === st} onChange={() => update({ style: st })}>
                  <span className={`set-style-pv is-${st}`} style={STYLE_PREVIEW[st]} aria-hidden="true">
                    <span className="pv-card">
                      <span className="pv-line is-h" />
                      <span className="pv-line" />
                      <span className="pv-row">
                        <span className="pv-btn" />
                        <span className="pv-chip" />
                      </span>
                    </span>
                  </span>
                  <span className="set-option-label">{STYLE_INFO[st].label}</span>
                  <span className="set-option-blurb">{STYLE_INFO[st].blurb}</span>
                </Option>
              ))}
            </div>
          </section>

          <section className="card set-section" aria-labelledby="logo-h">
            <h2 id="logo-h">Logo</h2>
            <div className="set-options is-2" role="radiogroup" aria-labelledby="logo-h">
              {LOGOS.map((l) => (
                <Option key={l} name="logo" checked={s.logo === l} onChange={() => update({ logo: l })}>
                  <span className="set-logo-pv" aria-hidden="true">
                    {l === 'classic' ? <Wordmark /> : <MinimalLogo />}
                  </span>
                  <span className="set-option-label">{LOGO_INFO[l].label}</span>
                  <span className="set-option-blurb">{LOGO_INFO[l].blurb}</span>
                </Option>
              ))}
            </div>
          </section>

          <section className="card set-section" aria-labelledby="text-h">
            <h2 id="text-h">Text size</h2>
            <div className="set-options is-3" role="radiogroup" aria-labelledby="text-h">
              {TEXT_SIZES.map((t) => (
                <Option key={t} name="text" checked={s.text === t} onChange={() => update({ text: t })}>
                  <span className="set-text-pv" aria-hidden="true" style={{ fontSize: `${1.5 * TEXT_INFO[t].scale}rem` }}>
                    Aa
                  </span>
                  <span className="set-option-label">{TEXT_INFO[t].label}</span>
                </Option>
              ))}
            </div>
          </section>

          <section className="card set-section" aria-labelledby="motion-h">
            <h2 id="motion-h">Motion</h2>
            <div className="set-toggles">
              <Toggle
                label="Autoplay demos"
                hint="Step-by-step demos play on their own. You can always press play."
                checked={s.autoplay}
                onChange={(v) => update({ autoplay: v })}
                icon={<Play size={20} strokeWidth={2.5} />}
              />
              <Toggle
                label="Reduce motion"
                hint={osReduced ? 'Your device already asks for reduced motion, so it’s on regardless.' : 'Turns off animations, zooms and autoplay.'}
                checked={s.reduceMotion || osReduced}
                onChange={(v) => update({ reduceMotion: v })}
                icon={<Wind size={20} strokeWidth={2.5} />}
              />
            </div>
          </section>

          <section className="card set-section" aria-labelledby="sound-h">
            <h2 id="sound-h">Sound &amp; session</h2>
            <h3 className="set-sub" id="sound-sub">Timer sound</h3>
            <div className="set-options is-3 is-compact is-list" role="radiogroup" aria-labelledby="sound-sub">
              {SOUNDS.map((so) => (
                <Option key={so} name="sound" checked={s.sound === so} onChange={() => update({ sound: so })}>
                  <span className="set-option-label">
                    {so === 'off' ? <VolumeX size={16} aria-hidden="true" strokeWidth={2.5} /> : <Volume2 size={16} aria-hidden="true" strokeWidth={2.5} />}
                    {SOUND_INFO[so].label}
                  </span>
                  <span className="set-option-blurb">{SOUND_INFO[so].blurb}</span>
                </Option>
              ))}
            </div>
            <div className="set-toggles">
              <Toggle
                label="Vibrate"
                hint="Buzz on switch sides and when a hold is done (phones that support it)."
                checked={s.vibrate}
                onChange={(v) => update({ vibrate: v })}
                icon={<Vibrate size={20} strokeWidth={2.5} />}
              />
              <Toggle
                label="Keep screen awake"
                hint="Stops your screen sleeping while a timer or rest is running."
                checked={s.keepAwake}
                onChange={(v) => update({ keepAwake: v })}
                icon={<Smartphone size={20} strokeWidth={2.5} />}
              />
              <Toggle
                label="Hands-free routines"
                hint="In a course session, rest then start the next hold on its own."
                checked={s.handsFree}
                onChange={(v) => update({ handsFree: v })}
                icon={<Hand size={20} strokeWidth={2.5} />}
              />
            </div>
            <h3 className="set-sub" id="rest-sub">Rest between moves</h3>
            <div className="set-options is-3 is-compact" role="radiogroup" aria-labelledby="rest-sub">
              {RESTS.map((r) => (
                <Option key={r} name="rest" checked={s.rest === r} onChange={() => update({ rest: r })}>
                  <span className="set-option-label">
                    {r}s<span className="sr-only"> rest</span>
                  </span>
                </Option>
              ))}
            </div>
          </section>

          <div className="set-reset">
            <button type="button" className="btn" onClick={() => settingsStore.reset()} disabled={isDefault(s)}>
              <RotateCcw size={18} aria-hidden="true" strokeWidth={2.5} /> Reset to defaults
            </button>
            <p className="set-reset-note" role="status">
              {isDefault(s) ? 'You’re on the default look.' : 'Saved on this device.'}
            </p>
          </div>
        </div>

        <aside className="settings-side" aria-labelledby="pv-h">
          <div className="card set-preview">
            <p className="eyebrow" id="pv-h">
              Live preview
            </p>
            <div className="set-preview-demo">
              <span className="tag is-toned tone-yellow">Step 2 of 4 · Stretch</span>
              <div className="set-preview-bar" aria-hidden="true">
                <i className="on" />
                <i className="on" />
                <i />
                <i />
              </div>
            </div>
            <h3 className="set-preview-title">Kneeling hip flexor</h3>
            <p className="set-preview-text">Shift your weight forward until you feel a stretch in the front of your hip. Hold for 30 seconds.</p>
            <div className="tag-row">
              <span className="tag">30s hold</span>
              <span className="tag is-toned tone-mint">Easy</span>
            </div>
            <div className="set-preview-actions">
              <Link to="/library" className="btn btn-primary">
                Start
              </Link>
              <span className="chip is-on">Hips</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
