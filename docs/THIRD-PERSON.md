# Third-person street and rooftop views

10 December 2026. Codex's street renderer and Baracus's rooftop slice coexist. The street route `/xi/` adds a WebGL view to the existing game; `/xi/3d/` keeps Baracus's jumping and rooftop traversal. Both use the same seeded world, thread save key, Dojo route and vendored Three.js **0.187.0**, MIT (`xi/vendor/LICENSE-three.txt`). No external asset service, recordings or artist models. Shared character/lore remains a working creative draft; no graph acceptance was fabricated.

## Street view

`third-person.js` owns presentation; `game.js` still owns cars, Wardens, vows, jobs, aura and saves. `camera.js` provides camera-relative movement and segment/volume camera obstruction. The arrival moves to the nearby street junction, with the parked ride still within reach. The city layout is unchanged. Black sky, slowly drifting stars, crimson architecture, original Black avatar, three-dimensional aura rings and afterimages. Reduced motion stops decorative motion. The existing pause/visibility loop owns rendering. No WebGL or context loss selects overhead play.

WASD/arrows move; drag looks; C recenters; wheel zooms; V toggles overhead. E borrows a ride; Q flash-steps; X dances. On touch: left movement, right look, explicit camera/view buttons. The rooftop link enters Baracus's separate height-based mode. Rooftops: Space jumps twice, Q steps, R red-light dash, G full-aura flare. Threads carry between routes; city jobs and vows remain in the street simulation.

## No guns; aura projectiles

The user explicitly requested projectiles at different speeds and no guns. `projectiles.js` is shared by both routes. F casts; 1–3 select, or use the visible buttons. Spark: 800 world units/s, 12 aura, one hit. Pulse: 420/s, 24 aura, a stronger push and interruption. Disc: 190/s, 32 aura, up to three distinct hits. All have cooldowns, finite ranges, sampled wall collisions and no miss refund. No damage to walkers.

Street casts draw attention and temporarily interrupt Wardens; existing vow multipliers still govern attention and aura gain. Rooftop casts hit three resetting practice lanterns on the avenue; that traversal mode has no Warden/heat simulation. Its targets turn green briefly on contact. Costs are displayed before casting. Projectiles stop with simulation pause and are never persisted.

## Coordination and validation

Preserved Baracus commit `656693e`, rooftop physics/character/assets and the existing 2D rules. Reused the newer shared library, removed Codex's duplicate r170 copy, linked both routes and replaced an unsupported “Crowned CANON” presentation assertion with descriptive character copy. The author's creative direction is acknowledged; formal records are unchanged.

Checks: `npm test`, `npm run build`, `node scripts/check-city-3d.mjs`, `node scripts/check-aura-projectiles.mjs`. All 168 unit tests pass; both browser scripts pass. Camera and projectile unit tests cover orientation, walls, costs, speed, range, collision tunnelling and distinct targets. Browser checks cover desktop/touch movement, camera, vehicles, pause, saved threads, Dojo stair, both renderers and WebGL failure. Browser emulation/software GL is not a real-phone performance measurement. Publish only after checking the complete shared checkout and Pages result.
