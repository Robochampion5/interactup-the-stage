# InteractUp: The Stage

A demo redesign of [interactup.in](https://www.interactup.in), entered in the InteractUp National Hackathon, Round 1.

**Live demo:** https://interactup-the-stage.vercel.app

> **This is a competition entry, not the official InteractUp website.** The name, logo, copy, people, posters and videos belong to InteractUp and were copied from the live site for this redesign. The forms and WhatsApp buttons are wired to InteractUp's real Google Forms, groups and number, so submitting one reaches them.

## Concept

InteractUp helps young people find their voice, so the site is a stage you can use. One 3D theatre sits behind every page. On the home page your scroll flies a camera through it; each inner page opens on its own part of the set, with its own live backdrop.

The home page, top to bottom:

1. **The mic.** A spotlit microphone under the organisation's motto. It sinks through a trapdoor as you leave.
2. **The four doors.** Pick yours and the pathway and buttons rewire themselves.
3. **The map.** A node map of India showing where the live projects run.
4. **The staircase.** The camera climbs it past all thirteen initiatives.
5. **The campus.** College chapter benefits and the three ways to collaborate.
6. **Curtain call.** The house lights come up over the FAQ.

## Features

- **30-second speaker booth**: a topic, a live waveform and a scorecard, with a typed fallback when there is no mic.
- **Streak Arena**: a staircase you climb by scrolling, a win and loss simulator that never drops your level, and a LinkedIn post builder.
- **Circle Matches**: a three-question quiz, one question at a time, beside an orbit of the nine circles that lights your matches.
- **Immersion page**: chapter layout, a learning-cycle timeline, mind-game filter, itinerary tabs, cohort estimator and a proposal that opens WhatsApp.
- **Event gallery** with filters and a lightbox, **committee** tenure tabs, and a closable sidebar with an "I'm a" switch.
- **All nine live application forms** on every page.
- **A house curtain** while the stage loads: once per visit, 4 seconds at most, skippable with any click or key.
- **A still version** of everything for reduced motion, missing WebGL, or the footer switch.

## Pages

The pages and sidebar names follow the live site. Every page ends with the application portal and footer, as it does there.

| Page | Live view | What is on it | Act of the stage |
|---|---|---|---|
| `index.html` | Home Lounge | Hero, questions, competitions, work promise, live projects, initiatives, campus collaboration, FAQ | all but the mic booth |
| `immersion.html` | Immersion | The full immersion programme | 5 |
| `booth.html` | Speak Booth | The 30-second booth | 1 |
| `gallery.html` | Event Gallery | Filters, posters, videos, lightbox | 7 |
| `streak.html` | Streak Arena | Climbing staircase, streak simulator, LinkedIn post builder | 3 |
| `matchmaker.html` | Circle Matches | The three-question quiz and circle orbit | 2 |
| `announcements.html` | Announcements | Three announcements | 7 |
| `committee.html` | National Core Committee | Tenure tabs, members, benefits | 7 |
| `startup.html` | Startup Launch | Guidelines and co-founder portal | 6 |
| `nutrients.html` | Mind Nutrients | How it works and how to apply | 6 |
| `impact.html` | Impact & Brand (a pop-up on the live site) | Metrics, pillars, hall of fame, testimonials | 4 |

The head, header (sidebar) and footer (with the portal) are shared from `src/partials/`. Card layouts are in `src/cards.css`; type, sidebar, streak arena and page motion styles in `src/theme.css`; icons in `src/icons.js`. A page other than home sets `data-scene="N"` on `<body>` to hold the camera at that act.

Not reproduced: team login, admin and demerit tools, the leaderboard, the randomly generated "peers online" cards, the 3D rotating committee carousel and the events carousel (both are shown as grids).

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
4. To use the real domain, see "Launching on interactup.in" below.

Or from the terminal: `npm i -g vercel && vercel --prod`.

## Launching on interactup.in

The build is set up to replace the current site at `https://interactup.in` (the bare domain; `www` redirects to it today).

Already handled:
- The same clean addresses the live sitemap lists (`/booth`, `/immersion` …), with `/committee-benefits`, the old video paths and the old logo path redirected. This needs `vercel.json`, so host on Vercel or recreate those rules.
- Canonical URLs, sitemap, robots, share tags, structured data (organisation, website, FAQ, breadcrumbs), a 404 page, app icons and manifest.
- The Google Search Console verification file and tag from the live site.
- Gallery videos are self-hosted in `public/media/video/`.

Do before switching the domain:
1. **Keep the team tools somewhere.** The live site's team login, member portal, admin console, demerit tools and leaderboard are not in this build. Replacing the site removes them, so move them behind real authentication first.
2. Confirm the claims in the table below, especially the profit-endowment line, and which WhatsApp link is current.
3. Deploy to Vercel, check the preview on a real phone (including the microphone), then add `interactup.in` and `www.interactup.in` under **Settings → Domains**, with `www` redirecting to the bare domain.
4. In Google Search Console, resubmit `https://interactup.in/sitemap.xml`.

On a Vercel address the link preview image is served from that address; other hosts point it at interactup.in (change it in `vite.config.js`).

## Quality

Measured on the production build served locally (16 Dec 2026, Lighthouse 13.8, all eleven pages):

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Desktop | 100 | 100 | 100 | 100 |
| Mobile | 93–100 | 100 | 100 | 100 |

Lighthouse's simulated phone is not a real one, and scores vary between runs. Layout shift stayed under 0.1. Scores with the loading curtain were re-measured on six pages. `npm test` runs 6 unit tests and `npm run smoke` drives every tool in Chromium, in both the 3D and reduced-motion paths.

## How it works

| Piece | Where |
|---|---|
| All copy, links, people, media paths and rules copied from interactup.in | `data/site.json`, the single source of truth (map: `docs/content-map.md`) |
| Build-time HTML from that data (SEO, no-JS, no-3D) and the heading outline | `src/render.js`, `vite.config.js` |
| One loop: `gsap.ticker` → Lenis → ScrollTrigger → Three.js render | `src/scroll.js`, `src/scene/index.js` |
| Camera keyframes, flown straight from one act to the next | `src/scene/rig.js` |
| Mic and trapdoor, spotlight, beam, dust, curtains | `src/scene/stage.js` |
| Doors (they stay under their heading), staircase, map and campus network | `src/scene/doors.js`, `ladder.js`, `map.js` |
| Loading curtain | `src/partials/loader.html` |
| Inner-page backdrops, title ribbon, card reveals, counting figures | `src/fx.js` |
| 30-second booth (Web Audio + Web Speech, typed fallback) | `src/booth.js` |
| Audience switch, streak simulator, post builder, quiz, filters, sidebar, immersion tools | `src/ui.js` |
| Pure logic with tests | `src/logic.js`, `src/logic.test.js` |
| Design tokens and layout | `src/styles.css`, `src/cards.css`, `src/theme.css` (see `DESIGN.md`) |
| Stills of the 3D stage for the no-3D path and the share image | `scripts/stills.mjs` → `public/stills/`, `public/og.jpg` |

**Fallbacks.** An inline script in `<head>` decides before first paint: with `prefers-reduced-motion`, no WebGL, or the footer's "Turn off motion and 3D" switch, the page loads no 3D. It shows still renders, an SVG map and the same working tools. Reduced motion and the switch also stop the 2D backdrops and looping animation. If WebGL fails at runtime or loses its context, the page switches to the still path.

**Performance.** Three.js loads after first paint as a separate chunk (145 KB gzip), so the tools are usable before the 3D arrives. Device pixel ratio is capped (2, or 1.5 on low-power devices and for the 2D backdrop). Phones get fewer dust particles and no shadows. There is no post-processing. Rendering pauses when the tab is hidden.

## Design decisions

- **One stage, many pages.** Pages and sidebar names follow the live site, so members find what they know. The set, light and type carry across all of them.
- **Theatre, not tech.** Warm stage ink `#0F0C0A` with one tungsten lamp colour `#FFB23F`, deliberately unlike the old neon-on-slate.
- **Five faces, each with a job.** Big Shoulders Display for headlines, Limelight for the house name and section titles, Fraunces italic for the spoken voice, DM Mono for ticket print, Hanken Grotesk for reading. All self-hosted.
- **Motion with a reason, and an off switch.** The camera and staircase follow your scroll and input. Inner pages add a light backdrop so long reading pages don't feel like a wall of text.
- **The site's words, unchanged.** Figures and claims are shown as the live site publishes them; the doubtful ones are listed below for InteractUp to confirm.
- **No country outline on the map.** City nodes sit at true latitude and longitude on a graticule, so no border is drawn by hand.
- **No admin tooling in public markup.** The live page ships its team login, demerit console and passcode fields to every visitor. None of that is here; it belongs behind real authentication.

## Content to confirm with InteractUp

All copy, links, figures, people and media now come from the live www.interactup.in (copied 16 Dec 2026). The full live-view-to-section map is in [docs/content-map.md](docs/content-map.md). The placeholders left in `data/site.json` start with `[confirm` and never render.

| Item | Current state |
|---|---|
| Partnerships email | None published. Mailto links stay hidden until `links.email` is set; every form sends via WhatsApp meanwhile. |
| WhatsApp community link | The brief gave `LVXuFXetdjK0S8jAUXOZgh` (used for the main "Join" buttons). The live site uses `HrgxdxPQEn9DAlp4PFH6d0` inside initiatives, competitions and the portal, kept as-is. Confirm which is current. |
| Figures | The UI says "thousands of members, dozens of campuses" and shows no raw numbers. The live site's figures sit in `data/site.json` under `_confirm`, each marked `[confirm]`: 6,000+ members (5,000 in a May 2026 announcement), 45+ campuses and cities, 120+ showcases, 15,000+ connections, 98% confidence gain, 13+ initiatives, 1,200 delegates from 35 campuses, 400+ case outlines, 300+ students helped. |
| Testimonials, McKinsey/BCG alumni | From the live impact modal. Worth confirming before a public launch. |
| Committee benefit "Board share & 20-year profit endowment" | Copied verbatim from the live site. For a registered NGO this financial promise needs legal review. |
| Committee photos for Ankur, Tauheed, Dhruv | The live site shows the logo for them; we show an initial. |
| Gallery videos | Self-hosted (75 MB). The mock-press reels name public figures; confirm InteractUp wants them public on the new site. |
| Founding year, NGO registration | Not published; kept out of the schema |
| Logo | `public/media/logo.webp` copied from the live site; the header still sets the wordmark in type |

Deliberately not copied: team login, member portal, master admin console, demerit/warning tooling, the accountability policy, the leaderboard (internal tooling that should not ship in public markup), the randomised "active peers online" cards (invented people), click sounds and the theme toggle.
