# Content map: live interactup.in → The Stage

The live site is a single page with 12 "views" switched by a sidebar, plus modals and a separate `immersion.html`. Its content lives in three places: static HTML, default data in `app.js`, and Firebase. This build puts all of it in **one file, `data/site.json`**. It is split into pages that follow the live sidebar, and the 3D layer only adds motion around content that works without it.

Copied 16 Dec 2026 from `index.html`, `app.js` and `immersion.html` on interactup.in. Each block in `site.json` has a `_from` note naming its live source.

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

## Where each live view went

| Live view | Here | `site.json` key | Behaviour |
|---|---|---|---|
| Home Lounge: hero, badges, CTAs | `index.html#top` | `hero` | links |
| Home: questions ("Do you want to make friends?") | `index.html#top` | `hero.questions` | each opens the matching circle |
| Home: competitions | `index.html#competitions` | `competitions` | register links |
| Home: "Our work promise" and impact stats | `index.html#work` | `audiences`, `stats` | doorway or "I'm a" select rewires the pathway, saved in localStorage |
| Home: live projects + 6 tracks | `index.html#map`, `#tracks` | `liveProjects`, `cities` | city pick, track spotlight |
| Home: "Everything under one roof" | `index.html#programme` | `programme` | category filters |
| Home: college chapter + 7 benefits | `index.html#campus` | `campus` | pre-filled WhatsApp |
| "Collaborate with InteractUp" | `index.html#collab` | `collab` | pre-filled WhatsApp |
| Public speaking FAQ | `index.html#faq` | `faq` | disclosures, also FAQPage JSON-LD |
| Speak Booth | `booth.html` | `booth` | waveform, transcript or typed fallback, scorecard, share |
| Streak Arena | `streak.html` | `ladder`, `posts` | simulator (a loss keeps the level), post builder |
| Circle Matches | `matchmaker.html` | `quiz`, `circles` | one question at a time; priority decides, else profile |
| Immersion (`immersion.html`) | `immersion.html` | `immersion` | game filter, itinerary tabs, estimator (₹3,000 × students × days), proposal to WhatsApp |
| Startup Launch | `startup.html` | `launchpad` | pitch deck form |
| Mind Nutrients | `nutrients.html` | `nutrients` | invite form |
| Announcements | `announcements.html` | `announcements` | links |
| Impact & Brand | `impact.html` | `impact` | counting figures |
| Event Gallery (19 items, 4 filters) | `gallery.html` | `gallery` | filters, lightbox, videos load on play |
| National Core Committee | `committee.html` | `committee` | tenure tabs, volunteer through WhatsApp |
| Application portal (9 forms) and footer | every page | `portal`, `org`, `links` | forms and links |

Renderers are in `src/render.js`; behaviour is in `src/ui.js` and `src/booth.js`.

## Every outbound connection

| Purpose | Target |
|---|---|
| Main "Join" buttons | WhatsApp community from the brief (`links.whatsappCommunity`) |
| Initiatives, competitions, portal, announcement invite | WhatsApp group used on the live site (`links.whatsappSiteGroup`) |
| Booth "Share on WhatsApp" | the share group from the live booth (`links.whatsappShareGroup`) |
| Team chat, college collab, live projects, brand competitions, volunteering, immersion proposal, city questions | `wa.me/918383848516` with the live pre-filled messages (`render.wa`, `logic.waLink`) |
| Connect Circle, Fluency, Mind Nutrients, Blueprint/pitch, Theatre, Professionals ×2 | the live Google Forms (in `circles`, `portal`) |
| LinkedIn Personal Branding | `lnkd.in/dD9iUi76` |
| Socials | LinkedIn and Instagram company pages |
| Full immersion page | `interactup.in/immersion.html` |

## How the motion hangs on the content

- `src/scroll.js` runs one Lenis + GSAP ScrollTrigger loop and reports which two sections the camera is flying between.
- `src/scene/rig.js` holds seven camera keyframes: mic, doors, staircase, map, campus network, partner arcs, curtain. Inner pages pick one with `data-scene`.
- Scene modules read shared state from `src/state.js`: mic level → rings and spotlight, audience → lit door, streak → staircase, city → node and arcs.
- HTML labels are projected onto their 3D objects, so text stays real and accessible.
- `src/fx.js` adds the inner-page decoration. None of it carries content.

## Not copied, on purpose

Team login, member portal, master admin console, demerit and warning tools, the accountability policy, and the leaderboard are internal tooling. On the live site they ship in public markup with a Firebase admin UID, and they should not. The "active peers online" cards are randomised invented people. Click sounds and the theme toggle are left out too.
