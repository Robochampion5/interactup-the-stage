# Verification report, 16 Dec 2026

`sh scripts/verify.sh <url>` drives the real UI in Chromium and WebKit. Screenshots here are from the live site.

| # | Item | Result | Evidence | Fix applied |
|---|---|---|---|---|
| 1 | No "Act N" anywhere | PASS | stage1.mjs searches 11 pages | Badge, hairline and every act id and class removed |
| 2 | Booth under the headline | PASS | No overlap at 1440, 1024, 390; mic run, typed score, PNG, denied state | Moved into the hero |
| 2b | Live transcript from real speech | PARTIAL | Headless browsers have no speech service; only the typed fallback was exercised | Needs a person with a mic |
| 3 | /booth | PASS | Live returns 308 to /#booth-panel | Redirect |
| 4 | Plain nav labels | PASS | 5 links | Renamed |
| 5 | Named person, edition label | PASS | Text search of every page | Removed |
| 6 | Console | PASS | No errors or warnings on 11 pages | |
| 7 | Networking card | PASS | PNG downloaded from live; QR decodes to the live URL | Role now pre-fills |
| 8 | Intro composer | PASS | Pre-fill, three tones, copy, mailto and LinkedIn URLs | Moved to home |
| 9 | Skill swap | PASS | Two-way match, lines, proposal copied | Proposal now shown |
| 10 | Coffee roulette | PASS | Different backgrounds, agenda, copy | Moved to home |
| 11 | Now meet someone | PASS | Result pre-fills the composer | |
| 12 | Pitch readiness | PASS | Score and form link | Moved to home |
| 13 | Page rail | PASS | Every dot, drag, keyboard, 44px targets, reduced motion | New |
| 14 | Map and network view | PASS | All city labels on desktop; list without 3D. On phones use the city buttons: 3D labels sit behind the text | Kolkata label; list fallback |
| 15 | Sub-pages consistent | PASS | Screenshots of all pages | Looping backdrop and ribbon removed |
| 16 | Copy | PASS | Reviewed long strings and buttons | Shortened |
| 17 | Performance | PASS | Live home 100/100 mobile and desktop; gallery 96 mobile, 88 desktop (CLS 0.11) | Phone 3D deferred; layout shift fixed |
| 18 | impeccable and unslop | PARTIAL | Detector still reports nested cards (tool previews), heading tags (levels set with aria-level) and the intentional stage glow | Looping decoration removed, icons moved |
| 19 | SEO | PASS | seo.mjs; Lighthouse SEO 100. Canonicals point to interactup.in on purpose | |
| 20 | Accessibility | PASS | axe 0 violations, keyboard walk, 360px, no WebGL, motion off, reduced motion | Safari menu height; rail thumb |
| 21 | Every feature, local and live | PASS | verify.sh, Chromium and WebKit, on live before the last one-line change; smoke, networking and rail re-run after it | Lightbox test waits for the image |
| 21b | Calendar import | PARTIAL | .ics structure checked on live; no calendar app import | Needs a person |
| 22 | Honesty | PASS | Every example person labelled; unknowns in README | Testimonials hidden |
