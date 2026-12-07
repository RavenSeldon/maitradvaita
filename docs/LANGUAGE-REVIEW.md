# Language integration review · 2026-12-06

Astra / Codex, following Ben's request to preserve Baracus's multilingual expansion while refining the visual experience. Recovery: `.checkpoints/pre-language-refinement-2026-12-06.tgz`.

## Assessment

Baracus supplied a substantial foundation: English plus five drafted languages, 532 translation phrases, a 24-word glossary, three reading lenses, translated lore, explicit review status and an unbuilt language-galaxy scaffold. The text-only translation path, English fallback and separation of source verification from translation review are retained.

This is **interface and lore translation**, not complete translated editions of the underlying works. Original record titles, summaries, scopes and quotations remain in their source language. Dictionary coverage does not establish linguistic accuracy. No language was promoted to reviewed.

## Improvements

- Locally available serif/sans stacks, Chinese/Japanese script-specific fallbacks, more generous Yorùbá line height, larger reading copy and quieter stars. No font downloads or dependencies.
- Six language cards are keyboard-operable choices, with selected state and focus preserved after switching. The footer selector remains available throughout the palace.
- Navigation and settings occupy separate tracks. Measured footer height reserves content space and positions floating panels above it. Narrow layouts retain labelled navigation and usable controls.
- Translation status stays visible in a compact disclosure. Expanded details preserve Baracus's attribution, the original-language boundary and Yorùbá review priority. Returning to English remains a single action.
- The daily word presents each tongue separately, including Chinese and Japanese pronunciation aids. On phones, a non-English glossary pairs the source with the selected language; desktop retains all six columns.
- French learning copy received a small revision, including “Atteinte” → “À l’essai” and “Lentille d’apprentissage” → “Mode de lecture”. These changes are also unreviewed machine drafts, by Astra / Codex.

## Defects found and fixed

| Finding | Repair |
|---|---|
| Direct English entry to Tongues rendered before dictionary setup and showed only English | Render after language setup for English as well as translated entry |
| Review status accepted impossible dates such as `2026-02-29` | Reuse the real-calendar-day validator and reject empty reviewer names |
| Numeric patterns checked count but accepted wrong indices such as `{9}` for one number | Require the exact placeholder multiset, allowing language-specific reordering |
| Reach tooltip could survive a language/lens or route change | Clear on those changes and resize; connect keyboard peeks to their trigger with `aria-describedby` and clean up on dismissal |
| Settings crowded navigation; mobile rules styled translation wrappers as decorative glyphs | Give the dock independent tracks and distinguish translated text from ornament |

## Evidence and limits

- **76 unit tests pass**; production build and data contract pass. Graph data and acceptance states are unchanged: 46 nodes, 69 relations, 25 sources; 115 drafted claims await author acceptance.
- New `scripts/check-language-refinement.mjs`: six languages selected by keyboard, focus retention, visible footer controls at 1440/1280/768/390/320, measured clearance, phone glossary pairing and live tooltip cleanup.
- Existing multilingual browser check: language links/persistence, original record titles, translated lore, Glosses/Reach, English restoration, and five translated languages across five routes at 390/320. No page errors or third-party requests in that suite. Atlas and Planes regressions also pass.
- Desktop French and phone Yorùbá screenshots were visually inspected. Browser evidence is Chromium on this machine. Font appearance varies by platform; real devices, screen-reader pronunciation and Safari/Firefox remain untested.
- No native linguistic review was performed. Yorùbá tone marks, register and semantic equivalence remain the highest-priority language review. The glossary is a learning aid, not evidence that philosophical concepts map exactly across traditions.
- Existing game ideas remain scaffolds. No scoring, recording, speech service, backend, deployment or content acceptance was added.

The supplied project links were consulted where accessible as context, not independently fact-checked. Fetching First Notice and Stillpoint through the web tool failed; no conclusions were drawn from those failures.
