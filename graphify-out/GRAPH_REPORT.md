# Graph Report - InteractUp  (2026-12-16)

## Corpus Check
- 62 files · ~58,398 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .webmanifest 1, .xml 1)

## Summary
- 453 nodes · 1028 edges · 24 communities (19 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `84dcf9c9`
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
- ref_node_assert
- icons.js
- builder
- InteractUp: The Stage
- Product
- InteractUp: The Stage
- Tools and AI disclosure
- PROGRESS.md
- render.js
- Walkthrough video script (about 3 minutes 45 seconds)
- vercel.json
- index-html.md
- main.js
- iconFor
- verify.sh
- Verification report, 16 Dec 2026
- link

## God Nodes (most connected - your core abstractions)
1. `esc()` - 112 edges
2. `I()` - 22 edges
3. `link()` - 19 edges
4. `isStill()` - 13 edges
5. `initBooth()` - 12 edges
6. `iconAt()` - 12 edges
7. `smooth()` - 12 edges
8. `copyText()` - 11 edges
9. `head()` - 11 edges
10. `buildMap()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `initBooth()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `render()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `meetPanel()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `startupCards()` --calls--> `iconFor()`  [EXTRACTED]
  src/render.js → src/icons.js
- `announcements()` --calls--> `iconAt()`  [EXTRACTED]
  src/render.js → src/icons.js

## Import Cycles
- None detected.

## Communities (24 total, 5 thin omitted)

### Community 0 - "esc"
Cohesion: 0.06
Nodes (35): arenaTiers(), audienceOptions(), boothIntro(), campusIntro(), categoryFilters(), chips(), cityButtons(), cityList() (+27 more)

### Community 1 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, @fontsource/dm-mono@^5.3.1, @fontsource/limelight@^5.3.1, @fontsource-variable/big-shoulders-display@^5.3.1, @fontsource-variable/fraunces@^5.3.2, @fontsource-variable/hanken-grotesk@^5.3.1, lenis@^1.3.30, lucide-static@^1.92.0 (+20 more)

### Community 2 - "main.js"
Cohesion: 0.10
Nodes (42): downloadCard(), initBooth(), begin(), drawWave(), finish(), frame(), render(), showTypedScore() (+34 more)

### Community 3 - "render.js"
Cohesion: 0.10
Nodes (22): coverage(), dayDefault(), dayPanel(), dayTabs(), estimatorInputs(), estimatorIntro(), estNote(), estPerStudent() (+14 more)

### Community 4 - "Design System: InteractUp"
Cohesion: 0.22
Nodes (8): Colour, Components, Design System: InteractUp, Do and don't, Layout, Motion, Overview, Type

### Community 5 - "iconAt"
Cohesion: 0.20
Nodes (11): iconAt(), campusWa(), collab(), committeeBenefits(), competitions(), immersionPedagogy(), immersionWorkshops(), impact() (+3 more)

### Community 6 - "index.js"
Cohesion: 0.15
Nodes (34): three, citySvg(), mapXY(), buildDoors(), underHeading(), lightMat(), spillMat(), startScene() (+26 more)

### Community 7 - "ref_node_assert"
Cohesion: 0.05
Nodes (18): devDependencies, playwright@^1.66.0, vite@^8.4.4, playwright, vite, pages, seen, sitemap (+10 more)

### Community 8 - "icons.js"
Cohesion: 0.31
Nodes (8): arrow(), byId, panelClose(), panelOpen(), sets, svg(), iconClose(), iconOpen()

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
Cohesion: 0.22
Nodes (8): Audiences served, Challenges, Concept, Design decisions, Features, InteractUp: The Stage, Scroll and 3D approach, What I'd build next

### Community 13 - "Tools and AI disclosure"
Cohesion: 0.25
Nodes (7): AI, Browser APIs, Claude Code skills (instruction packs) used, Content sources, Fonts, Technologies and libraries (all open source), Tools and AI disclosure

### Community 15 - "render.js"
Cohesion: 0.10
Nodes (26): about(), audiences(), BOUNDS, committeeHead(), contactLinks(), doorButtons(), faq(), faqJsonLd() (+18 more)

### Community 17 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, cleanUrls, headers, outputDirectory, redirects, trailingSlash

### Community 19 - "main.js"
Cohesion: 0.06
Nodes (61): RFC-5545, gsap@^3.15.1, gsap, count(), initFx(), split(), scroll, stops (+53 more)

### Community 20 - "iconFor"
Cohesion: 0.20
Nodes (10): iconFor(), campusBenefits(), circles(), expand(), ext(), navLinks(), nutrientCards(), orbit() (+2 more)

### Community 23 - "link"
Cohesion: 0.18
Nodes (12): announcements(), curtainCtas(), heroCtas(), heroMore(), immersionIntro(), kv(), ladderBullets(), launchpad() (+4 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5545`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 122 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `main.js`, `render.js`, `iconAt`, `builder`, `render.js`, `main.js`, `iconFor`, `link`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **What connects `RFC-5545` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `esc` be split into smaller, more focused modules?**
  _Cohesion score 0.06218487394957983 - nodes in this community are weakly interconnected._
- **Why does `playwright` connect `ref_node_assert` to `package.json`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08866995073891626 - nodes in this community are weakly interconnected._
- **Why does `three` connect `index.js` to `package.json`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0966183574879227 - nodes in this community are weakly interconnected._