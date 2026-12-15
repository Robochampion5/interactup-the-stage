# InteractUp: The Stage

A redesign of [interactup.in](https://www.interactup.in) for the InteractUp National Hackathon, Round 1.

The whole site is one stage. Scrolling directs a single 3D camera across it:

1. **The mic.** You can speak into it in the first viewport.
2. **The four doors.** Pick yours and the page rewires itself.
3. **The ladder.** A streak staircase where a loss pauses your streak instead of resetting it.
4. **The map.** A node map of India showing where the work happens.
5. **The campus.** A chapter request builder for colleges.
6. **The partners.** A partnership brief for companies and a pitch-readiness check for founders.
7. **Curtain call.** The house lights come up.

Every act pairs a 3D moment with a working tool, and every tool works without the 3D layer.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit tests: booth scoring, streak, quiz, builders, data integrity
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
| All copy, links, cities, initiatives, benefits, FAQ | `data/site.json`, the single source of truth |
| Build-time HTML from that data (SEO, no-JS, no-3D) | `src/render.js`, wired in `vite.config.js` |
| One loop: `gsap.ticker` → Lenis → ScrollTrigger → Three.js render | `src/scroll.js`, `src/scene/index.js` |
| Camera keyframes per act, scroll-scrubbed | `src/scene/rig.js` |
| Mic, spotlight, beam, dust, curtains | `src/scene/stage.js` |
| Doors, ladder, map/campus/partner network | `src/scene/doors.js`, `ladder.js`, `map.js` |
| 30-second booth (Web Audio + Web Speech, typed fallback) | `src/booth.js` |
| Audience switch, ladder, quiz, programme, cities, builders | `src/ui.js` |
| Pure logic with tests | `src/logic.js`, `src/logic.test.js` |
| Design tokens and layout | `src/styles.css` |
| Stills of the 3D stage for the no-3D path and the OG image | `scripts/stills.mjs` → `public/stills/`, `public/og.jpg` |

**Fallbacks.** An inline script in `<head>` decides before first paint: with `prefers-reduced-motion`, no WebGL, or the footer's "Turn off 3D" option, the page loads no 3D at all. It shows still renders, an SVG version of the map, and the same working modules. If WebGL fails at runtime or loses its context, the page switches to that path.

**Performance.** Three.js is loaded after first paint as a separate chunk (143 KB gzip), so the booth is usable before the 3D arrives. Device pixel ratio is capped at 2 (1.5 on phones and low-power devices). Phones get a third of the dust particles and no shadows. There is no post-processing on any device. Rendering pauses when the tab is hidden, and geometries, materials and textures are disposed on exit. On the production build, Lighthouse scores desktop 100 / 100 / 100 / 100 and mobile 98 / 100 / 100 / 100 (performance / accessibility / best practices / SEO).

## Design decisions

- **The hero is the best feature.** The 30-second booth was buried on the old site. Here it is the first thing you do.
- **One accent.** Tungsten `#FFB23F` on a warm stage ink `#0F0C0A`. Panels stay calm and neutral, and all the drama is in the stage and the camera. Palette and type are in `docs/design-plan.md`.
- **Type.** Big Shoulders Display, a condensed playbill face, for headlines. Hanken Grotesk for reading. Both are self-hosted.
- **Motion only answers scroll or input.** There are no timed reveals and no looping decoration. Every 3D beat mirrors something real: your mic level, your door, your streak, your city.
- **Honest numbers.** The old site contradicted itself (6,000+ vs 5,000 members; 45+ campuses vs 45+ cities). The new UI uses words until the figures are confirmed.
- **No country outline on the map.** City nodes sit at true latitude and longitude on a graticule, so no border is drawn by hand.
- **More than WhatsApp.** Colleges and companies get structured briefs they can copy, send on WhatsApp, or email once an address is confirmed. Founders get the pitch form.
- **No admin tooling in public markup.** The old page shipped its team login, demerit console and passcode fields to every visitor. None of that is here, and it belongs behind real authentication.

## Content to confirm with InteractUp

Every placeholder lives in `data/site.json`; search it for `[confirm`. The UI never shows these as facts.

| Item | Current state |
|---|---|
| Member count | Old site says both "6,000+" and "5,000". The UI says "thousands of members". |
| Campus chapters / cities | Old site says "45+ campuses" and "45+ cities" |
| Partnerships email | None published. Mailto buttons stay hidden until `links.email` is set; builders send via WhatsApp and copy meanwhile. |
| WhatsApp community link | The brief gave `LVXuFXetdjK0S8jAUXOZgh`; the old site uses `HrgxdxPQEn9DAlp4PFH6d0`. Confirm which is current. |
| Streak level names and certificate thresholds | Only "Newcomer" is published. The others (Speaker, Debater, Orator, Mentor; a certificate every 3 wins) are illustrative and labelled that way. |
| Initiative → category mapping | The old site had the four tabs but no mapping. Ours is a best reading. |
| What runs in each city | Only the city list is published. Per-city lines come from the Bengaluru meetup and New Delhi immersion announcements. |
| Announcement dates | The fluency-batch announcement is from May 2026; shown as "Ongoing" |
| Gallery, committee roster | Empty states invite submissions. Add real photos and names when available. |
| Founding year, NGO registration | Not published; kept out of the schema |
| Logo files | Not supplied; the wordmark is set in type |
