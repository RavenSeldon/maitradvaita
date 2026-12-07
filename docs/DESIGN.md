# Design implementation history

## Current state — 5 December 2026

The user has paused further visual expansion in favor of an Obsidian-inspired exploration scaffold and a clean agent handoff. See `HANDOFF.md` for the authoritative continuation plan. The earlier first-expression notes below are historical: the present field has seven distinct galaxy shapes, a dense cached stellar/Lorenz treatment, an empty Ariela art room, and opt-in local music. The original supplied SVG still has six realms and is preserved intact.

The new workspace separates navigation from decoration. `workspace-model.js` derives each local system and its incoming/outgoing links from the active graph view. `workspace.js` renders the explorer, open-record tabs, static SVG maps and context pane; `workspace.css` supplies the desktop panes and mobile explorer disclosure. Existing record URLs, provenance and acceptance states remain intact. Authorship stays visible as contribution context and is excluded from the semantic local map.

Project positions are illustrative, not evidence. Containment is labeled separately from documented and interpretive relations. Maps use bounded deterministic positions rather than a continuous force simulation. The current scaffold has no pan/zoom, resizable panes or editor; those are future decisions, not hidden completed features.

Browser verification covered project → child record → related method, open tabs, backlink context, the empty Ariela room and the mobile explorer at 390px with no document-width overflow. The model tests cover parent resolution, closed maps, relationship direction and layer isolation. See the handoff for remaining verification and known limits.

## First inhabitable expression (historical)

Implemented 5 December 2026 by Codex (OpenAI), responding to Ben's request to realize the cosmic mind palace using the supplied SVG and maitrism.com as inspiration. This records an implementation, not acceptance of the proposed CANON or its claims.

## Visual direction

The supplied `public/artwork/temple-reference.svg` is preserved intact. Its six realms, central 不二, near-black ground, colored satellites and gold filaments are the visual anchors. Rushi contributes the quiet cosmic scale, typographic restraint and explicit distinction between a beautiful line and evidence.

The field uses a procedurally drawn woven torus, celestial meridians, fine instrument ticks, scattered stars and six colored constellation doors. The central sanctuary, orbiting point and soft light add depth without making the records move. The symbolism is identified as symbolism. It never renders a purported semantic route through the author.

Georgia and the system sans-serif are intentional local font stacks. There are no external font requests. All visual geometry is code-native; no generated raster imagery is required.

## Navigable architecture

- Six editorial realms lead to all works. `src/app/realms.js` owns this optional curation; newly added, unassigned works automatically appear in Imagination and the complete directory.
- Work pages use the chamber manifest's spatial grammar. The existing Schrödinger's Civilization records use a three-column triad; Sīdus uses nested records with declared scope kept visible. These remain doorways into existing content, not newly completed deep research chambers.
- Every node has a stable `#/node/<id>` address. The reading index contains every visible node and relation. Search and each content surface use the same `view()` result.
- Citations, recorded source checks, AI drafting, author acceptance, scopes and interpretation caveats remain explicit. Dates retain their declared precision. Undated works are not placed on a time axis.
- External work links retain canonical destinations. Source material and claim records are not modified by this design pass.

## Accessibility and motion

Navigation uses native links and buttons, visible keyboard focus, a skip link, route focus management, a native search dialog, and Escape dismissal. The field requires no WebGL. The full reading view is independent of the decorative canvas.

At Ben's explicit request (2026-12-07), Cosmos projects a slowly rotating 3D cloud, galaxy nuclei and upright door labels; a persistent spatial star shell supplies near/far parallax across every route. The camera/projection approach is adapted from Rushi's local implementation using the existing Canvas renderer. Cosmos, sky and Planes each have a 24-fps draw ceiling and stop hidden/offscreen; Cosmos door inspection and Planes inspection pause their orbit. Other decoration uses bounded browser animation timelines. Stillness freezes motion, and OS reduced motion takes precedence. Reading copy and controls remain steady. The preference is saved locally when storage is available. Silence is the default.

The phone layout keeps all six realm doors reachable, reduces secondary labels, and moves controls into a two-row navigation dock. Short desktop screens use a more compact field to keep the lower constellations above navigation.

## Build and verification

`npm run build` runs the existing data-contract check and emits a self-contained static `dist/`. `npm test` runs the existing invariant suite. The lockfile records a dependency-free package. Build output includes plain source data, manifests and project documents for inspection.

Browser checks cover desktop and narrow phone layouts, realm and work navigation, search, reading coverage (34 nodes and 28 relations in the supplied dataset), layer filtering, keyboard dismissal and Still mode. Existing warnings about content verification and author acceptance are not silently resolved by a visual implementation.

This is a local implementation, not a published deployment. The historical prototype, proposed CANON, licenses and supplied future-dated records are preserved. Deep source ingestion, temporal navigation, route-finding UI, audio and release archiving remain future work in the existing roadmap.
