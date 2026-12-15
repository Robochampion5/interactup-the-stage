# Graph Report - src  (2026-12-16)

## Corpus Check
- 16 files · ~10,984 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 135 nodes · 334 edges · 10 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6840ffe6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- render.js
- ui.js
- logic.test.js
- util.js
- link
- map.js
- index.js
- smooth
- stage.js
- scroll.js

## God Nodes (most connected - your core abstractions)
1. `esc()` - 36 edges
2. `initBooth()` - 12 edges
3. `buildMap()` - 11 edges
4. `damp()` - 11 edges
5. `buildStage()` - 10 edges
6. `range()` - 10 edges
7. `smooth()` - 10 edges
8. `buildDoors()` - 9 edges
9. `startScene()` - 9 edges
10. `scoreTalk()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `initBooth()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `initBooth()` --calls--> `set()`  [EXTRACTED]
  src/booth.js → src/state.js
- `render()` --calls--> `esc()`  [EXTRACTED]
  src/booth.js → src/render.js
- `ctaLink()` --calls--> `esc()`  [EXTRACTED]
  src/ui.js → src/render.js
- `initCities()` --calls--> `esc()`  [EXTRACTED]
  src/ui.js → src/render.js

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "render.js"
Cohesion: 0.12
Nodes (28): actBar(), audienceOptions(), benefitChecks(), BOUNDS, briefCityOptions, budgetOptions(), campusCityOptions, campusSizeOptions() (+20 more)

### Community 1 - "ui.js"
Cohesion: 0.12
Nodes (22): campusRequest(), partnerBrief(), recommend(), acts, scroll, paths(), pathsDefault(), bus (+14 more)

### Community 2 - "logic.test.js"
Cohesion: 0.16
Nodes (16): initBooth(), begin(), drawWave(), finish(), frame(), render(), showTypedScore(), startRecognition() (+8 more)

### Community 3 - "util.js"
Cohesion: 0.47
Nodes (7): buildDoors(), lightMat(), spillMat(), placeLabels(), range(), toScreen(), v

### Community 4 - "link"
Cohesion: 0.29
Nodes (8): announcements(), closeCta(), contactLinks(), ext(), isConfirmed(), jsonLd(), link(), navCta()

### Community 5 - "map.js"
Cohesion: 0.43
Nodes (7): citySvg(), mapXY(), additive(), arc(), buildMap(), toWorld(), glowTexture()

### Community 6 - "index.js"
Cohesion: 0.48
Nodes (3): startScene(), buildLadder(), C

### Community 7 - "smooth"
Cohesion: 0.48
Nodes (6): createRig(), key(), K, TAN_HALF_FOV, clamp(), smooth()

### Community 8 - "stage.js"
Cohesion: 0.57
Nodes (6): buildStage(), coneMaterial(), grilleMap(), planks(), canvasTexture(), damp()

### Community 9 - "scroll.js"
Cohesion: 0.40
Nodes (3): scrollToTarget(), startScroll(), wireAnchors()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `render.js` to `ui.js`, `logic.test.js`, `link`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Should `render.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11612903225806452 - nodes in this community are weakly interconnected._
- **Why does `initBooth()` connect `logic.test.js` to `render.js`, `ui.js`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `ui.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._
- **Why does `smooth()` connect `smooth` to `stage.js`, `util.js`, `map.js`, `index.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._