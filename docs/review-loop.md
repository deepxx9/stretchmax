# Build log — employer ↔ crafter review loop

The first build ran as a self-review loop (max 10 iterations). The **employer** screenshots every page
(desktop/mobile, light/dark), runs a scripted flow test and lists defects. The **crafter** fixes them.
The loop stopped after 5 iterations, once the employer pass found no blocking issues.

| # | Employer found | Crafter fix |
|---|---|---|
| 0 (figures) | 6/31 poses broken: forward fold collapsed, ankle drill floating, cobra arms, thread-the-needle read as a punch, chin-to-chest hands miss head, quad heel | Re-posed using a contact-sheet lab (`/lab`, dev only) |
| 1 | Map label overflow; idle map blocks plain white (not "highlighted"); demo figures undersized; explore map too small; label colours inconsistent; neck highlight tiny | Pills widened; every zone tinted with its region colour; fit-to-keyframes scaling (no zoom-pulse); larger map column; primary-coloured static labels; thicker neck + upper-trap highlight |
| 2 | Dark-mode tints muddy; muscle maps tiny on phones | Saturated dark tints; stacked maps under 560px |
| 3 | Profile heat map too faint; "0m" for sub-minute coverage | Heat floor of 30% for any touched zone; seconds formatting |
| 4 | Mobile: results hidden below map; library filters eat the screen; forward fold still ambiguous; timer reset via effect (lint) | Auto-scroll to results; collapsible "Filters" toggle with count; fold re-posed; timer keyed by stretch id |
| 5 | Production readiness | Build verified (112 KB gz JS), SPA rewrites for Netlify/Vercel, design system + docs |

Verified each round: no horizontal scroll at 390px, no console errors, timer logs exactly once
(StrictMode-safe), per-side switch, keyboard Enter on map labels, profile score/diversity update.

## Round 2: user feedback ("structure doesn't look good", "diagrams clunky")

| # | Employer found | Crafter fix |
|---|---|---|
| 6 | Stick-figure demos aren't convincing; block body map looks clunky | Replaced with 83 real-person photo demos (free-exercise-db, public domain) and an anatomical muscle map (react-muscle-highlighter paths, MIT) with leader-line labels |
| 7 | Home page structure loose | New layout: hero + live demo card, a side-by-side finder (map, zone header, top 5, chips), compact quick-fix tiles, photo cards |
| 8 | Detail: steps/targets stacked full-width; Explore: leftover legend text; duplicate muscle names | Two-column how-to grid, legend removed, muscle names deduped |
| 9 | Phone lists far too long (one card per screen) | Two-up card grid under 600px |
| 10 | Ship it | GitHub Pages workflow with sub-path base and 404 fallback, README with screenshots, third-party notices |

Verified: no horizontal scroll at 390px, no console errors, hold timer and per-side flow, keyboard map labels, profile score/diversity, sub-path build with deep links.
