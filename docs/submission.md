# InteractUp: The Stage

Round 1 submission, InteractUp National Hackathon. A networking-focused redesign of interactup.in. This is a demo, not the official website.

- Live site: https://interactup-the-stage.vercel.app
- Repository: https://github.com/Robochampion5/interactup-the-stage
- Walkthrough video: [add link]

## Concept

InteractUp helps young people find their voice and their people. The redesign treats the site as a stage you use, not a brochure you read. One 3D theatre runs behind every page: a spotlit microphone, four doors, a staircase, a map of India and a campus. Scrolling the home page flies a camera through it, section by section.

The brief asked for a networking-focused site, so the core idea is that visitors network on the page itself. In a few minutes someone can speak for 30 seconds, see who they should meet and why, make a networking card, write an intro, propose a skill swap and get paired for a coffee chat. Each tool produces something real to take away: a message, an image, a calendar reminder or a pre-filled WhatsApp chat.

## Audiences served

The "I'm a" switch sits in the navigation. It changes the hero headline and buttons, the proof list and the form hints, and pre-selects the matching tool's background and goal. It remembers the choice.

| Audience | What they get |
|---|---|
| Students | Speaking booth, Find your people, networking card, circle quiz |
| Working professionals | Mentoring and hiring matches, warm intro composer, skill swap |
| Founders | Co-founder matches, pitch-readiness check, startup launchpad |
| Colleges | Chapter request builder, 7 college benefits, official collab chat |
| Companies and brands | Partnership brief builder, live project tracks, city map |
| Communities | Initiative join panels, coffee roulette, registration forms |

## Design decisions

- **Do, don't read.** Every networking idea became a working tool with an output, placed inside the section it belongs to. No new pages or routes were added.
- **Honest by design.** There is no real member data, so every person shown is a fictional role labelled "Example profile", and the activity line is labelled "Sample activity". The UI shows no counts it cannot back up: it says "thousands of members, dozens of campuses", and the live site's raw figures are kept aside for InteractUp to confirm.
- **Readable in five seconds.** The hero is the headline and the booth, so the first thing a visitor can do is speak. Long descriptions are one-line summaries that open on click. The navigation went from eleven links to five.
- **Theatre, not tech.** Warm stage ink with one tungsten lamp colour and five typefaces, each with one job.
- **Motion that answers you.** A line draws between matched skills, the card tilts, a ring fills, a city lights. The only drifting elements are the six example-profile shapes around the networking table, which stop on hover or focus and with reduced motion.
- **Safe by default.** No backend, no accounts, nothing sent until the visitor presses a button. The admin and demerit tools the live site ships in its public page are not reproduced.

## Features

**Networking tools** (all on the home page)

1. **Find your people.** Pick a background, a goal (mentor, co-founder, teammate, internship or hiring, speaking practice, partnership) and a city. You get the three initiatives that fit and three example profiles, each with a one-line reason such as "You both want a co-founder in Bengaluru". The matched city lights on the 3D map.
2. **The networking table.** Four tools behind one tab switcher, with the inputs in the middle and a live preview beside them (below them on a phone). Six labelled example profiles sit around it; choosing one opens an intro to that person.
3. **Make a card.** Name, role, what you can help with, what you are looking for and city. The card updates as you type and tilts toward the pointer. Download it as a PNG, copy it as text, or let someone scan its QR code.
4. **Write an intro.** Choose a recipient, your ask, a shared interest and a tone (friendly, formal, short). The message appears as a chat bubble under the recipient's card, signed with your name from the card, with Copy, LinkedIn and email buttons.
5. **Swap skills and Coffee roulette.** Skill swap draws lines between your skills and the example profiles that match both ways, and writes the proposal. Coffee roulette flips two different backgrounds together with an opening question and a 10-minute agenda.
6. **The map and How we connect.** City buttons show what runs where; the map turns into a network of roles; hovering one shows how many introductions it takes to reach them from you.
7. **Chapter request and partnership brief.** Colleges and companies fill a short form and get a ready-to-send request or a one-page proposal, with copy, email and the official collab chat.
8. **Pitch readiness, join panels and "Now meet someone".** A founder checklist with a score ring; a join form and calendar reminder on every initiative; and after a booth round, a suggested circle and conversation partner.

**Live speaker booth.** A random topic, a 30-second clock, a waveform from the microphone that drives the 3D mic's glow rings, a live transcript where the browser supports it, and a scorecard: pace, filler words, a fluency estimate and topic relevance. It works by typing when there is no mic, says plainly when permission is denied, labels every score as an estimate, and exports a result card as a PNG.

**Page rail.** A thin rail on the right of every page, with one dot per section and an amber thumb that travels like a beam of light. Click a dot or the track, drag the thumb, or use Tab, arrow keys and Enter. It reads the scroll position and never captures the wheel or touch.

## Scroll and 3D approach

- One animation loop drives everything: GSAP's ticker runs Lenis smooth scrolling, ScrollTrigger and the Three.js render in the same frame.
- The camera has a keyframe per section and flies straight from one to the next as you scroll. Inner pages hold the camera on their own keyframe.
- Interface and 3D share one small state object: the booth's microphone level drives the glow rings, and Find your people lights cities on the map.
- Three.js loads after the first paint, so the tools work before the 3D arrives. With reduced motion, no WebGL or the footer switch, the page shows still renders, a flat SVG map and the same working tools.
- Phones see a still image first; the 3D scene starts on the first touch or scroll and renders at 30 frames a second. Device pixel ratio is capped and rendering pauses in a hidden tab.

## Accessibility and performance

- Every tool works by keyboard, the table's tabs move with the arrow keys, results are announced through live regions, and focus is always visible.
- axe-core reports no WCAG 2.1 A/AA violations on any page at 360 px with reduced motion. Press targets are 44 px.
- Lighthouse on the live home page: performance 98 on mobile and 100 on desktop, and 100 for accessibility, best practices and SEO. First load is 339 KiB on mobile and 484 KiB on desktop.
- Not tested: a real phone, a real microphone, a screen reader, Firefox.

## Challenges

- **Networking without real members.** Matching needed people to match against. The answer was a small set of fictional profiles with roles, cities, goals and skills, labelled everywhere, plus matching rules simple enough to explain in one line per result.
- **Keeping 3D and text readable together.** Labels projected from the 3D map could cross the text, and the booth sat on top of the microphone. Text columns now layer above the scene, and tool panels sit on solid cards.
- **Accessibility across a 3D page.** Shared sections appear at different depths on different pages, so the build sets the heading level each page needs. Every tool is keyboard operable, results are announced, and scripted checks cover every page at 360 pixels and the home page at 390, 1024 and 1440.
- **Honest content.** The live site's figures and some claims could not be verified, so the UI uses words instead of numbers and lists everything to confirm.

## What I'd build next

- Real member profiles with consent, so Find your people and the skill swap match actual people.
- A small backend for the chapter and partnership requests, with email confirmation instead of drafts.
- Event calendars per circle once the cadence is confirmed, with one-click .ics subscriptions.
- Moving the team tools (login, member portal, admin) behind proper authentication.
- Testing the booth with real users on mid-range Android phones and tuning the scoring.
