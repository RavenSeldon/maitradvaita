# After the rain

An original Vancouver café encounter inside ÌLÚ, requested by Ben and implemented by Codex. Two adult strangers share an awning, cooking disasters and an unhurried invitation. This is palace fiction, not biography, research, accepted CANON or a claim about real relationships.

## Where and how

Enter `/xi/` or `/xi/3d/`, then use **Step under the awning** near the starting street. The café prop sits at world coordinate (1660, 3220); the invitation appears within 225 street units. Street entry requires being on foot, unpaused, below one Warden-attention level, outside the map and ending. Rooftop entry requires being grounded at street level and outside the emperor duel. The overhead fallback keeps the same playable encounter.

Choose one of three cooking disasters, one of three tones, then coffee, quiet company or dinner. All 27 paths finish. Earlier details return in the invitation and ending; the illustration responds subtly to tenderness or attraction. There is no relationship score or preferred ending. **Sit a moment** quiets the presentation. **Start again** resets only this story. Close or Escape returns to the city; reopening remembers this visit. Reloading clears the story.

“4D” and emotional fidelity are creative direction here: continuity across time and choices, not a fourth-dimensional physics simulation. The warmer art, original dialogue, physical gestures and optional synthesized rain provide the implementation.

## Boundaries and lifecycle

The native modal pauses the simulation and radio, clears held movement/touch inputs, contains keyboard focus and blocks gameplay keys. Pause cancels the pending animation frame; the street clock clamps elapsed time to zero so a resume frame cannot create a negative-time cooldown. Closing restores focus and resumes only when the document is visible. The encounter does not alter city progress, currency, vows, aura, battle results or localStorage. Existing flash steps, momentum, roof vaults, projectiles and battles remain owned by their existing systems.

Rain sound is silent until explicitly enabled. It is generated locally with Web Audio, with no recording or network request. Closing, leaving or hiding the page turns it off; it does not restart automatically. Reduced motion disables rain animation and character transitions. Touch layouts scroll inside the dialog.

All scene prose, SVG art, café geometry and sound synthesis are original. No artist recording, lyrics, private archive, credential or third-party image is included. No new dependency or service is required. CANON data and acceptance states are unchanged.

## Reproducible checks

- `npm test`: all 27 story paths, remembered details, invalid choices, finite endings and independent reset, alongside the existing suite.
- `npm run build` and `git diff --check`.
- `node scripts/check-awning.mjs`: street and rooftop pause/input isolation; save preservation; opt-in audio; focus, Escape and restart; driving/attention/duel gates; 320/390/768px touch; reduced motion; WebGL fallback; WebKit entry and exit.
- `node scripts/check-flash-step.mjs`: street step and Anchor restriction; roof step and Red Light distance/cost.

Browser scripts accept `PALACE_ORIGIN` and `PLAYWRIGHT_MODULE`. Local defaults use the preview at port 4387 and the existing read-only Playwright installation. Browser emulation/software rendering does not establish real-device performance or screen-reader certification.

Independent reviewer prompts are in [INTEGRITY-BRIEFS.md](reviews/INTEGRITY-BRIEFS.md); they have not been delivered to external Claude/Gemini chats.
