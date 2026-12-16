# InteractUp: The Stage

Round 1 submission, InteractUp National Hackathon. A demo redesign of www.interactup.in, not the official website.

- Live site: https://interactup-the-stage.vercel.app
- Repository: https://github.com/Robochampion5/interactup-the-stage
- Walkthrough video: [add link]

## Concept

InteractUp helps young people find their voice, so the site is built as a stage you can actually use.

One 3D theatre sits behind every page. On the home page your scroll flies a camera from a spotlit microphone to four lit doorways, over a map of India, up a staircase, past a campus network and home as the house lights come up. Each inner page opens on its own part of that set.

## Who it serves

- **Students and young professionals.** Practise at once in the booth, take the three-question circle quiz, see that a lost match only pauses a streak, and join in one tap.
- **Colleges.** The chapter benefits, three collaboration routes, and a full immersion page with a budget estimator and a ready-to-send proposal.
- **Companies and brands.** Six live project tracks, the cities they run in, and pre-filled WhatsApp messages.
- **Founders and aspiring entrepreneurs.** The startup launchpad, co-founder and pitch forms, and Mind Nutrients.

## Features

| Page | What you see | What you can do |
|---|---|---|
| Home Lounge | The camera journey through the stage | Pick a doorway to rewire the page, explore cities and project tracks, filter the thirteen initiatives, read the FAQ |
| Speak Booth | The microphone | Speak or type for 30 seconds and get pace, filler words, fluency and relevance estimates |
| Immersion | Chapters beside a timeline, over a live network | Filter mind games, step through the itinerary, estimate a cohort budget, send a proposal to WhatsApp |
| Streak Arena | A staircase you climb by scrolling | Simulate wins and losses, build a LinkedIn post |
| Circle Matches | Nine circles orbiting you | Answer three questions and watch your matches light up |
| Event Gallery | Posters and videos | Filter and open them in a lightbox |
| Committee | Member portraits by tenure | Switch tenure, volunteer through WhatsApp |
| Announcements, Startup Launch, Mind Nutrients, Impact | Cards over live backdrops, with counting figures | Apply through the live forms |

Every page ends with the portal of all nine live application forms.

## Design decisions

- **Theatre, not tech.** Warm stage ink (#0F0C0A) with one tungsten lamp colour (#FFB23F).
- **Familiar structure.** Page names and contents follow the live site, so nobody has to relearn it.
- **Type with character.** Big Shoulders Display, Limelight, Fraunces italic, DM Mono and Hanken Grotesk, each with one job.
- **Motion with an off switch.** The 3D answers scroll and input. Inner pages add spotlights and a themed backdrop, and one footer switch stops it all.
- **The map draws no border.** City nodes sit at true latitude and longitude on a grid.

## Scroll and 3D approach

- One WebGL canvas (Three.js) behind each page, and one render loop: GSAP's ticker drives Lenis smooth scrolling, ScrollTrigger and the render, in that order.
- Each scene has a camera keyframe. As the next section enters, the camera flies straight from one keyframe to the next, tied to the scroll position.
- The door cards and city labels are real HTML buttons placed on the 3D objects every frame, so they work with a keyboard and a screen reader. The doorways move with their heading so the two never collide.
- The booth's mic level drives the rings on the 3D mic; your streak, chosen door and chosen city drive the scenes the same way.
- Inner-page backdrops are drawn on a light 2D canvas.

## Problems fixed from the current site

| Current site | The Stage |
|---|---|
| Content spread across static HTML, `app.js` defaults and Firebase | One data file holds every figure, person, link and rule, each block tagged with its source |
| Views switched by script inside one page | Real pages with their own addresses and titles |
| Admin login, demerit console and passcode fields shipped to every visitor | None of that is in the public pages |
| Flat neon-on-slate look | One theatre identity with a journey through it |

## Accessibility and performance

- Everything works without the 3D layer: with reduced motion, no WebGL or the footer switch, pages show stills and an SVG map.
- Launch-ready SEO: per-page titles and descriptions, structured data, sitemap, redirects from the current addresses and a 404 page.
- Semantic landmarks, one h1 per page, a gap-free heading outline, visible focus, keyboard-operable controls and live regions for results.
- Lighthouse 13.8 on the production build served locally, all eleven pages: desktop 100 in every category; mobile performance 93 to 100 and 100 in the other three. Simulated phone scores vary between runs.
- Unit tests for the scoring, streak, quiz, estimator and proposal logic, plus a browser walkthrough that fails on any console error.

## Challenges

- **Honest scoring.** Browsers transcribe speech differently, so pace and filler words are counted, fluency and relevance are labelled estimates, and there is a typed fallback.
- **One camera, many screen shapes.** Each scene declares how wide its subject is, and the camera backs off until it fits.
- **HTML on a moving 3D scene.** Door cards first drifted over their own heading as the page scrolled; the camera now frames the doorways from the heading's position.
- **Long content without a wall of text.** The immersion page became chapters with a timeline, and reveals and backdrops give the other pages movement.
- **No invented facts.** The live site has no published partnerships email and a few claims that need checking; they are listed for InteractUp to confirm.

## What I'd build next

1. A real backend for proposals and applications, alongside WhatsApp.
2. Streak certificates with verification IDs and a public verification page.
3. Booth recordings that members choose to share, feeding the gallery.
4. A properly authenticated area for the core committee.
5. Hindi and other regional-language versions.
