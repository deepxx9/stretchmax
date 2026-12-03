# StretchMax

Find the right stretch for every body part. A blocky, neubrutalist web app with:

- **Interactive body map**: front/back, 15 labelled regions, tap or keyboard to select.
- **31 stretches**, each with a name, description, steps, form cues and cautions, plus an **animated demo figure**
  (a custom 2D pose engine) with the target muscles highlighted and a muscle map.
- **Library** with search and filters for body part, difficulty, position and gear. Filters live in the URL, so links can be shared.
- **Hold timer** with per-side switching. Finished holds go to your **profile**: Stretch Score, rank,
  streak and **Stretch Diversity** (coverage × evenness across all regions), with a heat map.
- Light/dark themes, reduced-motion support, mobile tab bar.

## Run
```bash
npm install
npm run dev      # http://localhost:5173  (dev-only pose contact sheet at /lab)
npm run build
```

## Structure
```
src/
  data/regions.ts      body regions (tone, muscles)
  data/stretches.ts    stretch library + keyframe poses
  figure/skeleton.ts   2D forward-kinematics rig (angle convention documented inline)
  figure/StretchFigure.tsx  SVG renderer + animation loop
  components/BodyMap.tsx    labelled front/back map
  lib/activity.ts      activity store (localStorage today; swap for an API when accounts land)
  lib/score.ts         Stretch Score, ranks, diversity
  pages/               Home, Explore, Library, StretchDetail, Profile
design-system/stretchmax/MASTER.md   design rules (from UI UX Pro Max)
docs/review-loop.md                  how the first build was iterated
```

## Roadmap
Accounts → custom plans → friends leaderboard → synced profiles. `ActivityStore` in
`src/lib/activity.ts` is the seam for the backend.

> Stretch to mild tension, never pain. Not medical advice.
