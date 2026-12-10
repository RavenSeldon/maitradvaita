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
