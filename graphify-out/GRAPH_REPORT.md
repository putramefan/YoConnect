# Graph Report - LOmbaa  (2026-12-09)

## Corpus Check
- Corpus is ~20,252 words - fits in a single context window. You may not need a graph.

## Summary
- 32 nodes · 34 edges · 9 communities (3 shown, 6 thin omitted)
- Extraction: 76% EXTRACTED · 24% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- HTTP backend server
- App state & modals
- Page routing & sections
- Booking modal & theming
- Soil texture asset
- YoChat messenger
- Calculator product
- Calculator product
- YoSkill section

## God Nodes (most connected - your core abstractions)
1. `render() page router` - 7 edges
2. `book() Pesan sesi booking` - 5 edges
3. `state + defaults (app data)` - 4 edges
4. `api() backend calls` - 4 edges
5. `APIHandler` - 3 edges
6. `Beranda / mobile home` - 3 edges
7. `YoStudy tutors` - 3 edges
8. `modal() dialog system` - 3 edges
9. `submitBooking()` - 3 edges
10. `booking modal .bk-* design tokens` - 3 edges

## Surprising Connections (you probably didn't know these)
- `chatSend() + ticks/quick replies` --shares_data_with--> `state + defaults (app data)`  [INFERRED]
  index.html → index.html  _Bridges community 1 → community 5_
- `book() Pesan sesi booking` --references--> `modal() dialog system`  [INFERRED]
  index.html → index.html  _Bridges community 1 → community 3_
- `YoConnect single-page app (index.html)` --references--> `render() page router`  [EXTRACTED]
  index.html → index.html  _Bridges community 1 → community 2_
- `render() page router` --references--> `YoChat messenger`  [EXTRACTED]
  index.html → index.html  _Bridges community 2 → community 5_
- `YoStudy tutors` --calls--> `book() Pesan sesi booking`  [EXTRACTED]
  index.html → index.html  _Bridges community 2 → community 3_

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Booking & payment flow** — index_study, index_book, index_bkstate, index_submitbooking, index_api [EXTRACTED 1.00]

## Communities (9 total, 6 thin omitted)

### Community 1 - "App state & modals"
Cohesion: 0.38
Nodes (7): api() backend calls, YoConnect single-page app (index.html), auth() login/register, buy() marketplace checkout, modal() dialog system, state + defaults (app data), submitBooking()

### Community 2 - "Page routing & sections"
Cohesion: 0.47
Nodes (6): YoCompetition, Beranda / mobile home, YoMarket products, nav() navigation, render() page router, YoStudy tutors

### Community 3 - "Booking modal & theming"
Cohesion: 0.50
Nodes (5): booking modal .bk-* design tokens, bkState + schedule helpers, book() Pesan sesi booking, dark theme tokens, profile card token system (.pf-card)

## Knowledge Gaps
- **8 isolated node(s):** `nav() navigation`, `YoSkill`, `YoMarket products`, `bkState + schedule helpers`, `Calculator product photo` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 13 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `book() Pesan sesi booking` connect `Booking modal & theming` to `App state & modals`, `Page routing & sections`?**
  _High betweenness centrality (0.186) - this node is a cross-community bridge._
- **What connects `nav() navigation`, `YoSkill`, `YoMarket products` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `render() page router` connect `Page routing & sections` to `App state & modals`, `YoChat messenger`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Why does `YoStudy tutors` connect `Page routing & sections` to `Booking modal & theming`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._