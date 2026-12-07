# Project doorways · 2026-12-06

Astra / Codex checked the destinations against [Ben’s portfolio](https://www.benamuwo.com/), the existing source registry and the public project pages. The palace now exposes them from records and context, Systems, Reading and Planes. Internal record navigation remains separate.

## Works

| Palace record | Actual destination |
|---|---|
| Stillpoint | [https://ravenseldon.github.io/stillpoint-chess/](https://ravenseldon.github.io/stillpoint-chess/) |
| Rushi 如實 | [https://maitrism.com/](https://maitrism.com/) |
| Bookworm | [https://bookworm.guide/](https://bookworm.guide/) |
| The Dark Microcosmos | [https://benamuwo.me/microcosmos](https://benamuwo.me/microcosmos) |
| Sīdus | [https://sidus.quest/](https://sidus.quest/) |
| The Quiet Signal | [https://benamuwo.me/quiet-signal/](https://benamuwo.me/quiet-signal/) |
| The Hatchery | [https://hatchery.world/](https://hatchery.world/) |
| This shrine (maitradvaita.com, name reserved) | This local palace (`#/`); public domain remains reserved |
| Neurascape | [https://benamuwo.me/](https://benamuwo.me/) |
| Schrödinger's Civilization | [https://benamuwo.me/schrodingers_civ/](https://benamuwo.me/schrodingers_civ/) |
| The HUMA-N Project | [https://humanproject.vercel.app/](https://humanproject.vercel.app/) |
| First Notice | [https://benamuwo.me/first-notice/](https://benamuwo.me/first-notice/) |
| The Seventh Seat | [https://benamuwo.me/seventh-seat/](https://benamuwo.me/seventh-seat/) |

## Direct child records

| Record | Destination supplied by the portfolio |
|---|---|
| sidus-e0a | [https://sidus.quest/#/results/e0-a](https://sidus.quest/#/results/e0-a) |
| sidus-e0b | [https://sidus.quest/research/e0-b](https://sidus.quest/research/e0-b) |
| sidus-e1 | [https://sidus.quest/research/e1](https://sidus.quest/research/e1) |
| schrociv-audit | [https://benamuwo.me/schrodingers_civ/audit/](https://benamuwo.me/schrodingers_civ/audit/) |
| schrociv-atlas | [https://benamuwo.me/schrodingers_civ/atlas/](https://benamuwo.me/schrodingers_civ/atlas/) |
| schrociv-tale | [https://benamuwo.me/schrodingers_civ/tale/](https://benamuwo.me/schrodingers_civ/tale/) |
| seventh-seat-hypotheses | [https://benamuwo.me/seventh-seat/paper/](https://benamuwo.me/seventh-seat/paper/) |
| seventh-seat-no-reports | [https://benamuwo.me/seventh-seat/paper/](https://benamuwo.me/seventh-seat/paper/) |

## Observations and limits

- All 12 external project homes and seven distinct child destinations returned HTTP 200 in this check. See [raw observations](project-link-checks.json) for redirects and page titles. An HTTP response is not an endorsement or a complete functional test.
- The portfolio’s Rushi GitHub Pages address redirects to maitrism.com, matching the existing canonical record. Hatchery redirects to www.hatchery.world; the existing address resolves correctly.
- maitradvaita.com redirects to a parked-domain page titled “A Brand New Domain!”. Its stored address is retained, marked reserved, and is not rendered as an external launch. No deployment was performed.
- Sīdus E0-A uses a fragment route. Chromium was used to confirm the result page rendered, rather than treating an HTTP response for the application shell as sufficient.
- The two Neurascape article records have no newly confirmed article slugs. Their doors use the real Neurascape home. No slug was guessed.
- Portfolio entries without existing palace records were not silently turned into CANON claims. The portfolio remains directly reachable from the explorer and Reading.
- Link observations do not alter citation verification or author acceptance. No claim status, relation or source check was upgraded. Current graph: 46 nodes / 69 relations / 25 sources; 115 drafted claims await acceptance.

## Implementation

`src/core/destinations.js` resolves within the active filtered view and validates navigation metadata. `src/app/project-doors.js` renders shared doors. New child addresses carry `canonicalSource`; parent resources carry registered source references. Unsafe URLs, duplicate resources and unregistered sources fail the build check. A motif echo never becomes a project destination.

The search button now has a luminous lens icon. The visible slash was removed; `/` remains a page shortcut with `aria-keyshortcuts`. Escape deterministically closes a populated search dialog. Input, textarea, select and button key handling is respected.

Recovery: `.checkpoints/pre-project-doors-2026-12-06.tgz`.
