---
name: build-chamber
description: Turn a Maitrādvaita project into a deep chamber (rooms of sourced records, paths between them, its sigil at the heart). Use when Ben asks for a chamber for a project, e.g. "build the Sīdus chamber".
---

# Build a deep chamber

The Schrödinger's Civilization chamber is the worked example. Copy its shape; do not add new machinery.

**Metaphor:** a work is a grove, its records are clearings, shared ideas are paths.

## 1. Source (read before writing)
- Read the project's own site and repos. Ask Ben for local paths if they are not in memory.
- Choose 2 to 5 room records that the work itself names. A triad has exactly 3 rooms.
- For each clearing, copy a short verbatim note and its public HTTPS edition (the URL plus the place in it).
- Never invent a date, role, quote or citation. If a date is unknown, use `datePrecision: "unknown"`.

## 2. Records (`src/data/`)
- In `works/<id>.json`, add the rooms and their clearings. Each one gets `drafted` (your name), `asOf`, and `cites[].checked`. Never add `acceptedBy`: that is Ben's mark, and drafted records show as †.
- Add the editions to `sources.json`. Put shared ideas in `concepts.json`, and AI collaborators in `contributors.json` as `as: "ai"`.
- Add links to `relations.json`. A reading or analogy is `ORIGINAL_INTERPRETATION` with a caveat. Authorship is CONTRIBUTION only, so it never becomes a path.

## 3. Manifest
In `manifests/chambers.json`, set the entry to `depth: "deep"` and give it `rooms: [{id, label, node, invitation, passages?}]`. `passages` link out to chapters on the original site, never copies of them.

The sigil comes from `src/app/project-sigils.js` and appears on its own. If the project has none, ask Astra or Ben for one; don't draw it yourself.

## Diagrams: one look everywhere
Every point-and-link diagram is drawn by the Systems renderer, so it matches the Systems page. Never hand-draw circles and paths.
- Use `constellationFigure(system, positions, {label})` from `src/app/constellation.js`.
  - `system` is `{root, nodes, edges}`. Edges are relation records; `family` picks the line, and an optional `title` sets the tooltip.
  - `positions` maps each id to `{x, y, w, eyebrow?, href?, aria?, mark?}` on the 760×450 stage, with the root low and centred at (380, 338).
- The renderer supplies the sigil, branch stems, filaments, labels, the `+N` fold mark and two-way bows. For a work's own system, use `constellationSVG`.
- Mount it with `mountConstellation(host)` for hover-lighting and the one-shot packet, and call `destroy()` on route change.
- For the backdrop, add `.system-nebula` and `canvas.system-galaxy`, then call `drawRealm` once.
- Line colours and dashes live in `atlas.css` `.constellation-edge.*`. The Planes canvas (`strata.js` `FAMILY`) mirrors them, so change both together.
- Chamber positions come from `chamberGeometry` in `chamber-model.js`. Add a grammar there; don't add a new renderer.

## 4. Check
```bash
npm run build && npm test
node scripts/check-chamber-citations.mjs   # every checked note appears in its live edition
```
- Add a test in `tests/chamber.test.js` for the new chamber's rooms.
- Run `npm run preview`, then look at `#/chamber/<id>` at 1440 and 390 widths. Check that labels don't collide, there is no horizontal overflow, and there are no page errors. Compare the map side by side with `#/systems/<id>`: they should look like one family.
- Browser scripts need `PLAYWRIGHT_MODULE=/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs`.

## 5. Land
- Add a line to `docs/VALIDATION.md`.
- Make one or two small commits on a `chamber/<id>` branch, and push only when Ben says so.
- Reply with a screenshot and the count of † records awaiting acceptance.

## Never
- A semantic route through the author.
- Looping animation.
- Imports from Rushi.
- Translation work beyond keeping i18n passing.
