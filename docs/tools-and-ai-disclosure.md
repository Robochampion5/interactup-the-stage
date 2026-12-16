# Tools and AI disclosure

This page lists every technology, tool, library, font and AI system used to make this submission.

## AI

| Tool | How it was used |
|---|---|
| **Claude** (Anthropic), through **Claude Code**, running **Claude Opus 5.5** and **Claude Sonnet 5.5** | Wrote the code, CSS, data file, test scripts and documentation. It ran the builds, browser checks and Lighthouse, took and read screenshots, and fixed what it found. |
| **Claude subagents** (inside Claude Code) | Early in the project only: read pages of the current interactup.in, reviewed an early design and wrote the first `DESIGN.md`. |

**What I decided.** The entry and its goal, the stage concept and the constraints: no new pages, no invented facts, no backend, everything working without 3D or a mic. I specified the networking tools, the networking table layout, the page rail, what to remove (the section badge, the named individual) and the order of priorities.

**What AI did.** Turned those briefs into the implementation and the wording, made the smaller design choices (layout, copy, matching rules, scoring rules, example profiles) and verified the result.

No AI image, video or voice generator was used. Photos, posters, videos and the logo in `public/media/` are InteractUp's own, copied from the live site. The still images (`public/stills/`) are screenshots of this site's own Three.js scene, made by `scripts/stills.mjs`. The share image (`public/og.jpg`) and the icons are vector drawings written in code, made by `scripts/brand.mjs`. The booth's result card, the networking card and the QR code are drawn in the visitor's browser.

No AI runs on the live site. The booth scores, matches, intros, roulette pairings and builders are plain rules and templates in `src/logic.js` and `src/networking/`, with no API calls.

## Claude Code skills (instruction packs) used

| Skill | What it contributed |
|---|---|
| impeccable | Product and design records (`PRODUCT.md`, `DESIGN.md`, `.impeccable/`), the craft checklist and the audit: its detector flagged decorative spotlights, a card inside a card, long lines, orphans and a chip at 4.4:1 contrast, all fixed |
| unslop | Polish rules: no exclamation marks or hype words in interface copy, quiet chrome, one accent, motion only where it explains something |
| design-taste-frontend (taste-skill) | Copy and anti-template rules: specific copy, no invented figures, one main action per screen. Its static-page kit and finish gate were not used, because they conflict with the brief's scroll-driven 3D. |
| ai-studio (Scrolltide) | The scroll-driven page method early on: one loop, beats as windows of scroll progress, checkpoint screenshots down the scroll |
| playwright-cli and Playwright | Screenshots at 1440, 1024 and 390 pixels, console checks and the scripts in `scripts/`, run in Chromium and WebKit; the final live-site pass was driven through playwright-cli (`scripts/live.playwright-cli.js`) |
| Context7 (`ctx7`) | Current documentation for Three.js, GSAP ScrollTrigger and Lenis earlier in the project. The QR library's API was read from its own README in `node_modules`. |
| claude-seo | An SEO audit early in the project. For the final pass the checks were run directly (`scripts/seo.mjs`, header and metadata checks, Lighthouse); its own runtime and multi-agent audit were not used. |
| graphify | A code graph of the project (`graphify-out/`), refreshed at the end |
| ponytail | Keep-it-small coding discipline: no framework, one small module per tool, pure rules in tested files |
| awesome-design-md | Token references early on (a warm neutral ramp, type-scale steps). Values only, no logos or imagery. |

## Technologies and libraries (all open source)

| Library | Version | Licence | Use |
|---|---|---|---|
| Vite | 8.4 | MIT | Dev server and multi-page build |
| Three.js | 0.187 | MIT | 3D stage |
| GSAP + ScrollTrigger | 3.15 | GreenSock standard licence (free) | Scroll-driven camera, the single animation loop, small UI tweens |
| Lenis | 1.3 | MIT | Smooth scroll |
| qrcode-generator | 2.0.4 | MIT | QR code on the networking card, made in the browser |
| Fontsource | 5.x | OFL / MIT | Self-hosted fonts |
| Lucide (`lucide-static`) | 1.x | ISC | Icons |
| Playwright | dev only | Apache-2.0 | Screenshots, smoke tests, accessibility sweep |
| Lighthouse | 12, dev only | Apache-2.0 | Performance, accessibility, best practices and SEO checks |
| axe-core, jsQR, ical.js | test only, not shipped | MPL-2.0 / Apache-2.0 / MPL-2.0 | Accessibility rules, decoding the QR code, parsing the .ics file during verification |
| Node.js test runner | built in | MIT | 18 unit tests |

Hosting: Vercel, deployed from GitHub.

## Fonts

All under the SIL Open Font License, from Google Fonts, self-hosted through Fontsource.

- **Big Shoulders Display** (Patric King)
- **Hanken Grotesk** (Alfredo Marco Pradil)
- **Limelight** (Nicole Fally, Sorkin Type)
- **Fraunces** (Undercase Type)
- **DM Mono** (Colophon Foundry)

## Browser APIs

- Web Audio API: live microphone level and waveform
- Web Speech API: live transcript, where the browser supports it
- WebGL, Canvas 2D (result card, networking card), IntersectionObserver, localStorage, the Clipboard API, Blob downloads (PNG and .ics)

## Content sources

- Programme names, descriptions, cities, benefits, FAQs, people and links come from the current www.interactup.in and the hackathon brief.
- Written for this project: the speaking topics, the booth's scoring rules, the networking tools' copy, the fictional example profiles, the conversation prompts and agenda, and the message templates. Example people are labelled "Example profile" and the activity line "Sample activity".
- Unconfirmed facts are marked `[confirm]` in `data/site.json` and listed in the README under "Content to confirm with InteractUp".
