# Graph Report - pushup-counter  (2026-09-29)

## Corpus Check
- 46 files · ~23,880 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 228 nodes · 495 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b780204d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- store.js
- main
- SignalCalibrator
- RepCounter
- counter.js
- handleStart
- BottomNav.jsx
- SignalCalibrator
- copy-mediapipe-wasm.mjs
- Design
- Global Constraints
- SettingsPage.jsx

## God Nodes (most connected - your core abstractions)
1. `SignalCalibrator` - 13 edges
2. `useStore()` - 13 edges
3. `usePoseSession()` - 11 edges
4. `usePullupSession()` - 11 edges
5. `useSitupSession()` - 11 edges
6. `dayKey()` - 10 edges
7. `bestSet()` - 10 edges
8. `RepCounter` - 8 edges
9. `recordSet()` - 8 edges
10. `HistoryPage()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `PushupSessionPage()` --calls--> `usePoseSession()`  [EXTRACTED]
  src/pages/PushupSessionPage.jsx → src/hooks/usePoseSession.js
- `PullupSessionPage()` --calls--> `usePullupSession()`  [EXTRACTED]
  src/pages/PullupSessionPage.jsx → src/hooks/usePullupSession.js
- `SitupSessionPage()` --calls--> `useSitupSession()`  [EXTRACTED]
  src/pages/SitupSessionPage.jsx → src/hooks/useSitupSession.js
- `formatDay()` --calls--> `dayKey()`  [EXTRACTED]
  src/pages/HistoryPage.jsx → src/lib/dates.js
- `currentStreak()` --calls--> `addDays()`  [EXTRACTED]
  src/lib/store.js → src/lib/dates.js

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.15
Nodes (22): Card(), MetricTile(), dayKey(), bestDay(), clearAll(), currentStreak(), dailySeries(), dayTotals() (+14 more)

### Community 1 - "store.js"
Cohesion: 0.13
Nodes (34): formatSeconds(), usePoseSession(), vibrate(), formatSeconds(), usePullupSession(), vibrate(), formatSeconds(), useSitupSession() (+26 more)

### Community 2 - "main"
Cohesion: 0.18
Nodes (17): App(), Button(), CalibrationBar(), SIGNAL_LABELS, CameraStage(), CountdownPicker(), DURATIONS, FlameIcon (+9 more)

### Community 3 - "SignalCalibrator"
Cohesion: 0.17
Nodes (16): Heatmap(), LEVEL_OPACITY, levelFor(), LineChart(), shortDate(), EmptyState(), addDays(), buildHeatmapGrid() (+8 more)

### Community 4 - "RepCounter"
Cohesion: 0.11
Nodes (17): devDependencies, vite, @vitejs/plugin-react, vitest, name, private, scripts, build (+9 more)

### Community 5 - "counter.js"
Cohesion: 0.12
Nodes (17): @fontsource/inter, @fontsource/jetbrains-mono, @fontsource-variable/archivo, @mediapipe/tasks-vision, dependencies, @fontsource/inter, @fontsource/jetbrains-mono, @fontsource-variable/archivo (+9 more)

### Community 6 - "handleStart"
Cohesion: 0.14
Nodes (13): Accessibility, Context, Decisions, Design, Escalating streak-flame icon for the live rep counter, Files to modify, Handoff, New component: `src/components/workout/FlameIcon.jsx` (+5 more)

### Community 7 - "BottomNav.jsx"
Cohesion: 0.50
Nodes (3): AppShell(), BottomNav(), TABS

### Community 9 - "copy-mediapipe-wasm.mjs"
Cohesion: 0.50
Nodes (3): dest, root, src

### Community 11 - "Design"
Cohesion: 0.20
Nodes (9): 1. New pure signal extractors (`src/lib/counter.js`), 2. `SignalCalibrator` generalized to N named signals, 3. Settings: new "Signal source" section, 4. `usePoseSession` wiring, Context, Decisions, Design, Multi-signal rep-counting comparison (+1 more)

### Community 12 - "Global Constraints"
Cohesion: 0.22
Nodes (8): Global Constraints, Manual Verification (real device — not a coded task), Multi-Signal Rep-Counting Comparison Implementation Plan, Task 1: Add new pure signal extractors + config thresholds to `counter.js`, Task 2: Generalize `SignalCalibrator` to N named signals with a `forcedSignal` mode, Task 3: Add `signalSource` to the settings schema, Task 4: Add the "Signal source" section to the Settings page, Task 5: Wire the forced signal through `usePoseSession` and the frame loop

### Community 13 - "SettingsPage.jsx"
Cohesion: 0.21
Nodes (8): ListRow(), SegmentedControl(), Toggle(), DURATIONS, PULLUP_SIGNAL_OPTIONS, SIGNAL_OPTIONS, SIGNAL_PICKERS, SITUP_SIGNAL_OPTIONS

## Knowledge Gaps
- **57 isolated node(s):** `name`, `private`, `type`, `version`, `dev` (+52 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SignalCalibrator` connect `SignalCalibrator` to `store.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `useStore()` connect `main` to `app.js`, `SignalCalibrator`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **What connects `name`, `private`, `type` to the rest of the system?**
  _57 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `store.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13434343434343435 - nodes in this community are weakly interconnected._
- **Should `RepCounter` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Should `counter.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Should `handleStart` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._