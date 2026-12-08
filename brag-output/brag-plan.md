# StretchMax: brag plan

**What it is:** A free web app: tap the muscle that's tight on an anatomical body map, watch a real person demo the stretch, hold it with the timer, and watch your Stretch Score climb.
**Who it's for:** Desk-sitters, runners, lifters: anyone stiff who doesn't know which stretch to do.
**What sets it apart:** It starts from *your body*, not a list. Real photo demos, a hold timer, and a scoring system with ranks.
**Funniest real claim:** The rank ladder. You start as a **Stiff Plank** and climb through Loose Noodle, Bendy Block, Mobility Machine and Rubber Legend to **Stretch MAX**.
**Visual hook:** The real body map lighting up muscle by muscle under a cursor.
**Real flow shown:** body map tap → hamstring results → real-person demo → hold timer → Stretch Score + rank.
**Tone:** `default` (punchy, playful, clean). The joke comes from the app's own rank names.
**Look (owner's request):** the app's own **dark mode + Glass style + Violet palette** (`data-scheme=dark`, `data-style=glass`, `data-palette=violet`), using the project's real CSS, fonts (Space Grotesk / DM Sans / Space Mono) and components (`BodyMap`, `StretchRow`, `Wordmark`), plus timer/hero markup copied class-for-class.
**Share caption:** Tap the muscle that's tight. Get the stretch. Go from Stiff Plank to Stretch MAX.

## Music
120 BPM, 4/4, beat = 0.5s, bar = 2s, 20s = 10 bars. Key A minor, bright synth-pop: kick, clap on 2 and 4, soft hats, bass, plucked chords (Am–F–C–G). SFX built from the same key: soft taps on clicks, filtered whooshes on cuts, a rising arpeggio of in-key blips on the rank climb. Every hit sits on the grid.

## Storyboard (20.0s, every cut on a beat)

| # | Time | Scene | On screen | Motion / SFX |
|---|---|---|---|---|
| 1 | 0.0–3.0 | **Hook** | Real body map (back). Headline "Where's it tight?" | Cursor taps Hips (0.5) → Glutes (1.0) → Hamstrings (1.5); each muscle lights up violet. Tap blips. |
| 2 | 3.0–7.0 | **Reveal** | Map slides left; results panel: HAMSTRINGS · "Touch your toes. Then go further." + 4 real stretch rows. Caption "Tap the muscle. Get the stretch." | Rows drop in one per beat. Whoosh on 3.0. |
| 3 | 7.0–11.0 | **Real demos** | World's Greatest Stretch, real photos crossfading start ↔ end. Chips: 40S HOLD · EACH SIDE · NO GEAR. Caption "A real person shows you how." | Slow push-in, crossfade every bar. |
| 4 | 11.0–14.0 | **Hold timer** | Real timer card. Cursor hits "Start hold"; 0:40 runs down (fast-forward), bar fills, ✓. Caption "Hold it. We count." | Ticks on beats, done chime. |
| 5 | 14.0–17.0 | **Punchline** | Stretch Score card counts up; rank flips Stiff Plank → … → Stretch MAX one per beat. Caption "From Stiff Plank to Stretch MAX." | Rising in-key blips. |
| 6 | 17.0–20.0 | **Outro** | Wordmark, "STRETCH MORE. / MOVE BETTER.", "Free forever · 92 stretches · 14 body zones", deepxx9.github.io/stretchmax | Settles, last chord rings out. |

No personal data appears: the app runs as a guest, and the score/rank climb is an illustrative run through the app's real rank names.
