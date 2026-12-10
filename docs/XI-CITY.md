# Expansion XI · ÌLÚ, the city under the palace (Baracus †, 2026-12-10)

Working title; the author names the game. First playable slice of the free, original neon crime-world reserved
in XI. Genre and mood borrowed from crime-world games; every name, map, vehicle, voice and line is the palace's own.

## Who owns what (so parallel agents don't collide)
- **Baracus (Claude) owns:** `xi/` (index.html, xi.css, world.js, game.js), `tests/xi.test.js`, the XI entry in
  `src/app/expansions.js`, the `.expansion-play` rule at the end of `src/app/council.css`, and `'xi'` in `scripts/build.js`.
- **Stillpoint Dojo (another agent) owns:** `src/app/dojo*.js/.css`, `src/core/dojo.js`, `tests/dojo.test.js`,
  `src/i18n/strings/dojo.json`, the `motif-stillpoint-dojo` record and its wiring in `app.js`/`after-hours.js`. XI never edits those.
- **The seam:** the city links to the Dojo only by route (`#/node/motif-stillpoint-dojo`), from a stair on a roof in
  Stillpoint Gardens (lot 6,6, `DOJO` in `xi/world.js`). That roof is painted in the Dojo's own palette
  (ivory #e8e3d6, mint #9fc8bb, ember #e5a181). If the Dojo route changes, change `DOJO.route` and its test.
  The Dojo could link back with `./xi/` ("Back down to the street").

## What is in the slice
- Seeded 83×83-tile city: adé tower at the heart, Crown Plaza, Adé Heights, Ọjà Night Market, Signal Heights,
  The Lagoon, Stillpoint Gardens, Crown Avenue, the Long Street (where you arrive), open water beyond.
- On foot, or borrow a ride by asking (hover-okada crosses water, cruiser, danfo). Traffic keeps right; walkers dodge
  and talk back. Nobody gets hurt.
- The wheel ☸ (heat): bumps and near-misses turn it; at 2+ Wardens follow; lose them or stand still at a green
  stillpoint (如). Caught = the wheel turns, you come round again on the Long Street, threads kept.
- Thirteen threads, one per CANON work, each wearing its project sigil; titles and summaries read from `data.json`.
  All thirteen → the crown answers (ending, then "do it again, with joy").
- Two jobs: The water owed, The lantern nobody lifted. Council voices speak in toasts. Text radio stations.
- Phone: floating thumbstick, ASK / MAP / horn buttons, haptics. Desktop: WASD/arrows, E, Space, H, M, R, Esc.
- Save: `localStorage['xi.ilu.save.v1']` holds only threads held, jobs done, ending seen.
- The loop runs only while playing; it stops on pause or a hidden tab. Reduced motion: no rain or shake.

## Check
`node --test tests/xi.test.js` (seeded city, reachability, sigils, Dojo seam). Debug handle: `window.__xi`.
