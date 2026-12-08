# StretchMax — Design System (MASTER)

Global source of truth for every page. Derived with the **UI UX Pro Max** skill
(vendored at `.claude/skills/ui-ux-pro-max`). Page-specific overrides go in `pages/<page>.md`.

## Direction
| Decision | Value | Source in skill data |
|---|---|---|
| Product type | Fitness / Gym App | `ui-reasoning.csv` #35 |
| Pattern | Feature-rich + data, progress tracking, gamification | must_have: progress-tracking, workout-plans · anti: "static design, no gamification" |
| Style | **Neubrutalism** (+ Vibrant & Block-based) | `styles.csv` #38 — hard borders, offset shadows, flat saturated colour, no gradients/blur |
| Colour mood | Energetic orange on warm neutrals | `colors.csv` #35 (Fitness) |
| Type | Space Grotesk (display) · DM Sans (body) · Space Mono (labels/numbers) | `typography.csv` #3 Tech Startup + #17 Brutalist Raw |

## Tokens (`src/styles/tokens.css`)
- Blocks: orange `#ff6b35` · yellow `#ffd23f` · mint `#3ddc97` · blue `#5aa9f0` · pink `#ff7aa8` · lilac `#b8a1ff` — text on any block is always `--on-block #111`.
- Light: cream `#fff3dc` bg with 32px grid, white surfaces, ink `#111`.
- Dark: `#121110` bg, `#1d1b19` surfaces, cream ink `#f4ede0`; shadows stay black.
- Shape: 3px borders, 6/10px radius, hard shadows 3/5/8px, no blur ever.
- Space: 8pt scale (4 → 64). Motion: 90ms press, 150ms state, 240ms layout; all disabled under `prefers-reduced-motion`.

## Rules
1. Components use semantic tokens only — never raw hex.
2. Every region has one tone (see `src/data/regions.ts`) used for its chip, map block and card tag.
3. Interactive targets ≥ 44px; press = translate into the shadow (no layout shift).
4. Icons: Lucide, stroke 2.5, `aria-hidden` when beside text. No emoji as icons.
5. Focus: 3px solid `--focus` ring, never removed.
6. Body map labels are the keyboard/screen-reader controls; blocks are mouse/touch shortcuts. On phones, a region chip list is the primary control.
7. Demos: real-person start/end photos (free-exercise-db), crossfaded; the body map uses anatomical muscle paths. Orange = primary target, hatched orange = secondary, always paired with a text list.
8. Demos are a guided walkthrough: every written step maps to a picture (`src/lib/stepFrames.ts` heuristic → `src/lib/walkthrough.ts`), with caption, Prev/Play/Next, a step bar and a synced step list (`StepList`). Cards/hero use the lightweight start↔end flip.

## Display settings (`/settings`, `src/lib/settings.ts`)
Applied as attributes on `<html>` (inline script in `index.html` prevents a flash): `data-scheme` light|dark, `data-palette` (violet default · orange · emerald · gold · ocean · rose · mono), `data-style` (glass default · bold · rounded · minimal), `data-text` (large · xl → root font-size), `data-motion="reduce"`.
Styles and palettes only override tokens in `tokens.css`. Components must use the shape tokens — `--line`, `--bw`/`--bw-thin`, `--radius-sm`/`--radius`/`--radius-lg`, `--shadow-xxs…--shadow-lg`, `--shadow-press`, `--press-shift`/`--lift` — and `--accent` (not `--yellow`) for highlights, so every style works.

## Logo
One logo, no alternatives: the star-stretch mark (head dot clearly above an X body) on a rounded `--primary` tile, then `stretch` + `max` (in `--wm-accent`) in Space Grotesk 700, lowercase. Favicon is the same mark on violet.

## Glass (default style)
Per UI UX Pro Max `glassmorphism`: backdrop blur 18px (keep within 10-20px) + saturate, translucent surfaces, 1px light border with a brighter top edge (light source), soft top sheen, vivid multi-colour wash behind. Text still meets 4.5:1.
