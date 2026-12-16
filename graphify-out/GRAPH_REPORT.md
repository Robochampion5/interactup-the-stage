# Graph Report - InteractUp  (2026-12-16)

## Corpus Check
- 51 files · ~55,668 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .webmanifest 1, .xml 1)

## Summary
- 441 nodes · 1012 edges · 22 communities (20 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 19 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ed7b29e5`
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
- render.js
- Walkthrough video script (about 3 minutes 45 seconds)
- vercel.json
- index-html.md
- main.js
- iconFor
- Content map: live interactup.in → The Stage

## God Nodes (most connected - your core abstractions)
1. `esc()` - 124 edges
2. `I()` - 22 edges
3. `link()` - 19 edges
4. `Where each live view went` - 16 edges
5. `initBooth()` - 12 edges
6. `iconAt()` - 12 edges
7. `smooth()` - 12 edges
8. `copyText()` - 11 edges
9. `head()` - 11 edges
10. `buildMap()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Every outbound connection` --references--> `waLink()`  [INFERRED]
  docs/content-map.md → src/logic.js
- `Where each live view went` --references--> `audiences()`  [INFERRED]
  docs/content-map.md → src/render.js
- `Where each live view went` --references--> `programme()`  [INFERRED]
  docs/content-map.md → src/render.js
- `Every outbound connection` --references--> `circles()`  [INFERRED]
  docs/content-map.md → src/render.js
- `Where each live view went` --references--> `circles()`  [INFERRED]
  docs/content-map.md → src/render.js

## Import Cycles
- None detected.

## Communities (22 total, 2 thin omitted)

### Community 0 - "esc"
Cohesion: 0.05
Nodes (45): arenaTiers(), audienceOptions(), campusIntro(), categoryFilters(), chips(), cityButtons(), cityNote(), committeeIntro() (+37 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (34): dependencies, @fontsource/dm-mono@^5.3.1, @fontsource/limelight@^5.3.1, @fontsource-variable/big-shoulders-display@^5.3.1, @fontsource-variable/fraunces@^5.3.2, @fontsource-variable/hanken-grotesk@^5.3.1, lenis@^1.3.30, lucide-static@^1.92.0 (+26 more)

### Community 2 - "main.js"
Cohesion: 0.12
Nodes (32): initBooth(), begin(), drawWave(), finish(), frame(), render(), showTypedScore(), startRecognition() (+24 more)

### Community 3 - "render.js"
Cohesion: 0.10
Nodes (22): coverage(), dayDefault(), dayPanel(), dayTabs(), estimatorInputs(), estimatorIntro(), estNote(), estPerStudent() (+14 more)

### Community 4 - "Design System: InteractUp"
Cohesion: 0.22
Nodes (8): Colour, Components, Design System: InteractUp, Do and don't, Layout, Motion, Overview, Type

### Community 5 - "iconAt"
Cohesion: 0.14
Nodes (19): Every outbound connection, Where each live view went, iconAt(), announcements(), campusWa(), collab(), committee(), committeeBenefits() (+11 more)

### Community 6 - "index.js"
Cohesion: 0.16
Nodes (33): three, citySvg(), mapXY(), buildDoors(), underHeading(), lightMat(), spillMat(), startScene() (+25 more)

### Community 7 - "icons.js"
Cohesion: 0.31
Nodes (8): arrow(), byId, panelClose(), panelOpen(), sets, svg(), iconClose(), iconOpen()

### Community 8 - "link"
Cohesion: 0.16
Nodes (14): curtainCtas(), heroCtas(), heroMore(), immersionIntro(), kv(), ladderBullets(), launchpad(), link() (+6 more)

### Community 9 - "fx.js"
Cohesion: 0.16
Nodes (13): gsap@^3.15.1, gsap, backdrop(), count(), initFx(), motifs, ribbon(), split() (+5 more)

### Community 10 - "InteractUp: The Stage"
Cohesion: 0.17
Nodes (11): Concept, Content to confirm with InteractUp, Deploy, Design decisions, Features, How it works, InteractUp: The Stage, Launching on interactup.in (+3 more)

### Community 11 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Platform, Positioning, Product, Product Principles (+3 more)

### Community 12 - "InteractUp: The Stage"
Cohesion: 0.22
Nodes (8): Audiences served, Challenges, Concept, Design decisions, Features, InteractUp: The Stage, Scroll and 3D approach, What I'd build next

### Community 13 - "Tools and AI disclosure"
Cohesion: 0.25
Nodes (7): AI, Browser APIs, Claude Code skills (instruction packs) used, Content sources, Fonts, Libraries (all open source), Tools and AI disclosure

### Community 14 - "The Stage: design and scroll choreography plan"
Cohesion: 0.29
Nodes (6): Act storyboard, Architecture, Critique against generic defaults, Palette (6 named values), The Stage: design and scroll choreography plan, Type

### Community 15 - "render.js"
Cohesion: 0.09
Nodes (31): about(), actBar(), audiences(), boothHead(), boothIntro(), BOUNDS, briefTool(), builder() (+23 more)

### Community 17 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, cleanUrls, headers, outputDirectory, redirects, trailingSlash

### Community 19 - "main.js"
Cohesion: 0.07
Nodes (50): RFC-5545, downloadCard(), meetPanel(), wrap(), acts, scroll, buildDoc(), initBuilders() (+42 more)

### Community 20 - "iconFor"
Cohesion: 0.18
Nodes (11): iconFor(), campusBenefits(), circleCard(), circles(), expand(), ext(), navLinks(), nutrientCards() (+3 more)

### Community 21 - "Content map: live interactup.in → The Stage"
Cohesion: 0.40
Nodes (4): Content map: live interactup.in → The Stage, How the motion hangs on the content, Not copied, on purpose, Pages

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5545`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 108 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `main.js`, `render.js`, `iconAt`, `link`, `render.js`, `main.js`, `iconFor`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `Where each live view went` (e.g. with `announcements()` and `audiences()`) actually correct?**
  _`Where each live view went` has 15 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `esc` be split into smaller, more focused modules?**
  _Cohesion score 0.047474747474747475 - nodes in this community are weakly interconnected._
- **Why does `gsap` connect `fx.js` to `package.json`, `main.js`, `index.js`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05180388529139685 - nodes in this community are weakly interconnected._
- **Why does `initBooth()` connect `main.js` to `esc`, `main.js`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._