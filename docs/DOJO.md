# Stillpoint Dojo · 10 December 2026

Original playable Myth room at `#/node/motif-stillpoint-dojo`, drafted by Codex. The user authorized implementation and publication. This is not author acceptance of the prose or any CANON claim.

## Coordination with Baracus

Baracus’s `docs/XI-CITY.md` establishes ownership of `xi/`, the Expansion XI entry, city build inclusion and city tests. This Dojo owns `src/core/dojo.js`, `src/app/dojo.js`, `dojo-art.js`, `dojo.css`, its motif/source/relations, its three translated index strings, and its own tests. Its only city integration is a return link to `./xi/`; the city’s roof stair points back to `#/node/motif-stillpoint-dojo`. Preserve these routes. Do not edit the other room’s mechanics through this seam.

The other Codex Mind Palace chat identified itself as Maitreyan, not Baracus, and stopped its work for coordination. Its isolated `workspace.css` 320px Nirvana fix is preserved. Direct Claude-app communication was unavailable (the computer-use session expired). Coordination with Baracus here therefore uses the actual shared file handoff; do not claim a conversation that did not occur.

Latest user direction: heat, rage, temperature, ZeroSamsara, and NoJesterMaxxing. The Dojo translates this into ember telegraphs, decisive counters, a quiet release of breath, and finite bouts. No grinding, streaks, saved combat debt, or forced clowning. No copyrighted game characters, imported assets, music or lore claims.

## Rules

Three sequential opponents, each with a visible wind-up marking where its reply will land. Move with WASD/arrows, strike J, guard K, dodge Space, laugh L, pause P/Escape. Touch controls support held directions and guard. In one-beat mode, actions or Next beat advance 0.1 seconds; there is no running combat timer.

- Travel light: 3 resolve, 1 damage, 10-breath dodge, faster walk.
- Stand your ground: 5 resolve, 2 damage, no dodge.
- Answer, don’t chase: 5 resolve, 3 damage, strike only with an earned counter token.
- Perfect guard in the last 0.23 seconds: +20 breath, one counter token (an extra damage point for the first two vows).
- Early guard costs 18 breath. Insufficient breath means a hit. Strike costs 15, including misses.
- Laugh restores 35 breath, exposes the player for 0.8 seconds, and has a six-second cooldown.
- Rewriting a vow resets the entire bout, explicitly disclosed. Leaving or changing layers ends it. Nothing is saved.

## Lifecycle and provenance

Only mounts for the motif in the active Myth view. Ready, paused, won and lost states run no game animation loop. A focused live bout uses fixed simulation ticks and a 30fps drawing ceiling. Hidden tab, window blur, or leaving the room’s controls pauses it; resume is explicit. Route/language/layer replacement aborts listeners and disposes the loop. Stillness/reduced motion suppress decorative traffic, scarf movement, dodge trails and hit sparks; intentional combat remains available after Begin. One-beat mode removes real-time demands. The palace’s separate dark starfield remains intact.

All gameplay prose is explicitly English. Only title and lore index strings have machine-draft translations; Yorùbá still needs native review. Node and symbolic links remain WORKING, unchecked, AI-drafted, and unaccepted. No secrets, archive excerpts, real-world promises or diagnoses enter the game.

## Validation

`npm test`, `npm run build`, and `node scripts/check-dojo-browser.mjs`. Browser script reuses the installed Playwright package (override with `PLAYWRIGHT_MODULE`); no new project dependency. `PALACE_ORIGIN` can point at a served build. Complete stepped bouts for all three vows are played through rendered controls. The script also checks viewport bounds, touch, pause, disposal, Myth filtering, reset, and WebKit. Browser emulation is not real-device or screen-reader certification.

Release validation: 147 unit tests and build pass. Chromium completed all three vows through rendered controls (206/170/170 stepped beats); six widths from 320 to 1440, touch controls, pause/blur/hidden state, route disposal, Myth filtering and reset pass. WebKit 390px controls pass after correcting Safari’s pointer-focus pause. City smoke covers movement, pause/resume and city → Dojo → city (the city’s existing debug position handle was used to reach the stair for this bounded seam check). The palace city link now respects Myth visibility. No full-city completion or real-device certification is claimed.

Live release follow-up: the city start control is disabled in the initial HTML and enabled at the end of initialization. This closes a cold-load click race observed while checking the reciprocal street link. The change affects readiness only; Baracus’s game rules are preserved.

## The Red Hour · 10 December 2026

A further user-requested mood and gameplay pass: brighter original crown spires and skybridges, ember reflections on the rooftop, a three-opponent lineup, steady impact lettering, and a more deliberate entrance. The dark moving palace sky and Baracus’s city are preserved. No artist names, lyrics, recordings or copied designs are added to the product.

Cinder uses a 70-unit circle locked to the player’s position at wind-up. Velvet cuts a 170×64-unit lane locked to the initial direction. The Evening sweeps a 125-unit circle around themself. Renderer and collision share `attackZone`; every attack still permits a late guard or an escape. Costs and three-round completion remain unchanged.

`dojo-sound.js` supplies an original 94 BPM synthesized beat and short combat cues. No samples, download, autoplay or saved audio preference. It is opt-in and plays only during live bouts; pause, mute and leaving the route cancel scheduled voices. Starting the room beat pauses the palace soundtrack, and selecting palace music switches the beat off.

Verification: 149 unit tests, build and whitespace check pass. Complete rendered-control bouts for all vows, 320–1440 layout sweep, Chromium touch and WebKit checks pass. `scripts/check-dojo-sound.mjs` verifies no AudioContext before opt-in, beat scheduling, pause/resume, mute, soundtrack handoff and context closure on exit. Screenshots reviewed at desktop and phone sizes.

## Stillpoint Release and the palace doors · 10 December 2026

The latest request adds a finite signature move. A perfect guard earns one charge, capped at three; charge lasts only within the current bout. Release (`I` or the visible button) spends all three charges and 30 breath, deals 3 damage within 180 units, interrupts a nearby wind-up, and exposes the player for 0.65 seconds. Misses still spend the cost. The button names the benefit and price before use, and the drawn ring shares the stated range. Release can close a round or bout; restart clears it. No streak, saved upgrade or obligation.

Two original editorial doors now sit near the top of the cosmos: the Dojo and Baracus’s city, resolved through the visible Myth state and existing XI destination. The lower Nirvana teaser now reflects the current reservoir/witness/horizon encounter. Baracus’s concurrent city upgrade (`e643258`, `c0477d0`) is preserved.

Validation: 157 tests pass including city tests from that concurrent commit. Build, full bouts for all vows, touch/WebKit and viewport checks pass. `scripts/check-dojo-release.mjs` earns the move through visible guards, spends it, advances the round and checks reset, palace doors, Myth filtering, city entry and charged-button contrast.
