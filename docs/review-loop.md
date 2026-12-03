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
