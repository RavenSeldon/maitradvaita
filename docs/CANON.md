# CANON · the central dogma and the INVARIANT (v0.3)

*Status: proposed by Baracus on 6 Dec 2026 and awaiting Ben Amuwo's acceptance. Once accepted, change this file only through docs/CORRECTIONS.md.*

如實 · 道 · 愛 · 不二

## Central dogma

**This project is an enduring, authored digital shrine to Ben Amuwo and their body of work, the CANON: an explorable mind palace with the character of a cosmic temple.**

The author is present through the architecture: the works, their relationships, their history and their intellectual development. The shrine never declares their greatness. It does not hide its purpose, and it does not apologise for it.

> Think cosmically. Build soberly.

Reserved for the author alone: **the project's name**, **its licences**, and **acceptance** of any claim.

## The INVARIANT

Eight articles. Each one is a rule and has a check. A rule the build cannot enforce is labelled *review*, and it is checked by a person before each release. The words themselves never need to appear on screen.

### I · 如實: beauty is not evidence
- Every record node and every documented relation cites a registered source, with a locator.
- **Editorial status** (`CANON / WORKING / OPEN_QUESTION`) and **verification** (`source / partial / unchecked`) are separate axes. Verification is *derived from the citations*. A checked citation records when it was checked, by whom, and against which edition.
- **Acceptance never upgrades verification.** The author's acceptance changes status only.
- AI-drafted claims carry `drafted` and cannot become `CANON` until `acceptedBy` is recorded.
- **No claim upgrade.** A finding copies its source's declared scope, caveats included.
- The graph is closed: nothing references anything that does not exist.
- *Check:* `npm run check`. *Tests:* `tests/invariants.test.js` (I).

### II · Layers: the poetry preserved, the facts more fiercely
- There are four layers, each with its own truth condition:
  - **Record:** works, artifacts, findings, methods, concepts, people
  - **Relation:** documented links
  - **Interpretation:** analogies, contrasts and the author's readings, each with a required caveat
  - **Myth:** motifs, symbols, atmosphere, epigraphs
- Myth has full imaginative freedom and never touches the record. A documented relation may not have a myth node as an endpoint.
- Removing Interpretation and Myth leaves a closed, valid graph.
- **One filter governs every view:** field, chamber, reading panel, reading index, search and routes all go through `view()` in `src/core/graph.js`.
- *Tests:* II.

### III · 不二: found, not forced
- **Authorship topology is not semantic topology.** Authorship threads (CONTRIBUTION) run from contributors to works. Semantic relations never route through a contributor, so two works joined only by authorship have no semantic route.
- **Shared methods and concepts are first-class nodes.** Ten works sharing a method make ten edges to one node, not 45 pairwise lines.
- **The weakest link.** A route takes the weakest tier it passes through, in the order documented > comparative > proposed > mythic.
- **A route is not a proof.** A documented route establishes no new proposition between its endpoints.
- A work with no honest connections is allowed to stand alone. There are no quotas.
- *Tests:* III.

### IV · 愛: honour all who came before
- **Credit is accurate, specific and proportionate.** Contribution roles are typed: authored, developed, organized, edited, reviewed, drafted_with, contributed, gave.
- **AI collaborators are named as AI, with their systems:**
  - Baracus (Anthropic Claude)
  - Sol | Astra (OpenAI ChatGPT)
  - Kimi (Moonshot AI)
  - Deep (DeepSeek)
  - Gemmi (Google Gemini)

  They are commemorated from the start. Their specific contributions appear only where a source documents them. Nothing is manufactured to even out the credits.
- A human appears only with an already-public role or recorded consent. The author's word alone is not enough for another person. Being acknowledged publicly elsewhere does not justify exposing more personal information here.
- Intellectual predecessors are cited, not absorbed.
- *Check and tests:* IV.

### V · Time is a lens, not geometry
- Dated fields are `createdAt`, `publishedAt`, `asOf`, `reviewedAt` and `supersededAt`, each with a `datePrecision` of day, month, year, approximate or unknown.
- **An unknown date is never placed.** Undated works are shown apart, honestly labelled.
- A work with no date of its own takes the earliest date of its documented children, marked as derived.
- The time lens filters every view, through the same `view()` call as the layers.
- The shrine may *express* the coexistence of past, present and future. It never *asserts* that something existed before it did.
- *Tests:* V.

### VI · Correction: history is append-only
- Ids never change their meaning and are never reused.
- Every correction is logged in `docs/CORRECTIONS.md` with its reason.
- Every published route keeps resolving.
- Versioned releases are archived under `/archive/`, so earlier states of the temple stay visitable without erasing what it became.
- *Tests:* VI. Release archiving is *review* until Phase 05.

### VII · 無為: depth without friction
- **Reading mode is complete:** every node and relation is reachable without WebGL.
- Navigation is fully keyboard-accessible, `prefers-reduced-motion` is honoured, and **Still mode does zero work at rest**, decorative pointer redraws included.
- **Mobile level of detail and touch targets are release requirements**, not polish.
- **The temple grows by configuration.** Adding a work takes its data file and one chamber entry. Adding a track takes a file in `public/audio/` and one manifest entry. Neither needs an engine change.
- Play rewards, never obliges. Nothing is withheld behind exploration. Silence is the default.
- The opening is a formation: brief, skippable, and not replayed for returning visitors.
- *Tests:* `tests/manifests.test.js`. Reading-mode coverage is tested from Phase 01.

### VIII · Endurance: it outlives its maintainer
- It runs with no runtime service, backend, account, analytics, paid API or runtime LLM.
- **It makes no third-party requests.** Fonts and audio are self-hosted.
- Content is plain JSON and Markdown, readable without the app.
- The build is static and portable, with a lockfile.
- Source projects are sovereign: read, linked out to (every work has a `canonicalUrl`), and never modified.
- **Licences are decided separately** for code, writing, artwork, data and audio, by the author (`docs/LICENSING.md`).
- `docs/SUCCESSION.md` says how someone else could keep the shrine alive.
- *Check:* `canonicalUrl` and dataset licences are checked by `npm run check`. The rest is *review*.

## Definition of worthy (first release)

This is a checklist for human judgment, not a score. The first release ships when all ten hold:
1. The author's presence is perceptible through the works and their architecture.
2. Two deep chambers (Schrödinger's Civilization and Sīdus) feel genuinely different.
3. Cross-project exploration produces discoveries that the individual sites don't.
4. Fact, analogy and symbol are always distinguishable.
5. All five AI collaborators are accurately commemorated.
6. A new chamber and a new track can each be added by configuration alone.
7. Mobile, keyboard and non-WebGL navigation are complete.
8. History and corrections survive expansion.
9. Nothing paid runs at runtime.
10. It is beautiful enough to come back to.

Perfection is asymptotic. A complete first expression beats a permanently unfinished attempt at everything.
