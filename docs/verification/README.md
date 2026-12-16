# Verification report, 16 Dec 2026

`sh scripts/verify.sh <url>` drives the real UI in Chromium and WebKit. `scripts/live.playwright-cli.js` repeats the key flows on the live site through playwright-cli, and `scripts/console.mjs` scrolls every page with 3D running. Screenshots here are from the live site.

| # | Item | Result | Evidence | Fix applied |
|---|---|---|---|---|
| 1 | No "Act N" anywhere | PASS | stage1.mjs and the live check | |
| 2 | Booth under the headline | PASS | No overlap at 1440, 1024, 390; mic run, typed score, PNG, denied state | |
| 2b | Live transcript from real speech | PARTIAL | Headless browsers have no speech service; only the typed fallback was exercised | Needs a person with a mic |
| 3 | /booth | PASS | Live returns 308 to /#booth-panel | Redirect |
| 4 | Plain nav labels | PASS | 5 links | Renamed |
| 5 | Named person, edition label | PASS | Text search of every page | Removed |
| 6 | Console | PASS | No errors or warnings on 11 pages | |
| 7 | Networking card | PASS | PNG downloaded from live and read; QR decodes to the live URL in both engines | |
| 8 | Intro composer | PASS | Signed with the card's name, never "[name]"; mailto and LinkedIn URLs checked | Duplicate name field removed |
| 9 | Skill swap | PASS | Two-way match graph, proposal shown and copied | Rebuilt preview |
| 10 | Coffee roulette | PASS | Different backgrounds, agenda, copy | Moved to home |
| 11 | Now meet someone | PASS | Result pre-fills the composer | |
| 12 | Pitch readiness | PASS | Score and form link | Moved to home |
| 13 | Page rail | PASS | Every dot, drag, keyboard, 44px targets, reduced motion | New |
| 14 | Map and network view | PASS | All city labels on desktop; list without 3D. On phones use the city buttons: 3D labels sit behind the text | Kolkata label; list fallback |
| 15 | Sub-pages consistent | PASS | Same nav, footer and page rail on 10 pages (live check) | |
| 16 | Copy | PASS | Reviewed long strings and buttons | Shortened |
| 17 | Performance | PASS | Lighthouse 97 to 100 on live, desktop and mobile | One shared loop |
| 18 | impeccable and unslop | PARTIAL | Detector still reports the active-tab amber bar and the card\'s inner light (both asked for), the card inside the preview, corner icons, and heading tags (levels set with aria-level) | Contrast, side stripe, numbered labels, glow |
| 19 | SEO | PASS | seo.mjs; Lighthouse SEO 100. Canonicals point to interactup.in on purpose | |
| 20 | Accessibility | PASS | axe 0 violations, keyboard walk, 360px, no WebGL, motion off, reduced motion | Safari menu height; rail thumb |
| 21 | Features on live | PASS | live.playwright-cli.js in Chromium and WebKit | |
| 21b | Calendar import | PARTIAL | .ics parses with ical.js; not imported into a calendar app | Needs a person |
| 22 | Honesty | PASS | Every example person labelled; unknowns in README | Testimonials hidden |
| 23 | Networking table | PASS | 904px tall at 1440, 1261 to 1538px at 390; arrow-key tabs; example profiles prefill the intro; rail dot lands on it | New layout |
| 24 | Phones (360 and 390px) | PASS | No sideways scroll, clipped text, split words or targets under 44px | Header, hero gap, doors, immersion steps |
