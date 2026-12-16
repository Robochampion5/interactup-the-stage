# Tools and AI disclosure

This page lists every tool, library, font and AI system used to make this submission.

## AI

| Tool | How it was used |
|---|---|
| **Claude Code** (Anthropic), running **Claude Opus 5.5** and **Claude Sonnet 5.5** | Wrote the code, CSS, data file, tests and documentation, working from my brief. It also ran the build, took screenshots in a headless browser, read them, and fixed the issues it found. I set the concept, the constraints and the priorities, reviewed each version and directed the redesigns. |
| **Claude subagents** (inside Claude Code) | Read pages of the current interactup.in and listed their content and links, reviewed an early version of the design against the brief (its fixes were applied), and wrote the first `DESIGN.md`. |

No AI image or video generator was used. Photos, posters, videos and the logo in `public/media/` or streamed from interactup.in are InteractUp's own. The still images (`public/stills/`) and the share image (`public/og.jpg`) are screenshots of this site's own Three.js scene, made by `scripts/stills.mjs`.

## Claude Code skills (instruction packs) used

| Skill | What it contributed |
|---|---|
| ai-studio (Scrolltide) | The scroll-driven page method: one loop, beats as windows of scroll progress, and checkpoint screenshots down the whole scroll (`scrollshot.mjs`) |
| design-taste-frontend (taste-skill) | Copy and anti-template rules: one accent, specific copy, no invented figures. Its static-page kit was not used, because it conflicts with the brief's scroll-driven 3D. |
| impeccable | Product and direction records (`PRODUCT.md`, `.impeccable/`), the craft checklist, the first-viewport check, the finish review and `DESIGN.md` |
| unslop | Audit and polish: spacing on a 4px grid, the accent kept off decorative labels, headline punctuation, no glows |
| awesome-design-md | Token references. ElevenLabs gave the warm neutral ramp and ink-pill CTA; Nike gave the type-scale steps. Values only, no logos or imagery. |
| Playwright | Screenshots at desktop and phone sizes, reduced-motion checks and the smoke test |
| Context7 (`ctx7`) | Current documentation for Three.js r186, GSAP ScrollTrigger and Lenis, fetched before using their APIs |
| claude-seo | Audit scope (meta, Open Graph, schema.org NGO and FAQPage, sitemap, robots). Its Python runtime was not installed, so the checks ran with Playwright and Lighthouse instead. |
| graphify | A code graph of the project (`graphify-out/`) |
| ponytail | Keep-it-small coding discipline: no framework, pure logic in one tested module |

## Libraries (all open source)

| Library | Version | Licence | Use |
|---|---|---|---|
| Three.js | 0.187.0 | MIT | 3D stage |
| GSAP + ScrollTrigger | 3.15.1 | GreenSock standard licence (free) | Scroll-scrubbed camera, the single loop |
| Lenis | 1.3.30 | MIT | Smooth scroll |
| Vite | 8 | MIT | Dev server and build |
| Fontsource | 5.x | OFL / MIT | Self-hosted fonts |
| Lucide (`lucide-static`) | 1.x | ISC | Icons |
| Playwright | dev only | Apache-2.0 | Screenshots and smoke tests |
| Lighthouse | 13.8, dev only | Apache-2.0 | Performance, accessibility and SEO checks |

## Fonts

All under the SIL Open Font License, from Google Fonts, self-hosted through Fontsource.

- **Big Shoulders Display** (Patric King)
- **Hanken Grotesk** (Alfredo Marco Pradil)
- **Limelight** (Nicole Fally, Sorkin Type)
- **Fraunces** (Undercase Type)
- **DM Mono** (Colophon Foundry)

## Browser APIs

- Web Audio API: live microphone level and waveform
- Web Speech API: transcript, where the browser supports it
- WebGL, Canvas 2D, IntersectionObserver, localStorage and the Clipboard API

## Content sources

- All programme names, descriptions, cities, benefits, FAQs and links come from the current www.interactup.in and the hackathon brief.
- The speaking topics and the booth's scoring rules were written for this project and are labelled as estimates on the page.
- Unconfirmed facts are marked in `data/site.json` and listed in the README under "Content to confirm with InteractUp".
