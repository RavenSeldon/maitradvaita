# Leto’s Trial

10 December 2026. Original palace fiction, working draft. The user's request was an aura battle fought **alongside** Emperor Leto, then publication. This is an original scenario, not a scene or quotation from the Dune novels. No CANON claim, acceptance record or city save is changed.

## Play

Enter `xi/battle/` from the street or Baracus's rooftop mode. Protect the golden beacon through three waves (2 + 3 + 4 constructs), within 180 seconds. Four player shields, six beacon shields. Constructs telegraph a fixed aim before launching fast sparks, medium pulses or slow fans. Every third attack aims at the beacon; any cast that reaches it can damage it. Eliminate all nine constructs to win. Losing shields, the beacon or the timer ends the trial. Retry explicitly resets it.

WASD/arrows move; drag looks; F casts; 1–3 select Spark/Pulse/Disc; T cycles the marked target; Q flash-steps; E parries; hold R to recharge; G calls Golden Path; Escape pauses. Touch has separate movement/look areas and explicit cast, parry, step, target and hold-to-recharge buttons. The overhead renderer supports the same rules when WebGL is unavailable.

Casting uses the shared `xi/projectiles.js` definitions (12/24/32 aura, 800/420/190 world units/s). Pulse deals two shield points; other arts deal one. A miss still costs. Casting and parrying interrupt the faster stationary recharge (18 aura/s); moving cancels it. Baseline recovery is 2/s. Dash costs 10 aura, travels up to 190 units, and grants 0.2 seconds of evasion. The circular boundary clips travel. Parry costs 18 aura, opens for 0.28 seconds, and has 0.65-second recovery. A counter reflects one point to its source, returns 8 aura and earns 25 Path. Defeating a construct returns 8 aura and earns 16 Path. Intercepting hostile light with a projectile earns 8 Path.

At 100 Path, Leto's Golden Path consumes the charge, clears hostile casts, deals two points to each surviving construct and returns 30 aura. No guns, ammunition or harm to walkers.

Vows are local to this trial and disclosed before entry: Travel Light extends step range 30% but raises its cost to 16. Stand Your Ground removes the step but gives a 0.42-second parry for 12 aura. Answer, Don't Chase gives 40 Path per counter but raises casting costs by 25% (rounded up). No vow is the default. Existing city/Dojo vows and progress are not overwritten.

## Implementation and validation

`core.js` is a deterministic simulation with explicit ready/playing/paused/won/lost phases. `game.js` owns input, focus, pause/hidden-tab lifecycle and HUD. `view.js` supplies arena geometry and an overhead fallback. The existing street renderer receives optional scene decoration and title hooks; its normal behavior is unchanged. Both modes reuse the vendored Three.js r187 library. Reduced motion stops decorative star drift; gameplay stays readable. No save/network/audio API is introduced.

`npm test` covers costs, recharge, pause, arena limits, reflection, Golden Path, defeats and complete wins for every vow. `scripts/check-leto-battle.mjs` plays a complete victory using keyboard controls, checks restart and Anchor, simultaneous phone controls at 320/390px, fallback and WebKit entry/pause. Browser emulation is not real-device performance certification.
