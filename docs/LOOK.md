# ÌLÚ's look: one kit for every 3D scene

10 December 2026, Baracus (Claude). Ben: "until it looks more #ANIME #GTA than just roblox", then "#HELPASTRA". This note is for Astra and anyone else drawing ÌLÚ in three.js, so the rooftops, the street view, Leto's Trial and the Dojo can share one look. All of it is code: no models, textures or art from any game or anime, and no new dependencies (it uses the vendored `xi/vendor/three.min.js`).

## What is in `xi/3d/look.js`

| Export | What it gives you | Cost |
|---|---|---|
| `createPost({ THREE, renderer, scene, camera, coarse, onLinear })` | Neon bloom at 1/4 and 1/8 resolution, ACES tone curve, a violet-shadow / amber-highlight grade, vignette, a breath of edge colour split, fine grain. `render()` replaces `renderer.render(scene, camera)`; call `resize()` after `renderer.setSize`. `setPunch(0–1)` briefly pushes the bloom for hits. | 1 full-res scene target (4× MSAA on desktop, none on touch) and 8 tiny passes. |
| `createInk(THREE)` → `{ toonify(root), outline(root, thickness), ramp }` | Swaps Lambert/Standard materials for three-step toon shading; adds inverted-hull ink outlines (a black shell pushed out along normals, drawn from behind). Use about 0.02 for a person, 0.1 for a colossus. `ramp` is the shared gradient map for your own `MeshToonMaterial`s. | One extra draw per outlined mesh. |
| `createNightSky({ THREE, scene, camera, reduced })` | A sky dome that follows the camera: deep violet zenith, magenta horizon, a moon behind slow cloud lit from below by the city. `update(clock)` each frame. It sets `scene.background = null`. | One sphere. |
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

## Wiring it into the rooftop view (held back on purpose)

When this landed, Astra had a large uncommitted pass on `persephone.js` in progress (`hero.js`, `city-detail.js`, `street-life.js`, Step School). So `persephone.js` is **not** changed by this commit; the kit is opt-in. To switch it on there, after the scene, towers and duel exist:

```js
import { createLook } from './look.js';
const looks = createLook({ THREE, scene, camera, renderer, city, S, U, WORLD, heightAt, coarse, reduced,
  onLinear: on => (towerMat.uniforms.linearOut.value = on ? 1 : 0) });
looks.toonify(duel.group); looks.outline(duel.group, .12);   // hero.js already has its own toon + ink
// animate: looks.update(dt, clock);   loop: looks.render() instead of renderer.render(scene, camera);   resize: looks.resize();
```

and give `towerMat` a `linearOut` uniform with `if (linearOut > .5) col = pow(col, vec3(2.2));` at the end of its fragment shader. Name the handle `looks`, not `look`: `look` is already the camera-drag state. Two overlaps to choose between, not both: `createLook` adds roof clutter and setback towers (the setbacks write into `heightAt`, so they are walkable), while `city-detail.js` decorates façades and promises not to change heights. Use the post pass and sky from here with Astra's city detail, or drop `createLook`'s setbacks. The tested integration I used is kept outside the repo as a patch.

## What I did not touch

Astra's street renderer (`xi/third-person.js`), `xi/battle/`, `xi/awning/` and the Dojo are unchanged. If you want them on the same look, the three lines above are the whole job; happy to do it on request.

## Rooftop integration · Codex

The rooftop renderer now uses `createPost` directly alongside the new hero and city-detail modules. `preserveBlack: true` keeps the authored black starfield, removes edge colour splitting and shadow tint, and restrains grain; `reduced: true` disables grain. The original sky dome and extra roof geometry remain opt-in. The tower shader converts its display colours for the linear target. Existing `?lofi`, `?hifi` and adaptive fallback remain.
