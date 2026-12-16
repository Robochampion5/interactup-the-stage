# InteractUp: The Stage

A redesign of [interactup.in](https://www.interactup.in) for the InteractUp National Hackathon, Round 1.

The whole site is one stage. Scrolling directs a single 3D camera across it:

1. **The mic.** You can speak into it in the first viewport.
2. **The four doors.** Pick yours and the page rewires itself.
3. **The ladder.** A streak staircase where a loss pauses your streak instead of resetting it.
4. **The map.** A node map of India showing where the work happens.
5. **The campus.** College chapter benefits, the three ways to collaborate, and the full New Delhi immersion programme (mind games, itinerary, cohort estimator, proposal to WhatsApp).
6. **The builders.** Startup launchpad, Mind Nutrients and the application portal (all nine live forms).
7. **Curtain call.** The house lights come up.

Every act pairs a 3D moment with a working tool, and every tool works without the 3D layer.

## Pages

| Page | Act on home | What is on it |
|---|---|---|
| `index.html` | all seven, one screen each | The 3D journey, with a link out from every act |
| `speak.html` | 1, the mic | 30-second speaker booth |
| `pathways.html` | 2, the doors | Pathways, impact figures, questions, competitions |
| `circles.html` | 3, the ladder | Streak simulator, post builder, quiz, initiatives, circles |
| `projects.html` | 4, the map | Cities and live project tracks |
| `campus.html` | 5, the campus | Collaboration and the immersion programme |
| `builders.html` | 6, the builders | Launchpad, Mind Nutrients, application portal |
| `community.html` | 7, curtain call | Announcements, impact report, gallery, FAQ |
| `committee.html` | 7, curtain call | Core committee members and member benefits |

Sub-page card layouts are in `src/cards.css`; icons (Lucide) are mapped in `src/icons.js`.

The head, header and footer are shared from `src/partials/`. A sub-page sets `data-scene="N"` on `<body>`, which holds the camera at that act while page scroll drives the act's progress. Where the text below names an in-page anchor such as `#quiz`, it now lives on the page listed here.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit tests: booth scoring, streak rules, quiz rule, estimator, proposal message, data integrity
npm run smoke        # with dev server running: drives every module in Chromium, fails on console errors
npm run build        # static output in dist/
```

Node 20 or later is required. `npx playwright install chromium` is needed once for `npm run smoke`.

## Deploy

**Vercel (recommended)**
1. Push this folder to a GitHub repository.
2. On vercel.com, choose **Add New → Project** and import the repository. Vercel reads `vercel.json`: build `npm run build`, output `dist`. Keep the framework preset on Vite or Other.
3. Click **Deploy**. Every later push redeploys, and every pull request gets a preview URL.
4. To use the real domain, open **Settings → Domains** and add `www.interactup.in`, then follow the DNS records Vercel shows.

Or from the terminal: `npm i -g vercel && vercel --prod`.

**GitHub Pages (alternative)**
1. Set `base: '/<repo-name>/'` in `vite.config.js` (or `'/'` for a custom domain).
2. Run `npm run build` and publish `dist/` with the official `actions/deploy-pages` workflow.

The canonical URL, OG image URL, sitemap and robots all point to `https://www.interactup.in/`. Change them in `index.html`, `public/sitemap.xml` and `public/robots.txt` if you deploy elsewhere.

## How it works

| Piece | Where |
|---|---|
| All copy, links, people, media paths and rules copied from interactup.in | `data/site.json`, the single source of truth (map: `docs/content-map.md`) |
| Build-time HTML from that data (SEO, no-JS, no-3D) | `src/render.js`, wired in `vite.config.js` |
| One loop: `gsap.ticker` → Lenis → ScrollTrigger → Three.js render | `src/scroll.js`, `src/scene/index.js` |
| Camera keyframes per act, scroll-scrubbed | `src/scene/rig.js` |
| Mic, spotlight, beam, dust, curtains | `src/scene/stage.js` |
| Doors, ladder, map/campus/partner network | `src/scene/doors.js`, `ladder.js`, `map.js` |
| 30-second booth (Web Audio + Web Speech, typed fallback) | `src/booth.js` |
| Audience switch, streak simulator, post builder, quiz, filters, cities, tracks, immersion tabs/estimator/proposal | `src/ui.js` |
| Pure logic with tests | `src/logic.js`, `src/logic.test.js` |
| Design tokens and layout | `src/styles.css` |
| Stills of the 3D stage for the no-3D path and the OG image | `scripts/stills.mjs` → `public/stills/`, `public/og.jpg` |

**Fallbacks.** An inline script in `<head>` decides before first paint: with `prefers-reduced-motion`, no WebGL, or the footer's "Turn off 3D" option, the page loads no 3D at all. It shows still renders, an SVG version of the map, and the same working modules. If WebGL fails at runtime or loses its context, the page switches to that path.

**Performance.** Three.js is loaded after first paint as a separate chunk (143 KB gzip), so the booth is usable before the 3D arrives. Device pixel ratio is capped at 2 (1.5 on phones and low-power devices). Phones get a third of the dust particles and no shadows. There is no post-processing on any device. Rendering pauses when the tab is hidden, and geometries, materials and textures are disposed on exit. On the production build, Lighthouse scores desktop 100 / 100 / 100 / 100 and mobile 100 / 100 / 100 / 100 (performance / accessibility / best practices / SEO).

## Design decisions

- **The hero is the best feature.** The 30-second booth was buried on the old site. Here it is the first thing you do.
- **One accent.** Tungsten `#FFB23F` on a warm stage ink `#0F0C0A`. Panels stay calm and neutral, and all the drama is in the stage and the camera. Palette and type are in `docs/design-plan.md`.
- **Type.** Big Shoulders Display, a condensed playbill face, for headlines. Hanken Grotesk for reading. Both are self-hosted.
- **Motion only answers scroll or input.** There are no timed reveals and no looping decoration. Every 3D beat mirrors something real: your mic level, your door, your streak, your city.
- **Honest numbers.** The old site contradicted itself (6,000+ vs 5,000 members; 45+ campuses vs 45+ cities). The new UI uses words until the figures are confirmed.
- **No country outline on the map.** City nodes sit at true latitude and longitude on a graticule, so no border is drawn by hand.
- **Every live connection kept.** Each form, group and pre-filled WhatsApp message from interactup.in is wired as it is live (see `docs/content-map.md`). Email appears once an address is confirmed.
- **No admin tooling in public markup.** The old page shipped its team login, demerit console and passcode fields to every visitor. None of that is here, and it belongs behind real authentication.

## Content to confirm with InteractUp

All copy, links, figures, people and media now come from the live www.interactup.in (copied 16 Dec 2026). The full live-view-to-section map is in [docs/content-map.md](docs/content-map.md). The placeholders left in `data/site.json` start with `[confirm` and never render.

| Item | Current state |
|---|---|
| Partnerships email | None published. Mailto links stay hidden until `links.email` is set; every form sends via WhatsApp meanwhile. |
| WhatsApp community link | The brief gave `LVXuFXetdjK0S8jAUXOZgh` (used for the main "Join" buttons). The live site uses `HrgxdxPQEn9DAlp4PFH6d0` inside initiatives, competitions and the portal, kept as-is. Confirm which is current. |
| Member count | The live site says "6,000+" everywhere except one May 2026 announcement ("crosses 5,000"). Both are shown as published. |
| Impact report figures and testimonials | 120+ showcases, 15,000+ connections, 98% confidence gain, the 1,200-delegate championship, McKinsey/BCG alumni, and three testimonials come from the live impact modal. Worth confirming before a public launch. |
| Committee benefit "Board share & 20-year profit endowment" | Copied verbatim from the live site. For a registered NGO this financial promise needs legal review. |
| Committee photos for Ankur, Tauheed, Dhruv | The live site shows the logo for them; we show an initial. |
| Gallery videos | Stream from interactup.in (3 to 40 MB each, loaded only on play). Host them on a CDN or YouTube before launch. |
| Founding year, NGO registration | Not published; kept out of the schema |
| Logo | `public/media/logo.webp` copied from the live site; the header still sets the wordmark in type |

Deliberately not copied: team login, member portal, master admin console, demerit/warning tooling, the accountability policy, the leaderboard (internal tooling that should not ship in public markup), the randomised "active peers online" cards (invented people), click sounds and the theme toggle.
