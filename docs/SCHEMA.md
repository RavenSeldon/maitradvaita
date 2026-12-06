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
| `acceptedBy` | to become CANON if drafted | `{ who, on }`. Changes status only, never verification. |
| `asOf` | yes | the date the claim was written to hold |
| `reviewedAt` | yes | the date it was last examined |

## Nodes

| Field | Notes |
|---|---|
| `kind` | `work · artifact · finding · method · concept · question · contributor · motif`. Every kind is Record layer except `motif`, which is Myth. |
| `title`, `summary` | text |
| `parent` | the containing node (an artifact or finding inside a work); containment is an implicit documentary edge |
| `canonicalUrl` | **required for works**: the source project stays sovereign |
| `scope` | **required for findings**: copied from the source, caveats included |
| `epigraph` | optional `{ text, source, locator }`; shown in the Myth layer |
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

## The graph API (`src/core/graph.js`)
- `view(g, { layers, date })` is **the** filter. Every surface uses it. It returns `{ nodes, relations, undated }`.
- `route(view, a, b)` returns the shortest semantic path, its weakest tier, the families it passes through, and `establishes: null` (a route is not a proof).
- `nodeDate(g, id)` returns a node's own date, or its earliest child's date marked `derived: true`.

## Adding things (no engine change)
- **A work:** add `src/data/works/<id>.json` and one entry in `manifests/chambers.json` (depth `landmark`). Then run `npm run check`.
- **A relation:** add it to `relations.json` with a family, subtype, note, citations (or a caveat if it is an interpretation), status and verification.
- **A track:** put the file in `public/audio/` and add one entry in `manifests/music.json` with its licence.
- **A contributor:** add an entry in `contributors.json` with a basis. Contributions follow only where a source documents them.
