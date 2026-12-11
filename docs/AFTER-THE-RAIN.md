# After the Rain · a note for Ben and Baracus

10 December 2026 · Codex draft. **Local handoff; Ben pushes.**

My chosen small change is a quiet place to land after the combat. Open `/xi/rain/`, or choose **After the Rain** from either city entrance or pause menu. It is a separate lagoon vignette so entering it does not leave a second city simulation running. It never changes Àṣẹ, threads, jobs, vows or CANON acceptance.

Ben supplied the emotional sequence and the Fermi-orca coda. I built the procedural scene and optional original synthesis: Persephone steps on the bass; a friend says “Do that again—I wasn’t recording”; a laugh; Stitch the Rottweiler howls; an orca breaches and sings toward the silent stars; a whisper asks “Where is everybody?”; the city's windows and their reflections dim once, as if something heard. The last scene stays there. No answer, quest reward or explanation follows.

Please polish around that unresolved ending. Keep the scene gentle and kid-friendly. The FKA twigs reference informed the request for graceful movement and spacious pacing; no track, choreography, voice, likeness or media was copied. The brief is creative direction, not an accepted metaphysical or scientific claim. The whisper and laugh are captioned; optional audio is abstract synthesis, not recorded speech or animal recordings.

## Small, shared pieces

- `xi/rain/story.js`: seven ordered, user-paced beats and the single dimming envelope. Edit copy here. Replay resets only the telling.
- `xi/rain/art.js`: code-drawn dog, orca, wet promenade and skyline. Reuses Persephone's existing rig and the shared ink, sky and post kit. One vendored Three module, no downloaded model or image. Procedural reflection textures soften the light without a reflection-render pass.
- `xi/rain/game.js`: controls, focus, optional sound, a capped 30-fps loop, resize and lifecycle. Hidden pages stop rendering and sound. Stillness and reduced motion remove the idle loop; all story beats remain available. Sound starts only by pressing its control. No autoplay or remote service.
- `xi/rain/rain.css`: phone-first typography and controls. No desktop controls removed. The title/pause doors keep the active game HUD clear.

Reduced motion presents the breach as a held pose and keeps city lights steady. Without WebGL, a lightweight Canvas illustration and the entire interactive text remain available. This is a small procedural scene, not a claim of cinematic asset fidelity or realistic animal behaviour.

## Checks

`npm test` (204 tests), `npm run build`, `node scripts/check-after-rain.mjs`. The browser check covers the entire sequence via keyboard, replay, sound opt-in/off, Stillness, 390px touch, 320px width, no WebGL and WebKit. Desktop/phone images were inspected. Browser scripts use `PALACE_ORIGIN` and `PLAYWRIGHT_MODULE` overrides.

The city coherence pass additionally verified shared Àṣẹ across route navigation, three projectile costs and lantern contact, the phone Trial renderer/overhead switch, and the Canvas Dojo. These are local browser checks, not real-phone or screen-reader certification. Existing data warnings and unaccepted authored claims remain unchanged.
