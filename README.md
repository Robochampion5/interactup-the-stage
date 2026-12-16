# InteractUp: The Stage

A demo redesign of the [InteractUp](https://www.interactup.in) website, built for the InteractUp National Hackathon (Round 1, networking-focused redesign).

**Live demo:** https://interactup-the-stage.vercel.app

> This is a competition entry, not the official InteractUp website. The name, logo, copy, people, posters and videos belong to InteractUp and were used here for the demo. The forms and WhatsApp buttons are wired to InteractUp's real Google Forms, groups and number, so sending one reaches them. Every person in the networking tools is a fictional example profile.

## What it is and why

InteractUp helps young people find their voice and their people. The site is a stage you use rather than read: one 3D theatre sits behind every page. On the home page, scrolling flies a camera through it. Each inner page opens on its own part of the set.

The networking happens on the page. Visitors speak into the mic, find people who want what they want, make a card, write an intro, swap skills and get paired for a coffee chat. Everything leaves the page through things people already use: copy, PNG and calendar (.ics) downloads, email, WhatsApp and LinkedIn. There is no backend and no account.

## Who it is for

- **Students** who want to practise speaking, find a circle and get a first introduction.
- **Professionals and mentors** who want to offer time and see who needs it.
- **Builders and founders** who want a pitch-readiness check and a co-founder or skill match.
- **Colleges and partners** who want a chapter request or a partnership brief they can send as is.

## Features

| Feature | Where | What it does |
|---|---|---|
| 30-second speaker booth | Home, under the headline | Random topic, clock, live waveform, transcript where the browser supports it, and an estimated pace, filler words and fluency score. Typed answers are the default where speech input is not available. Result card as PNG. |
| Find your people | Home, Pathways | Three initiatives and three example profiles for a background, goal and city. |
| Networking table | Home, Meet someone | Tabs for Make a card, Write an intro, Swap skills and Coffee roulette, with a live preview beside each. |
| Networking card | Make a card | Live preview, PNG download, copy as text, and a QR code to the site made in the browser. |
| Warm intro composer | Write an intro | Recipient, ask, shared interest and tone give an editable message: copy, LinkedIn or email. |
| Skill swap board | Swap skills | A graph of skills and example profiles that match both ways; proposes a swap message. |
| Coffee roulette | Coffee roulette | Two backgrounds, a conversation prompt and a 10-minute agenda. |
| Map and connections | Live projects | City panels and a role graph with intro paths. Works without 3D as a list. |
| Pitch readiness | Pathways | Eight checks fill a score ring, then link to the pitch form. |
| Chapter request and partnership brief | Colleges, Partners | Short forms that produce a ready-to-send request or a one-page proposal. |
| Join panels | Each initiative | WhatsApp, email and a calendar reminder (.ics). |
| Page rail | Right edge, every page | One dot per section; click, drag or use the keyboard. Its open or closed state is remembered. |
| Menu | Every page | Full-screen menu with sections, audience and Join. Focus is trapped while it is open and Escape closes it. |

No new pages or routes were added beyond the site's own. `/booth` redirects to the booth on the home page.

| Page | What is on it |
|---|---|
| `/` (index.html) | Everything above |
| `/matchmaker` | Three-question circle quiz |
| `/immersion` | University immersion programme, estimator and proposal |
| `/gallery` | Posters and videos, with filters |
| `/streak` | Streak simulator and LinkedIn post builder |
| `/startup` | Launchpad guidelines and co-founder portal |
| `/announcements`, `/committee`, `/nutrients`, `/impact` | Announcements, committee, Mind Nutrients, impact |

## Stack

- **Vite** (multi-page build, vanilla JavaScript, no framework)
- **Three.js** for the 3D stage, loaded as a separate chunk after first paint
- **GSAP** and **Lenis** for the scroll choreography, on one shared `requestAnimationFrame` loop
- **lucide-static** for icons (only the icons used are bundled)
- **Self-hosted fonts** through `@fontsource` (Open Font License)
- **Vercel** for hosting (static output, Brotli, long cache for `/assets`)

Licences of each dependency are listed in [docs/tools-and-ai-disclosure.md](docs/tools-and-ai-disclosure.md).

## Run, build and deploy

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests
npm run build   # static output in dist/
npm run preview # serves dist/ at http://localhost:4173
```

Node 20 or later. The browser checks in `scripts/` use Playwright; run `npx playwright install chromium webkit` once, then `sh scripts/verify.sh http://localhost:5173/` with the dev server running.

Deploy: import the repository on Vercel. It reads `vercel.json` (build `npm run build`, output `dist`). Every push to `main` goes live.

## Structure

| Path | Contents |
|---|---|
| `data/site.json` | All copy, links, example people and rules: the single source of content |
| `src/render.js` | Builds the HTML from `site.json` at build time, for SEO and for pages without 3D |
| `src/site-url.js` | The one site address used for canonical, sitemap, robots and share tags |
| `src/scene/` | The 3D stage: mic and rings, doors, staircase, map |
| `src/scroll.js`, `src/motion.js` | The one animation loop and the motion switch |
| `src/networking/` | One small module per networking tool; `match.js` holds the tested pure rules |
| `src/ui/`, `src/ui.js` | Header, page rail, expanding cards, quiz and filters |
| `src/booth.js`, `src/logic.js` | Speaker booth and its scoring rules |
| `src/*.css` | Styles, one stylesheet per area |
| `public/` | Icons, social image, sitemap and robots are generated from the build |
| `scripts/` | Test and check scripts (`verify.sh` and the stage checks) |
| `docs/` | Submission notes, tools and AI disclosure, performance results |

## Accessibility and performance

- Works without 3D, without WebGL and without a microphone. Keyboard operable, visible focus, labelled controls, ARIA live regions for results.
- Respects reduced motion, and offers "Turn off motion and 3D" in the footer.
- Usable at 360px with no sideways scroll; text is at least 14px; contrast meets WCAG AA.
- Measured results and the method are in [docs/perf.md](docs/perf.md).

## Honesty notes

- Every person in the networking tools is an example profile, labelled "Example profile".
- The activity line says "Sample activity"; no member, campus or result count is invented.
- Email buttons open a draft with no recipient until a real address is confirmed.
- There is no backend. Choices are kept in memory and in `localStorage` (wrapped in try/catch). Nothing is sent until a visitor presses a copy, download, email, WhatsApp or LinkedIn button.
- Testing was done in headless Chromium and WebKit. Real phones, a real microphone and a screen reader were not tested.

## Content to confirm

Placeholders in `data/site.json` start with `[confirm` and never render on the page.

| Item | Current state |
|---|---|
| Member and campus counts | The UI says "thousands of members, dozens of campuses". The live site's figures are kept under `_confirm` and are not shown. |
| Contact email | None published. Email buttons open a draft with no recipient; WhatsApp goes to the team number. |
| Audience headlines and proof lines | New wording written for the redesign from the site's audience descriptions. Confirm the tone and claims. |
| Named individual | Removed from the copy. Add a name back only with the person's permission. |
| Immersion programme details | New Delhi, the itinerary and the starting rate are copied from the live site. Confirm they are current. |
| Partner and speaker employer names | Gallery talk descriptions name employers. Confirm. |
| Cadence of circles | Not published. The join reminder says it is to be confirmed. |
| WhatsApp community link | The brief gave one link; the live site also uses another. Confirm which is current. |
| Testimonials | Not shown until InteractUp confirms they are real and the members agreed. |
| Committee benefits | The payment conditions are copied from the live site and need legal review for an NGO. |
| Gallery videos | Self-hosted. Two reels name public figures; confirm they should be public. |
| Committee photos | Some committee members appear with an initial, not a photo. |
| Founding year and NGO registration | Not published; kept out of the schema. |

## Licence

Code and this repository: MIT, see [LICENSE](LICENSE). The InteractUp name, logo, copy, people, posters and videos are not covered by the licence and belong to InteractUp.
