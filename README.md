<div align="center">

# STRETCH<code>MAX</code>

**Stretch more. Move better.**
Tap the muscle that's tight, watch a real person demo the stretch, hold it with the timer, and watch your Stretch Score climb.

[**▶ Open the live site**](https://deepxx9.github.io/stretchmax/) · [Report a bug](https://github.com/deepxx9/stretchmax/issues)

![Home page](docs/screenshots/home.webp)

</div>

---

## Features

| | |
|---|---|
| **Anatomical body map** | Tap a real muscle (front or back) or its label. Every zone shows how many stretches target it. |
| **Stretches & isometrics library** | 92 stretches and 14 isometric holds, each with start and end photos of a real person crossfaded as a looping demo. The main library is **only** stretches and isometrics. |
| **Separate exercise library** | 130+ bodyweight and band exercises and drills (no gym gear) live in their own library, so they never mix with the stretches. Each course links the ones that suit it. |
| **Step-by-step diagrams (experimental)** | The 21 hand-written physio-style drills (short foot, quad sets, terminal knee extensions…) have a 3D mannequin diagram for every step. They're labelled as experimental, not fully fact-checked and not a video substitute, with YouTube and Google search links. |
| **Massage gun guide** | Pick a goal (desk neck, warm-up, recovery, knee & hip support…) and a body map shows where to work, with time, speed, which head to use and where never to use it. |
| **Courses** | Commit to a day-by-day plan with a guided session player: *5 Minutes a Day*, *Desk Undo*, *GOATA-Style Foundations* and *Knee Stability* (pronation, knee valgus, late VMO, hyperextension), with walking, standing and gym coaching notes, a **strength section to add to your next workout**, and sources. |
| **Your own stretches** | Signed-in users can add custom stretches by name, time them, and count them toward their score. |
| **Stretch finder** | 14 body zones, plus quick fixes like *Desk Neck*, *Runner's Legs* and *Squat Deeper*. |
| **Searchable library** | Filter by zone, level, position (standing, seated, floor, kneeling) and equipment. |
| **Hold timer** | Counts each side for one-sided stretches, then logs the hold to your profile. |
| **Profile and scoring** | Stretch Score out of 1000, ranks, streaks, and a **Diversity** score (zone coverage × evenness) with a body heat map. |
| **Blocky by design** | A neubrutalist system with hard borders, offset shadows and flat colour blocks, in both light and dark mode. |
| **Accessible** | Keyboard-operable map, visible focus, reduced-motion support, and 44px touch targets on mobile. |

<table>
<tr>
<td width="50%"><img src="docs/screenshots/finder.webp" alt="Body-map stretch finder"></td>
<td width="50%"><img src="docs/screenshots/detail.webp" alt="Stretch detail with photo demo and hold timer (dark mode)"></td>
</tr>
<tr>
<td><img src="docs/screenshots/explore.webp" alt="Explore by body part (dark mode)"></td>
<td align="center"><img src="docs/screenshots/mobile.webp" alt="Mobile library" width="260"></td>
</tr>
</table>

## Tech stack

- **React 19** + **TypeScript** + **Vite**
- **react-router** for routing (deep links work on GitHub Pages via a `404.html` fallback)
- **lucide-react** icons, with Space Grotesk, DM Sans and Space Mono self-hosted via Fontsource
- Plain CSS with semantic design tokens (`src/styles/tokens.css`) and no UI framework
- **Supabase** for accounts: passwordless email sign-in, plus Postgres with Row Level Security. Holds are saved on the device first and synced to the account when signed in. Guest progress merges in on first sign-in.

## Getting started

Requires Node 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

## Deployment (GitHub Pages)

The site deploys automatically with [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push to the default branch, or manually from the **Actions** tab (*Run workflow*). The workflow:

1. builds with `BASE_PATH=/stretchmax/` so every asset URL is prefixed correctly,
2. copies `index.html` to `404.html` so routes like `/stretch/childs-pose` work on refresh,
3. publishes `dist/` with `actions/deploy-pages`.

To host somewhere else (Vercel, Netlify, any static host), run `npm run build` without `BASE_PATH`. `vercel.json` and `public/_redirects` already handle SPA routing.

## Accounts (Supabase)

1. Create a Supabase project, then run [`supabase/schema.sql`](supabase/schema.sql) and [`supabase/002_courses_custom.sql`](supabase/002_courses_custom.sql) once in **SQL Editor**. They create `profiles`, `holds`, `course_progress` and `custom_moves` with Row Level Security, so each user can only read and write their own rows.
2. Under **Authentication → URL Configuration**, set the Site URL to your deployed site and add `<site>/me` to the Redirect URLs.
3. Point the app at your project with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (defaults live in `src/lib/cloud.ts`). The anon key is public by design; never ship the `service_role` key.

## Stretch data and photos

The library is generated from **[free-exercise-db](https://github.com/yuhonas/free-exercise-db)** (public domain). The script keeps only real stretches, maps muscles to StretchMax zones, works out position, equipment, per-side and hold time, and converts the photos to small WebP files.

```bash
git clone --depth 1 https://github.com/yuhonas/free-exercise-db /tmp/fedb
```

```bash
pip install pillow
```

```bash
python3 scripts/build_stretches.py /tmp/fedb
```

This writes `src/data/stretches.json` (stretches plus low-gear exercises) and `public/stretches/<id>/{0,1}.webp`. Hand-written drills live in `src/data/drills.ts`, and courses in `src/data/courses.ts`. To add or drop stretches, edit `EXCLUDE` or `MUSCLE_TO_REGION` in the script and run it again.

## Step diagrams

The drill diagrams are rendered offline from a small posable mannequin built on [three.js](https://threejs.org) (MIT). Poses live in `tools/poses.ts`, one frame per instruction step. To re-render after changing a pose:

```bash
npx vite --port 5173
```

```bash
node scripts/render_diagrams.cjs
```

This writes `public/diagrams/<id>/<step>.webp` and `src/data/diagrams.json`. Pass drill IDs to re-render only those. three.js is a dev dependency only; the site ships just the images.

## Project structure

```
src/
├── components/     BodyMap (anatomy SVG + labels), StretchDemo, StretchCard, HoldTimer, …
├── data/
│   ├── anatomy/    vendored muscle path data (MIT)
│   ├── regions.ts  14 body zones → muscles, colours, copy
│   ├── stretches.json  generated library
│   └── stretches.ts    types + helpers
├── lib/            activity store, scoring/diversity, theme
├── pages/          Home, Explore, Library, StretchDetail, Courses, MassageGun, Profile, …
└── styles/         tokens.css → global.css → components.css
scripts/build_stretches.py   data + photo pipeline
scripts/render_diagrams.cjs  step-diagram renderer (uses tools/)
tools/                       3D mannequin + poses for the diagrams
design-system/stretchmax/MASTER.md   design rules (from UI UX Pro Max)
docs/review-loop.md          employer/crafter review log
```

## Roadmap

- [x] Body-map stretch finder with real-person demos
- [x] Hold timer, Stretch Score, ranks, diversity heat map (on-device)
- [x] Accounts and cloud sync (Supabase, magic-link sign-in)
- [x] Courses with day-by-day plans and progress
- [x] Custom stretches (account-only)
- [ ] Build-your-own routines
- [ ] Friends leaderboard and weekly crown
- [ ] Profile badges for streaks and full-body coverage

## Credits

- Photos and instructions: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) by yuhonas, public domain ([Unlicense](https://unlicense.org)).
- Muscle-map artwork: adapted from [react-muscle-highlighter](https://github.com/soroojshehryar/react-muscle-highlighter) (MIT).
- Step diagrams: rendered with [three.js](https://github.com/mrdoob/three.js) (MIT).
- Design system guidance: the UI UX Pro Max skill (MIT).

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for full notices.

> StretchMax is not medical advice. Stretch to mild tension, never pain, and check with a professional if you're injured.
