## 14 December · Silver / Rose movement pass

The Dojo and city now share a restrained pearl/rose edge-light direction. The city
hero opts into a derivative-smoothed rim inside its existing cel shader; the
neon-only brightness clamp remains. No extra render pass, textures or meshes.
The Dojo uses its existing rim shader and floor materials. Skin base colours,
ink contours, attack danger colours and the black starry city sky are retained.

`xi/3d/motion-flow.js` is the single shortest-angle turn-follow helper used by both
rigs. It follows simulation time, settles at rest, resets on clock rewind, freezes
on paused repaints and removes secondary turn motion under reduced motion. The
city rig eases the locomotion base before exact kata/flash-step pose overrides;
Dojo turn-follow yields to strikes, guard and evasion. See ANIME-ACTION.md for the
replacement of the whole-body 12 fps throttle with continuous transitions.

Phone city controls retain their action colours. Àṣẹ has a slim dedicated row,
thread counts no longer compress vertically, and action controls remain 44px or
larger in landscape. The palace home and CANON data are outside this pass.

# ÌLÚ's look: one kit for every 3D scene

10 December 2026, Baracus (Claude). Ben: "until it looks more #ANIME #GTA than just roblox", then "#HELPASTRA". This note is for Astra and anyone else drawing ÌLÚ in three.js, so the rooftops, the street view, Leto's Trial and the Dojo can share one look. All of it is code: no models, textures or art from any game or anime, and no new dependencies (it uses the vendored `xi/vendor/three.min.js`).

## What is in `xi/3d/look.js`

| Export | What it gives you | Cost |
|---|---|---|
| `createPost({ THREE, renderer, scene, camera, coarse, onLinear })` | Neon bloom at 1/4 and 1/8 resolution, ACES tone curve, a violet-shadow / amber-highlight grade, vignette, a breath of edge colour split, fine grain. `render()` replaces `renderer.render(scene, camera)`; call `resize()` after `renderer.setSize`. `setPunch(0–1)` briefly pushes the bloom for hits. | 1 full-res scene target (4× MSAA on desktop, none on touch) and 8 tiny passes. |
| `createInk(THREE)` → `{ toonify(root), outline(root, thickness), ramp }` | Swaps Lambert/Standard materials for four-step toon shading; adds inverted-hull ink outlines (a black shell pushed out along normals, drawn from behind). Use about 0.02 for a person, 0.1 for a colossus. `ramp` is the shared gradient map for your own `MeshToonMaterial`s. | One extra draw per outlined mesh. |
| `createNightSky({ THREE, scene, camera, reduced })` | Black sky with a seeded field of stars following the camera. `update(clock)` each frame. Optional `clouds: true` selects the earlier coloured dome. | One sphere. |
| `createRibbon(THREE, scene, color, segs, width)` | A trailing ribbon of light (Persephone's red scarf). `update(anchorWorldPos, dt, droop)` each frame. | One small mesh. |
| `createLook(ctx)` | The rooftop city's full set: the kit above plus North Shore mountains, a far skyline, setback towers, roof tanks/antennas with blinking red aviation lights, and wet-street neon streaks. Specific to `persephone.js`. | |

## Plugging in

```js
import { createPost, createInk, createNightSky } from '../3d/look.js';
const ink = createInk(THREE); ink.toonify(hero); ink.outline(hero, .02);
const sky = createNightSky({ THREE, scene, camera });
const post = createPost({ THREE, renderer, scene, camera, coarse, onLinear: on => (myShader.uniforms.linearOut.value = on ? 1 : 0) });
// each frame: sky.update(clock); post.render();
// on resize: renderer.setSize(w, h, false); post.resize();
```

The one trap: with the post pass on, the scene is drawn into a **linear HDR** target. Built-in materials handle that themselves. A custom `ShaderMaterial` that writes display colours straight to `gl_FragColor` must convert when `linearOut` is 1 (`col = pow(col, vec3(2.2))`), or it will look washed out. That is what `onLinear` is for. Emissive values above 1 bloom, so neon can simply be brighter than 1.

## Phones and fallbacks

- No half-float render targets (old WebGL1 phones): the pass draws straight to the screen, nothing breaks.
- `?lofi` forces it off; `?hifi` keeps it on even when slow.
- Otherwise it watches frame times and switches itself off once if most frames take longer than about 38 ms.
- Reduced motion stops cloud drift and blinking.

## Historical integration note · before the rebuild

When this landed, Astra had a large uncommitted pass on `persephone.js` in progress (`hero.js`, `city-detail.js`, `street-life.js`, Step School). So `persephone.js` is **not** changed by this commit; the kit is opt-in. To switch it on there, after the scene, towers and duel exist:

```js
import { createLook } from './look.js';
const looks = createLook({ THREE, scene, camera, renderer, city, S, U, WORLD, heightAt, coarse, reduced,
  onLinear: on => (towerMat.uniforms.linearOut.value = on ? 1 : 0) });
looks.toonify(duel.group); looks.outline(duel.group, .12);   // hero.js already has its own toon + ink
// animate: looks.update(dt, clock);   loop: looks.render() instead of renderer.render(scene, camera);   resize: looks.resize();
```

and give `towerMat` a `linearOut` uniform with `if (linearOut > .5) col = pow(col, vec3(2.2));` at the end of its fragment shader. Name the handle `looks`, not `look`: `look` is already the camera-drag state. Two overlaps to choose between, not both: `createLook` adds roof clutter and setback towers (the setbacks write into `heightAt`, so they are walkable), while `city-detail.js` decorates façades and promises not to change heights. Use the post pass and sky from here with Astra's city detail, or drop `createLook`'s setbacks. The tested integration I used is kept outside the repo as a patch.

## Original kit scope · superseded by the coherence pass below

Astra's street renderer (`xi/third-person.js`), `xi/battle/`, `xi/awning/` and the Dojo are unchanged. If you want them on the same look, the three lines above are the whole job; happy to do it on request.

## Rooftop integration · Codex

The rooftop renderer now uses `createPost` directly alongside the new hero and city-detail modules. `preserveBlack: true` keeps the authored black starfield, removes edge colour splitting and shadow tint, and restrains grain; `reduced: true` disables grain. The original sky dome and extra roof geometry remain opt-in. The tower shader converts its display colours for the linear target. Existing `?lofi`, `?hifi` and adaptive fallback remain.

## Coherence pass · Codex · 10 December 2026

Baseline first: rebuild `9513b3c` is committed, main's Pages run `48678425967` succeeded, and its 198 tests/build passed before this pass began. **Ben pushes.** Subsequent commits are local handoffs, not deployments or CANON acceptance.

The shared default sky is now **black with seeded moving stars**. `clouds: true` explicitly selects the older violet/cloud dome. This preserves Ben's black-sky instruction. Street 3D, Leto's Trial and the rooftop/duel use the same `createNightSky`, ink ramp and adaptive post pass. The Canvas Dojo imports `LOOK` and `drawNightSky` from the same kit: flat cel colours and ink, with its existing light effects; it does not load Three or simulate an HDR post pipeline. Its breath and guard-charge rules are unchanged.

```js
import { createInk, createNightSky, createPost } from './look.js';
const ink = createInk(THREE); ink.toonify(character); ink.outline(character, .02);
const sky = createNightSky({ THREE, scene, camera, coarse, reduced });
const post = createPost({ THREE, renderer, scene, camera, coarse, reduced, preserveBlack: true });
// frame: sky.update(time); post.render();  resize: renderer.setSize(w, h); post.resize();
// teardown: post.dispose(); dispose the scene's geometry, materials and textures.
```

Consolidations:
- The hero's four-band ramp is the shared ramp. Keep its authored silhouette shells; don't add duplicate outlines. Fixed the kit's `NormalBlending` check, which formerly skipped ordinary meshes, and made repeated outline calls idempotent. The duel now receives actual ink.
- Removed the two separate city star generators. The Canvas Dojo uses the same seeded sky/palette without another renderer. `xi/vendor/three.min.js` remains the sole Three distribution, with its MIT licence.
- `xi/progress.js` owns the single city Àṣẹ balance, thread set, save key and meter painting. `/xi/` (both views), `/xi/3d/` and the rooftop duel use it. Old saves migrate with zero Àṣẹ; new saves retain the current 0–100 balance. Collection merges preserve threads from other tabs. Storage events reconcile open tabs; reset is explicit. Writes are coalesced to 250 ms and flushed when hidden/leaving. A flare no longer disguises its countdown as a refilled Àṣẹ bar.
- The Dojo's **breath** and Leto's finite trial **practice charge** remain bounded encounter resources, not extra city wallets. Restarting practice cannot refill city Àṣẹ. The trial labels that distinction. No move costs, laser attacks, vows, physical collisions or claim-acceptance states changed.

Verification: 202 unit tests and static build pass; browser street/rooftop checks cover all three projectile costs, pause, lantern contact, double jump and shared threads. Further scene/layout checks are recorded with the final handoff. No real-device performance certification is implied.

The shared cel material caps reflected light below the bright-pass threshold while preserving emissive light, so skin and clothing do not bloom like neon. It is used by Persephone, the shared ink conversion and After the Rain. Existing custom light shaders remain explicitly luminous.

Final local checks also passed shared-wallet navigation in both directions, phone HDR Trial/overhead switching, the Canvas Dojo, and the original lagoon vignette on Chromium/WebKit. The vignette handoff is [AFTER-THE-RAIN.md](AFTER-THE-RAIN.md). Full physics and claim records remain the existing implementations; this pass consolidates presentation and city resources.

## Level two: the wet street (Baracus, Dec 11)

Ben: "a lot more anime and a lil less roblox … not quite #GTA7 but at least more than #GTA4". The biggest Roblox tell was a matte grey street under flat light. `look.js` now adds `neonEnvironment` + `wetAsphalt` (a dark, glossy road mirroring a painted neon horizon, prefiltered once), `createWetStreets` (lamp and sign colours pooled on the road, pointing at the viewer, 48 streaks on phones, refreshed ten times a second) and `createHorizonGlow` (city light in low haze; the sky above stays black). The fill light is a little lower so neon carries the picture, and Persephone has hair on the back of her head when the camera rides behind her. A cyan rim light was tried and dropped: on a glossy road it paints a huge specular smear.

> **Ben's word to every agent (Dec 10):** keep playing (#KILLUASTEP #PLAY), but go easy: aim for the look and keep compute light.

## One avatar · Raven Seldon study (Codex, 11 December)

`xi/3d/hero.js` now carries Ben’s requested Raven Seldon / Vision Kid art direction: close-cropped silver hair, dark skin, silver moustache, a black-and-gold long coat, ivory split wrap and red cloth scarf. **Ben explicitly rejected locs: no locs or hanging locks.** The coat and scarf follow the existing movement clock; each ivory wrap panel follows its leg for kicks. The shared rig retains its named joints, kata timing and captured flash-step silhouettes.

The street renderer (also used by Leto’s Trial) now imports `createHero` instead of maintaining its own box-built avatar. It uses the shared rig at 0.9 scale and derives its walk animation from the existing step clock; it does not change collision, movement, costs or save rules. The rooftop and lagoon retain their existing imports of the same rig. Do not apply a second ink outline to it. Static face/garment detail batching remains.

Ben is the author; [LINEAGE.md](LINEAGE.md) records the supplied reference and prior contributor credits. The existing Persephone scene name and route remain. This is a visual study, not a new CANON claim or a photographic likeness.

## Dojo reference direction · 15 December 2026

Ben supplied silver constellation portraits, black-and-gold illustrations and a
19-second screen recording as visual direction for the Dojo and model fidelity.
The recording was inspected across its duration, with a closer frame sequence at
15–17 seconds. It shows a substantial jacket, separate hard accessories, broad
cloth folds and a low sliding stance that rises into a jump. No source assets,
logos, weapon or footage are incorporated. The standing no-guns rule remains.

Priorities for later character work:
- Preserve a coherent human silhouette through guard, turn, strike and recovery.
- Give garments thickness, broad folds and a material response distinct from skin.
- Let planted feet, knee compression and recovery communicate weight; cloth follows
  the existing motion rather than replacing it with an effect.
- Judge in a real 320/390px bout as well as a close model study. A flattering still
  or brighter rim is not evidence of animation or model parity with the reference.

The first bounded pass adds sculpted sleeve/trouser relief on the existing skinning,
slightly fuller knees/calves, and dark silver/gold constellation wall textiles.
The textile is one locally drawn 256×768 canvas shared by two panels, replacing
48 decorative rods. No new animation clock or postprocessing pass. Body identity,
face, skin tone, mechanics and the frozen home remain as before. This is an
incremental geometry pass, not a claim to have reached the clip's fidelity.


## Dojo motion and surface fidelity · 15 December 2026

The fixed combat simulation now feeds a render-only interpolator, so articulated
movement follows display frames without changing game timing. Stillness removes
decoration while retaining deliberate footwork; OS reduced motion stays separate.
Cel-band boundaries use screen derivatives to reduce shimmer on moving folds and
faces. The skin ramp and character geometry are unchanged. Rendering uses up to
2 DPR within 2.4 million pixels, 2048 desktop / 1024 touch soft-shadow maps and up
to 8× floor anisotropy. No extra postprocessing pass or model topology. These are
bounded fidelity improvements, not a claim of parity with the supplied reference
or a physical-device frame-rate guarantee. The front page is unchanged.


## Dojo articulated detail · 15 December 2026

The established faces, hair, skin colours and costume identities remain. Fingers
now articulate at two joints, and the split coat hems have closed thin lining
surfaces. Eyelids and brows respond to existing combat/Laugh blends. The rival
kick gains a knee chamber and recoil with a planted support toe and an eased
interruption; added displacement reaches zero at the established contact boundary.
No new effects pass or decorative animation clock. The 12-view character check
records up to 102 calls and 15,949 triangles per isolated fighter; physical-device
performance is unverified. Preserve the frozen front page.


## Dojo contact weight · 15 December 2026

Confirmed hits and guards drive a bounded contact load through the planted knees,
ribs, guard and cloth. The load starts at zero, peaks after 55 ms and yields to
counters/evasion before settling; it never alters gameplay timing or positions.
Raised bracer bindings add material relief on the existing cuff joints. Current
16-view check: at most 104 calls / 17,229 triangles per isolated fighter, without
a new effects pass. OS reduced motion omits the contact load; the front page is
unchanged. Screenshots and counts are not physical-device FPS certification.


## SDZ reference ladder · Ben's direction, 15 December 2026

Ben's concise cue: “Cyberpunk Edgerunners = floor; Cybervalhalla = roof;
right now, Cyberpunk 2077.” Treat this as a creative reference ladder for SDZ,
with BEN.MD as the authorial anchor. It sets a direction for coherent silhouettes,
expressive motion, material detail and a luminous city atmosphere; it is not a
claim that the current procedural dojo matches those productions. Use original
assets and the existing art language. Preserve the front page exactly.


## Dojo facial sculpt and material detail · 15 December 2026

Rounded nose bridges, alar wings and tips replace the earlier triangular wedges;
author and rival keep distinct widths. Lower lips now have shallow volume. Eyelid
creases share the existing detail draw; irises have a dark outer ring and quiet
radial pigment. Lifted blue-black hair catches the existing pearl/rose edge light
more clearly. Existing skin colours, close-cropped coiled/swept hair, glasses,
expressions, tailoring and combat poses remain. No new texture or render pass.

Sixteen-view Chromium/WebKit checks stay at 104 calls per isolated fighter, with
a maximum 17,700 triangles (previously 17,229). 330 unit tests, build, actual-contact,
four-size full-kick framing, bout/lifecycle/context-loss and six mobile cases pass.
No physical-phone FPS or production-anime quality parity is claimed. All protected
home paths are unchanged; the seven principal front-page files match live bytes
before publication. Artwork and CANON records are unchanged.

Ben's clarified creative boundary: AKUMA belongs only within maitradvaita.com,
nowhere else. This records scope; no new character is added by this facial pass.


## 15 December 2026 · Hands and tailored cloth

The dojo fingers use tapered phalange geometry within the existing two-joint hand
rig. Raised, broken topstitches follow the jacket lapel, overlap and back panels,
sharing the torso shoulder weights in one extra draw per fighter. Cloth receives
a subtle bind-pose weave that fades as it becomes subpixel; skin stays smooth.
No new texture, post-processing pass or animation clock. This is incremental
original character detail, not a claim of matching a studio anime production.

Chromium/WebKit detail review covers 16 close-up/action views and finite skinned
deformation through the existing 120 Hz sequences. Maximum isolated fighter:
105 draws / 19,236 triangles (previously 104 / 17,700), within the existing budget.
These headless measurements are not physical-device FPS. Full combat, contact,
framing, lifecycle and six mobile browser checks pass; 330 unit tests and build
pass with the same 10 data warnings. Evidence: local output/dojo-tailoring-2026-12-15.
Front-page source/artwork and combat rules are unchanged.


## 15 December 2026 · Training boot upper detail

Raised toe/side seams and four laced bridges follow the existing boot upper, using
one additional shared-geometry draw per foot. The bridges sit forward of the cuff
so the detail remains readable; muted slate/rose thread separates each fighter.
No sole/contact pivot, footwork, collision, combat timing, or front-page change.
Maximum isolated fighter is 107 draws / 20,516 triangles (previously 105 / 19,236),
inside the existing 110 / 22,000 review limit. No device-FPS claim. Four close-up
views and the 16-pose character sheet were reviewed in Chromium/WebKit.


## 15 December 2026 · Close-up hair material refinement

The author's close-cropped crown has subtle, irregular curl highlights; the rival's
swept planes have fine directional strands. Both receive a restrained blue-grey sheen.
Object-space coordinates keep detail attached during movement, and screen derivatives
fade fine patterns as they become subpixel. The first regular curl grid was rejected
in visual review; varied centres/radii and lower contrast keep the crop from looking
like patterned fabric. Existing silhouettes, hairline, skin and facial geometry stay
unchanged. No hanging locks, added textures, meshes or rendering passes.

The isolated character budget remains 107 draws / 20,516 triangles. Shader arithmetic
increases; unchanged draw counts are not a physical-device performance measurement.
Sixteen-pose screenshots were reviewed in Chromium/WebKit. Unit/build, contact, framing,
lifecycle and mobile browser gates pass; see HANDOFF.md for evidence location.


## 15 December 2026 · Articulated hands and head follow-through

Two-piece opposing thumbs replace the former single ellipsoids; fingers close in a
subtle stagger before meeting the same open/closed endpoints. Gaze follows the torso
with short damping, and confirmed hits add a restrained delayed neck recoil. Everything
uses existing bout time: pause freezes the pose and reset/reduced-motion paths settle
without an independent animation clock. Contact targets, timings and gameplay stay fixed.

Sixteen-pose character review and finite 120 Hz deformation pass in Chromium/WebKit.
Maximum isolated fighter: 109 draws / 20,580 triangles, up from 107 / 20,516 and within
the existing 110 / 22,000 review limit. No physical-device FPS claim. 332 unit tests,
build, contact/framing, full-bout lifecycle and six mobile browser checks pass.
Evidence: local output/dojo-hands-2026-12-15. Front-page source and artwork unchanged.


## 15 December 2026 · Iris detail and combat gaze

Three iris rings with irregular radial pigment replace the simpler two-ring colour
fan. Pupils, irises and highlights move together within a bounded 0.004-unit gaze
range, countering the already damped head turn. Confirmed hit load adds a small
smoothed squint; guards do not receive that extra hit response. Existing expression
blends remain. No separate clock or idle blink, added draw calls, textures or shaders.
Pause freezes gaze/impact, reset restores neutral, and reduced motion omits both additions.

Character identity, silhouette and combat targets/timing stay unchanged. Maximum
isolated fighter: 109 draws / 21,028 triangles, up from 20,580 triangles and below
the existing 110 / 22,000 review limit. No physical-device FPS claim. Sixteen-pose
character sheets pass in Chromium/WebKit; Chromium sheet visually reviewed. 333 unit
tests, build, contact, framing, lifecycle and six mobile cases pass.


## 15 December 2026 · Folded sash and cloth follow-through

The rigid extruded sash is replaced by a closed six-row fabric surface with a centre
fold, a six-millimetre lining and an outward/forward drape. Its belt edge is fixed;
the lower vertices bend with smoothed existing cloth/impact loads and settle during
recovery. The tail curves toward the outer hip to become clearer during turns, while
the raised thigh can still naturally occlude it. No independent animation clock.
Pause preserves vertices exactly; reset and reduced motion return to the authored drape.

One existing draw is reused: maximum isolated fighter 109 draws / 21,060 triangles
(previously 21,028). The deformation updates 36 vertices and normals when its load
changes; unchanged draw count is not a physical-device performance claim. Close-up
review covers rest, turn, hit and return; source/homepage assets remain untouched.


## 15 December 2026 · Finger creases and guarded grip

Each existing finger/thumb segment gains one shallow crease on its flexing side,
preserving the fuller dorsal knuckle. Confirmed guard contact firms the grip and adds
a small smoothed wrist roll, then releases through the existing bout-time load. Hand
centres, arm targets, strike timing and combat rules stay unchanged. No extra clock;
pause freezes the grip and wrist, reset clears the load, and reduced motion omits it.

Maximum isolated fighter: 109 draws / 21,700 triangles (previously 21,060), within
the existing 110 / 22,000 limit. No extra draw/material/texture; no physical-device FPS
claim. Closed/bounded geometry and response at 30/60/120 Hz pass. Character close-up
sheet reviewed; evidence in local output/dojo-grip-2026-12-15. Homepage untouched.

## Coat flex through dodge recovery · 15 December 2026

The existing four closed coat panels now flex beneath their fixed belt edges.
Their lower vertices trail the panel angle, then settle after the dodge or turn;
front and lining receive identical displacement. The mean panel angle over each
frame avoids a larger impulse on slower displays. No new meshes, triangles,
materials, render passes or animation clock. Normals and bounds refresh when the
cloth changes, so CPU work increases; the isolated render count stays 109 draws /
21,700 triangles. Reduced motion removes flex and paused bout time freezes it.
This is a subtle secondary-motion improvement within the current stylized model.

## Weighted dodge stop · 15 December 2026

The existing dodge flow now includes a short, smooth braking load after travel
ends. It feeds the existing hip compression, support shift, forward hinge, neck
counter-motion and cloth follow-through. The knees accept the stop before rising;
a follow-up strike progressively takes over the load. The curve starts and ends
at zero without a velocity jump, has a bounded 70 ms peak, and settles within
360 ms. It only follows an observed dodge, uses bout time and vanishes under OS
reduced motion. No new geometry, draw calls, gameplay timing or collision rules.

## Face, palm and jacket contours · 15 December 2026

The Dojo head keeps its authored facial landmarks, broad eye plane and distinct
jaw profiles. Curved cross-sections and bounded cheek/jaw midpoints soften the
silhouette; the hidden crown keeps its original rings. The palm now has a rounded
heel, pad and knuckle fan, with the existing finger/thumb anchors and articulation.
The skinned jacket uses a rounder 24-point cross-section on its existing bones.
Skin cel transitions are slightly softer, while cloth retains clear light bands.

Geometry is redistributed from tiny iris, finger circumference and bracer-wire
segments into these larger contours. No new meshes, material passes or clocks.
The isolated fighter check measures at most 109 draws / 21,780 triangles (+80),
below the unchanged 110 / 22,000 limits. This is a refinement of the original
procedural fighters, not parity with the supplied high-fidelity video. Home,
shared city models, combat timing and existing weighted motion are unchanged.

## Combo arrival and impact settlement · 15 December 2026

Player strikes reach the renderer already committed. A 50 ms, bout-time bridge
now carries the sampled pelvis, ribs and individual fists into that pose instead
of swapping immediately to full extension. Observed wind-ups retain their exact
contact keys; interrupted arrivals release to the existing guard/recovery blends.
This is a short visual arrival after the confirmed outcome, not a change to hit
registration, cooldowns, damage, costs or input buffering. Reduced motion skips it.

Confirmed contacts also feed a slower knee/hip settlement after the initial recoil:
110 ms to peak, releasing by 520 ms. It adds at most 3.08 cm of local knee compression
and yields progressively to counters and dodges. Soles stay anchored. No new
geometry, render passes, screen shake, flashes or independent animation clock.

## Raven’s grounded momentum · 15 December 2026

The city’s opted-in Raven rig now samples actual speed into separate running,
acceleration and braking weights. The stride and elbows settle progressively when
input is released; the knees accept a bounded 3.5 cm body drop while the ribs and
head counterbalance. Existing coat/scarf follow-through carries the braking load.
The helper uses city time and releases immediately to airborne, flash-step, kata,
laser, dance/pull and reduced-motion handling. It never changes the physics root,
speed limits, contacts, action timing or Àṣẹ. No new geometry, draws or effects.
The shared hero’s default mode retains the previous movement.


## Raven’s air and flash-step weight · 15 December 2026

The city's opted-in rig keeps a compact, asymmetric apex pose with bent elbows
and both knees gathered. Landing absorption peaks at 60 ms and releases by
260 ms; coat follow-through carries part of that load. Flash-step launch and
recovery blend from the previous rendered pose, with bounded joint and body
movement. Recovery ankles counter the hip/knee fold instead of pointing farther
down. Re-jumps take over immediately; kata contact, lasers and dance/pull retain
their own poses. Pause, reset and reduced motion keep their existing contracts.

This pass changes presentation only: the physics root, jump height, travel
range, chain timing, collisions and Àṣẹ gains stay identical. It uses existing
joints and coat geometry, with no additional meshes, render passes or effects.
The default shared rig keeps its earlier animation. The homepage is unchanged.


## Raven’s turns and combat handoffs · 15 December 2026

The city keeps the original Raven model and shared materials. This pass pursues
Ben’s grounded cyberpunk/anime movement direction through the existing rig:
look into a turn, let the hips trail, load the outside leg, and let coat/scarf
rotation trail the ribs. No new geometry, textures or render passes.

LIGHT captures the displayed running/step pose for its anticipation instead of
starting from a generic locomotion pose. After completion/interruption, a 220 ms
release carries that displayed weight back into locomotion; a new action takes
over immediately. The city no longer snaps `me.face` to its aim on LIGHT input:
a shortest-angle turn finishes within 65% of the wind-up (at most 100 ms), before
contact. Aim, damage, costs, recovery locks and the physics position are unchanged.
Reduced motion retains immediate combat facing and the shared rig’s prior poses.
The homepage and its mobile entrance are unchanged. This is a movement refinement,
not a claim of matching the production fidelity of Cyberpunk 2077.


## Raven’s sculpted surfaces · 15 December 2026

The original Raven rig now uses a continuous cheek/jaw profile, a small solid
nose, finer almond eye lines and a slimmer silver moustache. One fitted cropped
hair surface replaces the overlapping caps. Skin tone, silver crop, gold mark,
earrings and the original outfit remain Raven’s own design; no game/anime model
or texture was copied.

Hands have a tapered palm, four curved fingers of different lengths and a
separate thumb. Sleeves/trousers have rounder tapered profiles. The scarf, coat
tails and waist wrap use closed, indexed cloth grids with actual interior folds;
the waist pieces taper and stop higher instead of hanging as flat rectangles.
All surfaces stay on the existing joints and retain the movement/strike timing.

The isolated full model renders in 74 calls / 20,562 triangles, versus 76 calls /
19,002 triangles before: two fewer draws and about 8.2% more geometry. Tiny eye/
lip geometry was reduced to fund the more visible silhouettes. The test budget
is at most 76 calls / 21,000 triangles; this is not a physical-phone FPS claim.
The front page is unchanged. `scripts/check-raven-model.mjs` captures front, back,
face and hand views with fixed studio lighting for repeatable visual review.

## Raven combo continuity · 15 December 2026

The city’s existing `flowingTravel` opt-in now also shapes LIGHT presentation.
The coil takes more of the existing wind-up, hips initiate before the hands,
and the strike eases into the same authored contact frame. The temporary limb
smear rises and falls continuously, capped at 18% extension (previously 60%).
Palm, elbow and crescent recover to a shared guard during the controller's
existing 0.55-second follow-up window. Travel, new actions and expiry still take
over; no extra input lock or resource state was added.

`persephone.js` passes actual hit confirmation and the existing combo window to
`hero.js`. A confirmed hit adds a small support-leg compression and body recoil,
peaking 65 ms after contact and releasing by 240 ms. Misses get no impact load.
Contact poses/times, hitstop, ranges, damage, costs and physics remain unchanged.
Reduced motion retains the previous shared presentation. No new meshes, textures,
post effects or render calls; no homepage or other-room controller changes.

Coverage: `tests/raven-combo-weight.test.js` checks guard/coil continuity at
30/60/120 updates per second, travel/expiry exits, hit versus miss, frozen time,
reduced motion, bounded smear and unchanged world roots. The city browser suite
also verifies that actual target contacts reach the rig and leave a raised guard.
Before/after pose sheets live in Root/output/raven-combo-2026-12-15. They are
fixed-camera inspection views; they do not establish physical-phone frame rates.


## Interior reading and action feedback · 16 December 2026

Connection paths, record outlines and return links share the existing palace
reading shell. Maps fold initially on phones so the record and its actions come
first. New refinement rules exclude the cosmos screen; the homepage is retained.
Dojo readiness/recovery rails read the authoritative action state and preserve
queued-input hints. They introduce no second combat clock or resource meter.
Older working-tree model revisions were superseded by the current shared rig;
those copies were not merged. The city tour reuses the existing city destination,
and adds no renderer, three.js copy or progress store.


## Fighter contours, articulated grip and phone focus · 16 December 2026

Raven retains the authored skin tone, cropped silver hair, jewellery and costume.
The cheek/jaw surface now has bounded relief; smaller irises and a finer moustache
fit the same eye and mouth planes. The shared cel material has an optional
softBands path, enabled only for Raven, that filters the existing four lighting
bands over a screen pixel. Other callers retain their existing shading.

Four fingers per hand share one GPU morph surface. The grip gathers during travel,
flash step and guard; the lead palm opens into its authored strike. Simulation time
owns the blend, including pause/reset and reduced motion. No per-frame geometry
allocation, physics, hit window, root or resource change. Raven's studio view is
76 draws /20,562 triangles (previously 74 /20,562); the existing 76 /21,000 test
budget is retained. Morph vertices/normals consume additional GPU storage.

Dojo faces gain subtle cheek/temple relief and palms gain a metacarpal contour.
Wrist follow-through uses the existing return arc, zero at contact, without moving
the hand target. The sixteen-pose test remains within 109 draws /21,780 triangles
and the existing 110 /22,000 budget. These counts are not device-FPS measurements.

Phone city HUD: TOOLS reveals extra destination links, thread count and projectile
selection/casting. Movement, LIGHT, LASER, step, jump, dance, duel, Àṣẹ and pause
remain available. Escape closes Tools first; pause closes it too. Full dialogue is
kept in the existing pause/history view while its live caption uses two lines.
Portrait and compact landscape use this layout; desktop retains its controls.
The Dojo shows only the active opponent during phone play and restores the full
lineup on pause. Vital meters and touch targets remain present. Homepage unchanged.
