# Content map: live interactup.in → The Stage

The live site is a single page with 12 "views" switched by a sidebar, plus modals and a separate `immersion.html`. Its content lives in three places: static HTML, default data in `app.js`, and Firebase. This build puts all of it in **one file, `data/site.json`**. It runs as one continuous scroll in 7 acts, and the 3D layer only adds motion around content that works without it.

Copied 16 Dec 2026 from `index.html`, `app.js` and `immersion.html` on interactup.in. Each block in `site.json` has a `_from` note naming its live source.

## Pages

The pages and sidebar names follow the live site. Every page ends with the application portal and footer, as it does there.

| Page | Live view | What is on it | Act of the stage |
|---|---|---|---|
| `index.html` | Home Lounge | Hero, questions, competitions, work promise, live projects, initiatives, campus collaboration, FAQ | all |
| `immersion.html` | Immersion | The full immersion programme | 5 |
| `booth.html` | Speak Booth | The 30-second booth | 1 |
| `gallery.html` | Event Gallery | Filters, posters, videos, lightbox | 7 |
| `streak.html` | Streak Arena | Streak simulator and LinkedIn post builder | 3 |
| `matchmaker.html` | Circle Matches | The three-question quiz | 2 |
| `announcements.html` | Announcements | Three announcements | 7 |
| `committee.html` | National Core Committee | Tenure tabs, members, benefits | 7 |
| `startup.html` | Startup Launch | Guidelines and co-founder portal | 6 |
| `nutrients.html` | Mind Nutrients | How it works and how to apply | 6 |
| `impact.html` | Impact & Brand (a pop-up on the live site) | Metrics, pillars, hall of fame, testimonials | 4 |

The head, header (sidebar) and footer (with the portal) are shared from `src/partials/`. Layout styles are in `src/cards.css`, type, sidebar and streak arena in `src/theme.css`, icons in `src/icons.js`. A page other than home sets `data-scene="N"` on `<body>` to hold the camera at that act.

Not reproduced: team login, admin and demerit tools, the leaderboard, the randomly generated "peers online" cards, the 3D rotating committee carousel and the events carousel (both are shown as grids).

## Where each live view went

| Live view (sidebar) | Act / anchor here | `site.json` key | Renderer (`src/render.js`) | Behaviour (`src/ui.js`, `src/booth.js`) |
|---|---|---|---|---|
| Home Lounge: hero, badges, CTAs | Act 1 `#booth` | `hero` | `heroH1`, `heroSub`, `heroCtas`, `heroPills` | links |
| Home: hologram questions ("Do you want to make friends?") | Act 2 "Questions we hear" | `hero.questions` | `questions` | each opens the matching circle |
| Home: "Our work promise" (Students / Professionals / Startups) | Act 2 `#doors`, `#paths` | `audiences` | `doorButtons`, `paths` | `initAudience`: door or "I'm a" select rewires the pathway and the top-bar CTA, saved in localStorage |
| Home: impact stats (6,000+, 45+, …) | Act 2 "Our impact" | `stats` | `stats` | static |
| Home: events carousel + "Active competitions" modal | Act 2 `#competitions` | `competitions` | `competitions` | register links |
| Speak Booth | Act 1 `#booth-panel` | `booth` | `boothIntro`, `firstTopic` | `initBooth`: mic waveform (Web Audio), live transcript (Web Speech `en-IN`), typed fallback, scorecard (fluency, relevance, WPM, fillers), Share on WhatsApp, Try again |
| Streak Arena: certificate streak system + simulator | Act 3 `#ladder`, `#streak` | `ladder` | `ladderIntro`, `ladderSteps` | `initLadder` + `logic.ladderStep`: live rules (win climbs Bronze 2 → Gold 1; loss zeroes the streak and keeps the level; next win reclaims) |
| Streak Arena: LinkedIn portfolio builder | Act 3 `#posts` | `posts` | `postsIntro`, `postOptions` | `initPosts` + `logic.buildPost`: live templates, copy to clipboard |
| Circle Matches (matchmaker quiz) | Act 3 `#quiz` | `quiz`, `circles` | `quiz`, `circleCard` | `initQuiz` + `logic.recommend`: live rule (priority decides; else profile) |
| Home: "Everything under one roof" (13 initiatives, 4 filters) | Act 3 `#programme` | `programme` | `categoryFilters`, `programme` | `initFilters` |
| Initiative details + costs (from `app.js`) | Act 3 `#circles` | `circles` | `circles` | disclosure per circle with its apply link |
| Home: live projects + 6 tracks | Act 4 `#map`, `#tracks` | `liveProjects`, `cities` | `mapIntro`, `cityButtons`, `trackButtons` | `initCities`: city pick (also moves the 3D partner arcs), track spotlight |
| Home: college chapter + 7 benefits slider | Act 5 `#campus` | `campus` | `campusIntro`, `campusBenefits` | WhatsApp with the live pre-filled message |
| "Collaborate with InteractUp" modal (3 choices) | Act 5 `#collab` | `collab` | `collab` | WhatsApp links with the live messages |
| Immersion (iframe of `immersion.html`) | Act 5 `#immersion` … `#proposal` | `immersion` | `immersion*`, `game*`, `day*`, `est*` | `initImmersion`: mind-game filter + detail, itinerary tabs (arrow keys), estimator (₹3,000 × students × days), proposal → WhatsApp (live message format) |
| Startup Launch | Act 6 `#launchpad` | `launchpad` | `launchpad` | pitch deck form |
| Mind Nutrients | Act 6 `#nutrients` | `nutrients` | `nutrients` | invite form |
| Centralized application portal (9 forms) | Act 6 `#portal` | `portal` | `portal` | forms |
| Announcements | Act 7 `#announcements` | `announcements` | `announcements` | links |
| Impact & Brand (modal) | Act 7 `#impact` | `impact` | `impact` | static |
| Event Gallery (19 items, 4 filters) | Act 7 `#gallery` | `gallery` | `galleryFilters`, `gallery` | `initFilters`; videos load on play |
| National Core Committee + benefits + volunteer modal | Act 7 `#committee` | `committee` | `committee`, `committeeBenefits` | volunteer → WhatsApp with the live message |
| Public speaking FAQ + socials | Act 7 `#faq` | `faq` | `faq`, `socials` | `<details>`; also emitted as FAQPage JSON-LD |
| Footer | footer | `org`, `links` | `contactLinks`, `about` | links |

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

- `src/scroll.js` makes one Lenis + GSAP ScrollTrigger loop. For every act (`data-act="0…6"`) it reports scroll progress `f` (0 to 7) and per-act local progress.
- `src/scene/rig.js` flies the camera between seven keyframes as `f` moves: mic, doors, ladder, map, campus network, partner arcs, curtain.
- Each scene module reads shared state from `src/state.js`. The UI writes that state, so the motion responds to the content:
  - mic level → mic rings and spotlight (`stage.js`)
  - audience → which door is lit (`doors.js`)
  - streak level → staircase boards and follow-spot, two boards per level (`ladder.js`)
  - city → node highlight and partner arcs (`map.js`)
- HTML labels (doors, cities) are projected onto their 3D objects (`util.placeLabels`), so text stays real, selectable and accessible.
- To add motion to a section, read `f` or `local(i)` in a scene module, or add a ScrollTrigger in `scroll.js`. Content never needs to change.

## Not copied, on purpose

Team login, member portal, master admin console, demerit and warning tools, the accountability policy, and the leaderboard are internal tooling. On the live site they ship in public markup with a Firebase admin UID, and they should not. The "active peers online" cards are randomised invented people. Click sounds and the theme toggle are left out too.
