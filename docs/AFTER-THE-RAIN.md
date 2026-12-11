# After the Rain · a note for Ben and Baracus

Updated 11 December 2026 · Codex draft. **Local handoff; Ben pushes.**

My chosen small change is a quiet place to land after the combat. Open `/xi/rain/`, or choose **After the Rain** from either city entrance or pause menu. It is a separate lagoon vignette so entering it does not leave a second city simulation running. It never changes Àṣẹ, threads, jobs, vows or CANON acceptance.

Ben supplied the emotional sequence and the Fermi-orca coda. I built the procedural scene and optional original synthesis: Persephone steps on the bass; a friend says “Do that again—I wasn’t recording”; a laugh; Stitch the Rottweiler howls; an orca breaches and sings toward the silent stars; a whisper asks “Where is everybody?”; the city's windows and their reflections dim once, as if something heard. The last scene stays there. No answer, quest reward or explanation follows.

Please polish around that unresolved ending. Keep the scene gentle and kid-friendly. The FKA twigs reference informed the request for graceful movement and spacious pacing; no track, choreography, voice, likeness or media was copied. The brief is creative direction, not an accepted metaphysical or scientific claim. The whisper and laugh are captioned; optional audio is abstract synthesis, not recorded speech or animal recordings.

## Small, shared pieces

- `xi/rain/story.js`: seven ordered, user-paced beats and the single dimming envelope. Edit copy here. Replay resets only the telling.
- `xi/rain/art.js`: camera, lighting, finite scene animation and disposal. Reuses Persephone’s existing rig and the shared ink, sky and post kit.
- `xi/rain/cast.js`: original sculpted Stitch, a continuous tapered orca mesh with painted markings and shaped fins, and scene-specific poses for Persephone. The city combat rig is unchanged.
- `xi/rain/environment.js`: instanced waterfront windows, rounded towers, two curved spires, skybridges, arcades and wet paving. One painted reflection atlas is distorted by a water shader; there is no second scene render. One vendored Three module, no downloaded model or image.
- `xi/rain/game.js`: controls, focus, optional sound, a capped 30-fps loop, resize and lifecycle. Hidden pages stop rendering and sound. Stillness and reduced motion remove the idle loop; all story beats remain available. Sound starts only by pressing its control. No autoplay or remote service.
- `xi/rain/rain.css`: phone-first typography and controls. No desktop controls removed. The title/pause doors keep the active game HUD clear.

Reduced motion presents the breach as a held pose and keeps city lights steady. Without WebGL, a lightweight Canvas illustration and the entire interactive text remain available. This is a small procedural scene, not a claim of cinematic asset fidelity or realistic animal behaviour.

## Checks

`npm test` (204 tests), `npm run build`, `node scripts/check-after-rain.mjs`. The browser check covers the entire sequence via keyboard, replay, sound opt-in/off, Stillness, 390px touch, 320px width, no WebGL and WebKit. Desktop/phone images were inspected. Browser scripts use `PALACE_ORIGIN` and `PLAYWRIGHT_MODULE` overrides.

The city coherence pass additionally verified shared Àṣẹ across route navigation, three projectile costs and lantern contact, the phone Trial renderer/overhead switch, and the Canvas Dojo. These are local browser checks, not real-phone or screen-reader certification. Existing data warnings and unaccepted authored claims remain unchanged.

## 11 December · red and gold at the lagoon

Ben requested stronger anime presentation, then Red Rising / Morningstar energy. This is an original visual interpretation: dark sculpted spires, thin red-and-gold seams, a crimson horizon crescent, warmer key light, a relaxed hand-on-hip stance and a nearer camera. The shared black moving stars remain; the gentle story and unresolved ending are unchanged. No franchise characters, insignia, prose or assets were added, and no CANON acceptance changed.

The complete Chromium/WebKit scene check, 204 unit tests, build and whitespace checks pass. Phone and desktop images were inspected with post-processing enabled and disabled. A 390px reduced-motion breach frame without post-processing measured 202 draw calls and 95,068 triangles; this is a bounded scene measurement, not a physical-phone performance claim. The existing adaptive post fallback, 30-fps cap, Stillness, reduced motion, hidden-page pause and Canvas fallback remain.

Baracus’s concurrent `6c4e130` wet-street/shared-kit work is preserved. This pass is limited to the lagoon and its documentation, with no duplicated Three runtime or city wallet. The lagoon uses its own reflection shader because the water ripples; it still uses the shared cel ramp, ink, starfield and post pipeline.
