# Graph Report - InteractUp  (2026-12-16)

## Corpus Check
- 37 files · ~45,058 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .xml 1)

## Summary
- 370 nodes · 813 edges · 19 communities (18 shown, 1 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 56 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a3a039e9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- esc
- package.json
- main.js
- render.js
- Design System: InteractUp
- iconAt
- index.js
- icons.js
- link
- fx.js
- InteractUp: The Stage
- Product
- InteractUp: The Stage
- Tools and AI disclosure
- The Stage: design and scroll choreography plan
- ticks
- Walkthrough video script (about 3 min 45 s)
- vercel.json
- index-html.md

## God Nodes (most connected - your core abstractions)
1. `esc()` - 95 edges
2. `Where each live view went` - 52 edges
3. `I()` - 22 edges
4. `link()` - 18 edges
5. `initBooth()` - 13 edges
6. `iconAt()` - 13 edges
7. `smooth()` - 12 edges
8. `head()` - 11 edges
9. `buildMap()` - 11 edges
10. `damp()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `How the motion hangs on the content` --references--> `placeLabels()`  [INFERRED]
  docs/content-map.md → src/scene/util.js
- `Where each live view went` --references--> `initBooth()`  [INFERRED]
  docs/content-map.md → src/booth.js
- `Where each live view went` --references--> `ladderStep()`  [INFERRED]
  docs/content-map.md → src/logic.js
- `Where each live view went` --references--> `recommend()`  [INFERRED]
  docs/content-map.md → src/logic.js
- `Where each live view went` --references--> `buildPost()`  [INFERRED]
  docs/content-map.md → src/logic.js

## Import Cycles
- None detected.

## Communities (19 total, 1 thin omitted)

### Community 0 - "esc"
Cohesion: 0.06
Nodes (45): Where each live view went, about(), actBar(), arenaTiers(), audienceOptions(), audiences(), campusIntro(), categoryFilters() (+37 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (33): dependencies, @fontsource/dm-mono@^5.3.1, @fontsource/limelight@^5.3.1, @fontsource-variable/big-shoulders-display@^5.3.1, @fontsource-variable/fraunces@^5.3.2, @fontsource-variable/hanken-grotesk@^5.3.1, gsap@^3.15.1, lenis@^1.3.30 (+25 more)

### Community 2 - "main.js"
Cohesion: 0.08
Nodes (43): initBooth(), begin(), drawWave(), finish(), frame(), render(), showTypedScore(), startRecognition() (+35 more)

### Community 3 - "render.js"
Cohesion: 0.10
Nodes (32): BOUNDS, committeeHead(), coverage(), dayDefault(), dayTabs(), estimatorInputs(), estimatorIntro(), estNote() (+24 more)

### Community 4 - "Design System: InteractUp"
Cohesion: 0.08
Nodes (23): Buttons, Chips, Colors, Components, Design System: InteractUp, Do:, Do's and Don'ts, Don't: (+15 more)

### Community 5 - "iconAt"
Cohesion: 0.15
Nodes (14): Every outbound connection, iconAt(), announcements(), campusBenefits(), campusWa(), circles(), committeeBenefits(), ext() (+6 more)

### Community 6 - "index.js"
Cohesion: 0.15
Nodes (35): three, cityButtons(), citySvg(), mapXY(), buildDoors(), underHeading(), lightMat(), spillMat() (+27 more)

### Community 7 - "icons.js"
Cohesion: 0.19
Nodes (13): arrow(), byId, iconFor(), panelClose(), panelOpen(), sets, svg(), collab() (+5 more)

### Community 8 - "link"
Cohesion: 0.15
Nodes (14): competitions(), contactLinks(), curtainCtas(), heroCtas(), immersionIntro(), isConfirmed(), jsonLd(), kv() (+6 more)

### Community 9 - "fx.js"
Cohesion: 0.17
Nodes (12): gsap, backdrop(), count(), initFx(), motifs, ribbon(), split(), THEME (+4 more)

### Community 10 - "InteractUp: The Stage"
Cohesion: 0.15
Nodes (11): Content map: live interactup.in → The Stage, How the motion hangs on the content, Not copied, on purpose, Pages, Content to confirm with InteractUp, Deploy, Design decisions, How it works (+3 more)

### Community 11 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Platform, Positioning, Product, Product Principles (+3 more)

### Community 12 - "InteractUp: The Stage"
Cohesion: 0.20
Nodes (9): Accessibility and performance, Challenges, Concept, Design decisions, How the 3D and scroll work, InteractUp: The Stage, Problems fixed from the current site, What I'd build next (+1 more)

### Community 13 - "Tools and AI disclosure"
Cohesion: 0.25
Nodes (7): AI, Browser APIs, Claude Code skills (instruction packs) used, Content sources, Fonts, Libraries (all open source), Tools and AI disclosure

### Community 14 - "The Stage: design and scroll choreography plan"
Cohesion: 0.29
Nodes (6): Act storyboard, Architecture, Critique against generic defaults, Palette (6 named values), The Stage: design and scroll choreography plan, Type

### Community 15 - "ticks"
Cohesion: 0.33
Nodes (6): boothHead(), boothIntro(), immersionDelhi(), nutrientCards(), nutrients(), ticks()

### Community 16 - "Walkthrough video script (about 3 min 45 s)"
Cohesion: 0.50
Nodes (3): Before you record, Lines to keep handy for questions, Walkthrough video script (about 3 min 45 s)

### Community 17 - "vercel.json"
Cohesion: 0.50
Nodes (3): buildCommand, headers, outputDirectory

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `main.js`, `render.js`, `iconAt`, `index.js`, `icons.js`, `link`, `ticks`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 51 inferred relationships involving `Where each live view went` (e.g. with `initBooth()` and `buildPost()`) actually correct?**
  _`Where each live view went` has 51 INFERRED edges - model-reasoned connections that need verification._
- **Should `esc` be split into smaller, more focused modules?**
  _Cohesion score 0.06464646464646465 - nodes in this community are weakly interconnected._
- **Why does `Where each live view went` connect `esc` to `main.js`, `iconAt`, `index.js`, `icons.js`, `link`, `InteractUp: The Stage`, `ticks`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05496828752642706 - nodes in this community are weakly interconnected._
- **Why does `Content map: live interactup.in → The Stage` connect `InteractUp: The Stage` to `esc`, `iconAt`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08080808080808081 - nodes in this community are weakly interconnected._