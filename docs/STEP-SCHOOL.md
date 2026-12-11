# Step School · Line, Lift, Rhythm

Ben asked for a more anime-inspired urban action presentation and a way to teach the flash step. This pass focuses on Persephone’s rooftop city at `/xi/3d/`. The street simulation, palace, original world layout and existing battles remain in place.

## Learn it, then pass it on

Choose **Learn the flash step** at the entrance, or **Step School** while exploring. The lesson observes your normal movement; it does not teleport you, change your powers or award saved progression.

1. **Find your line.** Aim down a clear street with WASD or your left thumb; press Q or STEP. The guide shows the collision-limited route. Travel at least five metres to complete the lesson.
2. **Borrow the sky.** Press Space or JUMP, then Q or STEP before landing. The lesson checks that the step actually began airborne and travelled far enough.
3. **Three beats. One line.** Land and let the old chain expire. Press and release Q or STEP three times. Each subsequent press has a 0.45-second window after the preceding step ends. All three steps must travel at least five metres, in order. Holding the key or pressing into a wall does not complete the lesson.

There is no failure timer. Retry or leave freely. Completion stays in this page’s memory; no game-save reward is claimed. Starting the emperor duel or café encounter closes the lesson. Pausing hides the coach and resumes it with play. Red Light and knockback do not count as learned flash steps.

## Presentation and movement

- Persephone has an original sculpted face, toon shading and ink contours, articulated knees and elbows, tapered limbs, shaped boots, swept locs and an asymmetrical split coat. Hair and coat respond to movement. Original Black futurist identity, rose tips, gold circlet and red/cyan details remain.
- A nearer offset camera frames the character; fast turns ease along an arc instead of cutting through the character. Pose-captured afterimages and short electrical trails mark completed steps. A contact shadow grounds the character; the lesson’s aiming line stops at collision geometry. Reduced motion suppresses decorative sway, jitter and existing camera effects.
- Façades gain ledges, columns, recessed storefronts, signs, roof details and cables. Seeded closed, shuttered and open bays vary the street. Shared interior textures, asphalt grain and restrained light patches give surfaces depth. The black starfield stays visible.
- Instanced traffic has profiled bodies, glass, wheels, trim and contact shadows; pedestrians have separate heads, torsos, arms, legs and shoes. These are original procedural assets, with no new runtime service or package.
- Baracus’s momentum, vaults, air step, three-step chain, duel and camera response remain. An in-flight step now rejects replacement by a premature press, preventing its final travel/report from being lost. Normal reach remains 13 m, 19 m during flare; the third chain step multiplies reach by 1.35. Red Light remains 30 m and 40 aura outside flare.

This is a substantial stylized browser-game pass, not a claim of commercial-game production scale or a reproduction of another game’s assets. CANON acceptance and private archives are untouched.

## Ownership and checks

Codex coordinated separate character, architectural and teaching modules, then integrated and reviewed the assembled build. These were Codex subtasks, not messages to external Claude/Gemini chats. Baracus’s existing implementation is retained and credited in source history.

`hero.js`, `city-detail.js`, `street-life.js`, `step-effects.js` own presentation. `step-school-state.js` owns pure finite progression; `step-school.js/.css` own the optional coach. `persephone.js` reports only completed, collision-resolved movement to it.

Run `npm test`, `npm run build`, `node scripts/check-step-school.mjs`, `node scripts/check-flash-step.mjs`, `node scripts/check-awning.mjs` and `node scripts/check-aura-projectiles.mjs`. Browser scripts accept `PALACE_ORIGIN` and `PLAYWRIGHT_MODULE`. The school check plays all lessons through keyboard input, validates save preservation and mode transitions, and checks touch layouts and WebKit. Visual screenshots and rendering counters supplement these checks; software GL is not a real-device frame-rate measurement.

## Light Kata · the choreography pass

Ben’s follow-up asked for stronger martial-arts choreography and a light challenge. Press **J / LIGHT** to perform an original Palm → Elbow → Crescent sequence. Each move has a planted anticipation, one contact beat, follow-through and recovery. The pose, light arc and hit test share the same phase clock.

| Move | Aura cost | Wind-up | Contact phase | Recovery | Reach |
| --- | ---: | ---: | ---: | ---: | ---: |
| Palm | 8 | 0.14 s | 0.07 s | 0.22 s | 3 m |
| Elbow | 10 | 0.18 s | 0.08 s | 0.26 s | 2.8 m |
| Crescent | 14 | 0.24 s | 0.10 s | 0.34 s | 3.6 m |

Let recovery finish, then press again within 0.55 seconds to continue the sequence. Misses still spend aura. Insufficient aura, airborne starts and overlapping attacks are rejected. Movement slows to one quarter while committed; jumps, steps, ranged casts and flare wait for recovery. Enemy knockback cancels the sequence. Flash steps build aura for practice.

At the existing floating lanterns, land all three in order to complete **Three Clean Contacts**. Each strike checks distance, facing, height and intervening walls; no remote auto-hit, no damage to pedestrians. A miss resets the clean-contact count. This practice completion stays only in the page’s memory. In the existing emperor fight, valid close-range hits reduce the hold by 2.5%, 3.5% and 6%; the existing opponent attacks and victory rules remain.

`light-kata-state.js` provides immutable timing and hit geometry; `light-kata-fx.js` renders local light accents; the hero rig supplies full-body poses. `tests/light-kata.test.js` covers costs, recovery, finite chain windows, one contact and geometry. `node scripts/check-light-kata.mjs` checks actual lantern contacts, costs, misses, insufficient aura, pause, emperor contact and touch controls. All choreography and assets are original palace fiction.

Baracus’s shared `look.js` post pass is integrated with black-preserving grading, restrained bloom and no edge colour splitting in the rooftop route. Grain is disabled under reduced motion. `?lofi` bypasses post-processing; `?hifi` keeps it enabled, while the default can disable it on slow frames. Both modes and WebKit entry/step/resize were checked. Idle aura now stays quiet until an action or high charge, practice lanterns use shaded surfaces, and crowd limbs are tapered rather than box primitives.

Shared-wallet integration: normal movement now persists its ordinary Àṣẹ gains across city views. The school still awards no separate resource, thread, job or saved completion. Its browser check compares collection progress excluding the shared Àṣẹ balance.
