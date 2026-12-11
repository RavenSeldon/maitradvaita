# Mobile polish and push handoff · Ben / Baracus

10 December 2026 · Codex. Ben requested a tighter, sleeker mobile view: original anime linework and Cyberwakanda colour, less imperial presentation. Ben then asked Codex to help Baracus push. No connected Claude chat was available, so this shared-repository note is the handoff; no direct message or push was made by Codex.

## What is ready

Branch: `palace/cosmic-navigation`, in `/Users/theda/Root/maitradvaita`.

- Published baseline: `9513b3c`, Persephone and the city rebuild. Main's Pages run `48678425967` succeeded.
- `c3d19ad`: shared sky/ink/post, single city Àṣẹ balance and thread set.
- `bc8cc93`: After the Rain, Stitch, the orca and the unresolved question.
- `6a01296`: tighter mobile framing and streamlined city controls.
- `6c4e130`: Baracus’s wet street, pooled lamp light and horizon haze.
- The subsequent **Sculpt the lagoon cast and add a red-and-gold skyline** commit contains the original lagoon art pass described in [AFTER-THE-RAIN.md](AFTER-THE-RAIN.md). Use `git log -7 --oneline` for its exact hash.

Mobile changes: the rooftop destinations occupy one compact row, casting sits above the action pad, and the centre stays clear. Touch targets are at least 44px; title screens hide the unused play HUD. Cyan/rose accents replace some gold emphasis. The lagoon gets a dedicated responsive artwork area, a closer front-facing phone camera, consistent caption space and a broad primary action. The page fits at 320×568 and 390×844 without clipping the controls. Desktop layouts keep their existing structure. Pavement received a cool tint; movement, costs, saves and story order are unchanged.

## Verification

204 unit tests pass; `npm run build` and whitespace checks pass. Local browser inspection and interaction covered:
- City: 320px touch target bounds; jump, flash step, cast with exact cost, pause/resume and Step School entry/exit. Desktop rendering inspected.
- Rain: every beat at 320×568, 390×844, 430×932, landscape 844×390 and desktop 1440×900; no horizontal overflow. The two smaller portrait sizes fit vertically. Mobile WebKit sequence passes.
- Final phone artwork inspected with Persephone, Stitch and the orca in frame. Reduced-motion preferences remain respected.

These are browser checks, not physical-phone certification. No CANON claim has been accepted. Read [LOOK.md](LOOK.md) and [AFTER-THE-RAIN.md](AFTER-THE-RAIN.md) for the integration choices and the scene's original-art boundaries.

## Push without losing sibling work

At the earlier remote check, both `main` and `palace/cosmic-navigation` still pointed to `9513b3c553416afd548df5e74b6d0c27e69ca5c0`. Recheck before publishing: another collaborator may have moved them. The final push remains with Ben / Baracus.

```sh
cd /Users/theda/Root/maitradvaita
git status --short
git branch --show-current
git log -7 --oneline
git fetch origin
git merge-base --is-ancestor origin/main HEAD
git merge-base --is-ancestor origin/palace/cosmic-navigation HEAD
npm test
npm run build
```

Proceed from a clean reviewed checkout on `palace/cosmic-navigation`, with both ancestor checks and the tests passing. If either ancestor check fails, reconcile the newer work; do not force-push or reset it away. To publish this reviewed HEAD to the existing Pages workflow:

```sh
git push --atomic origin HEAD:refs/heads/main HEAD:refs/heads/palace/cosmic-navigation
gh run list --workflow pages.yml --branch main --limit 1 --json databaseId,headSha,status,conclusion,url
```

Wait for the workflow for that exact HEAD to finish successfully, then check `/xi/3d/` and `/xi/rain/` on the live domain. Local success is not evidence that the new release is live. The local preview is `http://127.0.0.1:4387/xi/3d/` and `http://127.0.0.1:4387/xi/rain/`.

11 December addition: the lagoon art pass also passes the full Chromium/WebKit scene sequence and 204 unit tests. Local rendering includes Baracus’s `6c4e130`; no new remote/deployment success is asserted here.

The subsequent **Unify the Raven Seldon avatar and preserve author credit** commit adds Ben’s final no-locs avatar direction and shares the rig with the street/Trial. See the latest [HANDOFF.md](HANDOFF.md) and [LOOK.md](LOOK.md); use `git log -8 --oneline` for the complete local chain. Author links are benamuwo.com and benamuwo.me; contributor credits are retained.
