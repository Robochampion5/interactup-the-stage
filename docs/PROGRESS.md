# Progress

| # | Item | Status | Evidence |
|---|------|--------|----------|
| 1 | Remove the floating section badge | DONE | Badge, hairline, initProgress and every act id/class/attribute removed; stage1.mjs finds no "Act N" on 11 pages |
| 2 | Booth layout and states | DONE | Booth in the hero under the headline; stage1.mjs: mic run, typed score, PNG, denied state, no overlap at 1440/1024/390 (live speech transcript needs a real browser mic) |
| 3 | /booth sub-page | DONE | Redirects to /#booth-panel (vercel.json, stub for other hosts); duplicate link removed |
| 4 | Nav labels | DONE | Home, Speaking booth, Find a circle, College immersion, Our committee |
| 5 | Named person and edition | DONE | Name removed from all copy; "New Delhi Edition" label removed; listed in README to confirm |
| 6 | Console warnings | DONE | PCFShadowMap; stage1.mjs: zero errors or warnings |
| 7 | Networking card | DONE | Home #card; stage2.mjs: audience pre-fills role, PNG, copy, QR decodes to the site |
| 8 | Warm intro composer | DONE | Home #intro; "Write an intro" on example profiles pre-fills; mailto and LinkedIn URLs checked |
| 9 | Skill swap board | DONE | Home #swap; two-way matches with drawn lines; proposal shown and copied |
| 10 | Coffee roulette | DONE | Home #roulette; two different backgrounds, agenda, copy |
| 11 | Now meet someone | DONE | Booth result suggests a circle and partner and pre-fills the composer |
| 12 | Pitch readiness | DONE | Home #pitch, after the pathways; score and pitch form link |
| 13 | Side scroller | DONE | src/ui/side-scroller.js on all pages; stage3.mjs: every dot, arrows, Enter, drag, 44px mobile targets, reduced motion |
| 14 | Map and network view | DONE | All five city labels show; role graph becomes a list with 3D or motion off; screenshots at 1440 and 390 |
| 15 | Sub-page consistency | DONE | Same nav, footer and rail; screenshots of all 10 pages; unverified testimonials hidden |
| 16 | Copy pass | DONE | Dense paragraphs shortened, hype words cut, buttons name what happens |
| 17 | Performance | DONE | Lighthouse mobile 88, desktop 99; accessibility 100 both; 470 KiB first load; DPR capped, 30 fps and 3D on first touch on phones |
| 18 | impeccable audit and unslop | PARTIAL | Removed looping orbit and hub pulse; icons beside titles; detector's remaining flags: nested cards (tool previews), heading levels (set with aria-level), intentional stage glow |
| 19 | SEO | DONE | scripts/seo.mjs: unique titles and descriptions, canonicals in sitemap, social cards, JSON-LD, robots |
| 20 | Accessibility | DONE | scripts/stage4.mjs: axe 0 violations, keyboard walk, 44px targets, 360px, reduced motion, no WebGL, motion off |
| 23 | README.md | DONE | Written to match the built site |
| 24 | docs/submission.md | DONE | Written to match the built site |
| 25 | docs/tools-and-ai-disclosure.md | DONE | Written to match the built site |
| 26 | docs/walkthrough-script.md | DONE | Written to match the built site |
| 27 | docs/SUBMISSION-CHECKLIST.md | DONE | Written to match the built site |
| 21 | Full verification | DONE | docs/verification/README.md; real mic and calendar import still need a person |
| 22 | Honesty audit | DONE | Built text searched; unknowns listed in README |

## Second pass, 16 Dec 2026
- Intro signs with the card's name; one name field.
- "Meet someone" rebuilt as the networking table (src/bench.css, src/networking/bench.js).
- Phone fixes, shared render loop, audit fixes, live check via playwright-cli, documents updated.
