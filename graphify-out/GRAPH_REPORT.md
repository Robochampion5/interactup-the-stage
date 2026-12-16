# Graph Report - InteractUp  (2026-12-16)

## Corpus Check
- 52 files · ~57,791 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .webmanifest 1, .xml 1)

## Summary
- 434 nodes · 1006 edges · 23 communities (20 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `00b8656d`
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
- Verification report, 16 Dec 2026

## God Nodes (most connected - your core abstractions)
1. `esc()` - 112 edges
2. `I()` - 22 edges
3. `link()` - 19 edges
4. `Where each live view went` - 16 edges
5. `initBooth()` - 12 edges
6. `smooth()` - 12 edges
7. `iconAt()` - 12 edges
8. `damp()` - 11 edges
9. `head()` - 11 edges
10. `copyText()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Every outbound connection` --references--> `waLink()`  [INFERRED]
  docs/content-map.md → src/logic.js
- `Where each live view went` --references--> `launchpad()`  [INFERRED]
  docs/content-map.md → src/render.js
- `Where each live view went` --references--> `programme()`  [INFERRED]
  docs/content-map.md → src/render.js
- `Where each live view went` --references--> `announcements()`  [INFERRED]
  docs/content-map.md → src/render.js
- `Where each live view went` --references--> `nutrients()`  [INFERRED]
  docs/content-map.md → src/render.js

## Import Cycles
- None detected.

## Communities (23 total, 3 thin omitted)

### Community 0 - "esc"
Cohesion: 0.07
Nodes (30): about(), arenaTiers(), audienceOptions(), campusIntro(), categoryFilters(), chips(), cityList(), cityNote() (+22 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (34): dependencies, @fontsource/dm-mono@^5.3.1, @fontsource/limelight@^5.3.1, @fontsource-variable/big-shoulders-display@^5.3.1, @fontsource-variable/fraunces@^5.3.2, @fontsource-variable/hanken-grotesk@^5.3.1, lenis@^1.3.30, lucide-static@^1.92.0 (+26 more)

### Community 2 - "main.js"
Cohesion: 0.07
Nodes (46): downloadCard(), initBooth(), begin(), drawWave(), finish(), frame(), render(), showTypedScore() (+38 more)

### Community 3 - "render.js"
Cohesion: 0.12
Nodes (16): dayTabs(), estimatorInputs(), estimatorIntro(), estNote(), estPerStudent(), estTotal(), gameButtons(), gameDefault() (+8 more)

### Community 4 - "Design System: InteractUp"
Cohesion: 0.22
Nodes (8): Colour, Components, Design System: InteractUp, Do and don't, Layout, Motion, Overview, Type

### Community 5 - "iconAt"
Cohesion: 0.12
Nodes (22): Every outbound connection, Where each live view went, iconAt(), audiences(), campusWa(), circles(), collab(), committee() (+14 more)

### Community 6 - "index.js"
Cohesion: 0.15
Nodes (35): three, cityButtons(), citySvg(), mapXY(), buildDoors(), underHeading(), lightMat(), spillMat() (+27 more)

### Community 7 - "icons.js"
Cohesion: 0.31
Nodes (8): arrow(), byId, panelClose(), panelOpen(), sets, svg(), iconClose(), iconOpen()

### Community 8 - "link"
Cohesion: 0.13
Nodes (16): announcements(), boothHead(), boothIntro(), coverage(), curtainCtas(), dayDefault(), dayPanel(), heroCtas() (+8 more)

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
Nodes (7): AI, Browser APIs, Claude Code skills (instruction packs) used, Content sources, Fonts, Technologies and libraries (all open source), Tools and AI disclosure

### Community 14 - "The Stage: design and scroll choreography plan"
Cohesion: 0.29
Nodes (6): Act storyboard, Architecture, Critique against generic defaults, Palette (6 named values), The Stage: design and scroll choreography plan, Type

### Community 15 - "render.js"
Cohesion: 0.11
Nodes (27): BOUNDS, briefTool(), builder(), cardTool(), chapterTool(), committeeHead(), contactLinks(), faqJsonLd() (+19 more)

### Community 17 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, cleanUrls, headers, outputDirectory, redirects, trailingSlash

### Community 19 - "main.js"
Cohesion: 0.09
Nodes (43): RFC-5545, buildDoc(), initBuilders(), read(), drawCard(), initCard(), KEYS, qrModules() (+35 more)

### Community 20 - "iconFor"
Cohesion: 0.17
Nodes (12): iconFor(), campusBenefits(), expand(), immersionIntro(), kv(), ladderBullets(), launchpad(), navLinks() (+4 more)

### Community 21 - "Content map: live interactup.in → The Stage"
Cohesion: 0.40
Nodes (4): Content map: live interactup.in → The Stage, How the motion hangs on the content, Not copied, on purpose, Pages

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5545`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 110 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `main.js`, `render.js`, `iconAt`, `index.js`, `link`, `render.js`, `main.js`, `iconFor`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `Where each live view went` (e.g. with `announcements()` and `audiences()`) actually correct?**
  _`Where each live view went` has 15 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `esc` be split into smaller, more focused modules?**
  _Cohesion score 0.0735632183908046 - nodes in this community are weakly interconnected._
- **Why does `gsap` connect `fx.js` to `package.json`, `main.js`, `main.js`, `index.js`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05180388529139685 - nodes in this community are weakly interconnected._
- **Why does `initBooth()` connect `main.js` to `esc`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._