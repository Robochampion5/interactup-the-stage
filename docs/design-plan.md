# The Stage: design and scroll choreography plan

> Historical: this is the first plan, for a single-page build. The site was later split into pages; `README.md` and `DESIGN.md` describe what was built.

**Scroll moment, in one sentence:** scrolling directs one camera from a single spotlit microphone, back through four lit doorways, up a streak staircase, over a node map of India, and home to the stage as the house lights come up.

**Mode:** Persuade + Operate. The stage and camera are the one bold place. Panels are calm working tools.

**Physical scene:** a student on a mid-range Android phone at night, opening a WhatsApp link in a dim room. Dark is chosen for that scene, not for the category. The room is lit by the screen, which works like a stage lit by one lamp.

## Palette (6 named values)

| Name | Hex | Role |
|---|---|---|
| Stage ink | `#0F0C0A` | Page ground, WebGL clear colour. Warm near-black, never `#000` |
| Wing | `#1C1714` | Raised panels, inputs |
| Rigging | `#3B322B` | Hairlines, borders, inactive steps |
| Dust | `#A89C8F` | Secondary text (≈7:1 on ink) |
| Houselight | `#F4ECE1` | Primary text |
| Tungsten | `#FFB23F` | The one accent: spotlight, focus ring, primary pill, live/active state |

The WebGL scene adds one 3D-only material, curtain velvet `#8A2A22`, darkened in the folds by baked shading, used only in Act 7. It never appears in the UI.

**Token sources (awesome-design-md, tokens only):**
- *ElevenLabs*: the warm stone neutral ramp (`#0c0a09`, `#1c1917`, `#a8a29e`), which became Stage ink, Wing and Dust, each warmed slightly. Also the single solid pill as the primary CTA with an outline secondary, and display tracking around -0.03em.
- *Nike*: the type-scale steps (96 / 32 / 24 / 16 px). Display is capped at 96px and drops straight to a 24px subhead, so the jump in scale does the work instead of weight. Section heads sit between those steps.

## Type

- **Display: Big Shoulders Display** (variable, 700–900). This is a condensed poster face from the playbill and marquee tradition. Sentence case, line-height 0.92, tracking -0.01em (it is already condensed).
  - Hero: `clamp(3.25rem, 8vw, 6rem)`
  - Act titles: `clamp(2.75rem, 5.5vw, 4.5rem)`
  - Sub-steps: 1.5rem
- **Text: Hanken Grotesk** (variable, 400–600) at 1.0625rem, line-height 1.55, measure ≤ 68ch. Labels use 0.8125rem at 600. Timers and scores use `tabular-nums`.
- Both faces are self-hosted via Fontsource. There is no third-party font request.
- Shape: action pills (999px), panels at 20px, chips at 6px.
- Motion curve: `cubic-bezier(0.16, 1, 0.3, 1)` for UI state. Scroll-driven values carry no easing curve; they are arithmetic on progress.

## Architecture

- `index.html` holds every act as semantic HTML. Lists (initiatives, cities, benefits, FAQ…) are rendered **at build time** from `data/site.json` by `src/render.js`, through a small Vite `transformIndexHtml` hook. The content is in the shipped HTML for SEO and for the no-3D path, and the JSON stays the one source.
- One fixed `<canvas>`. Three.js is **dynamically imported after first paint**, so the booth works before 3D loads.
- One loop: `gsap.ticker` runs `lenis.raf`, then ScrollTrigger, then the Three render. The loop pauses on `visibilitychange`.
- Camera: keyframe `K[i]` per act. `f = Σ travel_i`, where `travel_i` is a scrubbed ScrollTrigger from section *i*'s `top bottom` to `top top`. The camera is `smoothstep`-lerped between `K[⌊f⌋]` and `K[⌈f⌉]`. Each act adds its own internal progress (for example, the ladder rise). On desktop, `camera.filmOffset` shifts the subject left so the panel can sit on the right.
- Fallback: with `prefers-reduced-motion`, no WebGL, or a failed import, `html.no-3d` is set. The canvas is never created, and each act shows a static CSS spotlight backdrop. The map act shows an SVG version of the node map, rendered from the same city lat/lon. Every module works the same either way.
- Low power (≤768px, or `deviceMemory ≤ 4`, or `hardwareConcurrency ≤ 4`): 1.5 DPR cap (2 on desktop), a third of the dust particles, no antialias. No post-processing on any device; glow is done with additive sprites.

## Act storyboard

World units: the mic head is about 1.6 high and stands at the origin.

| # | Act | Camera at → looking at | 3D beat (scroll/user-driven) | Pinned | Working module |
|---|---|---|---|---|---|
| 1 | **The mic** (hero) | (0, 1.7, 4.2) → (0, 1.45, 0) | One spotlight cone on the mic; the cursor moves the spot target. Mic level drives three glow rings. | Hero (100svh) | **30-second speaker booth**: topic, countdown, waveform, transcript, scorecard, typed fallback, ARIA live results |
| 2 | **The four doors** | pulls back to (0, 3.2, 10.5) → (0, 1.8, -5) | Four doorways in an arc behind the mic (z −6). The chosen door floods with tungsten; the others dim. | "Which door is yours?" + four door buttons, projected from 3D positions onto the doors | **Audience switch** (persists via try/catch localStorage). The panel shows that audience's pathway. Headline, proof and CTAs across the page rewire. |
| 3 | **The ladder** | (9, 1.4, 6) → (14, 1, -2), rising to (9, 7.5, 1) → (14, 6.5, -9) | A staircase of 12 steps. Lit steps = streak. A paused step glows dim amber; a loss never darkens a lit step. | Act title while the camera climbs | **Streak simulator** (win / loss / reset). **Find your circle** quiz (3 questions → initiatives). The **programme**: all 13 initiatives under 4 category filters. |
| 4 | **The map** | lifts to (0, 31, 3) → (0, 18, -14) | Flat node map on a graticule; no border outline (see below). City nodes light up in order with scroll; arcs draw between hubs. | Act title | **City explorer**: hover, click or keyboard per city shows what runs there; the 6 live-project tracks |
| 5 | **The campus** | lowers to (7, 23, -3) → (0, 18, -14) | Hubs sprout campus satellites linked by lines. The builder's "your campus" node joins the chosen city. | Act title | **Chapter-readiness builder** (size, interests, benefits) → request summary, copy, mailto. The 7 benefits. |
| 6 | **The partners** | low raking angle (−9, 19.6, -5) → (2, 18, -17) | Arcs fire from the city chosen in the brief. | Act title | **Partnership brief builder** → one-page proposal preview, copy, mailto. **Founder pitch-readiness** checklist → pitch form. |
| 7 | **Curtain call** | back to (0, 2.6, 8) → (0, 1.5, 0) | Velvet curtains part, house lights rise, the spot widens to a wash. | Close line | Announcements, gallery and committee with inviting empty states; FAQ; footer (email + form + WhatsApp + socials) |

**Navigation:** a fixed top bar with the wordmark, four links (Booth · Streaks · Map · Partner with us) and one audience-aware CTA (five items in total). Beside them sit the audience switcher and a 7-segment act progress bar labelled "Act 3 of 7 · The ladder". Every link scrolls the camera via `lenis.scrollTo`.

**Map honesty:** the map shows no country outline. A hand-traced border would be wrong, and India's borders are legally sensitive. Instead, nodes sit at true lat/lon on a faint graticule. "Tier-2/3 hubs" is listed but not pinned, because no city names were published.

## Critique against generic defaults

| Generic default | Why it's wrong here | What we do instead |
|---|---|---|
| Hero = headline + two buttons + stat row | The site's best feature was buried, and its stats contradict each other | The hero **is** the booth. You speak in the first viewport, and no number appears until it's confirmed. |
| Fade-slide-up on every section | Decoration on a timer | Nothing animates on its own. The camera and the pinned titles answer scroll; panels simply scroll. |
| 13 initiatives as an icon-card grid | SaaS card-grid look | Set as a **theatre programme**: typeset rows under 4 category filters, name and one line each |
| Neon accent on slate | It's the current site | Warm stage ink with a single tungsten lamp colour |
| WhatsApp as the only route | Excludes colleges and companies | Every audience gets its own route: mailto briefs, the pitch form, socials, WhatsApp |
| Testimonials and a partner-logo wall | We have none, and inventing them is dishonest | Empty states that invite the first submission |
| 3D for its own sake | Hurts phones and hides content | Every 3D beat mirrors a module's state (mic level, chosen door, streak, chosen city). The static fallback is complete. |

**Honest risks:** condensed display type can read like sports branding, so it gets mixed weights and sentence case. Three.js costs about 150 KB gzip, so it is lazy-loaded and the HTML stays interactive first. Web Speech works only in Chromium and Safari, so there's a typed fallback and the page says so.

**Cut order if time runs short:** post-processing (already cut) → 3D ladder steps → campus network lines. The booth, audience switch, map and fallbacks stay.
