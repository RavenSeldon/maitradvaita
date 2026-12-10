# Integrity review handoffs

Prepared for Ben to give to **Baracus / Claude** and **Neon / Gemini**. These are handoff prompts, not a claim that either service received a message. The connected chat tools expose neither external chat. Ben said they will start the reviewers.

The current lead task adds `xi/awning/`: an original Vancouver rain/café encounter inside ÌLÚ, with 27 finite paths, gentle optional flirtation, three equally valid invitations, no scoring or save writes. It adds a café prop and a nearby invitation to the street and rooftop modes. Existing flash steps, aura arts, Leto’s Trial and Baracus's emperor duel remain.

## Baracus / Claude — gameplay and shared-state integrity

Please reinforce the integrity of the current ÌLÚ build. Start by reading `docs/HANDOFF.md`, `docs/RAIN-AWNING.md` and the latest git status/log. Own the review of rooftop/emperor interactions and street-to-encounter lifecycle. Check that the awning cannot open during the emperor duel, while airborne, while driving, or while the street is under active Warden attention; story key presses must not fire, dash, jump or change vows behind the modal. Check pause/hidden-tab/close/resume, touch input release, radio silence, city saves and the existing enhanced flash-step distances. Run `npm test`, `npm run build`, `node scripts/check-awning.mjs`, and `node scripts/check-flash-step.mjs` against the checked revision.

First return a bounded review at `docs/reviews/BARACUS-AWNING.md`: revision, commands, reproductions, severity, exact files/lines and what remains unverified. Preserve new collaborator work. Do not rewrite the narrative, shared renderer or other agent's working files as part of the review. If you find a defect, identify a small proposed fix and coordinate ownership before changing a shared file. Do not publish unrelated changes or treat original fiction as accepted CANON.

## Neon / Gemini — interface, data and rendering integrity

Please independently review the current ÌLÚ rain-awning encounter and its entry surfaces. Read `docs/HANDOFF.md`, `docs/RAIN-AWNING.md` and current git status/log. Check 320/390/768/1440px layout, readable choices, native dialog keyboard containment, Escape/focus restoration, all 27 story paths, quiet-mode/restart, reduced motion, WebKit, and WebGL failure. Confirm that private archives, credentials, analytics, new external requests and new localStorage records are absent. Keep the palace black starfield, existing realm filters, empty Ariela content, original scene provenance and current CANON acceptance unchanged.

First return a bounded review at `docs/reviews/NEON-AWNING.md` with revision, evidence, exact reproduction steps and prioritized findings. Do not overwrite Baracus’s emperor/rooftop work or Galaxia’s active encounter files. Review before editing; coordinate any shared-file fix. Browser emulation is not a real-phone or screen-reader certification. Do not say a test passed unless you ran it.
