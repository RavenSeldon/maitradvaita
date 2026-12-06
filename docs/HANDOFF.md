# Agent handoff — 5 December 2026

## Latest instruction and stopping point

The user paused further aesthetic expansion and asked for a bounded retrofit: navigation should feel more like Obsidian, with each project a system in a galaxy, and an immersive experience rather than a portfolio. They explicitly asked for compute efficiency and a clean handoff for another agent. This pass implements the navigation foundation and stops there. Do not restart the design or assume an unlimited visual-polish mandate.

Account usage/quota is not visible to this agent. No reliable remaining-usage estimate can be given. The practical budget decision was to reuse the existing renderer and data, implement one bounded workspace scaffold, verify it, and leave this continuation guide. No deployment, repository initialization, source-content acceptance or new agent chat was performed.

## Run and recover

Repository: `/Users/theda/Root/maitradvaita`. Native ES modules, static HTML/CSS, Canvas 2D and SVG; Node >=20; no package dependencies. This directory has no Git repository.

```sh
cd /Users/theda/Root/maitradvaita
npm run build
npm test
npm run preview
```

Preview: `http://127.0.0.1:4387/#/systems`. `npm run dev` builds once and serves; there is no watcher. After edits, rebuild and reload the browser to avoid running previously loaded modules. The server binds localhost only. A preview server was left running on port 4387; check before starting a duplicate. An older origin on port 4174 had stale service-worker content; use 4387.

Before the workspace retrofit, `.checkpoints/pre-workspace-scaffold.tgz` was created. It contains source, scripts, manifests, docs, index and package files; it is not a complete media backup and excludes `public/` and `dist/`. Inspect or extract into a temporary directory if comparing; do not blindly overwrite subsequent work.

## Implemented navigation

- `#/` retains the cosmic entry view. Seven editorial realms lead into projects.
- `#/systems` is the project-system overview; `#/chambers` remains a compatible alias.
- `#/node/<id>` opens an existing record, its local map, and its typed context. Child records resolve to their containing project system.
- A persistent explorer groups projects by realm and exposes the selected project's direct children. An expandable explorer is used on phones.
- Open-record tabs persist for the browser session (maximum 12). Closing a selected tab selects a remaining visible record, or Systems when none remain.
- The local map includes the project's descendants and direct related neighbors. Containment is derived from existing parent fields; semantic connections come only from recorded relations. Contribution/authorship relations remain in the context pane and do not become semantic map routes.
- Incoming backlinks, outgoing links and child records retain their types. The same filtered graph view drives map, explorer, context and reader; hidden layers must never leak through navigation.
- Existing reading index, search, provenance disclosures, canonical external links, symbols and route URLs remain available.

## Files to understand first

| File | Responsibility |
| --- | --- |
| `src/app/workspace-model.js` | Pure project resolution, local graph, context and bounded layout |
| `src/app/workspace.js` | Explorer, record tabs, SVG maps, backlinks and route synchronization |
| `src/app/workspace.css` | Workspace panes and responsive layout |
| `src/app/app.js` | Existing route/render flow; calls workspace synchronization after rendering |
| `index.html` | Persistent workspace shell and existing global controls |
| `src/core/graph.js` | Authoritative graph filtering and route semantics |
| `src/app/realms.js` | Seven editorial realms; Ariela intentionally has no works |
| `src/app/sky.js`, `stellar-model.js` | Cached procedural sky and deterministic Lorenz/stellar generation |
| `src/app/soundtrack.js`, `manifests/music.json` | Native audio lifecycle and eight-track local playlist |
| `tests/workspace.test.js` | Project context, closed graph, direction and layer isolation checks |

The old `chambers()` card renderer remains in `app.js` but is no longer the overview route. Removing unused presentation code can wait until the new journey is accepted.

## Earlier work preserved

The galaxy forms are Research/spiral, Language/edge-on, Humanity/globular, Imagination/irregular, Memory/shell, Practice/ring and Ariela/pinwheel. Ariela is titled exactly **Ariela**, reserved for art of all kinds, with no fabricated artworks or graph records. The supplied SVG is preserved at `public/artwork/temple-reference.svg`; it originally depicts six realms.

The black stellar field uses cached procedural detail and a Lorenz attractor, with a bounded point budget (24,000 phone / 56,000 desktop). There is no continuous JavaScript drawing loop. Still/reduced-motion controls remain. These are artistic forms inspired by astronomical images, not scientific simulations or a claim of photographic fidelity.

Symbols have functional roles: 如實 opens record/provenance surfaces, 道 provides navigation, 愛 leads to contributor context, 無為 controls stillness, and ≡ / ∞ lead to the principles view. Existing symbol copy should remain clearly interpretive.

Eight existing M4A files were reused from `/Users/theda/Root/rushi/src/assets/audio` in the local player. No generation or external audio service is needed. One native audio element is created on user action; navigation does not restart it. Controls include play/pause, track selection, volume and progress. Playback failure is surfaced. Track/position/volume are stored locally when storage is available. See `SOUNDTRACK.md` for provenance: artist/licence metadata is incomplete, and local user-authorized reuse does not establish a public redistribution licence.

## Verification completed

- Production build succeeds and the data contract holds. The data remains 34 nodes, 28 relations and 23 sources.
- All 37 tests pass: existing contract/invariant tests plus audio, stellar model and workspace tests.
- Browser: Systems → Sīdus → E1 retained the Sīdus local system and created record tabs; E1 → Preregistration showed three correctly directed incoming methodological links.
- Browser: Ariela displayed zero works and its empty-room message; mobile explorer expanded at 390px; document scroll width matched the viewport. Desktop three-pane layout was visually inspected. No browser error logs appeared during these checks.
- Earlier in the same work, native audio playback was observed advancing while navigating rooms, with one audio element. Silence was the initial state and playback was paused after verification. The test browser's chosen track/volume may retain QA values; these are preferences, not new defaults.

The validator's 10 existing warnings and 62 AI-drafted claims awaiting author acceptance remain. Do not “fix” them by inventing dates, roles, citations, licences or acceptance. Proposed CANON text and original future-dated records were preserved.

## Known limits — do not call these finished

- The local system is a static SVG map above a reader. It is an exploration scaffold, not the finished spatial palace. No camera, zoom/pan, draggable nodes, resizable panes or editor exists.
- Project overview positions are navigational; no overview links are invented. The current layout is a staggered grid, and local nodes use an ellipse. Dense-node label collision handling remains basic (two lines plus title).
- Mobile maps scroll horizontally inside their containers. The 390px smoke check is not a full 320px/tablet/keyboard/screen-reader audit. Recent Ariela hit-target spacing and short-desktop cosmos adjustments warrant a focused follow-up across breakpoints.
- Context moves below the reader at <=1100px. Scroll position, collapsed local-map state and camera state are not preserved per tab. The explorer exposes only direct children even though the model supports deeper descendants.
- Deep research chamber content, source ingestion, temporal navigation, bookmarks/export and release archiving remain open. The existing reader still contains portfolio-like sections; its future form should follow the new exploration direction.
- No full automated browser suite or performance benchmark was added. Build/tests and the specific manual checks above are the evidence, not a claim of exhaustive verification.

## Efficient continuation plan

1. Read this handoff, `workspace-model.js`, `workspace.js` and the active graph-view contract. Run the existing checks once. Open Sīdus/E1 and Preregistration to understand the working journey before changing it.
2. Make **one** project feel inhabitable first. Use its real hierarchy and semantic neighbors for a reversible overview → project → record transition. Add modest SVG camera/pan/zoom only if it improves orientation, while retaining accessible DOM navigation and the reader.
3. Preserve the spatial context when moving among child records: selected-node focus, map bounds, history/back, tab scroll position. Provide a clear return to project and galaxy. Do not route all projects through the author as a semantic hub.
4. Give the two deep research systems genuinely distinct interior organization using existing chamber manifests. Keep the seven galaxy silhouettes and Ariela's emptiness. Add no art placeholders presented as actual work.
5. Check one complete keyboard journey and desktop/390px/320px layouts, layer isolation, Still mode and uninterrupted opt-in music. Measure rendering cost before adding WebGL, force simulation, new dependencies or continuous effects.
6. Update this handoff with concrete evidence and remaining work. Keep canonical-content acceptance and public release separate from interface implementation.

Acceptance for that next increment: a visitor can enter a project, explore its records and typed connections, return to the previous place without losing orientation, and read the same content without relying on animation or canvas. Beauty should deepen that journey while evidence remains explicit.

## Addendum — 6 December 2026 · the planes view (Baracus / Claude)

Ben asked for a multi-planar interface without doing too much, inspired by a short screen recording of an annotated 3D wireframe ("the anatomy of the mind machine", @the.poet.engineer: a token grid on a floor with labelled threads rising through stacked structure). Only its visual grammar was borrowed: a dotted floor, stacked planes, monospace labels, and threads that rise. No footage, code or assets from it are used.

- New route `#/strata` (footer: ≣ Planes). The four CANON layers become four stacked planes: record (floor), relation, interpretation, myth. Every thread climbs to the plane of its relation family's layer, runs there, and comes back down. Height encodes the kind of claim, never its truth or importance; the page says so.
- The author stands at the floor's centre and is reached only by dashed authorship threads that never leave the floor. The tests assert that no semantic thread touches the author.
- Files: `src/app/strata-model.js` (pure, deterministic placement and threads), `src/app/strata.js` (Canvas 2D, drawn on demand), styles appended to `palace.css`, a route in `app.js`, a footer link in `index.html`, and `tests/strata.test.js` (5 tests: closed threads, height rule, author isolation, one filter per layer, determinism).
- 無為: no loop at rest. One 1.1 s rise of the planes on entry, skipped in Still mode and under reduced motion. Drag (or arrow keys on the focused canvas) turns it; mouse drag also tilts. On touch, horizontal drag turns while vertical scroll still scrolls; the first tap names a record and a second opens it. The whole view is repeated in words under "The planes in words".
- Verified in headless Chrome at 1440 and 390 px wide with motion on and off: renders, no console errors. 42 of 42 tests pass and the contract holds. Not done: a real-device touch check, a screen-reader pass, and label collision handling (two floor labels can touch at some angles).
- Second pass, same day, after Ben asked that the existing beauty be preserved: the renderer now uses the palace's own language instead of a wireframe. Transparent canvas over the shared star field, deterministic star dust per plane (15,000 grains desktop, 7,000 phone, drawn only on interaction), realm-coloured clouds and flared stars for works, Georgia names with collision skipping, letterspaced plane numerals I–IV, glowing threads. The author is a gold flared star at the floor's centre. The Systems page links to the planes. The footer switch was tightened so four items fit at 390 px (labels hide below 380 px).
- Third pass: connections now follow Rushi's line grammar (src/data/edgeTypes.js in ~/Root/rushi). Quadratic Bézier arcs that crest exactly on their plane and bow away from the centre; colour and pattern by relation family (documented gold solid, shared method blue solid, analogy moonlight dashed, contrast coral dashed, original interpretation crimson dotted, motif violet dashed); each arc is named at its crest by its subtype. Rushi-style focus: selecting a star lights its whole system's threads, dims the rest and opens a card; selecting it again (or Enter) enters the record; Escape clears. Selection is deep-linkable as `#/strata/<id>` (replaceState, no history spam). Shared methods and concepts are labelled "shared across works" in neutral starlight rather than inheriting a realm.
- Pre-change snapshot: `.checkpoints/pre-planes-2026-12-06.tgz` (excludes dist and audio).
