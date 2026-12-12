> **11 December 2026 · direct coordination:** [BARACUS-CHOREOGRAPHY-BRIEF.md](BARACUS-CHOREOGRAPHY-BRIEF.md) was delivered to the existing Room XI chat in Claude at Ben’s request. It sets one bounded anime-choreography pass, preserves both avatar variants and the pending release gate, and records the current no-locs and credit corrections. Delivery is verified; implementation completion is not.

> **10 December 2026 · mobile + release handoff:** Ben asked for sleeker phone presentation and help for Baracus to push. Start with [MOBILE-PUSH-HANDOFF.md](MOBILE-PUSH-HANDOFF.md): current commit chain, 204 passing tests, mobile/browser evidence and the fast-forward push sequence. The new work remains local. No Claude chat was contacted. This supersedes the older status notes below.

> **9 December 2026:** use [CONTINUATION-PROMPT.md](CONTINUATION-PROMPT.md) for the reusable handoff. Current checkout includes both Codex’s after-hours encounter and Baracus’s Council/level-up/Ariela-light work. Fresh verification: **119 tests and build pass**, 76 nodes / 92 relations / 75 sources. Latest browser inspection in this chat was blocked by an automatic approval-review usage-limit failure; do not treat earlier browser results as verification of the latest UI. Preserve newer collaborator work when older instructions differ.

> **Latest continuation, 8 December 2026:** reading-place memory and Saved places are implemented; Ben then requested **Nirvana**, their “tenth expansion.” It is live locally at `#/node/motif-nirvana`, with six drafted lore lines, three reference groups and 30 attributed external doors. See the new top entry in `HANDOFF.md`. **103 unit tests and build pass; journey, atlas and Nirvana browser checks pass.** Current data: 74 nodes / 87 relations / 68 sources; 161 claims awaiting acceptance. Earlier counts below are historical. No commit or deployment was made.

# Baracus · current implementation handoff

Updated by Astra / Codex on 2026-12-07 for Ben. **The visual pass is complete; the next pass should strengthen the functional mind-palace experience.** This brief supersedes the chronological animation instructions in `HANDOFF.md`. It is not author acceptance of content or permission to publish.

## Start here

Latest bounded content addition: `#BlackDialectics` is a lore entry at `#/node/motif-black-dialectics`, linked to the existing mirror and play motifs. See the top of `HANDOFF.md` for scope and verification: build and 95 tests pass; the attempted browser check was blocked at launch by the sandbox. No interface code changed.

Read applicable `AGENTS.md`, `CANON.md`, `SCHEMA.md`, `LANGUAGE-REVIEW.md` and `PROJECT-LINKS.md`. Inspect the working tree: it contains accumulated collaborator work. Preserve it; do not reset or replace it. No commit or deployment was made in this pass.

```sh
npm test
npm run build
npm run preview
```

Preview: `http://127.0.0.1:4387/#/systems`. Check for the existing server before starting another. It serves `dist/`; rebuild and reload after source edits. The app uses native JavaScript, CSS, Canvas 2D, SVG and JSON, with no runtime package dependencies or backend.

## Visual contract

- Preserve the dark, spacious composition, ivory serif headings, quieter sans-serif controls, warm gold and distinct realm colours. Chinese/Japanese use local script-aware font stacks; keep room for Yorùbá diacritics.
- Cosmos, Systems, Planes, Reading and Tongues share one filtered record. Preserve the accepted Planes arrangement. Ariela remains an intentionally empty realm, not an invitation to invent artworks.
- Navigation uses a compact row where space allows and wraps on smaller screens or longer translations. `--dock-height` is measured, not assumed. Content and floating panels reserve that actual height.
- Real project doors show their destination and external arrow. Internal record navigation remains separate. Search uses an illuminated lens; `/` opens it outside form controls. Search results scroll within the dialog, keeping the query and close control reachable. Escape restores focus.
- Motion gives a sense of passing time. Reading text and controls stay steady. Do not infer progress, proof, influence or causality from decorative motion or constellation shapes.
- **Stillness pauses decorative motion. It does not stop navigation or music.** OS reduced motion takes precedence. Audio remains independent and opt-in.

## Ownership and lifecycle

| Area | Implementation / contract |
|---|---|
| Project symbols | `project-sigils.js`; 13 distinct, font-independent SVG navigation marks at 1.65× with a soft aura and expanded root hit area. Branches meet explicit star-points on each drawing; project roots have no enclosing badge/diamond. Rendered at project roots by `constellation.js`, including previews and local record maps. Editorial symbols, not official logos. Add an explicit mark when introducing a new project; unknown roots retain the original star. |
| Visual frame | `refinement.css`, loaded after the earlier styles; typography, dock, language cards, doors, search and small-print readability |
| Persistent depth sky | `spatial-motion.js:mountDepthSky`; created once by `app.js`, survives route/language changes; depth-dependent size, brightness and parallax |
| Cosmos orbit | `spatial-motion.js:mountCosmosOrbit` and `sky.js:createPalaceScene`; route-owned, 0.012 rad/s (~8.7-minute revolution), cached Lorenz grain and galaxy textures, upright DOM doors projected from the same geometry |
| Projection / door separation | `depth-model.js`; bounded candidate search avoids overlap and the central sanctum; future oversized labels or more realms require new fitting checks |
| Planes orbit | `strata.js`; about one revolution per three minutes, projected labels and matching hit testing; pause on pointer inspection or keyboard focus |
| Systems revolving doors | `systems-motion.js`; cancellable 1.25-second perspective arc, inert outgoing SVG copy; same-realm navigation preserves header and scroll |
| Route accents | `ambient.js`; nebula drift, halos, at most three semantic light packets, Reading emblems and Tongues star accents/meridians; dispose on route replacement |
| Finite transitions | `motion.js`; arrivals, disclosures and floating panels, cancelled on Still/reduced motion/hidden state and replacement |
| Canonical doors | `core/destinations.js` and `app/project-doors.js`; resolve only from the active graph view, preserve exact destination URLs |

Canvas loops have a 24-fps draw ceiling, pause when offscreen/hidden or in Still/reduced motion, and stop on disposal. Cosmos pauses over its links and during keyboard focus so moving targets remain usable. Its pose is retained while paused. The old flat `palace-sky` Web Animation and 14-light Cosmos overlay have been removed; do not restore them alongside the depth renderer.

Reading emits `palace-reading-render` after filtering/arrangement changes. Preserve cancellation and unobserving of detached accents. Rushi's camera/projection principles informed the Canvas adaptation; Rushi itself was not changed and its React/Three stack was not imported.

## Deep chambers (Phase 02, 7 Dec 2026)

Schrödinger's Civilization is the first deep chamber: `#/chamber/schrodingers-civilization[/record|register|tale]`. Works are groves, rooms are the records the manifest names, clearings are the records beneath them, paths are typed relations. Sīdus is the second (nested, `#/chamber/sidus`, rooms E0-A/E0-B/E1; its records are † and uncommitted until Ben reviews them). Reuse `src/app/chamber-model.js` for the next chamber: add sourced records under its artifacts, set `depth: "deep"` and `rooms` in `manifests/chambers.json`, then run `npm run check`, `npm test` and `node scripts/check-chamber-citations.mjs --chamber <work>`. Every view takes `chambers` from `data.chambers`; do not add a new surface for a chamber. All chamber records are † until Ben accepts them.

## Functional priorities

1. **One coherent journey.** Review project → child record → typed neighbour → Back. Improve orientation, per-record reading position and disclosure state before adding more surfaces. Reproduce defects and add focused regressions.
2. **Graph integrity.** Preserve layer isolation, direction, containment and typed relations. Authorship is not semantic influence. Source verification, editorial acceptance, interpretation and myth remain separate. Stored acceptance metadata is not authentication; the JSON validator is not a general hostile-input parser.
3. **Actual project integration.** Consult `PROJECT-LINKS.md`. Eight child records have portfolio-sourced destinations. Two Neurascape article slugs remain unresolved and use the project home; do not guess them. The reserved shrine URL currently parks elsewhere, so its rendered doorway stays local. Link reachability does not verify research claims.
4. **Language correctness.** English is the source. French, Mandarin, Japanese, Dutch and Yorùbá are drafts, not native-reviewed translations. Prioritise Yorùbá tones/register. Challenge the phrase-lookup MutationObserver: original-source preservation, mixed-language attributes, live updates, coverage, keyboard and screen-reader behaviour. Original research records stay in their source language.
5. **Backend only for a real workflow.** State the data flow and trust boundaries before adding persistence, ingestion or editing. Keep secrets server-side and writes explicit. Passive reading does not need tracking. Language-galaxy mechanics remain scaffolds: no scores, streaks, recording or speech service were implemented.
6. **Broader device review.** Safari/Firefox, real touch devices, screen readers and lower-end/long-session frame cost remain open. Chromium layout checks are not certification of these.

## Evidence and reproduction

Current data: **46 nodes, 69 relations, 25 sources, 534 interface phrases**. **82 unit tests pass; build succeeds.** Ten existing warnings and 115 AI-drafted claims awaiting author acceptance remain. Do not clear these by fabricating dates, citations, licences or approval.

Final sweep: seven routes at 1440/1280/768/390/320 widths; six-language dock and focus checks; search at desktop, phone and short landscape sizes. Search empty/results states, Escape and restored focus pass. No page errors in those checks. Motion, depth and atlas regression evidence is recorded in the latest `VALIDATION.md` entry.

Optional browser checks use an existing Playwright installation, not a new project dependency:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node scripts/check-visual-sweep.mjs
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node scripts/check-language-refinement.mjs
```

Also available: `check-atlas-browser.mjs`, `check-depth-browser.mjs`, `check-motion-browser.mjs`, `check-system-glide.mjs`, `check-ambient-browser.mjs`, `check-all-view-motion.mjs`, `check-strata-browser.mjs`, `check-light-browser.mjs`, `check-project-doors.mjs`, `check-i18n-browser.mjs`, and `check-lore-browser.mjs`. On this Mac the module is `/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs`.

Depth checks sample 24 orbit poses at 1440/390/320 and assert label bounds/separation, actual redraws, inspection pause and disposal. Hidden-document checks simulate visibility events; physical background-tab behaviour still deserves device review.

Recovery: `.checkpoints/pre-final-visual-sweep-2026-12-07.tgz` contains the source/scripts/docs before the final CSS polish. Earlier checkpoints preserve previous stages. Compare in a temporary folder rather than overwriting current work. `HANDOFF.md` and `LINEAGE.md` retain the history. Keep collaborator credits and original source claims intact; author acceptance, media licensing and public release are separate decisions.
