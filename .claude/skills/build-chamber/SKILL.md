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

### Room to breathe (Ben's binding vow)
Every diagram and structure in the palace gives its labels space, so they never compete with the art.
- The stage is `STAGE` (760×520). The spacing rules are `ROOM` in `atlas-model.js` (row ≥ 84, root at y 404) and `BREATH` in `constellation.js` (labels 14 apart, 16 clear of other stars, branches knocked out 4 around each label).
- Rows hold only as many stars as their labels allow. The layout prefers ~16-character labels and adds a row before it squeezes one. A word longer than its room is clipped with "…".
- Branches pass *behind* labels through a soft mask (a cartographer's halo). Never shorten a branch or hide a label to make room.
- New positions (chamber grammars, new maps) must pass the test in `tests/atlas.test.js` ("every constellation lets its labels breathe"). If a map can't pass, fold it (`foldSystem`) or give it more rows; never loosen `BREATH`.
- For any new diagram that isn't a constellation, follow the same rule: measure label boxes and keep them apart, and look at it at 1440, 390 and 320 widths before calling it done.

## Theme: the work's own look, layered on
Ben links the project's site. The chamber borrows a few of its tokens; it never replaces the palace look or the Systems renderer.
1. **Extract.** Read the site's CSS: the `:root` variables, headings, eyebrows, quotes and rules. A local repo is quickest; otherwise fetch the page. Note the palette (background, ink, accent), the type, one or two signature motifs, and the mood in a sentence.
2. **Carry or translate.**
   - Carry the accent colour, the panel and hairline tones, and at most two motifs.
   - Translate the fonts into the palace type, since chamber themes don't load fonts. Translate backgrounds into the palace night.
   - Never recolour the line grammar (edges), the register chips, or † and standing marks: meaning stays palace-wide.
3. **Scope as tokens.** In `manifests/chambers.json`, add `theme: {source, locator, accent, panel?, line?, motifs?, note}`.
   - `source` is a registered source for the site or repo. `locator` names the file, selectors and commit.
   - Motifs available now: `title-dot` (an accent full stop after the h1) and `chapter-rule` (an 80px accent hairline). Add a new motif to `THEME_MOTIFS` in `manifests.js` and to `chamber.css` only when a site needs one.
   - The page sets `--chamber-accent/panel/line` on `.chamber-deep.is-themed`. CSS reads them with palace fallbacks, so an unthemed chamber is unchanged.
4. **Check.**
   - `npm run check` refuses an accent below 4.5:1 on the palace night (`#08090d`) or on its own panel, a panel that isn't a night tone, unknown keys (such as fonts), and an uncited theme.
   - Look at 1440 and 390 widths. The work should be recognisable; the palace should still be home.
   - Decorative motifs are `aria-hidden` or CSS-only, so they never enter the title or what screen readers read.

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
