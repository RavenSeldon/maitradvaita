# Anime action language in ÌLÚ

Ben, Dec 12: "learn anime first, then help." This note records the techniques the 3D city now uses for the light kata (Palm → Elbow → Crescent) and the flash step, and where each one lives in the code. Presentation only: costs (8/10/14 Àṣẹ), timing windows, ranges, wall and facing checks are unchanged.

## Techniques and how they map

| Technique (hand-drawn action) | What it does for the eye | Where in ÌLÚ |
| --- | --- | --- |
| **Fluid transitions, held key poses** | Clear anticipation and contact silhouettes remain held; travel, recovery and cloth continue smoothly between them. | Updated 14 December at Ben’s request: `hero.js` evaluates each simulation frame instead of throttling the entire body to 12 fps. `poseKata` still owns the coil/contact holds. Locomotion eases separately, before action overrides, so hit poses and timing remain exact. |
| **Key poses and holds** | Anticipation, strike silhouette, follow-through, each held long enough to read. The fastest part of a strike is the part you barely see. | `hero.js` `kataPhases`: ease into the coil (first 30% of the windup), hold it, snap to contact in the last ≤ 0.05 s, hold contact (≤ 0.08 s), then follow through and settle into one shared guard. |
| **Smear** | One frame where the striking limb stretches along its path, so speed is drawn instead of blurred. | `hero.js`: during the snap, the forearm (Palm), the arm (Elbow, ×1.35) or the shin (Crescent) is stretched ×1.6 along its length, then snaps back. Off under reduced motion. |
| **Impact frame** | On contact the picture briefly becomes graphic: silhouettes in one colour, hard speed lines, then a cut back to the scene. | `look.js` `createPost().impact()`: for two render frames the composite pass turns lit shapes into the stage colour on near-black with radial speed lines from the contact point. Landed hits only; never on a miss; off under reduced motion or when the post pass is off. No extra render pass. |
| **Hit-stop (the hold)** | Time stops for a few frames at contact so the hit lands in the body. | `persephone.js`: 0.05 / 0.06 / 0.08 s per stage on a landed hit (already off under reduced motion). |
| **Camera punch-in** | A quick push toward the impact, held, then released, gives the hit weight without moving the character. | `persephone.js`: field of view −6° for 0.1 s at contact, easing back over 0.25 s. Off under reduced motion. |
| **Effects as hard drawn shapes** | Clean strokes and fronts, not particle fog. | `light-kata-fx.js`: a streak from striker to target and a light front that travels on past the impact and fades with distance (0.16 s). |
| **Ability rules with a visible condition and cost** | An ability is memorable when it has a condition, a price and a consequence the player can see. | The kata: each strike costs Àṣẹ up front, misses still cost, recovery must finish before the next strike, and three clean contacts in rhythm open practice. The planned Blue Light (pull) is designed the same way. Original rules; no franchise technique is copied. |

## Reading list

Supplied for this study. These are cited as the sources for the techniques above; they were not re-read in this pass, so check them before quoting.

- Junya Motomura, *GuiltyGearXrd's Art Style: The X Factor Between 2D and 3D*, GDC 2015 (Arc System Works): https://gdcvault.com/play/1022031/GuiltyGearXrd-s-Art-Style-The and slides https://www.ggxrd.com/Motomura_Junya_GuiltyGearXrd.pdf. Limited animation on 3D models, held key poses and hand-placed frames.
- J.-B. Siraudin, *Demon Slayer's visual grammar*: https://jbsiraudin.github.io/blog/demon-slayer-visual-grammar. Effects drawn as shapes, impact framing.
- *Sakuga animation*, Nihon Narratives: https://nihonnarratives.substack.com/p/sakuga-animation. Smears, timing, holds.

## Limits

- Built from code primitives: there are no hand-drawn frames, so smears are stretched limbs rather than painted ones.
- The impact frame needs the post pass. With `?lofi`, or after the automatic speed fallback, hits keep the light streak, the hit-stop and the punch-in, but not the ink frame.
- The earlier whole-body 12 fps stepper was removed on 14 December. Cloth follows simulation time continuously; no additional clock or render loop was added. Pausing freezes the pose. Physical-phone performance has not been certified.
