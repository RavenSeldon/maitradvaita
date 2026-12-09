# Data schema (contract v0.3)

All knowledge lives in `src/data/` as plain JSON, readable without the app. `npm run check` enforces this contract, and `npm test` enforces the articles of `docs/CANON.md`. Every enumerated value comes from `src/core/vocab.js`.

```
src/data/
  works/<work>.json   { "nodes": [...] }: the work node plus its artifacts and findings (parent = the work id)
  concepts.json       shared methods (kind: method) and named concepts (kind: concept)
  contributors.json   the author, AI collaborators, collectives (kind: contributor)
  motifs.json         myth-layer nodes (kind: motif)
  relations.json      every typed edge
  sources.json        the source registry; claims cite it by key
manifests/
  chambers.json       one entry per work: depth, spatial grammar, reason
  music.json          the soundtrack (opt-in, licensed, self-hosted)
```

## Claims: every node and relation is one

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | `^[a-z0-9][a-z0-9-]*$`, unique, never reused |
| `cites` | record nodes, documented relations | `[{ source, locator, checked? }]` |
| `cites[].checked` | when opened | `{ on: "YYYY-MM-DD", by, edition, note }`. The note says what the check found, verbatim where quoted. |
| `status` | yes | `CANON` · `WORKING` · `OPEN_QUESTION` (editorial standing) |
| `statusNote` | if OPEN_QUESTION | what is open |
| `verification` | yes | `source` · `partial` · `unchecked`, derived from `cites` (all, some or none checked) |
| `drafted` | if AI-drafted | who drafted it, e.g. `"baracus"` |
| `acceptedBy` | to become CANON if drafted | `{ who, on }`: a registered contributor with `as: author`, and a real calendar day. Records acceptance separately from verification; it is not an authenticated signature. |
| `asOf` | yes | the date the claim was written to hold |
| `reviewedAt` | yes | the date it was last examined |

## Nodes

| Field | Notes |
|---|---|
| `kind` | `work · artifact · finding · method · concept · question · contributor · motif`. Every kind is Record layer except `motif`, which is Myth. |
| `title`, `summary` | text |
| `parent` | the containing node (an artifact or finding inside a work); containment is an implicit documentary edge. Self-reference and ancestor cycles are rejected. |
| `canonicalUrl` | **required for works**: the source project stays sovereign |
| `scope` | **required for findings**: copied from the source, caveats included |
| `epigraph` | optional `{ text, source, locator }`; shown in the Myth layer |
| `lore` | optional, **myth nodes only**: 1 to 6 lines (at most 240 characters each) of imaginative text. Rejected on any record node. |
| `glyph` | optional, **myth nodes only**: `{ text, gloss }`, one or two characters plus what they mean, so a sign is never shown unexplained. |
| `time` | `{ datePrecision, createdAt?, publishedAt?, supersededAt? }`. Precision is `day` (YYYY-MM-DD), `month` (YYYY-MM), `year` (YYYY), `approximate` or `unknown`. With `unknown`, no dates are given. |
| `chamber` | the chamber id in `manifests/chambers.json` (works) |
| contributors | `as`: `author · human · ai · collective · predecessor`. `basis`: `{ type: public_role \| consent \| author_statement, source?, consent?: { on, how } }`. AI contributors need `system`. A human needs `public_role` or `consent`. |

## Relations

| Family | Layer | Tier | Subtypes | Caveat |
|---|---|---|---|---|
| DOCUMENTARY | relation | documented | contains, cites, documents, discusses, supersedes, names_concept → concept | – |
| METHODOLOGICAL | relation | documented | uses_method, adapts_method, implements_mechanism → method | – |
| CONTRIBUTION | relation | documented | authored, developed, organized, edited, reviewed, drafted_with, contributed, gave (from a contributor) | – |
| STRUCTURAL_ANALOGY | interpretation | comparative | comparable_pattern, cross_domain_parallel | **required** |
| CONTRAST | interpretation | comparative | disagrees_with, qualifies, counters | **required** |
| ORIGINAL_INTERPRETATION | interpretation | proposed | philosophical_reading, proposed_synthesis | **required** |
| MOTIF | myth | mythic | symbolic_echo, artistic_inspiration | – |

The rules:
- Semantic relations never touch a contributor.
- A documented relation never touches a myth node.
- There are no duplicate relations.
- Source registry keys are valid stable IDs and unique.
- Claim dates, citation check dates and acceptance dates must be real calendar days. Historical dates must also match their declared precision; unknown precision carries no date fields.

## The graph API (`src/core/graph.js`)
- `view(g, { layers, date })` is **the** filter. Every surface uses it. It returns `{ nodes, relations, undated, layers }`, with a copy of the enabled layer set. Invalid containment cycles cannot hang filtering.
- `route(view, a, b)` returns the shortest semantic path, its weakest tier, the families it passes through, and `establishes: null` (a route is not a proof). Missing endpoints return `null`. Implicit containment respects the Relation layer; semantic routes exclude contributor endpoints, including motif links. Explicit `includeContribution` opts into authorship traversal.
- `nodeDate(g, id)` returns a node's own date, or its earliest child's date marked `derived: true`.

## Deep chambers (`manifests/chambers.json`)

A chamber with `depth: "deep"` names its `rooms`: `[{ id, label, node, invitation?, passages? }]`. Each `node` is a record inside the chamber's own work; rooms never nest inside other rooms; a `triad` has exactly three. A room holds every record beneath it (its clearings). `passages: { source, locator, items: [{ title, url }] }` lists navigation into the original work (safe HTTPS, registered source); it is not a citation. The chamber view (`#/chamber/<work>[/<room>]`) is derived by `chamberModel(view, chamber)`, which respects the active layers and keeps authorship apart from paths. `node scripts/check-chamber-citations.mjs` re-reads every checked citation in a deep chamber against its live edition (network; not part of `npm test`).

## Adding things (no engine change)
- **A work:** add `src/data/works/<id>.json` and one entry in `manifests/chambers.json` (depth `landmark`). Then run `npm run check`.
- **A deep chamber:** add records beneath the work's main artifacts, set its manifest entry to `depth: "deep"` with `rooms`, then run `npm run check`, `npm test` and the citation check.
- **A relation:** add it to `relations.json` with a family, subtype, note, citations (or a caveat if it is an interpretation), status and verification.
- **A track:** put the file in `public/audio/` and add one entry in `manifests/music.json` with its licence.
- **A contributor:** add an entry in `contributors.json` with a basis. Contributions follow only where a source documents them.

## Languages (`src/i18n/`)

English is the source and the record. Other tongues are drafts until a named native speaker reviews them.

- `locales.json`: `fr`, `zh-Hans`, `ja`, `nl`, `yo`, in that order. `status` is `draft` or `reviewed`; `reviewed` requires `reviewedBy` and `reviewedOn` (YYYY-MM-DD). `drafted` names who drafted it. `review: "priority"` puts a language first in line (Yorùbá).
- `strings/*.json`: `{ "columns": ["en","fr","zh-Hans","ja","nl","yo"], "rows": [[English, …], …] }`. Keyed by the English wording. `null` or `""` means untranslated: the English shows, marked `lang="en"`. An English key containing `#` is a numeric pattern (`"# records"` → `"{0} notices"`); one containing `{0}` is a template whose captures are themselves looked up (record titles stay as they are). A capture never spans a sentence break. Translations are plain text: markup is rejected.
- `glossary.json`: `words[]` with `id`, `links` (existing node ids), and `{text, say?}` per column (`say` = pinyin or kana · rōmaji); `galaxy[]` is the unbuilt language-galaxy scaffold `{name, idea}`.
- Motif glyphs may carry `readings: { "zh-Hans"?: "…", "ja"?: "…" }`.
- Checked by `src/core/i18n-check.js` during `npm run check`; compiled into `dist/data.json` as `i18n`.
- Record titles, summaries, quotations and locators are never translated: the original works are sovereign.

## Original-project navigation

- `canonicalUrl` remains the work’s HTTPS home; artifacts and findings may also carry a confirmed specific destination.
- `canonicalSource: { source, locator }` records where a specific destination was found. The source must exist in the registry. This is navigation provenance, not a citation-check or acceptance upgrade.
- `resources: [{ title, url, source }]` lists related public resources; HTTPS URLs without credentials and registered sources are required. Duplicate resource URLs are rejected.
- `canonicalState: "reserved"` is allowed on a work only. Its address stays recorded, but its rendered doorway stays local until a deliberate publication change.
- `projectDestination(visible, id)` uses only visible nodes. A child’s confirmed address takes priority; otherwise its containing work is used. Contributors, myths, absent records and cycles do not create destinations.

## Grouped creative references (8 December 2026)

Existing `resources` may also carry `group` (non-empty text, at most 80 characters) and `note` (non-empty text, at most 600 characters). These fields describe navigation and its reading limits, not claim verification. `loreReferences(visible, id, sources)` renders them only for a motif present in the active graph view, grouped in keyboard-operable disclosures. Text is escaped, safe HTTPS URLs and registered source IDs are required, and removal of Myth removes the entire reference surface. Existing project resources continue to use their original renderer.


## Authored Encounters

A motif may carry an `encounter` object with a bounded title, kicker, introduction, voice definitions and 1–8 scenes. Each scene has a unique ID, one of the original cup/mirror/door SVG objects, bounded setting text, valid speaker lines and 2–5 choices. Choices carry unique IDs, outcome lines and a short pocketable thought. `src/core/encounters.js` validates these fields and rejects encounters on Record-layer nodes. `encounterFor` resolves only a motif in the active filtered view; state sanitation retains only defined scenes, choices and thoughts. This is original fiction, not an assessment of the reader or a change to claim acceptance.

Optional encounter consequences: a scene may carry `echoes: [{ when: "scene/choice", lines }]`, referencing a different scene’s existing choice. Each choice may carry bounded `leaves` prose. An optional `departure: { title, closing }` requires `leaves` on every choice. The departure appears only after every scene has a valid selection; consequences are derived from sanitized selections rather than saved text.
