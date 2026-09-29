# Graph Report - pushup-counter  (2026-08-07)

## Corpus Check
- 46 files · ~18,198 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 209 nodes · 364 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b447e32e`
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

## God Nodes (most connected - your core abstractions)
1. `usePoseSession()` - 11 edges
2. `SignalCalibrator` - 11 edges
3. `HomePage()` - 9 edges
4. `useStore()` - 9 edges
5. `dayKey()` - 8 edges
6. `dayTotals()` - 7 edges
7. `currentStreak()` - 7 edges
8. `Escalating streak-flame icon for the live rep counter` - 7 edges
9. `Design` - 7 edges
10. `scripts` - 6 edges

## Surprising Connections (you probably didn't know these)
- `PushupSessionPage()` --calls--> `usePoseSession()`  [EXTRACTED]
  src/pages/PushupSessionPage.jsx → src/hooks/usePoseSession.js
- `recordSet()` --calls--> `dayKey()`  [EXTRACTED]
  src/lib/store.js → src/lib/dates.js
- `HomePage()` --calls--> `getExercise()`  [EXTRACTED]
  src/pages/HomePage.jsx → src/lib/exercises.js
- `PushupSessionPage()` --calls--> `bestSet()`  [EXTRACTED]
  src/pages/PushupSessionPage.jsx → src/lib/store.js
- `HistoryPage()` --calls--> `useStore()`  [EXTRACTED]
  src/pages/HistoryPage.jsx → src/store/useStore.js

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.14
Nodes (21): Heatmap(), LEVEL_OPACITY, levelFor(), LineChart(), Card(), MetricTile(), addDays(), buildHeatmapGrid() (+13 more)

### Community 1 - "store.js"
Cohesion: 0.14
Nodes (21): formatSeconds(), usePoseSession(), vibrate(), releaseWakeLock(), requestWakeLock(), apparentShoulderWidth(), CONFIG, jointAngle() (+13 more)

### Community 2 - "main"
Cohesion: 0.12
Nodes (16): Button(), SegmentedControl(), Toggle(), CalibrationBar(), SIGNAL_LABELS, CameraStage(), CountdownPicker(), DURATIONS (+8 more)

### Community 3 - "SignalCalibrator"
Cohesion: 0.13
Nodes (18): App(), EmptyState(), ListRow(), EXERCISES, getExercise(), getSettings(), groupByDay(), load() (+10 more)

### Community 4 - "RepCounter"
Cohesion: 0.11
Nodes (17): devDependencies, vite, @vitejs/plugin-react, vitest, name, private, scripts, build (+9 more)

### Community 5 - "counter.js"
Cohesion: 0.15
Nodes (13): @fontsource/inter, @fontsource/jetbrains-mono, @mediapipe/tasks-vision, dependencies, @fontsource/inter, @fontsource/jetbrains-mono, @mediapipe/tasks-vision, react (+5 more)

### Community 6 - "handleStart"
Cohesion: 0.14
Nodes (13): Accessibility, Context, Decisions, Design, Escalating streak-flame icon for the live rep counter, Files to modify, Handoff, New component: `src/components/workout/FlameIcon.jsx` (+5 more)

### Community 7 - "BottomNav.jsx"
Cohesion: 0.22
Nodes (7): HistoryIcon(), HomeIcon(), SettingsIcon(), WorkoutIcon(), AppShell(), BottomNav(), TABS

### Community 9 - "copy-mediapipe-wasm.mjs"
Cohesion: 0.50
Nodes (3): dest, root, src

### Community 11 - "Design"
Cohesion: 0.20
Nodes (9): 1. New pure signal extractors (`src/lib/counter.js`), 2. `SignalCalibrator` generalized to N named signals, 3. Settings: new "Signal source" section, 4. `usePoseSession` wiring, Context, Decisions, Design, Multi-signal rep-counting comparison (+1 more)

### Community 12 - "Global Constraints"
Cohesion: 0.22
Nodes (8): Global Constraints, Manual Verification (real device — not a coded task), Multi-Signal Rep-Counting Comparison Implementation Plan, Task 1: Add new pure signal extractors + config thresholds to `counter.js`, Task 2: Generalize `SignalCalibrator` to N named signals with a `forcedSignal` mode, Task 3: Add `signalSource` to the settings schema, Task 4: Add the "Signal source" section to the Settings page, Task 5: Wire the forced signal through `usePoseSession` and the frame loop

## Knowledge Gaps
- **53 isolated node(s):** `name`, `private`, `type`, `version`, `dev` (+48 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SignalCalibrator` connect `SignalCalibrator` to `store.js`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `usePoseSession()` connect `store.js` to `main`, `SignalCalibrator`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Why does `useStore()` connect `main` to `app.js`, `SignalCalibrator`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `name`, `private`, `type` to the rest of the system?**
  _53 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1431451612903226 - nodes in this community are weakly interconnected._
- **Should `store.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._
- **Should `main` be split into smaller, more focused modules?**
  _Cohesion score 0.12169312169312169 - nodes in this community are weakly interconnected._