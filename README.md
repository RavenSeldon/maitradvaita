# maitradvaita.com (name reserved for the author)

**An enduring, authored digital shrine to Ben Amuwo and the CANON: an explorable mind palace with the character of a cosmic temple.**

如實 · 道 · 愛 · 不二

> Think cosmically. Build soberly.

## Status: connected navigation scaffold; further expansion paused
Start with [the agent handoff](docs/HANDOFF.md). The latest direction is an immersive, Obsidian-inspired explorer: galaxies contain project systems, which contain linked records. The working scaffold provides a persistent explorer, open-record tabs, local system maps, a reader and typed backlinks. It preserves 13 works, seven distinct galaxy shapes, the empty Ariela art room, search, four layer controls, Still mode and an opt-in local soundtrack.

The supplied `download.svg`, galaxy photographs and [Maitrism / Rushi](https://maitrism.com/) guide the aesthetic. See `docs/DESIGN.md` for implementation history. Spatial zoom and deeper project interiors remain future work; the scaffold does not claim to complete the immersive experience.

The existing data, acceptance states and original prototype are preserved. The deeper research chambers and remaining roadmap features are still planned; this implementation does not claim to complete every roadmap phase.

```bash
npm run dev           # build and serve at http://127.0.0.1:4387
npm run build         # validate and build the portable dist/ directory
npm run preview       # serve the existing dist/ directory
```
Restart `npm run dev` after source edits, or rebuild and refresh the preview. The server binds only to localhost. For static hosting, publish the contents of `dist/`; all internal assets use relative paths, including deployment under a subdirectory. Routes use hashes and require no server rewrite rules.

```bash
npm run check          # the data contract + verification ledger
npm run check:verbose  # with every warning
npm test               # the INVARIANT, article by article
```
Requires Node 20 or later. No runtime or build dependencies. Fonts use local system serif and sans-serif stacks. No remote fonts, analytics or automatic third-party requests. Audio is served locally, begins only on user action, and persists across internal navigation; see [soundtrack provenance](docs/SOUNDTRACK.md).

## Start here
| File | What |
|---|---|
| `docs/HANDOFF.md` | **Resume here**: current scope, verification, limitations and next steps |
| `docs/CANON.md` | **The central dogma and the INVARIANT**: eight articles, each with its check |
| `docs/DECISIONS.md` | What was accepted, adapted or flagged from the v0.3 review |
| `docs/ROADMAP.md` | Phases 00–05; what Ben needs to decide now |
| `docs/SCHEMA.md` | The data contract and how to add a work, relation, track or contributor |
| `docs/LINEAGE.md` · `docs/CORRECTIONS.md` | Who proposed what; every correction, append-only |
| `docs/SUCCESSION.md` · `docs/LICENSING.md` | How it outlives its maintainer; licence decisions (all undecided) |
| `prototype/` | The 6 Dec concept study: aesthetic reference, with its defects listed |

## Layout
```
src/core/      vocab.js (the controlled vocabulary) · graph.js (view, route) · validate.js · manifests.js · load.js
src/app/       app.js · workspace.js / workspace-model.js / workspace.css · palace.css · sky.js · stellar-model.js · realms.js · soundtrack.js
src/data/      works/ · concepts.json · contributors.json · motifs.json · relations.json · sources.json
manifests/     chambers.json · music.json
scripts/       check.js
tests/         contract · invariants · manifests
public/        audio/ · fonts/ · artwork/ (supplied reference + sigil) · archive/
docs/          CANON · SCHEMA · DECISIONS · ROADMAP · LINEAGE · CORRECTIONS · SUCCESSION · LICENSING
prototype/     concept study (historical)
```

## Credits
Author: **Ben Amuwo**. AI collaborators, named as AI:
- **Baracus** (Anthropic Claude): drafted this foundation
- **Sol | Astra** (OpenAI ChatGPT): reviewed the architecture
- **Kimi** (Moonshot AI)
- **Deep** (DeepSeek)
- **Gemmi** (Google Gemini)

Specific contributions are recorded only where documented (see `docs/LINEAGE.md`).
