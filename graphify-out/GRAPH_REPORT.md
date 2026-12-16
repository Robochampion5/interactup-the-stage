# Graph Report - InteractUp  (2026-12-16)

## Corpus Check
- 67 files · ~61,980 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .webmanifest 1, .xml 1)

## Summary
- 472 nodes · 1068 edges · 27 communities (18 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e076ab1e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- esc
- package.json
- main.js
- render.js
- Design System: InteractUp
- wa
- index.js
- ref_node_assert
- iconAt
- builder
- InteractUp: The Stage
- Product
- InteractUp: The Stage
- Tools and AI disclosure
- PROGRESS.md
- head
- walkthrough-script.md
- vercel.json
- index-html.md
- main.js
- Round 1 submission checklist
- verify.sh
- Verification report, 16 Dec 2026
- link
- faqJsonLd

## God Nodes (most connected - your core abstractions)
1. `esc()` - 116 edges
2. `I()` - 22 edges
3. `link()` - 19 edges
4. `isStill()` - 15 edges
5. `initBooth()` - 12 edges
6. `iconAt()` - 12 edges
7. `smooth()` - 12 edges
8. `head()` - 11 edges
9. `copyText()` - 11 edges
10. `buildMap()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `initBooth()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `render()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `meetPanel()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `initIntro()` --calls--> `esc()`  [EXTRACTED]
  src/networking/intro.js → src/render.js
- `initRoulette()` --calls--> `esc()`  [EXTRACTED]
  src/networking/roulette.js → src/render.js

## Import Cycles
- None detected.

## Communities (27 total, 9 thin omitted)

### Community 0 - "esc"
Cohesion: 0.07
Nodes (51): about(), arenaTiers(), audienceOptions(), audiences(), benchPeers(), benchTabs(), boothIntro(), BOUNDS (+43 more)

### Community 1 - "package.json"
Cohesion: 0.06
Nodes (33): dependencies, @fontsource/dm-mono@^5.3.1, @fontsource/limelight@^5.3.1, @fontsource-variable/big-shoulders-display@^5.3.1, @fontsource-variable/fraunces@^5.3.2, @fontsource-variable/hanken-grotesk@^5.3.1, gsap@^3.15.1, lenis@^1.3.30 (+25 more)

### Community 2 - "main.js"
Cohesion: 0.10
Nodes (42): downloadCard(), initBooth(), begin(), drawWave(), finish(), frame(), render(), showTypedScore() (+34 more)

### Community 3 - "render.js"
Cohesion: 0.09
Nodes (23): coverage(), dayDefault(), dayPanel(), dayTabs(), estimatorInputs(), estimatorIntro(), estNote(), estPerStudent() (+15 more)

### Community 4 - "Design System: InteractUp"
Cohesion: 0.22
Nodes (8): Colour, Components, Design System: InteractUp, Do and don't, Layout, Motion, Overview, Type

### Community 5 - "wa"
Cohesion: 0.50
Nodes (4): campusWa(), committeeBenefits(), liveProjectsWa(), wa()

### Community 6 - "index.js"
Cohesion: 0.15
Nodes (34): three, citySvg(), mapXY(), buildDoors(), underHeading(), lightMat(), spillMat(), startScene() (+26 more)

### Community 7 - "ref_node_assert"
Cohesion: 0.06
Nodes (14): playwright, pages, seen, sitemap, errors, bad, url, bad (+6 more)

### Community 8 - "iconAt"
Cohesion: 0.11
Nodes (22): arrow(), byId, iconAt(), iconFor(), panelClose(), panelOpen(), sets, svg() (+14 more)

### Community 9 - "builder"
Cohesion: 0.33
Nodes (6): briefTool(), builder(), cardTool(), chapterTool(), input(), introTool()

### Community 10 - "InteractUp: The Stage"
Cohesion: 0.17
Nodes (11): Concept, Content to confirm with InteractUp, Deploy, Design decisions, Features, How it works, InteractUp: The Stage, Launching on interactup.in (+3 more)

### Community 11 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Platform, Positioning, Product, Product Principles (+3 more)

### Community 12 - "InteractUp: The Stage"
Cohesion: 0.20
Nodes (9): Accessibility and performance, Audiences served, Challenges, Concept, Design decisions, Features, InteractUp: The Stage, Scroll and 3D approach (+1 more)

### Community 13 - "Tools and AI disclosure"
Cohesion: 0.25
Nodes (7): AI, Browser APIs, Claude Code skills (instruction packs) used, Content sources, Fonts, Technologies and libraries (all open source), Tools and AI disclosure

### Community 15 - "head"
Cohesion: 0.20
Nodes (10): committeeHead(), galleryHead(), head(), immersionHead(), impactHead(), matchHead(), newsHead(), nutrientsHead() (+2 more)

### Community 17 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, cleanUrls, headers, outputDirectory, redirects, trailingSlash

### Community 19 - "main.js"
Cohesion: 0.06
Nodes (65): RFC-5545, gsap, count(), initFx(), split(), scroll, stops, initMotion() (+57 more)

### Community 23 - "link"
Cohesion: 0.12
Nodes (17): announcements(), circles(), contactLinks(), curtainCtas(), ext(), heroCtas(), heroMore(), immersionIntro() (+9 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5545`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 132 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `main.js`, `render.js`, `wa`, `iconAt`, `builder`, `head`, `main.js`, `link`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **What connects `RFC-5545` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `esc` be split into smaller, more focused modules?**
  _Cohesion score 0.0726764500349406 - nodes in this community are weakly interconnected._
- **Why does `playwright` connect `ref_node_assert` to `package.json`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06342780026990553 - nodes in this community are weakly interconnected._
- **Why does `gsap` connect `main.js` to `package.json`, `main.js`, `index.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0966183574879227 - nodes in this community are weakly interconnected._