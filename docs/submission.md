# InteractUp: The Stage

Round 1 submission, InteractUp National Hackathon

- Live site: [add Vercel URL]
- Repository: [add GitHub URL]
- Walkthrough video: [add link]

## Concept

InteractUp helps young people find their voice, so the site is built as a stage you can actually use.

One 3D camera moves through seven connected scenes. Scrolling directs the camera, so the scroll itself carries the story. Each scene pairs a 3D moment with a working tool:

| Act | 3D moment | What you can do |
|---|---|---|
| 1. The mic | A vintage microphone under a single spotlight that follows your cursor | Speak for 30 seconds on a random topic. A live waveform makes the mic's rings pulse as you talk, and you get a scorecard: pace, filler words, a fluency estimate and topic relevance. |
| 2. The four doors | The camera pulls back and the curtains part on four lit doorways | Pick Student, College, Company or Founder. The headline, pathways and calls to action across the page change to match. Your choice is remembered. |
| 3. The ladder | The camera climbs a staircase of stage boards | Simulate wins and losses. A loss pauses your streak instead of resetting it. Then take the three-question "Find your circle" quiz and browse all 13 initiatives. |
| 4. The map | The camera lifts over a node map of India | City nodes light up in order as you scroll. Pick a city to see what runs there. All six kinds of live project are listed. |
| 5. The campus | Campus satellites appear around each hub | Colleges build a chapter request (size, interests, which of the 7 benefits). Their campus joins the network in 3D. |
| 6. The partners | Arcs fan out from the city you pick | Companies write a partnership brief and get a one-page proposal preview. Founders check their pitch readiness and go straight to the pitch form. |
| 7. Curtain call | The camera returns to the stage and the house lights come up | Announcements, a gallery and committee section with inviting empty states, the FAQ, and every contact route |

## Who it serves

- **Students and young professionals.** They can practise right away with the booth. The ladder shows that losing is safe. The quiz recommends where to start, and the community link is one tap away.
- **Colleges.** They get a clear list of what a chapter brings and a ready-to-send request, instead of a vague "collab" button.
- **Companies and brands.** They get structured briefs (hiring, campus activation, live project, sponsorship; city; budget band) that the team can act on.
- **Founders and aspiring entrepreneurs.** They get a pitch-readiness checklist that routes to the existing pitch-deck form.

## Problems fixed from the current site

| Current site | The Stage |
|---|---|
| Member count says 6,000+ in one place and 5,000 in another | One data file (`data/site.json`) holds every figure. Unconfirmed numbers never appear; the UI says "thousands of members" until InteractUp confirms. |
| Eleven anchor sections and an eleven-item menu | Seven acts, four menu links, one audience-aware button, and a progress bar that names the act you're in |
| The 30-second booth is buried | The booth is the first thing you see and do |
| WhatsApp is almost the only way in | Email-ready briefs, the pitch form, Instagram and LinkedIn, plus WhatsApp |
| Admin login, demerit console and passcode fields shipped to every visitor | None of that is in the public page; it belongs behind real authentication |
| Empty sections and overpromising copy | Empty states invite action ("Be the first…"); copy names specific programmes |

## Design decisions

- **Theatre, not tech.** Warm stage ink (#0F0C0A) with one tungsten lamp colour (#FFB23F). The palette is deliberately not the neon-on-slate of the current site.
- **One bold place.** All the drama is in the stage and the camera. The panels that hold the tools are calm and consistent.
- **Type.** Big Shoulders Display, a condensed playbill face, for headlines. Hanken Grotesk for reading.
- **Motion only answers you.** Nothing animates on a timer. Every 3D change mirrors something real: your voice, your door, your streak, your city.
- **Borrowed tokens, credited.** The warm neutral ramp is adapted from ElevenLabs' public design tokens and the type-scale steps from Nike's. Only values were borrowed, never logos or imagery.
- **The map draws no border.** City nodes sit at true latitude and longitude on a grid, so no border is drawn by hand.

## How the 3D and scroll work

- One fixed WebGL canvas (Three.js) sits behind the page, with one render loop. GSAP's ticker drives Lenis smooth scrolling, ScrollTrigger, and the Three.js render in that order.
- Each act has a camera keyframe. As the next act enters the screen, the camera travels to it, scrubbed exactly to the scroll position. Some acts add their own movement, such as the camera climbing the ladder.
- On desktop the subject shifts left to make room for the tool panel. On phones the camera backs off until the subject fits and lifts it above the text.
- HTML labels for doors and cities are projected onto the 3D objects every frame. They are real buttons, so they work with a keyboard and screen readers.
- The booth's live mic level drives the glow rings on the 3D mic. The quiz, streak, chosen door and chosen cities drive the 3D scenes the same way.

## Accessibility and performance

- Everything is readable and usable without the 3D layer. With reduced motion, no WebGL, or the "Turn off 3D" option in the footer, the page loads no 3D at all. It shows still renders of the stage and an SVG map, and every tool still works.
- Semantic landmarks, one h1, headings in order, visible focus rings, keyboard-operable controls, and a live region for booth results.
- Three.js loads after the first paint, so the page is interactive first. Pixel density is capped, phones get a lighter scene with no shadows and fewer particles, there is no post-processing, and rendering pauses when the tab is hidden.
- Lighthouse on the production build:
  - Desktop: performance 100, accessibility 100, best practices 100, SEO 100
  - Mobile: performance 98, accessibility 100, best practices 100, SEO 100
- Testing: unit tests for scoring, streak, quiz and brief logic, plus a browser smoke test that drives every tool in both the 3D and reduced-motion paths and fails on any console error.

## Challenges

- **Honest scoring.** The browser transcribes speech differently across devices, so pace and filler words are counted, fluency and relevance are labelled as estimates, and there is a typed fallback for browsers without speech recognition.
- **One camera, many screen shapes.** A fixed camera path framed well on desktop pushed the doors off-screen on phones. The fix: each scene declares how wide its subject is, and the camera backs off until the subject fits.
- **Labels on a moving 3D scene.** City and door labels follow their 3D objects, flip sides near the screen edge, and hide instead of covering text.
- **No invented facts.** The current site contradicts its own numbers and has no published email, committee or testimonials. Everything unconfirmed is marked in the data file and listed in the README for InteractUp to confirm.

## What I'd build next

1. A real backend for the chapter and partnership briefs (a form endpoint or a small CRM), replacing copy and WhatsApp.
2. Streak certificates with real verification IDs, and a public verification page.
3. Booth recordings that members choose to share, feeding the gallery.
4. A protected admin area for the core committee, rebuilt properly behind authentication.
5. Hindi and other regional-language versions of the booth topics and copy.
