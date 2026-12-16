# InteractUp: The Stage

A demo redesign of [interactup.in](https://www.interactup.in), entered in the InteractUp National Hackathon, Round 1: a networking-focused redesign.

**Live demo:** https://interactup-the-stage.vercel.app

> **This is a competition entry, not the official InteractUp website.** The name, logo, copy, people, posters and videos belong to InteractUp and were copied from the live site for this redesign. The forms and WhatsApp buttons are wired to InteractUp's real Google Forms, groups and number, so sending one reaches them. Every person in the networking tools is a fictional example profile.

## Concept

InteractUp helps young people find their voice and their people, so the site is a stage you use rather than read. One 3D theatre sits behind every page. On the home page your scroll flies a camera through it; each inner page opens on its own part of the set.

Visitors do the networking on the page: they speak into the mic, find people who want what they want, make a card, write an intro, swap skills and get paired for a coffee chat. Everything leaves the page through things people already use: copy, PNG and .ics downloads, email, WhatsApp and LinkedIn. There is no backend and no account.

The home page, top to bottom:

1. **The mic.** The motto, one sentence and two buttons. Below it, the live 30-second speaker booth drives the mic's glow rings.
2. **The four doors.** Pick yours and the pathway rewires itself. **Find your people** sits here.
3. **The map.** India's live-project cities. **Show how we connect** turns it into a network of roles and introductions.
4. **The staircase.** Thirteen initiatives, each with a one-line summary and a join panel.
5. **The campus.** College benefits, the chapter request builder and the partnership brief builder.
6. **Curtain call.** The FAQ under the house lights.

## Features

**Networking tools**

| Tool | Where | What it does |
|---|---|---|
| Find your people | Home, pathways | Background, goal and city give the three best-fitting initiatives and three example profiles, each with a one-line reason ("You both want a co-founder in Bengaluru"). The city lights on the 3D map. |
| Networking card | Circle Matches | Name, role, "I can help with", "I'm looking for", city. The preview tilts toward the pointer and updates as you type. Download as PNG, copy as text, QR code to the site made in the browser. |
| Warm intro composer | Circle Matches | Recipient (an example profile or a role), ask, shared interest and tone give an editable message with Copy, LinkedIn and email. Template-based, no API. |
| Skill swap board | Circle Matches | "I can teach" and "I want to learn" chips. Two-way matches draw a line between the skills that pair up; "Propose a swap" copies a message. |
| Coffee roulette | Circle Matches | Pairs two backgrounds at random with an opening question and a 10-minute agenda. |
| City buttons | Home, map | Six buttons (five cities and Tier-2/3 hubs) show the project tracks and example profiles there. The 3D labels do the same where they are in view. |
| How we connect | Home, map | A graph of the eight roles. Hovering one lights the shortest chain of intros from you ("2 intros to an educator, via a founder"). |
| Chapter request | Home, campus | Campus size, student interests and the 7 benefits give a request to copy or email, then the official college collab chat on WhatsApp. |
| Partnership brief | Home, campus | Goal, city and budget band give a one-page proposal preview to copy or email. |
| Pitch readiness | Startup Launch | Eight ticks fill a score ring; the pitch form is one click away. |
| Join panels | Every initiative card | Name and reason go out by WhatsApp or email, plus a calendar reminder (.ics). |
| Now meet someone | After a booth result | The weakest score picks a circle and a kind of person to talk to. |

**Also**

- **30-second speaker booth**: random topic, 30-second clock, live waveform from the Web Audio API driving the 3D mic's rings, live transcript from the Web Speech API, and a scorecard (pace in words per minute, filler words, fluency estimate, topic relevance by keyword overlap). Typed fallback without a mic, a clear permission-denied state, a plain "these are estimates" note, and "Share your result" downloads a PNG.
- **Five-link navigation** to the main pages plus the "I'm a" switch. The switch changes the hero headline, sentence and buttons, the pathway proof list, the join button and the form hints, and pre-selects background and goal. The other six pages are in the footer. A hairline shows scroll progress and names the act on screen.
- **Streak Arena**, **Immersion** tools, **Event gallery**, **committee** tabs, the nine live application forms on every page, and a loading curtain.
- **Sample activity**: one made-up line at a time, labelled, pausable, still under reduced motion.
- **A still version** of everything for reduced motion, missing WebGL, or the footer switch.

## Pages

No new pages or routes were added for the networking tools; they live inside existing sections.

| Page | Live view | What is on it |
|---|---|---|
| `index.html` | Home Lounge | Hero and booth, Find your people, map and role graph, initiatives with join panels, campus builders, FAQ |
| `matchmaker.html` | Circle Matches | Circle quiz, intro composer, networking card, skill swap, coffee roulette |
| `booth.html` | Speak Booth | The booth on its own |
| `startup.html` | Startup Launch | Guidelines, co-founder portal, pitch readiness |
| `immersion.html` | Immersion | The full immersion programme |
| `gallery.html` | Event Gallery | Filters, posters, videos, an invitation to submit a talk |
| `streak.html` | Streak Arena | Climbing staircase, streak simulator, LinkedIn post builder |
| `announcements.html` | Announcements | Three announcements and an invitation to send chapter news |
| `committee.html` | National Core Committee | Tenure tabs, members, benefits |
| `nutrients.html` | Mind Nutrients | How it works and how to apply |
| `impact.html` | Impact & Brand | Pillars, hall of fame, testimonials |

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # 17 unit tests: booth scoring, matching, intro graph, builders, .ics, streak rules, data integrity
npm run smoke        # with the dev server running: drives every tool in Chromium, fails on console errors
npm run build        # static output in dist/
```

Node 20 or later. Run `npx playwright install chromium` once before `npm run smoke`.

## Deploy

The live demo deploys from GitHub: every push to `main` goes live on Vercel. To set it up elsewhere, import the repository on vercel.com (it reads `vercel.json`: build `npm run build`, output `dist`), or run `vercel --prod`.

### Launching on interactup.in

Already handled: the live site's clean addresses with redirects for old paths, canonical URLs, sitemap, robots, share tags, structured data (NGO and organisation, website, FAQ, breadcrumbs), a 404 page, app icons, the Search Console verification file, and self-hosted gallery videos.

Before switching the domain:

1. Keep the team tools (login, member portal, admin, demerit tools, leaderboard) behind real authentication somewhere else. This build does not include them.
2. Confirm the items in the table below.
3. Test on a real phone, including the microphone, then add `interactup.in` and `www.interactup.in` under **Settings → Domains** on Vercel.
4. Resubmit `https://interactup.in/sitemap.xml` in Google Search Console.

## Quality

Measured on the production build served locally, 16 Dec 2026, Lighthouse 13.8, all 11 pages:

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Desktop | 99–100 | 100 | 100 | 100 |
| Mobile | 87–100 | 100 | 100 | 100 |

Layout shift stays under 0.1. Page weight is about 420–640 KB on a phone (about 1.1 MB for the gallery on desktop); videos download only when played.

Also checked: axe-core (WCAG 2.1 A and AA) reports no violations on any page at 1440 and 390 px or with reduced motion; a keyboard walk reaches every control with a visible ring (the immersion day tabs use arrow keys); no sideways scroll at 360 px; the browser test passes in Chromium and WebKit. Not tested: Firefox, a real phone, a real screen reader. Lighthouse's simulated phone is not a real phone.

## How it works

| Piece | Where |
|---|---|
| All copy, links, people, sample data and rules | `data/site.json`, the single source of truth (map: `docs/content-map.md`) |
| Build-time HTML from that data (SEO, no-JS, no-3D) and the heading outline | `src/render.js`, `vite.config.js` |
| Networking tools, one small module each | `src/networking/` (`match.js` holds the pure rules, tested in `match.test.js`) |
| One loop: `gsap.ticker` → Lenis → ScrollTrigger → Three.js render | `src/scroll.js`, `src/scene/index.js` |
| Mic and glow rings, doors, staircase, map | `src/scene/stage.js`, `doors.js`, `ladder.js`, `map.js` |
| Speaker booth | `src/booth.js`, `src/logic.js` |
| Audience switch, nav, progress line, quiz, filters, expanding cards | `src/ui.js` |
| Styles | `src/styles.css`, `src/cards.css`, `src/theme.css`, `src/networking.css` (see `DESIGN.md`) |

**State.** Choices live in memory, with `localStorage` (wrapped in try/catch) for the audience, the networking card and the sidebar. Nothing is sent anywhere until the visitor presses a copy, download, email, WhatsApp or LinkedIn button.

**Fallbacks.** With reduced motion, no WebGL or the footer's "Turn off motion and 3D" switch, the page loads no 3D: still renders, an SVG map and the same working tools. Every tool works without a microphone.

**Performance.** Three.js loads after first paint as a separate chunk. Device pixel ratio is capped at 2 (1.5 on low-power devices), phones get a lighter scene, rendering pauses when the tab is hidden, and images and videos load lazily.

## Design decisions

- **Do, don't read.** Each networking idea became a tool with a real output, placed in the section it belongs to, instead of a new page.
- **Honest examples.** No member data exists, so every person is a fictional role labelled "Example profile", and the activity line says "Sample activity". No counts are invented: the UI says "thousands of members, dozens of campuses".
- **One stage, many pages.** Theatre, not tech: warm ink `#0F0C0A`, one tungsten lamp colour `#FFB23F`, five typefaces each with one job.
- **Five links, not eleven.** The pages people act on are in the nav; the rest are one scroll away in the footer.
- **Motion that answers you.** A line draws between matched skills, a card tilts, a ring fills, a city lights. Looping motion has a pause, and reduced motion gets a still version.
- **No admin tooling in public markup.** The live page ships its team login and demerit console to every visitor; none of that is here.

## Content to confirm with InteractUp

Placeholders in `data/site.json` start with `[confirm` and never render.

| Item | Current state |
|---|---|
| Member and campus counts | The UI says "thousands of members, dozens of campuses". The live site's figures are kept under `_confirm`: 6,000+ members (5,000 in a May 2026 announcement), 45+ campuses and cities, 120+ showcases, 15,000+ connections, 98% confidence gain, 13+ initiatives, 1,200 delegates from 35 campuses, 400+ case outlines, 300+ students helped. |
| Contact email | None published. Email buttons open a draft with no recipient; WhatsApp goes to the team number. |
| Audience headlines and proof lines | New wording written for the redesign from the site's audience descriptions. Confirm the tone and claims. |
| Named individual in the copy | Mrs. Shweta Shukla is named as the fluency trainer in circle and announcement copy taken from the live site. Confirm she agrees to be named on the new site. |
| Immersion programme details | The New Delhi edition, itinerary and the ₹3,000 per student per day starting rate are copied from the live site. Confirm they are current. |
| Cadence of circles | Not published. The join reminder says the cadence is to be confirmed. |
| Tier-2/3 hubs | The live site says live projects ran in "Tier-2/3 hubs" without naming the cities, so they are a list entry with no map pin. |
| WhatsApp community link | The brief gave `LVXuFXetdjK0S8jAUXOZgh`; the live site also uses `HrgxdxPQEn9DAlp4PFH6d0`. Confirm which is current. |
| Testimonials, McKinsey/BCG alumni | From the live impact modal. |
| Committee benefit "Board share & 20-year profit endowment" | Copied from the live site; needs legal review for an NGO. |
| Gallery videos | Self-hosted. The mock-press reels name public figures; confirm they should be public. |
| Committee photos for Ankur, Tauheed, Dhruv | The live site shows a logo; we show an initial. |
| Founding year, NGO registration | Not published; kept out of the schema. |
