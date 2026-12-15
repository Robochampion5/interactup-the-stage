# Tools and AI disclosure

This page lists every tool, library, font and AI system used to make this submission.

## AI

| Tool | How it was used |
|---|---|
| **Claude Code** (Anthropic), running **Claude Opus 5.5** | Wrote the code, CSS, data file, tests and documentation, working from my brief. It also ran the build, took screenshots in a headless browser, read them, and fixed the issues it found. I set the concept, the acts, the constraints and the priorities, and I reviewed the result. |
| **Claude subagents** (inside Claude Code) | One read the current interactup.in and listed its content, links and contradictions. One reviewed the finished design against the brief; its fixes were applied. One wrote `DESIGN.md` from the finished build. |

No AI image or video generator was used. The still images (`public/stills/`) and the share image (`public/og.jpg`) are screenshots of this site's own Three.js scene, made by `scripts/stills.mjs`.

## Claude Code skills (instruction packs) used

| Skill | What it contributed |
|---|---|
| ai-studio (Scrolltide) | The scroll-driven page method: one loop, beats as windows of scroll progress, and checkpoint screenshots down the whole scroll (`scrollshot.mjs`) |
| design-taste-frontend (taste-skill) | Copy and anti-template rules: one accent, specific copy, no invented figures. Its static-page kit was not used, because it conflicts with the brief's scroll-driven 3D. |
| impeccable | Product and direction records (`PRODUCT.md`, `.impeccable/`), the craft checklist, the first-viewport check, the finish review and `DESIGN.md` |
| unslop | Audit and polish: spacing on a 4px grid, the accent kept off decorative labels, headline punctuation, no glows |
| awesome-design-md | Token references. ElevenLabs gave the warm neutral ramp and ink-pill CTA; Nike gave the type-scale steps. Values only, no logos or imagery. |
| playwright-cli / Playwright | Screenshots at 1440px and 390px at scroll positions, reduced-motion checks, and the smoke test |
| Context7 (`ctx7`) | Current documentation for Three.js r186, GSAP ScrollTrigger and Lenis, fetched before using their APIs |
| claude-seo | Audit scope (meta, Open Graph, schema.org NGO and FAQPage, sitemap, robots). Its Python runtime was not installed, so the checks ran with Playwright and Lighthouse instead. |
| ponytail | Keep-it-small coding discipline: no framework, pure logic in one tested module |

## Libraries (all open source)

| Library | Version | Licence | Use |
|---|---|---|---|
| Three.js | 0.187.0 | MIT | 3D stage |
| GSAP + ScrollTrigger | 3.15.1 | GreenSock standard licence (free) | Scroll-scrubbed camera, the single loop |
| Lenis | 1.3.30 | MIT | Smooth scroll |
| Vite | 8 | MIT | Dev server and build |
| Fontsource | 5.x | OFL / MIT | Self-hosted fonts |
| Playwright | dev only | Apache-2.0 | Screenshots and smoke tests |
| Lighthouse | 12, dev only | Apache-2.0 | Performance, accessibility and SEO checks |

## Fonts

- **Big Shoulders Display**, by Patric King (SIL Open Font License)
- **Hanken Grotesk**, by Alfredo Marco Pradil (SIL Open Font License)

Both come from Google Fonts and are self-hosted through Fontsource.

## Browser APIs

- Web Audio API: live microphone level and waveform
- Web Speech API: transcript, where the browser supports it
- WebGL, localStorage and the Clipboard API

## Content sources

- All programme names, descriptions, cities, benefits, FAQs and links come from the current www.interactup.in and the hackathon brief.
- The speaking topics and the booth's scoring rules were written for this project and are labelled as estimates on the page.
- Unconfirmed facts are marked in `data/site.json` and listed in the README under "Content to confirm with InteractUp".
