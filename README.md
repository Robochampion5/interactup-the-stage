# InteractUp: The Stage

A demo redesign of [interactup.in](https://www.interactup.in), entered in the InteractUp National Hackathon, Round 1: a networking-focused redesign.

**Live demo:** https://interactup-the-stage.vercel.app

> **This is a competition entry, not the official InteractUp website.** The name, logo, copy, people, posters and videos belong to InteractUp and were copied from the live site for this redesign. The forms and WhatsApp buttons are wired to InteractUp's real Google Forms, groups and number, so sending one reaches them. Every person in the networking tools is a fictional example profile.

## Concept

InteractUp helps young people find their voice and their people, so the site is a stage you use rather than read. One 3D theatre sits behind every page. On the home page your scroll flies a camera through it; each inner page opens on its own part of the set.

Visitors do the networking on the page: they speak into the mic, find people who want what they want, make a card, write an intro, swap skills and get paired for a coffee chat. Everything leaves the page through things people already use: copy, PNG and .ics downloads, email, WhatsApp and LinkedIn. There is no backend and no account.

The home page, top to bottom (the rail on the right edge jumps between these):

1. **Speaking booth.** The motto, then the live 30-second booth, which drives the glow rings on the 3D mic.
2. **Pathways.** Pick students, professionals, builders or colleges and the panel rewires itself. Founders get a pitch-readiness check here.
3. **Find your people.** Background, goal and city give three initiatives and three example profiles.
4. **Meet someone.** One networking table with four tabs: Make a card, Write an intro, Swap skills and Coffee roulette.
5. **Live projects and map.** India's live-project cities. **Show how we connect** turns it into a network of roles and introductions.
6. **Initiatives.** Thirteen of them, each with a one-line summary and a join panel.
7. **Colleges** and **Partners.** College benefits, the chapter request builder and the partnership brief builder.
8. **Questions** and **Apply.** The FAQ and the registration forms.

## Features

| Feature | Where (home page) | What it does |
|---|---|---|
| 30-second speaker booth | Under the headline | Random topic, clock, live waveform (Web Audio), live transcript where the browser supports it, and estimated pace, filler words, fluency and topic relevance. Typed fallback, clear permission-denied state, result card as PNG. |
| Now meet someone | After a booth result | Suggests a circle and a kind of person, and opens the intro tab with both filled in. |
| Find your people | Pathways | Three initiatives and three example profiles, each with a reason. The city lights on the map. |
| Networking table | Meet someone | A keyboard-operable tab switcher, the active tool's inputs and a live preview side by side (stacked on phones). Six "Example profile" shapes around it open an intro to that person. |
| Networking card | Make a card tab | Live preview that tilts, PNG download, copy as text, QR code to the site made in the browser. The "I'm a" switch pre-fills the role. |
| Warm intro composer | Write an intro tab | Recipient, ask, shared interest and tone give an editable message, signed with the name on the card: Copy, LinkedIn, email. Template-based. |
| Skill swap board | Swap skills tab | A graph of your skills and the example profiles that match both ways; pick one and "Propose a swap" writes and copies the message. |
| Coffee roulette | Coffee roulette tab | Two different backgrounds, a conversation prompt and a 10-minute agenda. |
| Map and "How we connect" | Live projects | City panels, a role graph with intro paths ("2 intros to a founder"), a list without 3D. |
| Pitch readiness | Pathways | Eight checks fill a score ring; links to the existing pitch form. |
| Chapter request and partnership brief | Colleges, Partners | Short form to a ready-to-send request or one-page proposal. |
| Join panels | Every initiative | WhatsApp, email and a calendar reminder (.ics). |
| Page rail | Right edge, every page | One dot per section, an amber thumb that follows the scroll; click, drag or keyboard. |

## Pages

No new pages or routes were added. `/booth` now redirects to the booth on the home page.

| Page | What is on it |
|---|---|
| `index.html` | Everything in the list above |
| `matchmaker.html` | Three-question circle quiz |
| `immersion.html` | University immersion programme, estimator, proposal |
| `gallery.html` | Posters and videos with filters |
| `streak.html` | Streak simulator and LinkedIn post builder |
| `startup.html` | Launchpad guidelines and co-founder portal |
| `announcements.html`, `committee.html`, `nutrients.html`, `impact.html` | Announcements, committee, Mind Nutrients, impact |

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # 18 unit tests
npm run build        # static output in dist/
sh scripts/verify.sh # with the dev server running: every browser check in Chromium and WebKit
node scripts/seo.mjs # after a build
```

Node 20 or later. Run `npx playwright install chromium webkit` once before `verify.sh`.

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

Lighthouse 12 on the live site, 16 Dec 2026:

| Page | Mobile perf | Desktop perf | Accessibility, best practices, SEO | First load (mobile / desktop) |
|---|---|---|---|---|
| Home | 98 | 100 | 100 | 339 / 484 KiB |
| Find a circle | 100 | 100 | 100 | 290 / 435 KiB |
| Immersion | 99 | 100 | 100 | 377 / 522 KiB |
| Gallery | 100 | 98 | 100 | 510 / 1,168 KiB |

The whole `dist/` folder is about 77 MB, almost all of it gallery videos, which download only when played. These are lab scores; no real phone has been tested.

Also checked: axe-core reports no WCAG 2.1 A/AA violations on any page at 360 px with reduced motion; a keyboard walk of the home page reaches 180+ controls, each with a visible focus ring; no sideways scroll at 360 px; the browser checks pass in Chromium and WebKit. Not tested: Firefox, a real phone or microphone, a screen reader.

## How it works

| Piece | Where |
|---|---|
| All copy, links, people, sample data and rules | `data/site.json`, the single source of truth  |
| Build-time HTML from that data (SEO, no-JS, no-3D) and the heading outline | `src/render.js`, `vite.config.js` |
| Networking tools, one small module each | `src/networking/` (`match.js` holds the pure rules, tested in `match.test.js`) |
| One loop: `gsap.ticker` → Lenis → ScrollTrigger → Three.js render | `src/scroll.js`, `src/scene/index.js` |
| Mic and glow rings, doors, staircase, map | `src/scene/stage.js`, `doors.js`, `ladder.js`, `map.js` |
| Speaker booth | `src/booth.js`, `src/logic.js` |
| Audience switch, nav, quiz, filters, expanding cards | `src/ui.js` |
| Page rail | `src/ui/side-scroller.js` |
| Styles | `src/styles.css`, `src/cards.css`, `src/theme.css`, `src/networking.css`, `src/bench.css` (see `DESIGN.md`) |

**State.** Choices live in memory, with `localStorage` (wrapped in try/catch) for the audience, the networking card, the sidebar and the motion switch. Nothing is sent anywhere until the visitor presses a copy, download, email, WhatsApp or LinkedIn button.

**Fallbacks.** With reduced motion, no WebGL or the footer's "Turn off motion and 3D" switch, the page loads no 3D: still renders, an SVG map and the same working tools. Every tool works without a microphone.

**Performance.** Three.js loads after first paint as a separate chunk. Device pixel ratio is capped at 2 (1.5 on low-power devices), phones show a still first, start 3D on the first touch or scroll and render a lighter scene at 30 fps, rendering pauses when the tab is hidden, and images and videos load lazily.

## Design decisions

- **Do, don't read.** Each networking idea became a tool with a real output, placed in the section it belongs to, instead of a new page.
- **Honest examples.** No member data exists, so every person is a fictional role labelled "Example profile", and the activity line says "Sample activity". No counts are invented: the UI says "thousands of members, dozens of campuses".
- **One stage, many pages.** Theatre, not tech: warm ink `#0F0C0A`, one tungsten lamp colour `#FFB23F`, five typefaces each with one job.
- **Five links, not eleven.** The pages people act on are in the nav; the rest are one scroll away in the footer.
- **Motion that answers you.** A line draws between matched skills, a card tilts, a ring fills, a city lights. The one exception is the six example-profile shapes, which drift slowly around the networking table; they stop on hover or focus and stay still with reduced motion.
- **No admin tooling in public markup.** The live page ships its team login and demerit console to every visitor; none of that is here.

## Content to confirm with InteractUp

Placeholders in `data/site.json` start with `[confirm` and never render.

| Item | Current state |
|---|---|
| Member and campus counts | The UI says "thousands of members, dozens of campuses". The live site's figures are kept under `_confirm`: 6,000+ members (5,000 in a May 2026 announcement), 45+ campuses and cities, 120+ showcases, 15,000+ connections, 98% confidence gain, 13+ initiatives, 1,200 delegates from 35 campuses, 400+ case outlines, 300+ students helped. |
| Contact email | None published. Email buttons open a draft with no recipient; WhatsApp goes to the team number. |
| Audience headlines and proof lines | New wording written for the redesign from the site's audience descriptions. Confirm the tone and claims. |
| Named individual | Removed from the copy. The live site names Mrs. Shweta Shukla as the fluency trainer; add the name back only with her permission. |
| Immersion programme details | New Delhi, the itinerary and the ₹3,000 per student per day starting rate are copied from the live site. The "New Delhi Edition" label is removed. Confirm all are current. |
| Partner and speaker employer names | Gallery talk descriptions name Volvo India, Paytm and Bain & Company as speakers' employers. Confirm. The McKinsey/BCG mention is removed. |
| Cadence of circles | Not published. The join reminder says the cadence is to be confirmed. |
| Tier-2/3 hubs | The live site says live projects ran in "Tier-2/3 hubs" without naming the cities, so they are a list entry with no map pin. |
| WhatsApp community link | The brief gave `LVXuFXetdjK0S8jAUXOZgh`; the live site also uses `HrgxdxPQEn9DAlp4PFH6d0`. Confirm which is current. |
| Testimonials | The live site has three member quotes. They are not shown until InteractUp confirms they are real and the members agreed (`impact.testimonials`). |
| Committee benefit "Board share & 20-year profit endowment" | Copied from the live site; needs legal review for an NGO. |
| Gallery videos | Self-hosted. The mock-press reels name public figures; confirm they should be public. |
| Committee photos for Ankur, Tauheed, Dhruv | The live site shows a logo; we show an initial. |
| Founding year, NGO registration | Not published; kept out of the schema. |
