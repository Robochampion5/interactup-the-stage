# Verification report, 16 Dec 2026

Checked by driving the real UI with Playwright at 1440 px and 390 px, on the local server and on https://interactup-the-stage.vercel.app after deploy. Screenshots in this folder are from the live site (the two `mic-rings-*` images are crops taken with a steady test tone and with silence).

PASS means it was seen working. PARTIAL means part of it could not be seen working or does not match the request.

| # | Item | Result | Evidence | Fixed in this pass |
|---|---|---|---|---|
| 1 | No raw member or campus figures | PASS | Text of all 11 pages searched. The only "6,000" left is the ₹6,000 immersion day rate (a price). | Chapter builder options read "1,000 to 5,000 students"; now words (`data/site.json`). |
| 2 | Nav of 5 or fewer, progress line | PARTIAL | 5 links; the act label changes on scroll. The links open pages, they do not scroll to sections, because the site was split into pages at your request. | None |
| 3 | Hero readable in 5 seconds | PASS | One h1, one sentence, two buttons; long paragraph below the fold. | None |
| 4 | 13 + 7 cards expand, by keyboard | PASS | Enter opens, Space closes (`ui.js initExpand`). | None |
| 5 | Live booth | PASS | Countdown runs; a test tone gives a 29 px waveform against 1 px for silence and brightens the mic; scorecard, typed fallback, denied state, estimate note, 1200×630 PNG (`booth.js`). Transcript tested with a stand-in speech engine, not real speech. | "254 wpm" spilled out of its box on the result card. |
| 6 | Performance | PASS | Local, all 11 pages: desktop 99–100, mobile 87–100. Live, 4 pages: 99–100. 430–650 KB on a phone; videos load only when played. | Gallery images now reserve their space. |
| 7 | Find your people | PASS | 3 ranked initiatives, 3 "Example profile" people with reasons; city and roles light up (`networking/people.js`). | Results stayed stale after changing a choice. |
| 8 | Networking card | PASS | Live preview, tilt, PNG with the typed text, QR decodes to the live URL, copy works. | The footer motion switch did not stop the tilt. |
| 9 | Warm intro composer | PASS | All four inputs change the text; edits survive; mailto carries them. LinkedIn cannot prefill a message, so that button copies the text and opens LinkedIn. | None |
| 10 | Skill swap | PASS | Match with connection lines; message copied. | None |
| 11 | Coffee roulette | PASS | 12 spins, never the same background twice; prompt, agenda, copy. | None |
| 12 | "Now meet someone" | PASS | Circle and conversation partner after a result. | None |
| 13 | Map | PASS | Nodes, arcs, role network with paths, city panels, reaction to Find your people; flat map and buttons without WebGL. On phones the 3D labels are mostly behind the text, so use the buttons; at 1280 px Kolkata's label is hidden. | Labels were cut off or covered (a coordinate bug in `scene/util.js`); added a button per city; re-framed the camera. |
| 14 | Chapter builder | PASS | Preview, copy, mailto, official college chat link. | None |
| 15 | Partnership brief | PASS | Preview, copy, mailto. | None |
| 16 | Pitch checklist | PASS | Score fills to 100%; button opens the existing pitch form. | None |
| 17 | Join panel and .ics | PARTIAL | WhatsApp and email carry the name; the .ics parses with ical.js and marks cadence `[confirm]`. Import into a calendar app not seen. | Lines over 75 bytes are now folded. |
| 18 | Empty states, ticker | PASS | "Talks from members" filter shows "Be the first to submit a talk"; ticker labelled and pausable. | That message could never appear before. |
| 19 | Audience switcher | PASS | Headline, sentence, buttons, proof list, background and goal differ for all four; choice survives reload. | It only changed the nav button, pathway panel and background. |
| 20 | No new pages or routes | PASS | 11 pages and `404.html`. The one new HTML file, `src/partials/booth.html`, is an include and is not served. | None |
| 21 | Honesty | PASS | Example people and activity are labelled. Claims to confirm are listed in the main README, including the named trainer and the new audience headlines. | Added the headlines to that list. |
| 22 | Accessibility | PASS | axe (WCAG 2.1 A/AA) clean on every page at 1440, 390 and with reduced motion; full keyboard walk (day tabs use arrow keys); works with motion off and WebGL off; no sideways scroll at 360 px. No screen reader test. | Streak page contrast and an 11 px label. |
| 23 | Console and network | PARTIAL | No errors, 404s or failed requests. Headless Chromium prints a "GPU stall due to ReadPixels" driver warning on the home page; no code here reads the 3D canvas. | A Three.js deprecation warning. |
| 24 | Browsers | PARTIAL | All 25 browser-test steps pass in Chromium and WebKit. Firefox would not start on this machine. | The test now runs in other engines. |
| 25 | Mobile | PASS | Targets at least 44 px, no clipped text; 3D renders at 1.5× on a 3× phone. | Logo link and Reset button were under 44 px. |
| 26 | Audits | PARTIAL | impeccable's detector run on all 11 pages; SEO checked directly (titles, descriptions, canonicals, share image, NGO schema, sitemap, robots), without the SEO skill's subagents. Kept on purpose: italic hero line, icon tiles, paper previews and card, numbered immersion sections, ribbon animation, streak board glow. | 13 unused renderers removed. |
| 27 | Docs | PASS | The video script's 10 steps were performed on the live site by their button names. | Figures and features updated. |

## Needs a human

- Speaking into a real phone: microphone permission, waveform, live transcript, scores. iPhone Safari and Android Chrome.
- Open a downloaded `.ics` in Google Calendar or Apple Calendar.
- Scan the card's QR code with a phone camera.
- Open one mailto draft and one WhatsApp link on your phone. No contact email is published, so drafts have no recipient.
- Firefox and a screen reader (VoiceOver or TalkBack).
- Confirm with InteractUp: member and campus counts, permission to name Mrs. Shweta Shukla, immersion details and rate, circle cadence, the profit-endowment benefit, public use of the mock-press videos, and the new audience headlines.
- Record the walkthrough video, add its link to `docs/submission.md`, and give judges access to the private repository.
