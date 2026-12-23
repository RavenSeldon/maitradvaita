# CYBERHALLA · The Inner Path

Author direction: Ben Amuwo / BEN.MD. This release leaves source claims and acceptance unchanged.

The existing palace has a playable council, CYBERHALLA encounter and Stillpoint Dojo. This small cut links those existing rooms through four editorial passages to the threshold, dojo, blade and seventh chair. The influence atlas preserves the character names recovered from the current references, council, mural and SDZ, adds an explicit Elden Ring / Shadow of the Erdtree lineage, and includes Fragile, Rainy, Dollman, Tomorrow and Sam Porter Bridges from Death Stranding 2. The atlas also draws on the stellar roster, the available visual references, Sekiro, Street Fighter, Frieren, Night City and the first Death Stranding. Some historical attachments were unavailable. No borrowed game assets or scripted character dialogue were added.

## Scope
- Interior-only. Existing protected homepage files, images, carousel, game rules, records, acceptance and graph semantics untouched.
- Doorways use existing visible record IDs; they are editorial and not relationships or evidence. No additional network activity unless a visitor follows a source link, no runtime dependency, animation or save.
- Original design direction: deliberate wayfinding, recovery, restraint and meaningful connection. Nothing is gated behind challenge completion.

## Research references (inspected 2026-12-22)
- https://www.bandainamcoent.com/news/elden-ring-introduction-part-3-gameplay-overview — Guidance of Grace and exploration.
- https://www.bandainamcoent.com/games/elden-ring/shadow-of-the-erdtree — Miquella, Messmer and Land of Shadow.
- https://en.bandainamcoent.eu/elden-ring/news/look-the-history-of-elden-rings-lands-between-the-age-of-gods — Radahn, Malenia, Marika.
- https://eldenring.wiki.gg/wiki/Ranni_the_Witch and https://eldenring.wiki.gg/wiki/Melina — character background (community sources, no new game-plot claim).
- https://www.playstation.com/en-ca/games/death-stranding-2-on-the-beach/ — Sam and theme of connection.
- https://gameinformer.com/preview/2025/05/08/meet-the-strange-and-powerful-members-of-drawbridge — spoiler-light crew background.
- Existing palace character reference list, Council and visual lineage; SDZ inspected live. Instagram could not be inspected and is not represented as consulted evidence.

## Verification

The data check, 446 tests and production build passed. The ten existing warnings concern undated records and unchecked claims. The protected entrance and carousel match the previous main revision in source and dist. Browser checks passed in Chromium and WebKit for the four doors, focus, history, layer filtering, Stillness, the interior guide and Dark Moon. The door checks cover widths of 320, 390 and 1360 CSS pixels.

After `npm run build`, run `npm run preview` and `node scripts/check-pilgrimage-browser.mjs` in separate shells. The script uses Playwright. Set PLAYWRIGHT_MODULE for an external installation and PALACE_URL for a nondefault preview origin.
