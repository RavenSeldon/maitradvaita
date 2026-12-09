> **Latest bounded review: final visual sweep, 2026-12-07 (entry at end).** Earlier implementation and motion descriptions are historical. For the current continuation contract, read [CLAUDE-HANDOFF.md](CLAUDE-HANDOFF.md).

# Implementation validation · 2026-12-06

Scope: local implementation review by Astra / Codex, following Ben's request to validate the machinery beneath the Systems and Reading interface and make connections feel like propagating light. This is a bounded engineering audit, not independent verification of the underlying research or a comprehensive security audit.

## What runs

The palace is static HTML, CSS, native JavaScript modules and JSON, with SVG constellations and a Canvas Planes renderer. Building checks the data contract and copies a self-contained site to `dist/`. There are no runtime package dependencies, live research service, database, authenticated editorial workflow or signed approvals. The displayed verification ledger reflects the stored citation-check metadata.

## Connection light

Systems and record constellations now have a softly coloured halo, a fine luminous core, and brief travelling light packets. Entry and a newly focused or hovered node trigger a finite passage along the relevant edges. Small preview constellations stay static. There is no perpetual connection animation loop.

The Web Animations API drives the packets. A controller cancels active animations on selection changes, Still mode, reduced-motion changes and unmount, and removes listeners on teardown. Settled graphs have no active packet animations. Static glow remains readable in Still mode. The accepted Planes geometry and Reading structure remain intact.

## Defects reproduced and corrected

| Reproduction | Correction |
|---|---|
| A record containing itself through a child passed validation and could hang the ancestor walk | Reject containment cycles; guard the graph filter against revisiting ancestors |
| Two sources could share a key and silently change citation lookup | Enforce unique, stable source keys |
| An AI contributor could be named as the accepting author | Require a registered author and a valid acceptance date; render the author and date correctly |
| Impossible dates such as `2026-99-99` passed shape-only checks | Validate actual calendar dates, leap days and declared historical precision |
| Routing restored implicit containment with Relation hidden | Carry enabled layers into the view and honor them during traversal |
| Missing route endpoints could produce a trivial route | Require both endpoints to exist in the filtered view |
| Motif links could connect through a contributor despite the topology contract | Reject non-contribution links touching contributors; default semantic routing also excludes them |

These checks enforce metadata consistency. A person editing the JSON can still change its contents; recording `acceptedBy` is not proof of identity or consent. No acceptance, claim, source date or licence was invented during this work.

## Evidence

- `npm test`: **59 passed, 0 failed**. Seven new regression tests exercise malformed inputs and hidden-layer routing, in addition to the existing contract, graph, audio, Planes and atlas checks.
- `npm run build`: passes; **34 nodes, 28 relations, 23 sources**.
- `scripts/check-light-browser.mjs`: Chromium confirms changing dash offsets, finite completion, replay on keyboard focus, immediate Still cancellation, navigation cleanup, reduced-motion suppression, no page errors and no third-party requests during this local motion check.
- `scripts/check-atlas-browser.mjs`: Systems navigation, keyboard focus, typed paths, empty states and layer isolation; Reading completeness, realm/index parity, search, kind filters, ancestor context and jump navigation; widths **1440, 768, 390 and 320**; opt-in audio continuity and no page errors.
- `scripts/check-strata-browser.mjs`: Planes keyboard navigation, project focus, directed threads, camera return, layer isolation, idle rendering, the same four widths, audio continuity and active-entrance cancellation by Still.

Browser scripts are optional and use an existing Playwright installation through `PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs`, with the preview server running. They add no project dependency. `PALACE_URL` can override the default localhost preview.

## Still to validate

- **Content evidence:** 45 claims are labelled source-checked by existing metadata, 17 remain unchecked, and all 62 AI-drafted claims await author acceptance. This session did not independently reopen and verify those sources, their scopes, or external URL freshness. Nine works remain undated; these plus the unchecked ledger produce the existing 10 warnings.
- **Publication rights:** the decisions documented in `LICENSING.md` and `SOUNDTRACK.md` remain open. Local playback is not a new redistribution grant.
- **Broader use:** actual-device touch, a screen-reader pass, Safari/Firefox, low-end-device performance and the eventual deployment configuration remain untested by this Chromium suite.
- **Input boundaries:** this is a checker for authored project JSON, not a complete hostile-input schema parser or authenticated publishing service.

Recovery snapshot: `.checkpoints/pre-light-audit-2026-12-06.tgz`. No deployment or content acceptance was performed.

## Addendum · upper planes (readings and lore) · 2026-12-06 (Baracus / Claude)

- `npm test`: **66 passed, 0 failed** (seven new in `tests/lore.test.js`: lore/glyph confined to myth and shape-checked; every motif drafted, unaccepted and never CANON; every reading caveated; registers derived from layer alone, unaffected by verification or acceptance; lore panel, wander and record echoes honour all 16 layer combinations; deterministic wander cycle; motifs placed apart on the myth plane, deterministic, and finite when they have no echo; chip helpers escape hostile text).
- `npm run build`: passes; **45 nodes, 67 relations, 24 sources**; 10 warnings unchanged; 112 AI-drafted claims awaiting acceptance (62 before, plus 50 drafted here).
- Browser (headless Chromium 1248 via a scratch `playwright-core@1.64.0`, not a project dependency): `check-lore-browser.mjs` (new), `check-strata-browser.mjs`, `check-atlas-browser.mjs` and `check-light-browser.mjs` all pass. The new script covers lore/readings rendering, keyboard wander order, a finite echo pulse that rests afterwards, Still cancelling a pulse in flight and starting none, Myth and Interpretation filters removing lore, wander, options and readings, registers on record pages and relation cards, reading search by a lore character, no overflow at 768/390/320, no page errors and no third-party requests.
- Not established: whether Ben accepts any of the lore or readings; real-device touch, screen readers, Safari/Firefox. Passing tests check structure and labelling, not the truth of any reading.

## Addendum · six tongues · 2026-12-06 (Baracus / Claude)

- `npm test`: **75 passed, 0 failed** (nine new in `tests/i18n.test.js`: the translation contract; every language a draft, Yorùbá first for review, a false "reviewed" rejected; markup, placeholder mismatches, duplicates and dangling glossary links rejected; lookup order (exact, number pattern, template, decoration, " · " segments, sentences, with no space between Japanese sentences); a template cannot swallow a following sentence; every motif title and lore line translated in all five tongues; glossary complete and linked to real records, Tongues page escaping hostile text; deterministic word of the day; N’aie pas peur is myth and counted-not-endorsed).
- `npm run build`: passes; 46 nodes, 69 relations, 25 sources; languages line reports English (source) + five drafts.
- Browser: new `scripts/check-i18n-browser.mjs` passes 3 runs in a row: English untouched by default; `?lang=` arrives, persists across routes, shows the draft note; lore translates while record titles stay original and marked English; glosses lens shows the English under phrases; reach lens peeks on pointer and keyboard focus and closes on Escape; Tongues page shows all 24 words and 6 unbuilt galaxy ideas; Yorùbá names its review priority; Read in English restores the page; fr, ja, yo, nl, zh-Hans × 5 routes have no overflow at 390 and 320; no page errors or third-party requests. The strata, atlas, light and lore scripts still pass.
- Not established: whether any translation is right. All five are machine-drafted; none has had a native reviewer. Screen readers with `lang` switching, Safari/Firefox and real devices are untested.

## Addendum · language refinement · 2026-12-06 (Astra / Codex)

76 unit tests pass; build, i18n, atlas and Planes browser checks pass. The new language-refinement browser check covers six keyboard language choices, retained focus, responsive dock controls at five widths, phone glossary pairing and tooltip cleanup. Reproductions, visual changes and limits are recorded in [LANGUAGE-REVIEW.md](LANGUAGE-REVIEW.md). No language or source claim was certified.

## Addendum · project destinations and final motion · 2026-12-06

80 unit tests pass, including four destination tests: coverage/reserved home, exact child routing, filtered-view and myth isolation/cycle safety, unsafe URLs and unknown-source rejection. Build passes. Project-doors, motion, light, atlas, strata, i18n and language-refinement Chromium scripts pass. The new motion check observes finite completion, route replacement cancellation, immediate Still suppression (including pseudo-elements), OS reduced-motion precedence and audio continuing independently.

The public URL review is recorded in [PROJECT-LINKS.md](PROJECT-LINKS.md); reachability and target identity were checked, not research validity. Search Escape was made deterministic after the new test reproduced a populated native search input consuming the key. Source acceptance, native translation review and non-Chromium/device checks remain open.

## Addendum · spatial Systems transitions · 2026-12-07

80 unit tests and the build pass. New Chromium check `check-system-glide.mjs` passes: side-preview-to-centre movement, inert outgoing copy, stable scroll/header, keyboard focus, browser Back, rapid route replacement, immediate Still/reduced-motion cancellation, resize cancellation, phone layout and route cleanup. Atlas navigation regression also passes. Desktop mid-transition and phone settled screenshots were inspected. These are finite presentation effects; no graph, source, translation or claim state changed. Real-device and non-Chromium motion remain unverified.

## Addendum · ambient motion · 2026-12-07

80 unit tests and build pass. `check-system-glide.mjs`, `check-strata-browser.mjs`, `check-motion-browser.mjs`, `check-light-browser.mjs`, `check-atlas-browser.mjs` and new `check-ambient-browser.mjs` pass in Chromium. The latter verifies perspective keyframes, moving galaxies, bounded repeating packets, real Planes redraw/rotation after entry, pause for pointer and keyboard inspection, manual camera controls, Still/resume, reduced-motion precedence and restoration, offscreen pause, simulated document hiding, route disposal and phone overflow with motion enabled. Systems mid-transition and Planes screenshots were inspected. Planes reduced-motion camera restoration, layer isolation and four responsive widths remain covered by the existing check. Real background-tab behaviour, Safari/Firefox, real devices and sustained low-end performance remain unverified.

### Every-view continuation

80 unit tests/build pass. `check-all-view-motion.mjs`, `check-ambient-browser.mjs` and `check-language-refinement.mjs` pass. The new check observes one persistent sky timeline through all five modes plus record/about routes and a language change; flowing Cosmos lights with unchanged door bounds; stable Reading headings and language button bounds; cancellation of removed Reading emblems during filter/index changes; offscreen pause; Still/reduced-motion suppression; and 390/320 widths with motion enabled. Cosmos and Tongues screenshots were inspected. Existing device/browser limitations above still apply.

### Spatial Cosmos and sky

82 unit tests/build pass. Two new model checks cover finite full-turn perspective and stronger parallax for nearer stars. `check-depth-browser.mjs` passes: actual Cosmos/sky redraws, doorway hover and keyboard pause, record navigation/disposal, Still, OS reduced motion, simulated hiding, and all 24 fifteen-degree orbit poses at 1440/390/320 without overlapping/out-of-bounds doors. The wider-angle audit reproduced a 390px packing failure at 225 degrees; bounded backtracking fixed it. Desktop and phone orbit screenshots were inspected. `check-all-view-motion.mjs` now observes Canvas motion and preserves Reading/Tongues checks. This replaces its earlier assertion that Cosmos targets never move: targets now follow the scene and pause for inspection. Real-device battery/frame cost, prolonged sessions and non-Chromium behaviour remain unverified.


## Final visual sweep · 2026-12-07

Scope: presentation and handoff cleanup after Ben approved the atmosphere and motion. Runtime changes are confined to `src/app/refinement.css`: an adaptive one-row desktop dock, readable archive provenance and map legends, 44px record-tab close targets, restrained scrollbars, and a search dialog whose results scroll independently of its heading/query/close control. Search text is 16px; the dialog adapts to short landscape windows. No content, language dictionaries, graph semantics, backend or motion controllers changed.

Inspected desktop and phone renderings of the main modes, the record workspace, philosophy page and search. Added `scripts/check-visual-sweep.mjs` for seven routes at 1440/1280/768/390/320 widths, page overflow and control bounds, the compact English desktop dock, and search at 1280×720, 390×844, 320×480 and 844×390. It exercises long results, empty and matching queries, Escape and restored focus. Passed with no page errors.

Also passed this turn:

- `npm test`: 82 tests; `npm run build`: data contract holds, 10 existing warnings, 115 drafted claims awaiting acceptance.
- `check-language-refinement.mjs`: all six languages across five widths, keyboard selection and preserved focus, measured dock clearance, paired phone glossary and tooltip cleanup.
- `check-depth-browser.mjs`: complete-orbit label fitting at 24 poses for desktop/390/320, actual sky/orbit redraws, pointer/keyboard pause, disposal, Still/reduced motion and simulated visibility changes.
- `check-motion-browser.mjs`: finite transitions, search/panel arrival, Still cancellation including pseudo-elements, cleanup, reduced-motion precedence and audio continuity.
- `check-atlas-browser.mjs`: Systems navigation/layer isolation, Reading coverage and filtering, Back, empty states, responsive layouts and audio continuity.

Screenshots from this run: `/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/palace-final-sweep-EWaet3/` (temporary local review evidence). Browser checks use Chromium; real-device touch, Safari/Firefox, screen readers and sustained low-end performance remain unverified. Native-language review is still outstanding.

`CLAUDE-HANDOFF.md` is now a consolidated current-state brief, replacing contradictory chronological addenda. `HANDOFF.md` points to it while retaining history. Recovery before this pass: `.checkpoints/pre-final-visual-sweep-2026-12-07.tgz`. No commit or deployment.

## First deep chamber · Schrödinger's Civilization · 2026-12-07

Scope: Baracus (Claude) implemented roadmap Phase 02 at Ben's request: stop adding surfaces; make one grove fully alive and weave the existing views through it. Not author acceptance; every new record is † and awaits Ben.

- **Sources.** Records were drawn from the live site (`benamuwo.me/schrodingers_civ/`: Atlas and Audit derived reading editions, explorer, Tale index and Prologue) and the public repositories (`RavenSeldon/schrodingers_civ` at `a21ef70`, `RavenSeldon/SchroCivWeb`). Local clones matched `origin/main`. `node scripts/check-chamber-citations.mjs` re-read all 37 checked citations in the grove against their live editions: 37/37 verbatim after correcting one earlier note (CORRECTIONS 15).
- **Data.** +16 nodes (artifacts, findings with declared scope, two open questions, the Reality before myth law, one concept, one method, the Workers' Federation as credited AI colleagues), +8 relations (one an AI-proposed interpretation with caveat), +6 sources. No date was invented: September 2026 comes from the papers; the frozen package's 2026-09-11 from its README; the founding law's date is `unknown`.
- **Primitives.** `chamber-model.js` (rooms, clearings, paths, walk, geometry) and `chamber.js` (static page, map, record trail). Rooms come from the manifest; `manifests.js` validates them. No animation loops; the map is static SVG.
- **Weaving.** Systems (door + room links), Reading (chamber link on the work), Planes (Walk the chamber · room), Tongues (three words linked into rooms), lore pages (Walk into the grove it echoes), record pages (room trail with previous/next/return), explorer, realm page.
- **Fixed in passing.** Record pages two levels deep showed the fallback realm (Imagination) instead of their work's realm.
- **Evidence.** `npm test`: 93 pass (11 new in `tests/chamber.test.js`). Build succeeds. Playwright sweep of chamber, room, record, Planes, Reading, Tongues, lore and realm routes at 1440/390/320: no page errors, no horizontal overflow. Existing browser scripts were re-run (see below). Safari/Firefox, touch devices and screen readers remain unreviewed.
- **Older browser scripts, re-run after the change:** project doors, lore, i18n, atlas (Systems/Reading), system glide and strata all PASS with no page errors.

## 2026-12-07 · One diagram language
The chamber map now uses the Systems renderer (`constellationFigure`): the sigil as root, branch stems, filaments, hover-lighting and the one-shot packet. Planes uses the same family colours and dashes as Systems. 93 tests and 6 browser checks pass. Chamber routes have no overflow at 1440, 768, 390 or 320 px, and there are no page errors.

## 2026-12-07 · Chamber themes
Schrödinger's Civilization takes its site's lavender accent (`#d0bce9`), panel and hairline tones, its accent full stop and its chapter rule. These come from SchroCivWeb `src/styles.css` at commit 32179cf. The accent's contrast is 11.4:1 on the palace night and 10.4:1 on its panel. Edges, registers and type are unchanged. The manifest refuses an uncited theme, an illegible accent, or font keys. 94 tests pass.

## 2026-12-07 · Room to breathe
Ben made this a binding vow: every map gives its labels space. The shared stage is now 760×520, and rows are sized to their labels. Branches pass behind labels through a soft knockout. A new test measures all 44 local maps: no labels crowd each other, no label sits on another star, and nothing leaves the stage. 95 tests and 6 browser checks pass. Systems, workspace and chamber maps were checked at 1440, 390 and 320 px.

## 2026-12-07 · Cosmic navigation
The header, bottom dock, tabs and explorer now share the constellations' language: fading filaments instead of ruled lines, a glass orbit for the five views, view glyphs drawn like small constellations, and one star under the current view. Motion is limited to hover and focus. Touch targets stay at 44 px. 95 tests pass, and 14 browser checks pass at widths from 1440 down to 320 px, including dock clearance and language widths.

## 2026-12-07 · The Sīdus chamber
Sīdus is the second deep chamber, nested, at `#/chamber/sidus`: three rooms (E0-A, E0-B, E1) holding 10 new clearings, each room with an artifact, a finding with its declared scope and at least one open question. Four documented paths join the rooms: E0-B and E1 cite the earlier records on Zenodo, and E0-B names E1 as its next step. The theme borrows Sīdus's gold (#c9a451, 8.4:1 on the night) and its hairline. Every checked note was matched verbatim against its live edition in a browser (sidus.quest/research, /research/e0-b/, /research/e1/ and three Zenodo records); `check-chamber-citations.mjs` could not reach the network from the device shell, so it should be rerun once. 96 tests pass. Chamber checked at 1440, 390 and 320 px: no page errors, no overflow, no label collisions. All new records are † until Ben accepts them.

## 2026-12-08 · Reading continuity

Before Nirvana, 100 unit tests and the build passed. The journey browser check exercised keyboard save, a typed-neighbour trip and Back, source/map disclosures, exact scroll return and reload, Read from the start, chamber return, layer isolation, save removal/clear, storage denial and language switching. New controls fit at 1440/390/320. The atlas check passed at 1440/768/390/320 with uninterrupted opt-in audio. Its expected Sīdus SVG count was stale after the pre-existing deep-chamber folding change; it now expects the folded constellation and separately checks every node in the textual map. Screenshots: `/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/maitradvaita-journey-coazKK` and `maitradvaita-atlas-g6H8bK` in the same temporary parent.

## 2026-12-08 · Nirvana and reference checks

103 unit tests pass and the build succeeds: 74 nodes, 87 relations, 68 sources, 551 phrases. The ten pre-existing warnings remain; 161 drafted claims await acceptance. New tests cover all 16 layer combinations, safe/escaped reference rendering, and bounded resource text metadata. The new Nirvana browser check passes for 30 doors, three disclosures, keyboard operation, saved-place return, hidden myth, six languages, search and 1440/390/320 widths, with no page errors or unexpected network requests. Desktop and narrow screenshots were visually inspected at `/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/maitradvaita-nirvana-C0X7Us`. Browser screenshots can include the existing sticky dock/tab overlays; these are not exported art assets.

Reference check limits are stored in `sources.json` and the handoff. VIZ’s latest listing was 1201 (6 Dec), checked 8 Dec 2026; the chapter itself was unavailable. Fandom sources could not be opened. Wikipedia and BDK descriptions are secondary/reference reading, not verification of spiritual claims or a complete review of primary literature. No translations were promoted to native-reviewed.


## 2026-12-09 · Current Checkout And After-Hours Limits

Fresh check after discovering newer collaborator commits: **119 unit tests pass; production build succeeds; git diff --check is clean**. Graph: 76 nodes / 92 relations / 75 sources; 578 interface phrases; ten existing warnings and 168 unaccepted claims.

The after-hours module’s five new unit tests cover all nine authored outcomes, all 16 layer combinations, stale state sanitization, invalid encounter data and escaped source-language rendering. These do not prove browser event wiring, visual fit, focus behaviour or persistence across real navigation. Automatic browser approval review rejected the localhost inspection because of a usage-limit/review failure. The attempted inspection did not execute, and no bypass was attempted. The earlier 103-test Nirvana browser evidence must not be used as a pass for this revision.

Documentation now identifies the current Council and Ariela-light code as newer than the old empty-room descriptions. No sibling implementation was replaced to satisfy stale prose.

9 December 2026, night-desk consequence pass: 123/123 tests and build pass; all 27 combinations checked, with replacement/reset, invalid references and layer-aware Council arrival. Current browser verification remains blocked as described above; no visual or interaction pass claimed for this increment.

## 2026-12-09 · Portal And Full-Dark Sky

127 unit tests and production build pass (77 nodes, 96 relations, 76 sources, 587 phrases). Ten existing warnings and 173 unaccepted AI-drafted claims remain. No claims were accepted by this design work.

`check-portal-browser.mjs` passes in Chromium: 1440×1000, 1280×720, 768×1024, 390×844, 320×667; no horizontal overflow; top of the scrollable dialog remains reachable; four destinations and return preference; street/turn-back; keyboard trap including links; inert underlying content; Escape and route changes during crossing; reduced-motion completion; denied storage; no autoplay, remote requests or page errors. Stars redraw at the entrance, the body is black without background imagery, and hiding Myth does not hide decorative stars. Screenshots inspected at `/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/palace-portal-wIbEvd`.

The interior visual sweep passes seven routes at five widths and search/focus checks. The depth test passes orbit separation/bounds, inspection pause, route cleanup, Stillness, OS reduced motion and simulated hidden state. WebKit smoke at 390×844 passes portal rendering, reduced-motion crossing and Council navigation with no overflow/errors; screenshot `/tmp/portal-webkit.png`. These are automated desktop-engine checks, not real iOS/Android or assistive-technology certification.
