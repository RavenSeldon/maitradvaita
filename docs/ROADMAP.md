# Roadmap

## Current direction — 5 December 2026

Further aesthetic expansion is paused at the user's request. The next work should deepen the Obsidian-inspired navigation scaffold into an immersive project-system experience. **Read `HANDOFF.md` before resuming.** Explorer, open-record tabs, local system maps, typed backlinks, seven distinct galaxy forms (including empty Ariela), and an opt-in local music player are implemented. Spatial camera navigation, richer project interiors and the full release review remain open. The 37-test suite passes; claim acceptance remains unchanged.

The phases below are the historical planning record; their proposed stack and earlier counts are not a mandate to replace the dependency-free implementation.

The phases come from the v0.3 review. Each has an exit condition. Foundation acceptance remains open. A first static, inhabitable visual expression has now been implemented; see `DESIGN.md`. It includes the field, six editorial realms, all work doorways, a complete reading index, search, layer controls and Still mode. It uses native ES modules and Canvas 2D rather than the proposed React/three.js stack. The original phase goals below remain the planning record; this design implementation does not mark the deep chambers or other unimplemented features complete.

## 00 · Foundation: the INVARIANT *(in progress)*
- [x] Central dogma and INVARIANT v0.3 drafted, each article with a check (`docs/CANON.md`)
- [x] Data contract, vocabulary and validator (`npm run check`)
- [x] Invariant tests: 24 pass (`npm test`)
- [x] Closed-graph fixtures: 13 works, 2 shared methods, 1 concept, 7 contributors, 28 relations
- [x] Chamber and music manifests, with tests
- [x] Corrections, lineage, decisions, schema, succession and licensing docs
- [ ] **Ben:** accept, amend or reject `docs/CANON.md`
- [ ] **Ben:** decide licences per content class (`docs/LICENSING.md`)
- [ ] **Ben:** confirm maitradvaita.com is registered, and fill in `docs/SUCCESSION.md`
- [ ] **Ben:** run `git init` and create the GitHub repository (public, for Pages)
- [ ] **Ben:** confirm unknown dates and roles: HUMA-N role, and the dates for Bookworm, Rushi, Stillpoint, Neurascape, Hatchery, Microcosmos, First Notice and Quiet Signal
- [ ] Review the 62 AI-drafted claims. Accept them in batches with `acceptedBy`.

**Exit:** valid data fixtures, passing graph checks, and layer semantics accepted by Ben.

## 01 · The first inhabitable cosmos
- Vite, React and three.js, pinned to match Rushi: vite ^8.3.5, react ^19.3.1, three ^0.187.0, @vitejs/plugin-react ^6.1.2
- Self-hosted fonts
- The Field: woven model, author presence, camera transitions, the formation opening (skippable, shown once)
- Complete reading mode generated from `view()`
- Keyboard access, reduced motion, Still mode at zero work
- Mobile level of detail for labels
- A test that reading mode covers every id

**Exit:** usable and recognisable without detailed content.

## 02 · Schrödinger's Civilization: the first deep chamber (triad) *(implemented 7 Dec 2026; awaiting Ben's review)*
- [x] Record, Register and Tale, ingested from the public site and repositories with checked citations (`#/chamber/schrodingers-civilization`)
- [x] Establish the reusable spatial primitives (`src/app/chamber-model.js`: rooms, clearings, paths, walk, geometry; rooms declared in `manifests/chambers.json`)
- [x] Systems, Reading, Planes, Tongues, lore and record pages lead into and out of the chamber
- [ ] **Ben:** accept, amend or reject the chamber's AI-drafted records (all †)

**Exit:** a complete, independently navigable chamber.

## 03 · Sīdus: the second deep chamber (nested)
- The research hierarchy from canonical records: controls, hypotheses, outcomes, rival explanations and scope

**Exit:** a second chamber with genuinely different geometry.

## 04 · Threads, memory and atmosphere
- Cross-chamber journeys, the time lens UI, contributor records, music player, bookmarks, search and archive export

**Exit:** coherent cross-project journeys, configurable without code.

## 05 · Correction and finish line
- Adversarial content review, device testing, performance, accessibility, archive of v1, deploy to GitHub Pages

**Exit:** the ten-point "definition of worthy" in `docs/CANON.md`.
