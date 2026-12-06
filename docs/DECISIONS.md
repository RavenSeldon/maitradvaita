# Decisions: response to the v0.3 architectural review (6 Dec 2026)

The v0.3 review was drafted by Sol | Astra (ChatGPT) and brought by Ben. Its own instruction was "take it with a grain of salt but with good faith". Every point below is marked **accepted**, **adapted** or **flagged**, with the reason. Ben has the final word on each.

## Accepted
| Point | Where it lives now |
|---|---|
| The central dogma is an explicitly authored shrine, with no apology and no declarations of greatness | `docs/CANON.md` |
| Four scales: Field → Chamber → Relic → Thread | `docs/ROADMAP.md` (Phases 01–04) |
| **Woven, not centralised.** Authorship threads are separate from semantic threads, and nothing routes through the author | CANON III; validator; test "semantic routes never pass through the author" |
| Authorship roles are typed, not identical | `CONTRIBUTION` subtypes; HUMA-N's role is an OPEN_QUESTION, not guessed |
| Shared methods and concepts are nodes, not pairwise lines | CANON III; validator; data (`method-preregistration`, `concept-maitradvaita`) |
| **Rushi–Neurascape was mislabelled "Documentary"** | Corrected: both now point to the concept node through `names_concept` |
| A route is not a proof | `route()` always returns `establishes: null`, and this is tested |
| Time is a lens, with `createdAt / publishedAt / asOf / reviewedAt / supersededAt / datePrecision` | CANON V; validator; the time-lens test |
| One filter governs every view (layers and time) | `view()` in `src/core/graph.js`; tests II and V |
| Acceptance never upgrades verification | CANON I; validator; test |
| The seed had broken references and missing citations | Rebuilt; the closed-graph check makes this impossible now |
| Five named AI collaborators, commemorated accurately; credit only where documented | `src/data/contributors.json`; CANON IV |
| Music is in the first release: a manifest, opt-in, licensed, self-hosted | `manifests/music.json`; tests |
| Chambers grow through a manifest plus a vocabulary of spatial grammars | `manifests/chambers.json`; `GRAMMARS` in `vocab.js` |
| Licences decided separately per content class, by the author | `docs/LICENSING.md` (the blanket CC BY in spec v0.2 is withdrawn) |
| Preservation: archive, succession, lockfile, no third-party requests | CANON VIII; `docs/SUCCESSION.md`; `public/archive/` |
| Self-hosted fonts; Still mode fully idle; mobile level of detail as a requirement | CANON VII and VIII; Phase 01 exit criteria |
| Sīdus is the second deep chamber | `manifests/chambers.json` (phase 03) |
| Phases 00–05 and the "definition of worthy" checklist | `docs/ROADMAP.md`; CANON |
| The opening is a formation: brief, skippable, not replayed | CANON VII |
| **"Voluntary symbiosis" was misattributed to Ben** in the review package's lineage | Corrected in `docs/LINEAGE.md` and logged in `docs/CORRECTIONS.md` |

## Adapted
- **No `credits.json` manifest.** Contributors live in `src/data/contributors.json`, so there is one source of truth. A second list would drift.
- **Verification has three values (`source / partial / unchecked`), not Rushi's four.** Nothing has been checked against a reference work yet. Add `reference` when that happens, and log the change.
- **AI-drafted claims may be `OPEN_QUESTION`**, since marking a claim open is not claiming acceptance. They may never be `CANON` without `acceptedBy`.
- **The shrine is a work in its own field.** That makes the documented AI contributions (Baracus drafting, Sol | Astra reviewing) honest edges rather than decoration.
- **A work with no date of its own takes its earliest documented child's date, marked as derived.** Sīdus appears on 7 Sep 2026 because E0-A does, not because anyone guessed.

## Flagged (grain of salt)
1. **Scope.** "Each chamber has its own internal spatial grammar" is right, but every deep chamber is a large build. The release is capped at two deep chambers, with every other work as a landmark. Bespoke geometry beyond the grammar vocabulary needs a reason recorded in the manifest.
2. **Paraphrase drift in the review's project list.** benamuwo.com says Hatchery is "for CLI companions and Codex Pets" (the review said "digital companions"). It calls The Dark Microcosmos "a short-round galactic game of six living worlds" (the review said "playable cosmic world simulation"). The data uses the page's own words.
3. **Vision Kid** is not on benamuwo.com or Neurascape's indexed text, so it stays out until a public source exists. The same applies to Mañjuśrī and Certainty Machine.
4. **bookworm.guide was not opened directly.** Bookworm is cited through benamuwo.com, which was checked.
5. **Sīdus has two DOIs in play.** E0-A's archive is 10.5281/zenodo.22661563 (on sidus.quest), and benamuwo.com links E1 to 10.5281/zenodo.24025391. Both are recorded, and neither has been opened yet.
6. **GitHub Pages limits.** The review states a 1 GB site and a 100 GB/month soft bandwidth limit. These were not re-checked here, so verify them before relying on them.
7. **maitradvaita.com registration status was not checked.** Confirm it is registered to Ben before announcing anything.
