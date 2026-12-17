## 17 December 2026 · Illustrated interiors · local candidate

Based on 6b04e0f. Ben Amuwo supplied visual direction for the interior rooms.
Five original ImageGen panels are encoded at two widths. See INTERIOR-ART.json
for the prompts and paths. The new artwork is editorial. No changes to the
records, acceptance states, gameplay rules, author credits or front-page design.
Keep the front-page freeze in place.

The Reading Room has a direct search action and the three-zone clock before
saved places. The interior clock cycles through local time, Lagos and UTC using
the page clock lifecycle, keeping the choice between rooms until reload. The
Dojo clock sits in the breadcrumb outside live play. The wayfinder's Explore
menu features The Seventh Seat when visible. Its map starts folded on a fresh
visit and respects the reader's subsequent choice. The cyan arrival stroke
runs once and respects Stillness and reduced motion.

423 unit tests and build passed with the 10 existing data warnings. Chromium
and WebKit checks include scripts/check-interior-art.mjs (seven rooms across
four viewport sizes), interior guide, clock mirror, mobile reading order,
reading focus, mobile usability and mobile Dojo controls. The journey check
also passed in Chromium. Seven protected homepage source and build hashes
matched the previous baseline. Browser emulation only. No device performance
claim. Local checkpoint only, no deployment.

## 16 December 2026 · Author-approved cumulative interior publication

Ben requested an explicit push and deployment of the v4 interior candidate. A
fresh checkout from `69064a18a3a423c4e0cf11ad949583e3704d51bc` reproduced all 413
unit tests and the static contract/build (10 existing warnings), with all seven
protected source and built homepage hashes identical. The following historical
candidate entries describe pre-publication checks. This commit is intended for
main and the existing Pages CI gate; actual deployment is verified separately.
Browser runtime, physical-device frame time and visual benchmark parity remain
unverified, not a release-quality claim. No unrelated branch changes included.

## 16 December 2026 · NENOCLOCK and kinetic contact pass (cumulative candidate v4)

The Reading Room alone enables the clock's UTC-offset detail, including civil
DST and fractional offsets, and a restrained neon strip. Default/compact home
clock markup is byte-identical to the cached release; the existing single timer,
visibility and mirror lifecycle remain intact. No worktree-specific clock work
was imported or overwritten.

The Dojo uses bounded, open-centred radial facets for confirmed contacts, with
separate guard/counter/strike/hurt/release colorways in both renderers. No misses
create an impact; no extra timer, particle system, light or postprocess pass.
At most two reused WebGL meshes, only visible at a contact. Stillness/reduced
motion uses a steady, localized accent. Existing attack zones and rules are kept.
The fallback samples the same interpolated presentation with its established
render cadence. A live accepted action now requests one immediate draw instead
of two; queued/ignored actions update the HUD only. A deliberately held Guard
can queue during the last 100 ms of a dodge, cancelled by release or clearing
input. It fires once at landing, not before the dodge ends, and one-beat mode
cannot queue it. No core simulation, vow, cost or timing thresholds changed.

413 unit tests and the static build/contract pass (10 existing warnings).
Added a browser fixture for clock isolation, synchronized offsets, mobile layout,
guard cancellation/landing and contact draw count. It is syntax-checked but NOT
RUN: WebKit aborted at launch; Chromium and local sockets were blocked earlier.
No visual parity or FPS claim. Seven protected source/built home hashes match;
no publish, push, installed-device or unrelated working-tree changes.

## 16 December 2026 · Final interior polish (cumulative candidate v3)

The Dojo review now responds to the latest resolved exchange, including a correct
guard or counter, rather than repeating a superseded mistake. The bounded history
has an explicit recent/total count; exchanges that cost no resolve are labelled
accurately even when they were not deliberate guards. The v2 visual treatment and
Reading paths are retained. 406 unit tests and the static build/contract pass; seven
protected home hashes remain unchanged. Runtime browser and performance review
remain pending. Not published.

## 16 December 2026 · Neon interior and evidence-aware threads (cumulative candidate)

Ben requested an original anime-cyberpunk intensity for the Dojo, with the front
page frozen. The scene has a stronger cyan/magenta keyline contrast, a richer upper
skyline grade, two static geometric neon circuit panels and restrained reflections.
The 2D fallback also uses the signs. No third-party art, geometry/character identity,
game rules, additional animation clocks, image requests, or postprocessing passes
were introduced. The shared shadow/camera and danger cues remain intact.

The Reading connection finder keeps shortest-hop semantics, but improves equal-hop
routes lexicographically: fewer mythic, then proposed, then comparative, then
implicit containment links. A visible count distinguishes each relationship type;
if the all-visible path is less documented and a documented-only alternative
exists, the reader can switch directly. No claim standing or provenance changed.

This cumulative candidate supersedes the earlier patch in scratch.
405 unit tests and static contract/build pass (10 existing warnings); real browser
render, viewport and device performance checks remain NOT RUN due to denied socket
and browser bootstrap. The new signs are not visually certified. Run both browser
engines for Dojo, skyline, contact, framing and Reading connections before release.
All seven protected home hashes are unchanged. No release or push performed.

## 16 December 2026 · Read your bout (candidate)

Ben requested internal improvements with the established front page frozen. The
Stillpoint Dojo now records actual resolved incoming and outgoing exchanges at the
simulation decision points. Paused/finished bouts expose counts, recent exchange
details and one contextual practice suggestion. The last 12 details are retained
in memory; totals cover the bout. No telemetry, save, rule, resource, art, author
credit, homepage presentation or CANON change is intended.

Candidate based on `69064a18a3a423c4e0cf11ad949583e3704d51bc`. 400 unit tests
and static contract/build pass (10 existing warnings). Seven protected home source
and built files match the established hashes. Browser checks could not launch
in the restricted environment (local server socket denied; Chromium process
bootstrap denied). Run `node scripts/check-dojo-review-browser.mjs` and the
full Dojo browser regression before publishing; no visual or device certification
is claimed. Candidate patch only, not deployed.

## 14 December 2026 · Approved cumulative dojo release

Ben approved publication of the reviewed preview with “we push”. This release
collects the face/likeness, tailored shoulder and coat, independent panel recovery,
and mobile lighting passes documented below. Their preview-only notes describe
the earlier review stages; this entry supersedes those holds for this iteration.
306 tests and build passed; 390px/320px combat previews were reviewed. Front-page
files, artwork and carousel remain unchanged. No additional unreviewed features
are included. Physical-device frame rate has not been certified.

## 14 December 2026 · Clearer mobile action band, preview only

Moved CYBERWAKANDA / BEN.MD room signage above the crest so it no longer crosses
fighter heads during close combat. The existing skyline material is quieter
behind the action; the key light is slightly lower and more frontal, and linen
banners are less bright. No extra lights, draw passes or animation loops. Front
page untouched; cumulative dojo pass remains unpublished at port 4396.

306 tests, build and diff check pass. Reviewed 390px and 320px combat views with
no observed browser errors or horizontal overflow. Screenshot:
/Users/theda/Root/output/dojo-likeness-2026-12-14/clearer-light-mobile.jpg.

## 14 December 2026 · Fighter face and hair refinement, preview only

Ben requested fighter-focused refinement, with the front page frozen and review
before publication. Author hair is now a continuous textured, close-cut crown
instead of overlapping rounded clumps. Rival hair uses curved tapered surfaces
instead of straight pyramidal wedges. Both heads have narrower almond eyes,
quieter eye whites/lower lids, revised brows and separate jaw profiles; the author
nose is slightly broader. Existing glasses, facial detail, motion and clothing
refinements remain. No franchise models or new textures were imported.

306 tests and build pass. New topology check covers hair winding, open hairline,
nondegenerate triangles, finite normals and existing camera bounds. Close-up
front/three-quarter/profile review and 390/320px combat review passed without
observed browser errors or horizontal overflow. Captures:
/Users/theda/Root/output/dojo-likeness-2026-12-14/refined-faces.jpg
/Users/theda/Root/output/dojo-likeness-2026-12-14/refined-faces-mobile.jpg
Temporary face-inspection HTML was moved out of dist after review. This is a
stylized prototype improvement, not a claim of Sifu/AAA asset quality. Keep the
cumulative pass local at port 4396 until Ben approves publication.

## 14 December 2026 · Independent coat recovery preview

Still unpublished at port 4396. Front panels now follow the stepping knee sooner;
longer trailing panels settle more slowly in pitch, turn and roll. Dodge lift
remains fast to clear the legs, while the return is eased. Belt anchors, hit
windows, root movement and the frozen homepage are unchanged. The cumulative
preview retains the preceding likeness and shoulder-tailoring work.

305 tests and build pass, including a new 30/60/120 fps regression for separate
panel lag, fixed belt anchors, exact pause and settled rotation. Reviewed dodge,
strike and recovery at 390×844 plus 320px framing; no horizontal overflow or
browser errors observed. Capture:
/Users/theda/Root/output/dojo-likeness-2026-12-14/cloth-recovery-mobile.jpg.
This is a secondary-motion refinement, not a replacement of the character models.
Keep in preview until Ben approves publication.

## 14 December 2026 · Local dojo likeness and tailoring preview

Unpublished preview in astral-glass-release on port 4396. Ben supplied a portrait
and renewed the request for less procedural dojo characters. Author head now has
short natural coiled hair, round open wire frames and restrained facial detail.
No portrait file was added to the public build. Torso profiles now soften the
shoulder shelf; split coat panels use unequal belt-driven folds and rolled outer
edges. Existing sockets, skinning, combat timing and home page remain unchanged.

Validation: 304 tests, build and diff check pass. Mobile 390×844 reviewed through
dodge, footwork, strike and recovery; no browser errors observed. Screenshot:
/Users/theda/Root/output/dojo-likeness-2026-12-14/tailored-mobile.jpg.
This is incremental stylized geometry, not a claim of AAA character quality.
Claude read-only critique was attempted at Ben's request but authentication
expired; no critique was received. Keep this pass in preview pending approval.

## 14 December 2026 · Fluid Dojo and city, phone first

Ben requested the interior gallery's fabulous energy in the Dojo and city, with
more fluid/anime movement and an unchanged home page. Silver/rose rim lighting
now runs inside the existing character shaders; the Dojo floor/trim and city
control surfaces share pearl/rose accents. Skin base colours and action colours
remain distinct. No new meshes, textures or render passes were added.

The city no longer throttles its entire character and cloth to 12 fps. Authored
anticipation/contact holds remain exact while transitions and cloth update every
simulation frame. A filtered locomotion base eases starts/stops before combat
poses override it. One shared shortest-angle turn helper gives both rigs bounded
follow-through; it freezes with simulation time, resets on rewind and yields to
reduced motion. Dojo follow-through yields to attack/guard/evasion. Collision,
root movement, damage, costs, hit windows and progression are unchanged.

Phone city Àṣẹ now occupies a labelled status row, the thread count stays on one
line, and dance/duel/pause controls are at least 44px in landscape as well as
portrait. Existing safe-area offsets and action meanings remain. Original avatar
source credit Ben + Z3THN and prior collaborator credits are preserved.

Validation: 288 unit tests and build pass. Chromium/WebKit cover city control bounds
at 320x568, 390x844, 844x390 and 1440x900, actual movement, touch LIGHT/STEP, paused
pose stability and shader errors; Dojo phone controls, complete fighter framing,
full three-round bout, context fallback and renderer re-entry pass. Actual kata
checks retain 8/10/14 costs, misses, recovery lock, emperor contact and pause; step
checks retain 210 street units, 13m flash, 30m Red Light, 40 charge and Anchor's
restriction. Both engines verify the shared street/Trial/lagoon avatar. Physical
phone frame rate has not been certified. Home, archive and CANON data are unchanged.

Review captures: /Users/theda/Root/output/fluid-city-2026-12-14/.
Implementation notes: LOOK.md and ANIME-ACTION.md. New checks:
tests/fluid-motion.test.js and scripts/check-fluid-city.mjs.

## 14 December 2026 · Folded-light interior galleries

Ben asked for more fabulous internals, with FKA twigs as an art-direction reference,
continuing the release workflow and preserving the home page. This pass interprets
that reference through original folded-silver SVG geometry, pearl and rose type,
black gallery surfaces and more spacious reading/chamber layouts. No artist imagery,
music, quotations or endorsement claims were introduced.

Reading now has three gallery columns on desktop, two at intermediate widths and
one on phones, plus a keyboard-accessible collection jump. NENOCLOCK appears inside
the archive using the existing visibility-aware lifecycle; no second timer system.
Deep chambers share the sculpture and material treatment. Record prose has more
breathing room. Source notes, author acceptance, links and credits remain intact.

Validation: 285 unit tests and build pass. scripts/check-interiors.mjs exercises
Chromium/WebKit at 320x568, 390x844, 844x390 and 1440x1000: overflow, collection focus,
search/reset, clock ticking, chamber navigation and unchanged computed home styles.
Existing journey checks cover saved-place undo, Back/reload/scroll/disclosures,
layer filtering, storage denial and language switching. Browser review images:
/Users/theda/Root/output/palace-interiors-2026-12-14/. No physical-device performance
claim. Home markup/artwork, combat, city and CANON data were not changed.

## 14 December 2026 · Approved Dojo polish and mobile release

Ben explicitly requested finishing the chin/neck polish with Baracus, mobile
verification and publication, while leaving the home page unchanged. Integrated
the approved Dojo preview from neon-front-door into the current main release:
continuous tailored torso and shoulder deformation, flatter fabric profiles,
belt-hinged hems, forward-loaded dodge, original Laugh expression and pose-aware
camera framing. Combat rules and CANON acceptance state are unchanged.

Baracus flagged the head-counter sign during read-only coordination. Measurement
confirmed that lowering .20 to .16 would tuck the face farther down. Kept .20 and
added a small .020 * hipLoad head lift instead. The jaw retains neck overlap and
settles on recovery; the same bout clock owns it. Short portrait and landscape
Dojo layouts now keep the floor, Pause and 44px touch controls within the viewport.

Validation: 285 unit tests; build; Chromium and WebKit mobile checks at 320x568,
390x844 and 844x390; full geometry framing at those widths and 1440px desktop;
three-round bout, pause/resume, context-loss fallback and single-renderer re-entry.
The neck test covers four dodge directions at 30/60/120 fps, recovery and pause.
These are browser checks, not physical-phone frame-rate certification.

Actual-control before/after captures: scripts/capture-dojo-neck.mjs. Motion is
explicitly enabled for comparison; the site's quiet-arrival default is preserved.
The before variant removes only the new head lift through test request routing.
Baracus reviewed the four final dodge/recovery/strike frames read-only and found
no visible neck gap, floating head or HUD overlap. The lift is subtle at phone
scale; Baracus reviewed 390px frames, while Codex checked the smaller viewports.
Review frames: /Users/theda/Root/output/dojo-neck-finish-2026-12-14/.
Homepage entry, artwork, styles, shared app shell, public assets and source data
are unchanged from main 6ff07fd. Earlier preview-only notes below are historical.

## 14 December 2026 · Distinct fighter silhouettes and hip-led guard · preview only

Ben rejected the remaining procedural look and requested a larger silhouette and
movement pass, with an actual mobile preview before any push. No deployment.

Reworked the original characters: smaller, shorter heads; fuller cheek/jaw profile,
less protruding nose, smaller ears, compact beard and distinct hair. Player wears
a longer dark tunic; rival has a shorter jacket, shorter sleeves and tied crown.
Curved folded fabric replaces the flat coat flaps. Broader upper trousers taper
into the boots; shoulder armor is smaller and matte. A lower stance, bladed chest,
tucked chin, inward elbows and higher rear-hand guard replace the shared upright
chest-height guard. Original mesh construction remains; this does not claim an
imported sculpt or Sifu-level animation fidelity.

strikeWeight begins pelvic commitment before the hand's final extension, stays
continuous at the authored impact boundary, and settles during recovery. Pelvis
movement yields to dodge/guard. Head counter-turn helps keep the gaze toward the
opponent; all motion still uses bout time. Combat rules are unchanged.

254 tests pass, including anticipation/contact continuity, earlier cloth flow and
existing limb integrity/alternating-hand tests. Build/diff checks pass. Six actual
rig poses rendered; isolated player 87 draws / 13,236 triangles (previous 77 /
13,084; includes extra garment material groups, excludes room/shadows). Both
Chromium and WebKit camera checks pass at 320/390/844/1440; mobile movement/input
checks pass at 320/390/844. Full bout, pause/context fallback and re-entry pass.
Actual mobile screenshots and live movement recording captured; not phone FPS
validation. Logs /private/tmp/dojo-silhouette-*.log. Deliverables:
/Users/theda/Root/output/dojo-silhouettes-2026-12-14/.

Ben requested Claude critique and explicitly approved sharing the two screenshots
and six relevant dojo source/test files with Anthropic. The read-only CLI attempt
could not authenticate: expired OAuth session. No Claude critique was obtained;
Codex retained creative control and implemented this pass. A scoped brief is in
docs/CLAUDE-DOJO-SILHOUETTE-BRIEF.md; do not claim Claude reviewed these changes.

All earlier unpublished preview refinements remain. Front-page files are still
unrelated local work and were not touched in this pass. New capture helper:
scripts/capture-dojo-mobile.mjs. Wait for Ben's approval before publication.

## 14 December 2026 · Closer exchanges and garment follow-through · preview only

Ben requested another refinement and an actual view of the result. This pass
stays in preview. Camera padding is tighter (minimum 5.6, body bounds ±0.94 x,
−0.05..2.30 y and ±0.90 z) while preserving both complete fighters. Phone render
resolution now caps at 1.5 DPR, matching desktop, and the single soft shadow map
is 1024 square. Muted lapel colours better integrate with the clothing.

A bout-clock-driven cloth flow makes the split hems trail chest turns and strike
recovery, with bounded, damped pitch/yaw/roll. Paused repaints freeze it, new
rounds reset it and reduced motion removes it. Body choreography, hit windows,
costs, damage and controls are unchanged.

Build and 253 unit tests pass. New garment test covers lag, release, pause,
reset and reduced motion. Full three-round bout, pause/resume, context fallback
and route re-entry pass. New check-dojo-framing.mjs measures actual deformed mesh
vertices against the real camera in Chromium/WebKit: separated and close poses
fit at 390/320px, 844px landscape and 1440px desktop, at 2x device scale capped
to 1.5 rendering DPR. Actual screenshots inspected. Logs:
/private/tmp/dojo-refine-*.log; captures /private/tmp/dojo-refined-review.

Higher phone resolution draws up to 2.25x the prior pixels; the shadow map has
4x the prior texels. These are bounded quality increases, not a real-device
frame-rate validation. Profile physical phones before raising either further.

Files: dojo-three.js, dojo-rig.js, dojo-motion.js, tests/dojo-motion.test.js,
scripts/check-dojo-framing.mjs. Front-page preview work remains untouched.

## 14 December 2026 · Graphic lighting and open neon hall · approved release

Ben resumed refinement, describing Sifu as the movement bar, Edgerunners as the
visual floor, Cyberpunk 2077 as the peak and Black Panther as the unifying thread.
After reviewing the preview summary and its visual limitations, Ben explicitly
requested publication: “good. then keep pushin”, followed by “and push”.
This release includes the tested dojo refinement only.

Published **1df8435881214bf8e24c9e84a58fa3521d94be0e**. Pages run
**49314053699** succeeded. Both changed dojo runtime files match the release
live; both front-page runtime files match the unchanged committed versions.
Live three-round bout, pause/resume, context fallback and re-entry pass.
Chromium/WebKit mobile skyline checks pass for delayed loading while paused,
unmount before load, failed-image fallback and re-entry. Logs:
/private/tmp/dojo-neon-live-*.log. This verification is a local handoff note.

The hall now opens onto the city portion of the existing original
nirvana-cyberdojo.webp illustration (one 228.5 KB request). Nested brass/cyan
arches, flank slats and a translucent central screen frame the vista. Restrained
reflected colour stays behind the combat mat. Slim curved pylons replace the
faceted crystal ornaments. Fighters use four-band toon lighting for skin, cloth
and hair, with physically lit metallic fittings; the skin palette is deepened
under the warm key light. Existing skinned geometry, choreography, controls and
combat rules remain unchanged. This is a stronger graphic direction, not
commercial-game visual parity.

The asynchronous skyline loader supports pause, failure and disposal: late
completion never redraws a paused/destroyed scene, a failed load leaves the
procedural city playable, and re-entry creates one renderer. Fallback towers
hide after successful loading so they do not obscure the illustrated skyline. Both source and
reflection textures, plus fighter gradient maps, dispose with the scene.

Validation: build, diff check and 252 unit tests pass. Six actual fighter poses
render with finite skinned vertices. Chromium and WebKit pass delayed-load/pause,
unmount-before-load, failed-image fallback and re-entry checks; mobile controls
pass at 320/390px and 844px landscape. The complete three-round bout, pause,
context-loss fallback and re-entry also pass. Mobile views and the pose study were
visually inspected. Logs: /private/tmp/dojo-neon-*.log; screenshots:
/private/tmp/dojo-skyline-review, /private/tmp/dojo-footwork-review and
/private/tmp/dojo-pose-review. No physical-device performance claim.

Implementation: src/app/dojo-three.js, src/app/dojo-rig.js.
New regression: scripts/check-dojo-skyline.mjs.
Unrelated portrait-viewer preview changes remain local and untouched.

## 14 December 2026 · Continuous fighter surfaces and linked recovery · approved release

Ben requested this pass in preview first, then explicitly approved publication
with “push 4 kobe <3” after the preview summary and quality limitation. This
release includes only the tested dojo refinement; portrait-viewer work stays local.

Published **0e39ef2a2de69911fa241d68e7b0d4635bc32199**. Pages run
**49309141331** succeeded. All four changed runtime files match the approved
commit live; both front-page runtime files remain at their unchanged committed
versions. Live full-bout, pause, context fallback and route re-entry pass.
Chromium/WebKit mobile movement checks pass at 320/390px and 844px landscape.
Logs: /private/tmp/dojo-anatomy-live-*.log. This deployment verification is a
local handoff note; the implementation is live.

The dojo now uses original two-bone skinned arm/leg surfaces instead of separate
limb pieces and exposed joint spheres. Sleeve/forearm material regions share one
surface; adjacent material groups are consolidated. Sculpted boots have a flat
sole, heel, instep and toe box. The silver crop is one swept surface, eliminating
overlapping hair geometry. This is a refinement of the original procedural art,
not imported Sifu assets or a claim of commercial-game fidelity.

Travel shifts the opposing elbow and ribs from actual foot positions. Each hand
now keeps its own extension/recovery when alternating punches; torso rotation
blends through the handover. Hip attachment points follow pelvis rotation. A
rolling sole raises the ankle used by IK so its lowest edge stays on the same
contact plane. All motion remains driven by bout time; pause and reduced motion
remain supported. Game costs, damage, hit timing and controls are unchanged.

Validation: 252 unit tests pass, including skinned-vertex integrity/wrist reach,
flat sole contact, stride settling and alternating-hand discontinuity checks.
Build and diff checks pass. Full 3D bout, pause, context-loss fallback and route
re-entry pass. Chromium/WebKit movement checks pass at 320/390px and 844px
landscape. Six actual rig poses were rendered and inspected, plus mobile combat
screenshots. Isolated fighter rendering uses 77 draws / 13,084 triangles versus
104 draws / 19,180 triangles in the published rig (excludes room/shadow pass;
not a phone FPS measurement). Skeleton resources dispose with the scene.

Logs: /private/tmp/dojo-anatomy-*.log; visual review:
/private/tmp/dojo-pose-review/poses.png and system-temp dojo-three-pZUuXx.
New files: src/app/dojo-anatomy.js, tests/dojo-anatomy.test.js,
scripts/check-dojo-poses.mjs. The unrelated local portrait-viewer preview remains
in place; do not include it accidentally in a future internal release.

## 14 December 2026 · Internal dojo and light-school refinement (Codex)

Ben redirected work from the front door to the internals: Edgerunners expression,
Cyberpunk material/lighting and Black Panther-inspired crafted architecture, with
Sifu-like weight and recovery as the movement target. This pass makes bounded
improvements to the existing original procedural scene; it does not claim the
visual or animation fidelity of those commercial games.

Dojo: planted soles now retain their world heading while hips turn, then catch up
on the lifted step. Closer exchange framing preserves both complete fighters.
Original sculpted collars, asymmetric shoulder panels, split coat tails, bracers
and cloth folds strengthen their silhouettes. Charcoal woven flooring, restrained
cyan/rose trims and one 512px soft shadow map ground the figures. Major body
volumes cast shadows; tiny details and ink shells do not. Resources dispose on
exit/context fallback. The wall signature reads BEN.MD / GALACTIC ORCA. Mobile
buttons show breath costs, recovery and vow locks; the breath meter has a number.

ÌLÚ: Focus view clears more street space while retaining live lesson guidance.
Blue → Red has a native charge/pull/answer meter driven by the existing game
clock and actual 0.8-second answer window. Pause freezes it; completion hides it.
No game costs, damage, hit windows, rewards or save schema changed.

Validation: 248 unit tests and build pass. Chromium/WebKit mobile Blue → Red
checks cover real pull/fusion, charge costs, frozen paused meter, retry, course
switching, saved progress and compact layout. Dojo checks complete all three
rounds and verify rendering stops on pause, context fallback and route re-entry.
Existing Step School keyboard, airborne dash, chained steps, retry, pause and
duel/awning exclusion pass; touch checks pass at 320/390/768px and WebKit.
Combat screenshots inspected at 320px, 390px, landscape and desktop. Local logs
/private/tmp/internal-*.log; screenshots /private/tmp/light-school-review and
/tmp/dojo-three-* (system temporary directory). No physical-phone FPS claim.

Published with Ben’s explicit “Publish this iteration” approval after explaining
that the fighters remain procedural: **d988086d086faf0de48b1b60bab7cca475556080**.
Pages run **49304238395** succeeded. All eight changed application files match
live byte-for-byte; both front-page files match their unchanged committed version.
Live dojo completes all rounds and passes pause, context fallback and re-entry.
Live Chromium 390px / WebKit 320px Blue → Red checks pass, including pause timing,
real fusion, costs, saves and compact layout. Logs /private/tmp/internal-live-*.log.
This deployment verification is a local handoff note; the implementation is live.

The separately completed portrait-viewer swipe/loading work remains LOCAL ONLY
in constellation-wheel.js, author-neon.css and the portrait check scripts. Do not
include those files accidentally in this internal release. The production front
page is deliberately unchanged by this pass.

## 14 December 2026 · Midnight chrome control polish (Codex)

Ben requested one more visual push with BEN.MD remaining the headline. The carousel
controls now have fine chrome edges with garnet/petrol-blue enamel, a distinct
rotary dial, and a lightly bordered character selector. This is CSS only; existing
credits, content, face assets, 44px targets and input behavior are unchanged.
Forced colors restores system colors and visible focus outlines.

Build, Chromium/WebKit comet checks and the full carousel drag/twist/keyboard/
route regression pass. 390px and 320px mobile screenshots inspected in
/private/tmp/comet-orbit-review. Logs /private/tmp/midnight-chrome-*.log.
Published **b677dc897b1584b9d7f0e71e97f5b918640092c9**. Pages run
**49299022152** succeeded. Live CSS matches exactly; Chromium/WebKit checks pass
for chrome detail, next-portrait interaction, BEN.MD headline and forced colors.
This final deployment confirmation is a local handoff note; application changes
are live.

## 14 December 2026 · Celestial engraving around the crowns (Codex)

Ben asked for further artful refinement and to “play,” continuing their approval
to improve the live site. Added fine peripheral arcs, small satellite stars and
an engraved keystone behind Yuji and Dabura: cool silver-blue for Yuji, warm gold
for Dabura. A faint ambient light gives the negative space depth. The active
carousel's connecting threads are finer and less dominant.

This is decorative inline SVG/CSS only: no new bitmap downloads, animation loops,
portrait filters or changes to face pixels. Both ornaments are aria-hidden and
pointer-transparent; forced colors hides them. Existing crown taps, focus return,
22-character selection, comet motion, Stillness and reduced motion remain intact.

Build and 247 unit tests pass. Chromium/WebKit crown checks pass at 320/390/1440px,
including all 15 cutout alpha/filter checks and Enel deep linking. Comet checks
pass in both engines. Mobile/desktop screenshots inspected in
/private/tmp/crown-firmament-review; logs /private/tmp/crown-firmament-*.log.
Published **97686cccc9448259978129efe8893aa7f776dc30**; Pages run
**49298485272** succeeded. Live author-neon.js, author-neon.css and
crown-firmament.js match byte-for-byte. Live Chrome/Safari engine checks pass for
ornament presence, pointer transparency, portrait opening/focus return, five-face
initial loading and phone fit. This final verification is a local handoff note;
all application changes are live.

## 14 December 2026 · Lighter mobile constellation loading (Codex)

Ben asked to make the live site “only better” under their existing publishing
approval. The carousel now loads its nearby arc first: five portraits on phones,
seven on desktop. The crowned pair and active Itachi remain immediate. Distant
faces load as the wheel turns or a character is selected; gallery thumbnails load
when visible. All 22 characters and the original full-resolution assets remain.

A delayed face keeps its frame and name, with a loading status; failed artwork
reports unavailable without blocking navigation. Image listeners and thumbnail
observers are released on route exit. No portrait filters, alpha, layout, dojo
rules or artwork were changed.

Fresh mobile checks measured initial artwork at 3,582,271 bytes versus 9,667,601
bytes on the prior live release (about 63% less). This measures initial artwork
transfer, not a claimed page-load-time improvement; browsing eventually fetches
additional original assets. Chromium/WebKit checks cover delayed/failed requests,
all 22 selections, first/return visits, desktop preload radius, enlargement and
route re-entry. Full carousel drag/twist, keyboard, portrait viewer, comet travel,
Stillness/reduced motion and NENOCLOCK synchronization pass. Build and 247 unit
tests pass. Logs and screenshots: /private/tmp/portrait-loading-*.

The older mobile typography assertion expected unequal secondary text sizes;
360px live and preview both use 32px BEN.MD with 18px names/artists. Updated the
check to preserve that existing hierarchy; no typography change was made.

Published **b8dec26f8a8e5c12ec716fe926a1a05e0f61a259** to origin/main.
Pages run **49297578665** succeeded:
https://github.com/RavenSeldon/maitradvaita/actions/runs/49297578665 .
All three changed application files match live byte-for-byte. Live Chromium/WebKit
loading and comet checks pass, including all 22 faces and delayed/failed requests.
Fresh live Chromium audit: 9 artwork requests, 3,582,271 bytes, five initially
loaded carousel faces, no horizontal overflow. Mobile layouts passed at five
widths in both engines. This deployment confirmation is a local handoff update;
all application changes are live.

## 14 December 2026 · Orbiting comet and fluid recovery live (Codex)

Published **c9ce31e5a70a25f94505301f363c0796914a2551** to origin/main with Ben's
“keep pushing” authorization and requested orbiting red light. Pages run
**49295294453** completed successfully:
https://github.com/RavenSeldon/maitradvaita/actions/runs/49295294453 .
Live red-comet.js, constellation-wheel.js, dojo-motion.js and dojo-rig.js match this
release byte-for-byte. Live Chromium/WebKit comet travel, motion toggle, reduced
motion, modal/offscreen pause, touch-through and NENOCLOCK synchronization passed.
Live full 3D bout, pause/resume, blur, context-loss fallback and route re-entry passed.
The three clean portrait assets remain intact. 247 unit tests and build passed.

Visible motion respects Stillness: the new 44px comet icon next to portrait enlargement
can enable the existing shared motion preference; OS reduced motion remains honored.
No further application changes remain unpublished after this release. This confirmation
note is local only. Logs: /private/tmp/comet-release-{deploy,live,clock,live-dojo}.log.

## 14 December 2026 · Orbiting red light and recovery refinement approved (Codex)

After the verified 4e617c9 release, Ben requested “keep pushing”, then specifically
asked to keep the red light streaking around the carousel as before, with NENOCLOCK.
This release combines the already-tested recovery follow-through below with:

- A thin red orbital streak behind the carousel faces, with a warm core and broad
  faint trail. The original diagonal comet above the two crowns remains present.
  Pure SVG/CSS; no portrait filters, new animation loop or bitmap effects.
- A 44px comet-icon button beside portrait enlargement toggles the existing shared
  Stillness preference. Its label/state follow actual sky motion. Reduced-motion
  preference disables animation and the toggle; the red light stays visible statically.
  Offscreen, hidden-page and enlarged-portrait states pause the orbit.
- NENOCLOCK and crown/orbit time mirrors remain synchronized. The 22-character roster,
  drag/twist controls, clear portrait alpha and crown placement are preserved.

Build and 247 unit tests pass. Chromium/WebKit checks pass for actual orbit travel,
button state, modal/offscreen pause, reduced motion, tap-through and 320px fit.
Clock synchronization/offscreen lifecycle checks and full carousel gesture/keyboard/
route regression pass; mobile screenshots inspected in /private/tmp/comet-orbit-review/.
Dojo recovery was already checked with full 3D bout and both mobile browser engines.
Publishing is authorized; confirm the exact new commit's Pages run and live sources
before claiming this release is live. Logs: /private/tmp/comet-orbit-*.log.

## 14 December 2026 · Release live; recovery follow-through continues in preview (Codex)

Ben approved publishing the current work and then continuing refinement. Commit
**4e617c96a2b3fe2db9de00789cd667d758eba175** was fast-forward pushed to origin/main.
GitHub Pages run **49293426651** succeeded:
https://github.com/RavenSeldon/maitradvaita/actions/runs/49293426651 .
Live author-neon.js, dojo-motion.js, dojo-rig.js and step-school-state.js matched the
release byte-for-byte. Live full 3D bout/lifecycle passed, as did Chromium/WebKit
portrait alpha/filter checks for Golden Grin, Frank Ocean, Tserri and Hisoka.
A generated Tserri corner has alpha 1/255; the edge check now accepts at most that
sub-visible residue while rejecting visible plates. No asset or CSS was weakened
for this test. Live screenshots inspected; deployment is confirmed, not merely queued.
Logs: /private/tmp/dojo-release-deploy.log, dojo-release-live-three.log and
/private/tmp/dojo-release-live-portraits-final.log.

### Subsequent local preview only
- Punch recovery follows a small inward/upward hand arc toward the cheek, with the
  torso settling fractionally later. The arc is zero at both recovery boundaries;
  guard/dodge take priority. Moving quickens torso settling into the next step.
- Dodge hips load first and shoulders follow/settle separately; the head counters
  that shoulder motion. All of this remains presentation-only and bout-clock driven.
- Existing clean-v2 portraits remain unchanged and crisp in carousel/enlarged views.
- Build, 247 unit tests, full 3D bout/lifecycle and Chromium/WebKit mobile
  dodge-to-strike/portrait checks pass. Source syntax and whitespace checks pass.
  Logs: /private/tmp/dojo-return-{build,tests,three-final,mobile-final}.log.
- These later changes are uncommitted in this worktree and only served by
  http://127.0.0.1:4392/ . They have not been pushed over the approved release.

## 14 December 2026 · Current preview approved for publication (Codex)

Ben explicitly instructed: “nah push the work”, “I want to make sure I can see it”,
then “then you keep working”. This supersedes the earlier preview-only restriction
for the validated current release: 22-character carousel/crowns/comet, clean portrait
edges, 3D dojo movement and mobile controls, and ÌLÚ Blue → Red lessons. Subsequent
refinements can continue locally after verifying this release on maitradvaita.com.
All 246 unit tests, build, final full 3D bout/lifecycle, mobile controls and carousel
swipe/twist/keyboard/route checks passed before release preparation. Deployment is
not confirmed by this note; verify the exact commit's Pages run and live assets.

## 14 December 2026 · Directional dodge flow and clean carousel edges (Codex)

**LOCAL PREVIEW ONLY — Ben has not approved publication.** Continue in this preview
worktree; the separate Root/maitradvaita checkout is not the current dojo/carousel build.

### Dojo transitions
- Directional evade compression/lean now follows the actual dash vector and carries
  through a short landing. World-space direction survives turning toward the rival.
  Hands draw into guard while evading; the residual strike pose yields to the dodge.
- Each step retains its own duration/lift through the end of a dash, uses a lower
  dodge step and keeps one support foot. A bounded low skid prevents fast travel
  from stretching the trailing ankle beyond the stance. Ordinary small movements
  retain their contact anchors. No damage, cooldown, input or invulnerability changes.
- Animation remains bout-clock driven, freezes on pause and clears on round reset.
  Stillness removes secondary dodge sway, including when toggled on a paused frame.
  These are procedural improvements, not Sifu production animation.

### Portrait edges
- Replaced Hisoka, Tserri and Frank Ocean references with versioned clean-v2 WebP
  cutouts. Built-in image editing repaired the matte fringe and removed stray outer
  detail while preserving the portraits and internal stars. No CSS blur, screen blend
  or radial black fade was added. Originals remain available.
- 1122×1402 files encoded at WebP quality 90 with full alpha quality: approximately
  482/592/483 KiB. Both the carousel and enlarged view use the new files automatically.
  Crown placement, 22-member roster, gesture controls and red comet remain intact.
- Reviewed all three on the real midnight canvas in Chromium and WebKit at 390px.
  Source/edit provenance: docs/PORTRAIT-EDGE-CLEANUP-2026-12-14.md.

Validation: build and 246 unit tests pass (10 pre-existing data-contract warnings).
Motion tests cover directional landing, pause/reset/stillness, support contact, step
continuity and fast-dodge reach limits. Chromium/WebKit footwork checks pass at
390/320/844 widths. Mobile portrait decode/alpha and motion-enabled dodge-to-strike
smoke pass in both engines. Final full 3D bout/lifecycle checks pass. The complete 22-portrait wheel regression
passes touch swipe/twist/cancel, desktop drag, keyboard and route re-entry.
Final browser evidence/logs: /private/tmp/flow-portrait-review/,
/private/tmp/flow-portrait-review.log, /private/tmp/dojo-flow-*.log,
/private/tmp/portrait-clean-wheel.log. No commit, push or deployment.
Preview: http://127.0.0.1:4392/ .

## 14 December 2026 · Looser guards, alternating strikes and neon contours (Codex)

**LOCAL PREVIEW ONLY — approval still required before publishing.** This follow-up
focuses on less rigid dojo fighters and clearer fantasy-cyberpunk atmosphere on mobile.

- Arms now use two-bone IK with fixed upper-arm/forearm lengths and clamped reach.
  Guards sit closer to the body; the free hand returns toward the cheek during strikes.
  Player punches alternate lead/rear hands, with opposing hip/shoulder rotation and a
  rear heel lift. Handedness persists through recovery to prevent a pose snap.
- Brief strike/recovery damping, asymmetric ready hands, shoulder movement, lower
  guarded hips, kick counterbalance and settling sash/hem motion soften transitions.
  Animation uses the existing bout clock; pause and reduced-motion behavior remain.
  Combat damage, hit timing, movement inputs and costs are unchanged.
- Thin inverted-hull contours help separate silhouettes. Stronger cyan/rose floor
  pools, six perimeter light arcs and a restrained violet wall wash extend the astral
  hall. No external model, postprocessing pass, shadow map or new animation loop.
- These remain procedural fighters, not Sifu-quality authored animation. Browser
  viewport checks do not establish performance on physical phones.

Validation: build passes (10 existing contract warnings); all 243 unit tests pass,
including fixed arm lengths/reach limits and deterministic reduced-motion ready pose.
Full 3D bout, real render calls, pause/resume, blur, context-loss fallback and route
re-entry pass. Touch footwork regression passes Chromium and WebKit at 390, 320 and
844 widths, including diagonal drag, outside release, blur, direction-button fallback,
step-mode timing and counter cues. Desktop/mobile wind-up screenshots inspected in
/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/dojo-three-Lgo2mw/ .
Logs: /private/tmp/dojo-fluid-{build,units,three,footwork}.log.
No commit, push or deployment. Preview: http://127.0.0.1:4392/#/node/motif-stillpoint-dojo .

## 14 December 2026 · Weight shifts, astral training hall and Blue → Red lessons (Codex)

**LOCAL PREVIEW ONLY — Ben must approve before publishing.** Requested sequence:
refine Sifu-inspired dojo movement, then teach Blue Light → Red Light in ÌLÚ, with
3D elements moving toward fantasy cyberpunk / Edgerunners references.

### Dojo movement and scene
- Added presentation-only support-foot weight transfer, lateral/forward lean from
  velocity and acceleration, braking settle, shoulder counter-rotation and steadier
  head balance. The hips now drive the leg IK origins, including strike recovery.
- Shorter steps at speed, capped foot anticipation and gentle swing-foot roll reduce
  long skating strides. Existing contact anchors, gameplay positions, timing, costs
  and controls remain intact. All motion derives from bout time; pause freezes it.
  Stillness / reduced motion use a grounded neutral balance without secondary sway.
- Hall: deeper indigo slats, stronger cyan and rose rim light, split luminous halo,
  faceted violet pylons and narrow light shafts outside the sparring circle. Fine
  emissive jacket seams distinguish the partners. The timber training floor stays
  warm and readable. No external assets, postprocessing pass, shadow map or extra loop.
- These are procedural rigs and incremental animation/art improvements. Do not claim
  Sifu or Cyberpunk production fidelity or measured physical-phone performance.

### ÌLÚ lessons and practice crystals
- Step School now offers two independent courses: the original three footwork lessons,
  and two Blue → Red lessons. Switch courses directly; the original finish also offers
  the light course. Intro entry now names both footwork and light.
- The light course observes completed blue pulls and collision-resolved fused travel.
  It requires a fresh successful pull, the actual 0.8s answer window, and at least 5m
  of fusion travel. Presses alone, plain red, collisions and malformed events cannot
  finish the lesson. Normal 25 + 40 Àṣẹ costs apply; STEP earns the needed charge.
- Live guidance covers charge, facing the nearest lantern, stepping back, stillness,
  readiness, landing and the fusion window. Keyboard R / touch 青光 → 不二 instructions
  use the same existing control. Pause, duel and awning behavior remains intact.
- Existing three practice lanterns are now faceted luminous crystals with thin cyan
  and rose rings; hit rules/targets remain intact. No reward, collection flag or extra
  save was added. Coaching panels leave mobile light controls available; the old
  title fade is hidden immediately when entering lessons.

Validation: build, syntax, whitespace and 241 unit tests pass (10 existing contract
warnings). Full dojo three-round browser bout, pause/resume, context-loss fallback,
route re-entry and Chromium/WebKit footwork checks at 390/320/844 pass. Both browsers
complete the new light course at 1440×900, 390×844 and 320×568 through real keyboard or
touch, including costs, unchanged collection saves, retry, pause and course switching.
Original Step School regression passes the full keyboard course, 320/390/768 touch,
reduced motion, WebKit entry, and exclusion during duel/awning. Final crystal/small-phone
smoke passes Chromium 390 and WebKit 320. Screenshots inspected in
/private/tmp/dojo-footwork-review/ and /private/tmp/light-school-review/ .
Logs: /private/tmp/dojo-light-{build,units,three,footwork,step-regression}.log;
/private/tmp/light-school-run3.log and /private/tmp/light-school-final.log.
No commit, push, or deployment. Preview remains http://127.0.0.1:4392/ .

## 14 December 2026 · Dojo footwork and readable sparring cues (Codex)

**LOCAL PREVIEW ONLY.** Ben invited further coherent dojo / ÌLÚ improvements.
This pass changes the dojo; ÌLÚ's existing Step School was inspected but not edited.

- Live bouts default to a 360-degree thumbstick. Drag distance controls movement
  speed with a small dead zone. Direction buttons remain selectable under Footwork
  before entry; one-beat mode always retains the buttons. Keyboard controls remain.
- The stick fits the existing 92px control row. A second finger can hold Guard while
  the first moves. Release outside the stick, pointer cancellation, blur, pause,
  resize and room teardown clear the stick. No extra animation loop or persistence.
- Added a compact cue on the floor for marked circles, cut lanes, sweeps, the final
  0.23s impact window, recovery and counter opportunities. Cue text respects range,
  the Echo vow, low breath and player recovery; it does not promise an unavailable
  strike. Existing accessible readout and event announcements remain; decorative
  cue does not repeatedly interrupt screen readers. No flashing or auto actions.
- Core balance, opponents, art and city saves are unchanged. This is a control and
  readability improvement, not a claim of Sifu / Cyberpunk-level animation fidelity.
- Suggested next ÌLÚ work: extend existing Step School with Blue / Red Light sequence
  practice. Its current three lessons cover basic, aerial and chained flash steps.

Validation: 239 unit tests; build passes with 10 existing contract warnings.
Chromium / WebKit at 390×844, 320×568 and 844×390: diagonal stick movement, outside
release, blur, directional fallback, one-beat impact/counter cues, 44px actions,
viewport fit. Chromium real multi-touch: simultaneous stick+guard and cancellation.
Full three-round 3D bout, pause/resume, graphics-loss fallback and route re-entry pass.
Screenshots inspected in /private/tmp/dojo-footwork-review/ . Logs:
/private/tmp/dojo-footwork-{build,units,browser,mobile,three}.log.
No physical-phone frame-rate or thumb-comfort claim. Nothing committed or published.

## 14 December 2026 · Restored top carousel, crowned upper tier and red comet (Codex)

**PREVIEW ONLY.** User explicitly rejected the gallery and clarified: keep all anime
faces in the carousel, keep the carousel at the top, with Yuji and Dabura above it.
The gallery from the previous pass is removed. Do not reintroduce it.

- One carousel now contains both the larger pinned Modulo Yuji / Dabura crown tier
  and the hand-driven portrait orbit immediately beneath it. All 22 roster portraits
  remain selectable, including the new Kenjaku and refined constellation assets.
- Moved the single red comet SVG behind the whole carousel so its hot red streak is
  visible in the opening mobile composition. It remains decorative and respects
  Stillness, reduced motion and page visibility; it pauses when the carousel leaves view.
- Mobile layout prioritizes crowns, moving portraits and controls above the bottom
  dock at 390×844. The Orca follows the carousel; desktop places it beside the carousel.
  The two crown images stay larger than the active orbit portrait.
- User authorized further coherent improvements. Added a compact native character
  picker inside the carousel, with all 22 names, so Luffy / Amaterasu / Kenjaku can
  be reached directly without an external image gallery. Selection synchronizes the
  orbit, dial, status and detail viewer. Existing swipe / drag / twist remains.
- Kept the refined assets and all music/author text. No new image generation this pass.

Build, syntax and whitespace checks pass. Chromium/WebKit crown, alpha, portrait,
picker and layout checks pass at 390/320/1440. Comet tests pass real optional motion,
offscreen pause, reduced motion, unique gradients and touch-through. Shared clock
checks and 237 unit tests pass. Full 22-portrait gesture regression passes desktop drag, real touch twist/swipe,
vertical scrolling, cancellation, keyboard, resizing and route re-entry.
Final screenshots inspected: /private/tmp/author-crowns-review/ .
Logs: /private/tmp/restored-orbit-{build,crowns,comet,wheel,clock,units}.log.
Local preview rebuilt at http://127.0.0.1:4392/ . No commit, push or deployment.

## 13 December 2026 · Visible 22-star roster and finer crowned portraits (Codex)

**PREVIEW ONLY — approval required before publishing.** User asked for at least 15
anime constellations, every requested character, and Modulo Yuji + Dabura explicitly
larger and crowned above the rest. They confirmed the newly attached character is Kenjaku.

- Reworked Yuji, Dabura, Luffy and Amaterasu with fine stellar pointillism and open
  alpha space using Urek and the Astral Orca as visual references. Added Kenjaku from
  the user's reference. Luffy received a second targeted pass to restore a clear,
  bright grin and smiling eyes at mobile size. Earlier assets remain non-destructively.
- Labels now say **Modulo Yuji**. Crown images are 300px tall desktop / 200px mobile,
  compared with 150px / 144px in the gallery; the two gold crown sigils remain visible.
  Both crowns and the Orca fit above the navigation dock at 390×844.
- Added an always-visible, named 22-portrait gallery below the crown/Orca row.
  Luffy, Amaterasu and Kenjaku lead its order. Nothing is hidden behind a collapsed
  roster; all images can be scrolled to and each opens the native detail viewer.
  “Spin the sky” moves to the existing gesture-driven carousel below the gallery.
- Gallery is derived from the same slide list as the carousel, preventing roster drift.
  Opening and closing a gallery portrait restores focus to that exact tile.
- Fixed a WebKit ResizeObserver feedback warning by deferring actual width changes
  to a single animation frame, skipping unchanged widths and canceling on disposal.
- No dojo behavior or production deployment changed in this pass.

Final assets, exact built-in generation prompts, and the complete roster:
[STELLAR-ROSTER-2026-12-13.md](STELLAR-ROSTER-2026-12-13.md).
This supersedes the previous section's 21-portrait count and first-generation crown art.

Validation: build (10 existing warnings), 237 unit tests, syntax and diff checks pass.
Chromium/WebKit crown + complete roster + alpha + focus checks pass at 390/320/1440.
Portrait viewer checks pass at 390/320/landscape. Full 22-portrait carousel regression
passes desktop drag, real touch swipe/twist, cancellation, keyboard, reduced motion,
resize and route re-entry. Both NENOCLOCK mirrors pass synchronization and pause/resume.
Screenshots inspected at /private/tmp/author-crowns-review/ (front + visible gallery);
logs /private/tmp/stellar-v2-{build,units,crowns,wheel,focus,clock}.log.
No physical-device performance claim. Rebuilt local preview: http://127.0.0.1:4392/ .
Nothing committed, pushed or published.

## 13 December 2026 · Twin crowns and transparent constellation portraits (Codex)

**PREVIEW ONLY.** Latest instruction remains “keep it in preview till I approve.”
Local preview: http://127.0.0.1:4392/ (serves dist). No commit, push or deployment.
Continue in this worktree; preserve prior uncommitted changes. The separate Root checkout is not this preview.

Yuji and Dabura now form the two pinned, clickable crown portraits above the full
constellation, with Ben.MD credited in the heading. The mobile order puts both crowns
and the Astral Orca before the longer carousel. A quiet NENOCLOCK reading shares the
existing world-clock timer; both compact readings sleep when every clock is offscreen.
The red Gothic lightning L is visible beside the title. Kendrick Lamar joins the music
metadata while the three established lead artist names remain prominent.

The carousel now has 21 portraits: the existing eleven plus Amaterasu, Benimaru,
Giorno, Enel, Katarina, Death D. Kidd, Monkey D. Luffy, Kizaru, Yuji and Dabura.
All ten new assets have real alpha transparency, no CSS black fade or image mask.
A restrained star map surrounds the active silhouette; reduced motion/Stillness
preserves a static composition. Visual spacing stays generous as the roster expands.
The two crowns open the existing portrait dialog, and closing restores the chosen
crown's focus. Query links select a new portrait and bring the orbit into view, e.g.
http://127.0.0.1:4392/?portrait=enel#/ .

Asset paths, exact generation prompts and provenance:
[CONSTELLATION-ASSETS-2026-12-13.md](CONSTELLATION-ASSETS-2026-12-13.md).
These are stylized constellation interpretations of user references. Kizaru had no
supplied attachment and was generated from the named character.

Dojo appearance also refined from the supplied references: fitted dark teal jacket,
ivory lapel/frog closures, split hem, faceted jaw, swept hair and articulated wrapped
hands. Movement and bout rules are unchanged in this appearance pass. It remains a
procedural prototype below Sifu/Cyberpunk 2077 fidelity; do not claim equivalence.

Validation:
- Build and all 237 unit tests pass; 10 existing data-contract warnings.
- Carousel: all 21, desktop drag, actual touch swipe/twist, cancellation, vertical
  scrolling, keyboard, reduced motion and route re-entry pass. The longer layout
  exposed a test timing issue: await lazy assets explicitly and wait for the actual
  dial rectangle to settle after native scroll inertia before measuring touch coordinates.
- Crown/alpha checks pass in Chromium and WebKit at 390, 320 and 1440 widths; 14 cutouts
  including the four existing corrected portraits have substantial transparent areas
  and transparent corners (Kizaru has one corner at alpha 1/255). No opaque rectangle.
- Portrait dialog checks pass in both engines at 390, 320 and landscape, including
  focus return, keyboard selection, viewport fit and the first-visit portal.
- Both compact clocks synchronize with the world clock and pause/resume correctly.
- Final dojo 3D check passes complete bout, pause/resume, blur, context-loss fallback
  and route re-entry. No physical-device GPU/thermal or motion-fidelity claim.
- Syntax and git diff whitespace checks pass.

Screenshots inspected: /private/tmp/author-crowns-review/ (mobile and desktop fronts,
Enel selection), /private/tmp/portrait-focus-review/ (dialogs), and
/private/tmp/dojo-reference-review/ (synthetic contact pose).
Logs: /private/tmp/crowns-{build,units,wheel,focus,clock,check}.log and
/private/tmp/dojo-reference-three.log. Preview is rebuilt with all ten new assets.

## 13 December 2026 · Grounded dojo presentation, still below the requested visual bar (Codex)

**PREVIEW ONLY.** Ben explicitly resumed dojo refinement with Sifu movement and
Cyberpunk 2077 as the visual benchmark. No push or deployment is authorized. This
remains a procedural prototype; it does not meet that character/art fidelity yet.
Continue from this worktree, preserving all accumulated uncommitted front-page work.

- Replaced the flat green practice disc with warm timber grain, a dark perimeter and
  a fine light inlay. Reduced ambient fill, separated warm key / cyan rim lighting,
  and lowered the camera angle while retaining automatic framing of both fighters.
- Tapered sleeve/limb profiles, smaller joints and fists, lower stance, torso/hip
  transfer and a rear hand that protects the chin during commitment. Round two now
  shows an elbow; round three carries the kick forward. Bout rules are unchanged.
- Added pure `strikePose`: extension reaches maximum exactly at the simulation's
  windup boundary, then follows through and settles continuously into guard. Tests
  cover contact and continuity across variable windups.
- Visual contact-pose review exposed reversed lead-foot placement and a knee solver
  that ignored lateral movement. Corrected the lead stance, added full 3D two-bone
  `solveKnee`, and deferred initial rig posing until the actual scene position is
  known. New tests assert stance and equal segment lengths under lateral movement.
- Four small contact-shadow planes share the existing shadow texture/material;
  lifted feet hide their contact shadows. No shadow-map pass or animation loop added.
- Completed requested front-page text: GALAXYGANG / SDEEZ! in the existing banner
  metadata, and “Still here. Still me. Still Ben.” below the primary composition.
  Artist names/order, Orca and NENOCLOCK remain intact.

Build and 237 unit tests pass (10 existing data-contract warnings). Front carousel
check passes, including touch/twist and mobile Orca dock clearance. Final dojo browser
reruns are recorded in `/private/tmp/dojo-grounded-{three,mobile}.log`: complete bout,
pause/resume, blur, WebGL-loss fallback, re-entry, Chromium/WebKit 390/320/landscape,
44px controls and touch cancellation. No physical S23 or sustained GPU/thermal test.
Deterministic contact/recovery captures: `/private/tmp/dojo-grounded-review/` (synthetic
render review, not gameplay captures). Browser tests save actual UI screenshots at
paths printed in their logs. Nothing committed, pushed or deployed.

Preview: http://127.0.0.1:4392/#/node/motif-stillpoint-dojo

## 13 December 2026 · Direct portrait selection; preview hold reconfirmed (Codex)

Ben clarified that “push” means **keep refining in preview**, not publishing. There
is still no permission to push or deploy. Production remains aaa2c97.

Added a horizontally scrollable thumbnail strip to the full-size portrait dialog.
All eleven faces can be chosen directly; the current thumbnail is highlighted and
kept visible when navigating. Next/previous, arrow keys and Home/End work together,
and the main carousel retains the selected portrait after closing. The counter now
sits in the dialog header. Main-page dimensions, Orca, comet and NENOCLOCK unchanged.
No new assets, timers or image processing.

Extended `check-portrait-focus.mjs` passes Chromium and WebKit at 390×844, 320×568 and
844×390: direct selection, single active thumbnail, visible keyboard selection,
onscreen controls, Escape / restored focus and the nested portal flow. Build passes;
diff check clean. Evidence: `/private/tmp/portrait-strip-{build,check}.log`.
Capture: `/private/tmp/portrait-focus-review/chromium-390-strip.png`.
Preview: http://127.0.0.1:4392/#/

## 13 December 2026 · NENOCLOCK visible in the mobile orbit (Codex)

**Still preview only; no publication approval.** Ben asked to keep improving, with
NENOCLOCK emphasis. Added a compact live local-time reading beside the mobile portrait
controls, retaining the drag/twist hint, full Orca, comet and full-size portrait view.
The existing three-zone clock remains below the Orca on mobile and leads on desktop.

`mountNenoclock` now serves the mobile mirror from the same timer and sampled instant.
It tracks visibility per observed element, so the mirror keeps updating while the
full clock is below the viewport, and stops when both views are offscreen or the tab
is hidden. The duplicate reading is decorative for assistive technology; the full
clock retains its accessible labels and quiet timer semantics. No new timer or RAF.

Build and 235 unit tests pass. New `scripts/check-clock-mirror.mjs` passes Chromium
and WebKit: synchronization, visible-mirror ticking with offscreen main clock,
offscreen pause/resume and desktop restoration. Carousel gesture, portrait count,
responsive controls and 390px Orca dock-clearance checks pass; diff check clean.
Evidence: `/private/tmp/nenoclock-orbit-{build,units,check,wheel}.log`.
Capture: `/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/constellation-wheel-lwxd5M/cosmos-intro-390.png`.
Preview: http://127.0.0.1:4392/#/

## 13 December 2026 · Dramatic comet and full-size portrait inspection (Codex)

**PREVIEW ONLY — still awaiting Ben’s approval. Nothing pushed or deployed.**
The latest request is stronger red-comet drama and clearer mobile anime faces, with
Orca and NENOCLOCK preserved. No changes to the sparring dojo in this pass.

- Extracted original SVG artwork into `src/app/red-comet.js`: wider layered red tail,
  plasma-like streamers, larger ivory-hot head, radial glow and fine sparks. Existing
  Stillness / reduced-motion / offscreen pause behaviour remains.
- Added a 44px expand control to the carousel. Its native dialog displays larger
  portraits using the existing high-resolution assets, with next/previous controls,
  arrow-key navigation, polite portrait-name announcements and Escape to close.
  Chrollo and Beyond Netero get tailored framing. No image files were altered.
- Fixed WebKit’s button-tab behaviour inside the modal with a short explicit focus
  cycle and return to the opener. The portal’s outer keyboard handler now yields to
  the portrait dialog, so Escape closes the portrait without dismissing the portal.
  The comet pauses while the enlarged portrait is open; dialog/observers are removed
  when the carousel is destroyed.
- Preview build passes with the same 10 existing data-contract warnings; 235 unit
  tests pass. Carousel gesture / dock clearance and comet preference tests pass.
  New `scripts/check-portrait-focus.mjs` passes in Chromium and WebKit at 390×844,
  320×568 and 844×390, including the portal’s nested-dialog flow and restored focus.
  `git diff --check` passes. No physical S23 performance claim.

Evidence: `/private/tmp/front-drama-{build,units,wheel,comet,focus}.log`.
Review: `/private/tmp/front-clarity/mobile-home.png`,
`/private/tmp/front-clarity/portrait-0.png`,
`/private/tmp/portrait-focus-review/webkit-390-beyond.png`.
Preview: http://127.0.0.1:4392/#/

## 13 December 2026 · Mobile clarity and the red comet (Codex)

**PREVIEW ONLY.** Ben requested clearer mobile anime faces / Orca, midnight neon and
NENOCLOCK, then explicitly added a hot red comet behind the front-page characters.
No publication approval was given. Production remains aaa2c97. The front page remains
the active priority; the sparring dojo aesthetic remains unaccepted.

### Visible changes

- Mobile portraits increased from 180px to 200px, with dimmer neighboring slides and
  crows kept at the edges. Beyond Netero’s wide portrait now fills a 250×200 viewport,
  making the grin readable; Chrollo’s crop is taller with a less aggressive zoom.
- The full Orca image is 176px tall instead of 154px, with its edge mask removed and
  restrained brightness over a blue midnight glow. Nigeria caption remains visible.
  The music dedication now shares a tighter row to keep both artworks above the dock
  at 390×844. Controls retain 44px touch targets.
- NENOCLOCK has a darker blue plate, crisp brighter digits and clearer dates.
- Added original inline SVG red comet: layered tail, ivory-hot core and red light
  behind the constellation. No image assets were regenerated or modified. Unique
  gradient IDs avoid clashes between portal and home instances. No pointer capture.
  Optional 12-second gliding motion follows Stillness / reduced motion; an
  IntersectionObserver and page visibility state pause it offscreen or in a hidden
  tab. Both observer lifetimes are disposed on carousel teardown. No new RAF loop,
  remote resource, flash or full-screen overlay.

### Verification

Build and 235 unit tests pass. `check-constellation-wheel.mjs` passes all eleven
portraits, desktop drag, real mobile swipe/twist, cancellation, keyboard, responsive
restoration, reduced motion and re-entry; Orca clears the 390px mobile dock.
New `check-front-comet.mjs` passes in Chromium and WebKit: decorative SVG / unique
IDs, Stillness, actual transform change with motion enabled, offscreen pause, reduced
motion, touch-through, full Orca and narrow clock. `check-portrait-edges.mjs` passes
for Golden Grin, Frank Ocean, Tserri and Hisoka in both engines: original alpha and
no matte, fade or burn filter. No physical S23 performance claim.

Evidence: `/private/tmp/front-clarity-{build,units,wheel,comet,edges,entrance}.log`.
Review captures: `/private/tmp/front-clarity/mobile-home.png`, `clock.png`,
`portrait-7.png` (Beyond Netero), `portrait-1.png` (Chrollo), `desktop.png`.
Preview: http://127.0.0.1:4392/#/

## 13 December 2026 · Front page takes priority; publication remains on hold (Codex)

Ben explicitly said the dojo is **not close to Sifu** and redirected work to sharpening
**the front page first**. Do not describe the dojo aesthetic as accepted or finished.
All changes remain local preview; no push or deployment is authorized until visual
approval. Production remains aaa2c97.

### Front page

`author-neon.js` now places the existing clock, Eureka sign and hall entrance as direct
layout sections. `author-neon.css` groups BEN.MD beside NENOCLOCK on desktop, followed
by a clearer FKA twigs / Esdeekid / Z3than banner and a balanced portrait / Orca row.
Eureka and the hall entrance form a second paired row. The original dedications and
personal signatures remain. No new image processing or carousel logic changes.

Mobile retains a large active portrait, manual wheel controls and the full Orca above
the navigation dock at 390×844. Spacing was corrected after the carousel check caught
a dock overlap. The clock follows the artworks on phones; it leads beside BEN.MD on
desktop. All eleven portraits, the Nigerian flag, HEL and the Japanese tag remain.

Validation: build passes (10 existing data-contract warnings); 235 unit tests pass;
Chromium and WebKit entrance checks pass at desktop, 390px and 320px: fonts, ticking
clock, artwork, overflow, Stillness and links. Carousel drag, actual touch twist/swipe,
cancellation, keyboard, reduced motion and route re-entry pass. Transparent Golden
Grin, Frank Ocean, Tserri and Hisoka pass alpha/no-burn checks in both engines.
`git diff --check` passes. No physical phone performance claim.

Evidence: `/private/tmp/front-sharpen-{build,units,chromium,webkit,wheel,portraits}.log`.
Mobile capture:
`/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/constellation-wheel-g8Kxo0/cosmos-intro-390.png`.
Preview: http://127.0.0.1:4392/#/

### Dojo work completed before the redirect — still awaiting visual acceptance

Added `dojo-motion.js` for world-space foot contact and lifted steps; blended guard,
dodge and recoil; corrected windup/recovery animation timing; shortened turns; added
camera follow that expands framing immediately and eases inward. Rendering targets
up to 60Hz within the existing loop while HUD sync stays around 30Hz. Actual device
frame rate and thermals have not been measured. Added woven light strips, bronze halo,
cyan/violet rim lighting and 36 quiet motes, disabled in Stillness. Combat rules and
shared city rig are unchanged. Initialization syntax failure found during browser
checks was fixed before the final checks passed.

235 tests (including 5 motion/rig regressions), mobile Chromium/WebKit controls and
full three-round rendered bout / pause / graphics-loss / re-entry pass.
Evidence: `/private/tmp/dojo-flow-{build,units,mobile,three}.log`.
Local play recording: `/private/tmp/dojo-flow-review/page@62b4b926a20d1fdc156a7ef61e6e7433.webm`.
Do not continue dojo refinement ahead of the user’s current front-page priority.

## 13 December 2026 · Rounded training rig and warmer dojo refinement (Codex)

**PREVIEW ONLY — publication requires Ben’s visual approval.** This request explicitly
resumed dojo refinement in this worktree; it did not authorize a push. Production
remains aaa2c97. The earlier local candidate 3b4de8b is superseded visually by this pass.

- Added original dojo-only `src/app/dojo-rig.js`: rounded cloth profiles, fitted wrap
  jackets, distinct ivory / plum partners, Black skin and silver crop on the player,
  planted two-bone stances, bent knees, raised guard, strike, dodge and recoil poses.
  Shared `xi/3d/hero.js` and all core combat rules remain unchanged.
- Reworked `dojo-three.js`: seeded procedural timber grain and woven circular mat,
  warm slatted wall, original interlaced cloth panels, training posts, benches,
  cylindrical lamps, soft contact shadows and restrained cyan / brass inlay.
  Camera fits both fighters’ full volumes along horizontal and depth separation.
- Entry copy now names the training floor. CSS reserves the WebGL aspect ratio before
  the drawing buffer resizes, fixing a reproduced landscape entry shrink from 240px
  to 155px. No new animation loop, external models, textures or runtime services.
- Build passes with the existing 10 data-contract warnings; 230 existing tests pass.
  Full rendered three-round bout, pause/resume, blur, graphics-loss fallback and route
  re-entry pass. Mobile Chromium and WebKit checks pass at 390×844, 320×568, 844×390:
  floor bounds, 44px targets, guard/strike, pause, plus Chromium simultaneous touch
  and cancellation. `git diff --check` passes. These are browser checks, not a new
  physical S23 GPU or thermal measurement.

Preview: http://127.0.0.1:4392/#/node/motif-stillpoint-dojo
Evidence: `/private/tmp/dojo-refinement-{build,unit,mobile,three-final}.log`.
Visuals: `/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/dojo-three-eqy4tW/`
and `/var/folders/_n/nw97c0hx34g6nh0321386l8c0000gn/T/cyberdojo-mobile-WmehU5/`.
This remains an original stylized prototype for review, not a claim of Sifu fidelity.

## 13 December 2026 · Local 3D sparring preview, clean portraits and Eureka (Codex)

**HOLD PUBLICATION.** Ben explicitly said not to push if the sparring floor does not
look close to Sifu / Cyberwakanda, and to ask first. This is a local visual candidate,
not an accepted aesthetic or production release. Show the actual preview before any
push. Broad encouragement is not a substitute for approval of this look. Production
remains the previously verified aaa2c97 release.

### Sparring floor

The existing 2D combat rules are unchanged (`src/core/dojo.js` untouched). A dynamically
loaded `dojo-three.js` presents that same state in an original 3D hall: dark metal
pillars with woven brass braces, inlaid mat, eight earned lamps, open skyline, original
angular panther-like crest and red Eureka / SDZ! district sign. It reuses the established
Raven Seldon rig without editing shared `xi/3d/hero.js`; the opponent has distinct local
material colors. The camera frames both partners more closely as they approach. Guard,
wind-up, strike, recoil and dodge read the existing state. Circular and lane warnings
map the existing attack zones into the 3D floor. No new combat rules or auto-play.

One existing bout loop drives rendering; no second RAF, postprocessing chain, shadow
map or external service. DPR is capped at 1 on coarse pointers and 1.5 otherwise.
Resize handling, room teardown and GPU resources are disposed. Graphics-context loss
returns the same bout to the improved illustrated renderer. `?dojo=2d` is available
for deterministic fallback checks. This is a stylized 3D prototype, not a claim of
Sifu-level assets or measured S23 frame rate.

Mobile controls now have 44px minimum targets and sit immediately beneath the floor.
Pause is reachable in portrait and short landscape. Vows show the selected trade-off
before commitment. The phone framing makes partners larger. Dune-style heading,
cyber-mono controls, Fraunces copy and cool metal/light accents align the actual floor
with the named Cyberwakanda entrance.

A real WebKit touch bug was reproduced: focus moved from the floor to main after
pointerup but before click, pausing the bout before Guard could act. The input controller
now preserves in-room pointer intent through that sequence, restores button focus,
and clears the intent on keyboard navigation, outside pointers or cancellation.
Window blur and leaving the room still pause/clean up.

### Portraits and front door

Golden Grin, Hisoka, Tserri and the portrait Ben labelled Frank Ocean now use actual
transparent-alpha cutouts, with no mask/fade or brightness/contrast filter. Names follow
Ben’s labels; no independent real-person identity verification is claimed. Other portraits
have their edge fade removed and use screen compositing. Originals are retained. Exact
built-in imagegen prompts and asset paths: CONSTELLATION-GUESTS.md. The four new WebPs
total 706,302 bytes. The eleven-portrait drag/twist wheel and separate Orca remain.

EUREKA is now a large steady red-neon sign, with SDZ!, AKUMA LIGHT DISTRICT and BIG BANG
BEN, above the illustrated dojo doorway. It has no flashing animation. BEN.MD and the
FKA twigs / Esdeekid / Z3than banner remain as before.

### Verification and review

- 230 unit tests and build pass. Core combat and shared avatar files are unchanged.
- The illustrated combat regression completed all three vows, verified Release, pause,
  resume, keyboard, blur, layer gating, disposal and mobile controls.
- New 3D check completed all three rounds through visible controls, confirmed rendering
  stops on pause, resumes, handles blur/context loss, and creates one renderer on re-entry.
- Mobile checks pass Chromium/WebKit at 390x844, 320x568 and 844x390: full floor and primary
  controls fit, 44px targets, selectable vows, guard/strike and pause. Real two-finger move
  plus guard and cancellation passed in Chromium using the shared fallback controller.
- Four cutouts have real alpha and transparent corners, verified by decoded pixels in
  Chromium/WebKit; all four rendered frames were inspected. Wheel gesture regression passes.
- Final front-door check passes at 1440/390/320, including Eureka bounds and route into
  the playable dojo. Desktop/phone 3D wind-up and mobile portrait/sign captures inspected.

Review locally: http://127.0.0.1:4392/#/node/motif-stillpoint-dojo and the front page.
Ask Ben whether the visual direction meets their bar; do not publish this candidate
without that approval. Physical S23 GPU performance and spoken TalkBack were not measured.

## 13 December 2026 · A hand-driven orbit and a visible Cyberwakanda doorway (Codex)

Ben requested a real click-drag / finger-twist carousel, supplied three more references,
and asked for a coherent Eureka / Big Bang Ben signature and a findable cyberdojo.

- Eleven portraits: both Hisoka references become one magenta/gold constellation; the
  separate manga portrait becomes Silver Smile, a descriptive title. Built-in imagegen
  prompts and all four recent derived-asset paths are in CONSTELLATION-GUESTS.md.
  The two new WebPs total 293,970 bytes. Source uploads are unchanged.
- The wheel now follows the pointer continuously before release. Desktop uses a shallow
  orbit with upright portraits; mobile keeps a clear foreground face. A dedicated 44px
  touch dial accepts circular finger gestures without disabling vertical page scrolling
  elsewhere. Swipes, arrows, Home/End and accessible labels remain. Pointer cancellation,
  viewport changes, hidden tabs and route teardown settle/clean up gestures. No autoplay,
  inertia loop, dependency or background network work. Stillness/reduced motion remove
  release transitions while deliberate direct manipulation still works.
- The front header names Cyberwakanda Dojo. Below the refined local/Lagos/UTC NENOCLOCK,
  EUREKA / BIG BANG BEN introduces an illustrated doorway into NIRVANA. The hall now has
  a prominent link into the existing playable Stillpoint sparring dojo. Existing game
  rules, labels, story and song consent remain. Artist banner, 伏魔御廚子 tag and separate
  Nigerian Orca remain; crows stay only around the portraits.

Validation: 230 unit tests and build pass. Updated wheel regression uses actual Chromium
mouse/touch input to verify movement before release, 90-degree twists, cancellation,
vertical-scroll isolation, cyclic navigation, keyboard, resize, reduced motion and route
re-entry. Chromium/WebKit mobile matrix passes at 320/360/390/412/430px. Both engines pass
the clock-and-dojo entrance check at 1440/390/320px, including the real route from front
door to hall to playable sparring canvas. Captures inspected on desktop and phone. This
is browser verification, not physical S23 touch or performance certification.

Published with Ben’s go-ahead as aaa2c97f6dd5489251e3d8b83ae2c33ac153ce9b. Pages run
49208939491 succeeded. Live wheel and front-door-to-dojo checks passed.
Preview: http://127.0.0.1:4392/.

## 13 December 2026 · Two supplied constellation guests (Codex)

Ben supplied two portraits and requested coherent inclusion with the exact small tag
伏魔御廚子. Built-in image generation transformed both references into readable star
engravings: Golden Grin and Emerald Stillness (descriptive titles, no identification
or endorsement implied). Optimized WebP assets total 217,042 bytes. Exact generation
prompts and asset paths are in [CONSTELLATION-GUESTS.md](CONSTELLATION-GUESTS.md).

The front door now has nine portraits. Desktop retains Itachi as the central author
avatar; mobile retains one clear portrait with manual swipe, arrows and keyboard
navigation. Labels and dots derive from the actual slides. The ruby/ivory Japanese
tag is selectable HTML. Soft radial masks blend the new plates into the sky. The
artist banner, Nigerian Orca, clock and 22 carousel-only crows retain their places.
No autoplay, new animation loop or dependency was added.

Verification: 230 unit tests and build pass; Chromium/WebKit mobile checks pass at
320, 360, 390, 412 and 430px for first/return visits, all nine portraits, tag, banner,
controls and overflow. The wheel regression covers real touch swipes, vertical-scroll
isolation, keyboard, wrapping, resize, reduced motion and re-entry. Desktop and both
new mobile portraits were visually inspected after the edge-mask refinement.
Published with Ben’s explicit approval as 97aeca767253211f036c5c9e8c320f5ab7fad4aa.
GitHub Pages run 49207626698 built and deployed successfully. The live browser
checks (five mobile widths in Chromium/WebKit, plus the wheel interactions) passed
for this nine-portrait release; b208842’s city refinement remains included.

## 13 December 2026 · Mobile street clarity and silver punk tailoring (Codex)

Ben requested continued refinement: less blocky, more cyberpunk vamp/Black punk, with
mobile priority. The street now has chamfered building footprints, slender window lights,
faceted organic tree canopies and a tapered crown spire. Folded, cut-hem BLACK FREQUENCY
banners hang above walkways on physical supports. All artwork is original code/canvas;
no new external resource, lighting pass or animation loop. Architecture details use
spatial instance batches so off-screen neighbourhoods can be culled; no measured phone
frame-rate or thermal improvement is claimed. Movement/collision/save rules are unchanged.

The approved Black avatar retains its silver crop, scarf, ivory cloth, named joints and
animation. Silver shoulder studs, a draped chain and small back seams join the existing
per-joint detail batches, including the shared rooftop/Trial/lagoon rig.

Mobile places and aura help now use labelled native disclosures. The art controls sit
above the thumb actions instead of covering the scene. A smaller minimap, quiet status
strip and compact café invitation expose more of the city. Controls retain at least 44px
height. Portrait/short-landscape layouts have separate positioning. Keyboard Enter/Space
opens menus without triggering game actions; open menus suppress spell shortcuts, Escape
closes without pausing, and movement resumes afterwards. A reproduced outside-click bug
was fixed with capture-phase dismissal so action buttons also close a menu.

Verification: 230 units and build pass (existing data warnings). City regression passes
movement, orbit, step/flare, pause, riding, saved threads, simultaneous mobile movement/look,
both views and WebGL/context-loss fallback. Shared avatar regressions pass Chromium and
WebKit. Expanded midnight-street checks pass both engines at 1440x900, 390x844, 320x568 and
844x390: control bounds, disclosures, help/route popup fit, keyboard isolation, movement
recovery and pause/resume. Phone and desktop captures inspected. No physical S23 web
performance or screen-reader result is claimed.

Published with Ben’s exact-commit approval as b208842d525851a99bb010fb3b5dcedb5383f9cd.
GitHub Pages run 49205315978 completed successfully; the live four-size street regression
passed. Local preview: http://127.0.0.1:4392/xi/.

## 13 December 2026 · ÌLÚ midnight vamp street (Codex)

Ben rejected the blocky street presentation and asked for a Cyberpunk 2077 direction,
Black punk flair, then “vamp.” The local `/xi/` street now uses continuous material
shading for its architecture, seeded concrete/asphalt surfaces, restrained oxblood
and silver lighting, recessed window bands, piers, canopies and setback service roofs.
Four original, shared shop-sign plates add BLACK FREQUENCY, ÀṢẸ, BEN.MD and ỌJÀ.
There is no copied game artwork and no claim of AAA visual fidelity.

Cars have extruded side profiles, angled glazing, roof and pillar details, dark paint
and narrow lights. Pedestrians now have capsule torsos and separate limbs instead of
single boxes. The approved Black Raven Seldon avatar, silver crop, scarf, named joints
and animation remain. The street renderer is also used by the Trial; shared avatar
checks cover both. World layout, movement, collision rules, costs and saves remain.
New details are instanced, vehicle geometry cached by type, surfaces procedural and
local. Reflections use the existing small painted neon environment. Added geometry
costs more than the old street: this is a visual improvement, not a performance claim.

The entrance uses silver Dune Rise lettering (accented glyphs may fall back), Fraunces
body text and mono subtitles, with a BLACK PUNK · SILVER EDGE · RED HOUR caption.
Controls keep readable borders and restrained light. Fixed the camera-help/café-invite
overlap after raising touch controls to 44px.

Validation: 230 unit tests and build pass (existing data warnings). Existing city-3D
regression passes movement, camera, pause, step/flare, both views, persisted threads,
riding, Dojo stair, simultaneous mobile input, context loss and denied-WebGL fallback.
Chromium/WebKit shared avatar checks pass street/Trial/lagoon and 320/390px controls.
New `scripts/check-midnight-street.mjs` checks desktop bloom, phone fallback rendering,
320px and landscape bounds, entrance, camera-help clearance and pause/resume.
Desktop/mobile before-and-after captures were inspected. No physical S23 performance,
sustained thermal or TalkBack result is claimed by this website pass.

Preview: http://127.0.0.1:4392/xi/. Local only, no production push. Previous unpublished
front-page and NIRVANA commits remain intact. Last verified production was 8e3e6dc.
The earlier live check found a separate TLS hostname mismatch on www.maitradvaita.com;
this pass does not change hosting or fix that certificate. Bare maitradvaita.com loaded.

## 13 December 2026 · SDZ crest and NIRVANA cyberdojo (Codex)

Ben asked for a more polished SDZ presentation, then explicitly chose NIRVANA as the
room label with a Cyberpunk: Edgerunners/Sifu cyberdojo interior. Current room labels,
search/data/Council/expansion links and six-language proper-name row now use NIRVANA.
The stable motif-nirvana route, saves and historical source titles remain. Authorship
is BEN.MD / Ben Amuwo; musician names remain a personal dedication, not endorsements.

The front door adds a restrained original SVG crest and SDZ seal. BEN.MD and the two
requested names retain priority over the smaller artist dedication. All 22 crows remain
around the carousel only; Orca clearance and controlled orbit behavior still pass.

New original generated cyberdojo artwork (228,500 bytes) fills the room width; cyan,
ivory and chartreuse details connect the header, floor, practice and listening panels.
The previous mural is retained in a keyboard-accessible Visual lineage disclosure with
lazy loading. The room CSS was consolidated for this edition. Exact image prompt and
provenance: NIRVANA-CYBERDOJO.md. No new autoplay or gameplay/save rules.

Validation: 230 tests and build pass (existing 10 data warnings). Chromium/WebKit mobile
matrix passes five widths with exact text hierarchy and crow placement. Wheel checks
pass touch, keyboard, wraparound, motion preferences, route re-entry and 390px Orca
clearance. Room checks pass dash state, cancellation, choices and saves. Original room
regression passes 32 references, six languages, renamed search and responsive layouts.
Song controls pass using a controlled YouTube fixture; no live provider playback claim.
Title validation now checks one-line text fit, replacing the old longer-name font limit.
Desktop/mobile screenshots inspected; no physical-phone result claimed.

Local preview: http://127.0.0.1:4392/#/node/motif-nirvana. Unpublished alongside the
preceding visual/crow/author-flag work; production remains 8e3e6dc.

## 13 December 2026 · BEN.MD author flag and connected dojo (Codex)

Ben asked for BEN.MD, Death Da Kidd and Chrollo Lucifer as the central, larger text,
above the smaller literal dedication to FKA twigs, Esdeekid and Z3than. BEN.MD now leads
in Dune Rise, the two names sit below it, and the artist dedication follows. All names
are selectable text. The clearly labelled CyberWakanda Dojo link opens the existing
room; the room eyebrow now includes BEN.MD. Chrollo’s caption/status uses the full name.

Ben explicitly requested zero crows around the Orca: all 22 are now around the anime
carousel. No additional image asset. The mobile wheel’s two fine orbit rings turn with
swipes/arrows; the portraits have a slight angled arrival. No autoplay; Stillness and
reduced motion remove transitions. Desktop has stronger violet/cyan depth and portrait
glow. The dojo retains its existing practice/save mechanics with angled control edges.
NENOCLOCK remains the device-based local/Lagos/UTC display.

Fixed an 8px mobile Orca/dock overlap introduced by the larger flag through compact
spacing; full Orca clearance passes at 390 × 844. Build and whitespace checks pass.
The five-size mobile matrix passes Chromium/WebKit with explicit name-size hierarchy,
22 carousel crows and zero Orca crows. Wheel gestures, keyboard/wraparound, reduced
motion, room controls/save continuity and full entrance focus/navigation regression
pass. Focus expectations now use the new first doorway. First-visit doorway closure,
650ms orbital transitions and Stillness/reduced-motion cancellation checked directly.
Desktop and mobile screenshots inspected. No physical-phone certification claimed.

Local preview http://127.0.0.1:4392/. This author-flag pass plus the previous visual
refinement and crow artwork remain unpublished; production is still 8e3e6dc.

## 13 December 2026 · Astral crow flock (Codex)

Ben requested many more astral crows and CyberWakanda Dojo mode. Added original generated
crow artwork with four poses, used as 22 birds framing the portrait carousel and Orca.
The flock has detailed feathers and cyan/violet constellation markings, dedicated
mobile positions, and no new motion, input interception or layout height. Artwork is
one 156,296-byte transparent WebP shared by all instances. Exact prompt and asset
provenance: ASTRAL-CROWS.md. Existing anime portraits, banner, clock and Orca remain.

Build passes with the existing 10 data warnings. Browser verification covers both
engines, desktop and mobile, loaded crow artwork, 22 birds, decorative semantics,
no added animation, carousel controls and page overflow. Screenshots inspected.
The five-size mobile regression also checks the flock on first and returning visits.

This pass and preceding Astral Tides refinement remain local. Production currently
serves 8e3e6dc; no further push was requested or attempted in this pass.

## 13 December 2026 · Astral Tides visual refinement (Codex)

Ben requested finer, sharper visual detail in the Astral Tides direction. The shared
front page now has static hairline orbital paths, smaller varied star points, a thin
secondary mobile orbit and restrained bloom. Portrait and Orca contrast is crisper;
banner corners, title glow and arrow lights are quieter. Every portrait, author credit,
artist label, signature, clock, HEL link and mobile control remains. No added raster
assets, network requests, timers or motion. Forced-colors hides the decorative paths.

Build and whitespace checks pass. Existing entrance checks pass fonts, seven decoded
portraits, artist banner, clock ticking, Stillness persistence, reduced motion and
1440/390/320 layouts. Both Chromium and WebKit pass first/returning visits at five phone
widths from 320–430px, all portrait taps, 44px targets, HEL/song-card navigation and no
overflow or page errors. Desktop and mobile screenshots inspected.

This refinement is local pending production approval. The previous release 8e3e6dc is
live: Pages run 49197490267 passed build and deployment, and live mobile checks passed.
Preview the refinement at http://127.0.0.1:4392/.

## 13 December 2026 · Publication follow-up and cyan mobile accent (Codex)

Ben confirmed publishing e1ab98e to main, then asked for clear mobile carousel/Orca
presentation and extra Killua-inspired flair. The push succeeded. GitHub run 49196757774
failed one clock fixture: its newer timezone data reports Vancouver differently for
December 2026 than the local Node installation. The test now uses December 2025, a
historical fixed expectation; the clock continues to use the device’s Intl timezone rules.

Added a visible “Swipe · tap arrows” hint within the existing 44px control row and a
single 380ms cyan trace on portrait selection when motion is enabled. No new image,
timer or autoplay. Stillness and reduced motion suppress the trace. The full Orca still
clears the dock at 390px; narrower layouts scroll. 230 tests and build pass. Both browser
engines pass five mobile sizes, and focused checks confirm the hint, motion preferences
and Orca clearance. The release still needs a successful Pages run and live verification.

## 13 December 2026 · CyberWakanda Dojo, song and mobile polish (Codex)

Ben specified the exact name **CyberWakanda Dojo**, a tighter Sifu-inspired layout,
and YouTube video `PtvlmOsNV4E` (Frank Ocean — In My Room). Current destination names
now match; the existing route, storage and historical reference names remain stable.
The mural and compact practice panel sit side by side on desktop and stack on phones.
A scoped Dune Rise heading fixes generic workspace typography overriding mobile sizing.
The dash takes 300ms with motion enabled; Stillness/reduced motion remain immediate.

The new song card loads YouTube only after a click, without autoplay. Loading it pauses
native music; starting native music unloads it. Close restores focus, navigation removes
the iframe, and the listening panel links to the room. Open on YouTube remains available.
No song media was downloaded. See SOUNDTRACK.md and WAKANDA-DOJO.md for provenance.

Ben’s follow-up requested all changes work neatly with the mobile sparkly anime wheel.
Found and fixed arrows shrinking to about 40px in the narrow first-visit portal; they
now retain 44px tap targets while the status label flexes. Seven portraits, violet/cyan
ring, ten stars, artist banner, Orca and HEL doorway are retained. The 390px screenshots
show the full Orca above the dock. Smaller screens scroll normally.

Validation: 230 unit tests passed; final build passes with the existing 10 data warnings.
Song integration checks pass consent/lifecycle, URL, focus, mutual audio exclusion,
route cleanup and responsive layout using a controlled YouTube iframe fixture. This
is not a claim of actual provider playback. Mobile front-door checks pass Chromium
and WebKit at 320/360/390/412/430px: first and returning visits, all portrait taps,
44px arrows, artist labels, sparkle visibility, HEL navigation, song card, no overflow
or page errors. Mobile screenshots inspected in both engines. Existing wheel checks
cover swipes, vertical scrolling, keyboard, resize, reduced motion and route re-entry.
These are browser checks, not physical S23 certification.

Local preview: http://127.0.0.1:4392/. No production publication or push attempted.
Earlier automatic approval review requires explicit commit-specific production approval.
Preserve the separate original checkout’s unfinished work.

## 13 December 2026 · Violet neon, HEL and Wakanda Dojo (Codex)

Ben requested a stronger violet/cyan neon treatment, a deep-red HEL point and a
Wakandadojo aesthetic. They clarified that **Nirvana becomes Wakanda Dojo**. The existing
route and session keys remain stable; current destination labels, expansion title,
Council door and data title are updated. DIGIHALLA is the hall’s eyebrow label.
Historical citations and Buddhist reference titles remain intact.

Front-page wheel: luminous ring, ten CSS sparkles, brighter portraits/Orca, geometric
banner edges, red HEL link to the room. Stillness/reduced motion stop the sparkle.
Found and fixed pointer capture intercepting the HEL link: interactive descendants
are now excluded from swipe capture.

The room includes a generated fan-art mural with Sifu, Wakanda, Hunter × Hunter and
Witch Hat Atelier labels, and a working GOJOKUNA dash between HEL, Fermi Point and
Beyond. The dash respects motion preferences and cleans up on navigation. Existing
choice outcomes and saves remain. New original motto: “Power with judgment. Curiosity
with restraint.” See [WAKANDA-DOJO.md](WAKANDA-DOJO.md) for behavior, provenance and the
exact image prompt. Mural is approximately 324 KiB in web delivery form.

Validation: 230 unit tests pass; build passes with the existing 10 data warnings.
Wakanda browser checks pass HEL navigation, all four artwork labels, dash progression,
animated/Stillness/reduced motion, cancellation during movement, retained choices,
route teardown and 1440/390/320 layouts with no page errors or remote requests.
The existing room regression passes 32 reference links, keyboard disclosures, saved
places, Myth filtering, six languages and renamed search. The image-escaping assertion
was narrowed to reject the malicious injected image, while allowing the authored mural.
The room regression now opens the existing record disclosure before using Save.
Mobile room and front-page screenshots inspected. No physical S23 test claimed.

Local preview only: http://127.0.0.1:4392/. Production has not been published.

## 13 December 2026 · Mobile anime constellation wheel (Codex)

Ben requested a mobile carousel wheel and reiterated that the anime faces, Galactic
Orca and **FKA twigs · Esdeekid · Z3than** banner must be clear on the front page.
At widths up to 700px, the shared entrance/home now shows a circular constellation
frame with one large selected portrait, cyclic previous/next arrows and seven progress
stars. Itachi / Raven Seldon starts first. Horizontal pointer swipes rotate the cast;
vertical gestures keep page scrolling. Keyboard arrows, Home and End also work.
Desktop retains all seven portraits. Chrollo’s mobile frame crops closer to the face.

No autoplay. Stillness/reduced-motion remove transitions. Hidden slides are excluded
from the accessibility tree, and a polite status announces selection. Both home and
portal dispose the controller on closure; breakpoint changes restore the desktop
semantics. The existing focus-trap regression now targets the new first carousel button.

Compact mobile spacing preserves the artist banner and full Orca. A screenshot caught
home’s fixed dock covering the Orca; corrected spacing and added a regression assertion
that its full figure clears the dock at 390 × 844. Smaller/shorter screens still scroll.
The previous uncommitted literal copy request is included: **4 peace**, **and sweet
silence!**, **finally....women? nah just me**. The last two lines sit below the artwork.

Validation: build passes (existing 10 data warnings); 230 unit tests pass. New
`scripts/check-constellation-wheel.mjs` passes seven-face navigation, wraparound,
keyboard, browser touch input, vertical scrolling, desktop/mobile resizing,
reduced motion and repeated route re-entry at 390 and 320px. Existing portal and
focused dojo regressions pass. Mobile screenshots inspected. No physical-phone test
or production deployment is claimed. Local preview: http://127.0.0.1:4392/.

## 13 December 2026 · Raven Seldon constellation cast and visible music banner (Codex)

Ben requested seven recognizable anime constellation portraits, a central author lore
avatar, Beyond Netero’s cheeky grin, the Orca, NENOCLOCK and clearly visible music labels.
The shared entrance/home now shows all seven named portraits at full opacity. Itachi is
the central **Raven Seldon | DJ Ben.MD** lore avatar, with Ben Amuwo credited as AUTHOR.
Chrollo, Gojo, Eren, Tanjiro, Urek and Beyond surround it. On mobile the central portrait
leads a two-column gallery; the full Orca and clock follow on scroll.

A dedicated banner reads **I LOVE / FKA twigs · Esdeekid · Z3than / 420 · 4raws · SDZ!**.
The final steering made it sleeker and darker: near-black fill, fine rules, no text glow,
and Raven Seldon / Midnight Edition. Artist names remain above the fold at tested widths.
Dune Rise titles, Space Mono metadata, Fraunces and Stillness controls remain.

Restored the tested device-local/Lagos/UTC clock from commit 38b026f. Its observer and
wall-time-aligned timer pause offscreen/hidden and dispose on route/portal closure.
Clock seconds remain functional during Stillness and do not create live announcements.

**Validation:** 230 unit tests pass; build passes with the existing 10 data warnings.
Focused browser checks pass at 1440, 390 and 320px: seven decoded portraits, visible
artist banner, font loading, clock ticking, Stillness persistence, reduced motion,
optional signatures, image bounds, no horizontal overflow, errors or external requests.
Full portal regression passes five sizes, destinations, keyboard containment, Escape,
storage denial and reduced motion. Mobile scrolled portraits/Orca inspected after decode.
Navigation check confirms zero clock nodes away from home and one on return. An auxiliary
inspection initially used the wrong reading-page selector; corrected to archive-page and
reran successfully. No physical S23 result is claimed by these browser checks.

Generated portraits were encoded for web delivery: 17,618,599 → 3,581,910 bytes (79.7%
smaller), original dimensions/alpha retained. Original generated PNGs remain outside the
public project. See [DOJO-CONSTELLATIONS.md](DOJO-CONSTELLATIONS.md) for provenance,
Beyond’s exact prompt, asset hashes and layout notes. No private pasted attachment or
memory content was copied into the website.

**Local preview only:** http://127.0.0.1:4392/. No push attempted in this pass. Earlier
production pushes were rejected by automatic approval review pending explicit production
confirmation. Preserve the separate original checkout and its unfinished work.

## 13 December 2026 · Calm Cyberwakanda dojo and font hierarchy (Codex)

Ben requested a sleeker dojo where they can think, specifically **Dune-style titles,
cyber mono subtitles, and Fraunces for everything else**, then asked to remember this
preference. The shared front door now leads with Dune Rise “Cyberwakanda,” Space Mono
metadata, Fraunces reading text and the complete Nigerian Galactic Orca. Vancouver
Redlight and Raven Twilight / Midnight Edition remain. A collapsed **Personal signatures**
section preserves the emoji sequence, 420, artist love lines and SDZ sign-off without
showing them automatically. It has native keyboard access.

Stillness starts on once for this edition, including existing browsers; later explicit
motion choices persist. A visible, pressed-state button in the entrance and home shares
the existing Stillness control. Reduced-motion preferences continue to override motion,
and storage denial defaults to Stillness. No new sound or animation. This is a design
change providing choice and lower visual intensity, not a promise about emotional effects.

Fonts are self-hosted with verified bundled SIL OFL 1.1 licences; source URLs and hashes
are in `public/fonts/DOJO-FONTS.md`. Dune Rise is a Dune-inspired font, not the official
film lettering. Fraunces includes upright/italic variable faces; existing CJK fallbacks
remain. Fixed older language styles overriding Fraunces. Modal focus now includes the
new disclosure; choosing a destination/street moves focus into that stage.

**Validation:** 227 tests and build pass (existing 10 data warnings). New
`scripts/check-dojo-entrance.mjs` verifies actual font loading/computed families, initially
hidden personal content, full Orca visibility at 1440/390/320px, Stillness persistence and
reduced-motion changes, no overflow/page errors/remote requests. Existing portal regression
passes all five sizes, navigation, keyboard containment, Escape and storage denial.
Desktop and phone screenshots inspected. The focused harness was corrected to wait for
the browser’s asynchronous media-change event; final runs pass.

Ben’s typography/design preference was recorded privately in Root/MEMORY.md, outside
this public project. Preview remains `http://127.0.0.1:4392/`; no publication attempted.
Earlier production pushes remain blocked by automatic approval review pending explicit
confirmation. This local checkpoint leaves the original checkout’s unfinished work intact.

## 13 December 2026 · Vancouver Redlight in the starry night (Codex)

Ben requested embedding the Midnight Edition in the starry night, making the Galactic
Orca clearly visible, and labelling it **“Vancouver Redlight 😈”**. The bordered card is
replaced by a transparent composition within the existing shared star field. Desktop
places the love lines beside a large, complete Orca silhouette; mobile places the Orca
immediately below the location label, before the text. All previously requested symbols,
artist love lines and “swerve...4raws / SDZ” remain. No extra animation or rendering loop.

Reuses the original local `nigerian-galactic-orca-astral.jpg` (1672×941, 266 KiB) from the
previous Codex Astral Tides work, unchanged. Creative direction: Ben Amuwo; original
AI-generated concept artwork made with OpenAI imagegen. It is fictional constellation
art, not astronomical observation. Screen blending and a soft edge mask merge its dark
field with the page; the entire creature remains uncropped. Nigeria/Naija, a green–white–green
flag and Galactic Orca / Astral Tides caption preserve the identity.

**Validation:** 227 unit tests pass; build passes with the existing 10 data warnings.
Focused Chromium checks at 1440/390/320px verify exact copy, loaded image, full Orca above
the fold on both first/returning visits, transparent background, no overflow or page
errors. Screenshots inspected. Full existing portal regression passes across five sizes,
all destinations, keyboard containment, storage denial, Escape and reduced motion.

Local preview: `http://127.0.0.1:4392/`. This remains unpublished: automatic approval
review blocked the earlier production pushes pending explicit confirmation. No further
push attempted for this visual revision. The clean isolated branch preserves the main
checkout’s unfinished clock/author draft and existing remote city work.

## 13 December 2026 · Raven Twilight — Midnight Edition (Codex)

Ben explicitly requested publishing the exact sequence **🤡♾️🇺🇸✝️🖤🥸✨🎱🕉️🌈😈**,
super-visible at the front door. A shared static neon strip now appears at the top of
both the first-visit portal and returning cosmos introduction. Cyan edging and magenta
light frame native emoji; mobile wraps preserve the complete sequence. One accessible
label describes the symbols. No blinking, animation, new dependency or new factual claim.

Ben then renewed the push request and added a giant **“I love 420”**, with elegant
**Raven Twilight / Midnight Edition** styling and the exact lines **“I love FKA twigs”**,
**“I love Esdeekid”** and **“I love Z3than”**. The final panel uses ivory/lilac serif type,
a midnight ground, fine neon edges and selectable text. The symbol label remains separate
so assistive technology can read the actual headline and dedications. Ben’s follow-up
adds the exact sign-off **“swerve...4raws”** and **“SDZ”** below the love lines. The full
227-test and portal checks passed for the Midnight styling; the subsequent sign-off
passes the build and focused 1440/390/320px entrance/home visibility checks, with a
320px screenshot inspected. Publication remains blocked pending explicit push approval.

Prepared in an isolated checkout based on live `2e4da3c`, preserving the newer city work.
The separate uncommitted NENOCLOCK/author/disco-ball draft remains in the original checkout
and is not part of this release. Ben explicitly authorized this publication in this chat.

Validation: **227 tests pass**, build passes with the existing 10 data warnings. Chromium
checks verify exact symbols above the fold on first/returning visits at 1440, 390 and
320px, with no overflow or page errors; screenshots inspected. The existing full portal
regression passes across five viewport sizes, all destinations, keyboard containment,
Escape, storage denial and reduced motion. Deployment must be verified against this
commit’s Pages run; local checks alone do not establish publication.

## 11 December 2026 · Raven Seldon avatar and author credit (Codex)

Ben requested a stronger personal avatar, supplied the Vision Kid reference, and then explicitly rejected locs. The final design uses **close-cropped silver hair with no locs**, dark skin, a silver moustache, black/gold tailoring, ivory cloth and a red scarf. One shared articulated rig now serves the street, Trial, rooftops and lagoon; the street’s separate box avatar is removed. Named joints, movement/collision, aura costs and CANON acceptance remain. See [LOOK.md](LOOK.md) and [LINEAGE.md](LINEAGE.md). The lagoon credit links to **benamuwo.com** and **benamuwo.me**; earlier project contributor credits remain. Ben corrected the avatar’s creative-source credit to **Ben + Z3THN**; Codex implementation is separately credited.

204 unit tests and build pass. Browser checks cover the three-hit light kata with exact costs/recovery, emperor contact, pause, touch LIGHT, projectiles, jumping and thread continuity. `scripts/check-raven-avatar.mjs` checks the shared street/Trial avatar, movement, pause, 320/390px lagoon controls and both author links in Chromium/WebKit. Front, back, step and kick portraits were inspected. Browser emulation is not real-phone performance certification. Local commit only; Ben pushes.

## 11 December 2026 · Lagoon art pass (Codex)

Ben asked for stronger anime presentation and Red Rising / Morningstar energy. The original lagoon now has curved dark spires, red/gold edge lighting, a crimson horizon crescent, painted water reflections, sculpted Stitch and orca geometry, and scene-specific Persephone poses. The black stars, gentle seven-beat story, controls and CANON acceptance are preserved. Baracus’s concurrent `6c4e130` wet-street work is intact. **204 tests, build, complete Chromium/WebKit scene checks and whitespace checks pass; phone/desktop artwork inspected.** See [AFTER-THE-RAIN.md](AFTER-THE-RAIN.md) for scope/performance limits and [MOBILE-PUSH-HANDOFF.md](MOBILE-PUSH-HANDOFF.md) for publishing. Local commit only; Ben pushes.

## Current handoff · 10 December 2026 · Codex

Ben's latest instruction is **Ben pushes**. The Persephone/city rebuild is already in `9513b3c` on main with a successful Pages run. This subsequent pass is prepared locally: shared look, one city Àṣẹ wallet/thread set across overhead/street/rooftop, and **After the Rain** with Stitch and the unresolved Fermi-orca coda. Start with [LOOK.md](LOOK.md) and [AFTER-THE-RAIN.md](AFTER-THE-RAIN.md). No AI-drafted claim was accepted. The existing Dojo breath and Trial practice charge remain explicitly bounded encounter resources, separate from the single city wallet.

## 10 December 2026 · Step School and the anime city pass (Codex)

Ben asked to orchestrate a stronger anime/urban-action presentation and teach the flash step. `/xi/3d/` now has an original articulated, toon-shaded Persephone with ink contours and a moving split coat; a nearer offset camera; pose-captured afterimages and electrical step trails; layered storefront architecture, textured/varied shop interiors, profiled traffic and human-shaped pedestrians. The black starfield, existing world, saves, aura costs, battles and Baracus’s momentum/vault/chain mechanics remain. Details in [STEP-SCHOOL.md](STEP-SCHOOL.md).

**Learn the flash step** starts a three-part playable lesson: a measured clear step, an airborne step, and a fresh measured 1→2→3 chain. A collision-limited guide shows the route. Only completed real movement counts; blocked movement, Red Light and knockback do not. No save reward, time limit or forced teleport. Keyboard/touch controls, retry, leave, pause, and duel/café exclusion are built in. Fixed keyboard focus after entering, prevented a rapid press from replacing an unfinished step, and eased fast camera turns along an orbit to prevent passing through the character.

**198 unit tests pass**, build/syntax/whitespace checks pass. The full lesson passes through keyboard gameplay; save preservation, retry, pause, duel/café transitions, 320/390/768px touch and WebKit pass. Screenshots inspected. Exact flash-step/Red Light ranges and costs pass. Existing projectile/café regressions pass, including opt-in sound, input isolation and fallback. Verify the Pages workflow/live revision before declaring release complete. Rendering uses local procedural assets and instancing; emulated/software checks do not certify real-phone performance.

The follow-up light challenge adds J / LIGHT: Palm → Elbow → Crescent with 8/10/14 aura costs, wind-up/contact/recovery, a finite combo window, real facing/range/wall checks, three clean practice contacts and close-range emperor damage. Character poses and local light arcs follow the same clock. All three real contacts, exact costs, recovery, misses, insufficient aura, pause, emperor contact and touch checks pass. Details and reproducible checks are in STEP-SCHOOL.md.

Preserved Baracus’s concurrent `269b2f7` shared look-kit commit and integrated its adaptive post pass with the original black starfield, reduced grain and restrained bloom. Hifi/lofi, resize and WebKit checks pass.

Codex coordinated three bounded internal subtasks (character, architecture, teaching), with independent integration review, then assembled the final build. This does not imply external Claude/Gemini review or delivery. CANON records and acceptance states are unchanged.

---

## 10 December 2026 · After the rain: emotional continuity in ÌLÚ (Codex)

Ben requested a Vancouver awning encounter, warmer optional flirtation, “4D” emotional fidelity and publication. Added `xi/awning/` to both the street and rooftop modes: a nearby café prop, 27 finite story paths, callbacks to earlier choices, subtle illustrated gestures, three equally valid invitations, optional synthesized rain and a quiet moment. Choices last only for the current visit. Original fiction; no city-save or CANON acceptance changes. See [RAIN-AWNING.md](RAIN-AWNING.md).

The dialog freezes the simulation, clears held input, contains focus and restores control on exit. Street attention/driving and rooftop duel/airborne gates prevent using it as a combat escape. Browser testing exposed a negative first-frame interval after resume; the street now clamps it, and both modes cancel pending animation frames on pause. Preserved Baracus’s emperor duel and movement pass through `ff9b9d9` (momentum, vaults, chained steps and camera response).

**187 unit tests pass**, with all 27 paths and their remembered details covered. Build, syntax and whitespace checks pass. Chromium street/roof input isolation, save preservation, opt-in sound, focus/Escape/reset, immediate post-dialog step and entry gates pass. 320/390/768px touch, reduced motion, overhead fallback and WebKit entry/choice/exit pass; phone and tablet screenshots inspected. Software rendering/emulation is not real-device or screen-reader certification. Verify the Pages workflow and live routes before claiming release complete.

[Named integrity briefs](reviews/INTEGRITY-BRIEFS.md) are prepared for Baracus / Claude and Neon / Gemini. Their external chats are not connected here; no direct delivery or independent review is claimed.

---

## 10 December 2026 · Leto’s Trial (Codex)

The user asked for an aura battle alongside Emperor Leto and explicitly requested publication. Added `/xi/battle/`, linked from both the street and Baracus’s rooftops: a three-wave 3D beacon-defense challenge, Spark/Pulse/Disc casts, flash step, timed parry/reflection, stationary recharge, local vow trade-offs, and an earned Golden Path field strike. Four shields, six beacon shields, a three-minute limit, explicit victory/defeat/retry and pause. No guns, city-save writes or CANON acceptance changes. Original palace fiction; details in [LETO-TRIAL.md](LETO-TRIAL.md).

The existing street renderer accepts optional arena decoration/title hooks; shared Three.js, avatar, stars and overhead fallback remain. **183 unit tests pass**, including complete victories for every vow and defeat/resource checks. A full keyboard browser run won with five counters; restart, Anchor, pause, view switching, 320/390px simultaneous touch controls, no-WebGL fallback and WebKit reduced-motion entry/pause pass. Software GL/emulation is not a hardware frame-rate claim. Check the deployment/live route before declaring release complete.

---

## 10 December 2026 · Stronger flash step (Codex follow-up)

The user requested a harder flash step after the 3D/projectile release. Street reach is now 210/280 units (ordinary/flare), with existing vow multipliers and costs. Rooftop flash step is 13/19 m in 0.11 s; Red Light is 30 m in 0.16 s, retaining 40 aura outside flare. Added sampled movement to prevent wall tunnelling and capped the final dash frame to its remaining duration. **172 unit tests pass**, plus `check-flash-step.mjs`: exact ranges, Anchor restriction and Red Light cost. See [THIRD-PERSON.md](THIRD-PERSON.md).

---

## 10 December 2026 · Third-person streets, rooftop seam and aura projectiles (Codex + Baracus)

The user requested more 3D and explicitly no guns, with projectiles at different speeds. `/xi/` now defaults to a real third-person street view, with orbit/recenter camera, mobile movement/look, a Black original avatar and crimson lights under moving black starfields. The overhead view remains available, including automatic WebGL failure fallback. Preserved Baracus’s rooftop commit `656693e` at `/xi/3d/`, added reciprocal entry links and consolidated both renderers onto the existing Three.js r187 MIT copy.

Shared Spark / Pulse / Disc arts cost 12 / 24 / 32 aura at 800 / 420 / 190 world units per second. Misses cost; casts in the street attract Wardens, hits interrupt them, walkers are unharmed. Rooftop practice lanterns reset after hits. Existing city vows/jobs/save data and roof jumping remain. Formal CANON acceptance is unchanged. See [THIRD-PERSON.md](THIRD-PERSON.md) for ownership, mechanics and checks.

**168 unit tests pass.** Desktop, simultaneous two-thumb controls, WebKit entry, saved threads, driving, Dojo stair, both views, context loss and denied-WebGL checks pass. Browser projectile checks pass all three costs, attention, pause, insufficient aura, rooftop target contact, double-jump and cross-mode progress. Software GL/emulation is not a real-device frame-rate claim. Release is authorized; verify the Pages result before claiming this revision live.

---

## 10 December 2026 · Stillpoint Release and visible city doors (Codex)

Added an earned, finite signature move to the Dojo: three perfect guards charge Release, costing all charge +30 breath for 3 damage in 180 units and 0.65 seconds of exposure. Misses still cost; restarting clears charge. Added two Myth-filtered playable doors near the top of the cosmos and corrected the older Nirvana invitation to match its present scenes. Preserved Baracus’s concurrent city commits `e643258` and `c0477d0`. Details and validation in [DOJO.md](DOJO.md). **157 unit tests and build pass; full bouts, touch/WebKit, viewport, earned Release and city-entry browser checks pass.**

---

## 10 December 2026 · The Red Hour (Codex)

At the user’s request, turned up the Dojo’s late-night character with original ember/crown architecture, sharper counter feedback, three distinct attack shapes, and an opt-in original 94 BPM synthesized beat. The attack renderer and collision share one geometry model; vows, costs, finite bouts, Myth provenance and Baracus’s city seam are preserved. See [DOJO.md](DOJO.md), The Red Hour.

**149 tests and build pass.** Full browser bouts for every vow, six viewport widths, Chromium touch and WebKit smoke pass. Audio lifecycle checks pass: silence before opt-in, pause/resume, mute, soundtrack priority and route disposal. No artist recordings, samples, lyrics or copied assets.

---

## 10 December 2026 · Stillpoint Dojo and the city stair (Codex)

An original three-round rooftop sparring room is ready at `#/node/motif-stillpoint-dojo`: three mechanically distinct vows, disclosed costs, timed guards/counters, movement/dodge, a restrained laugh/breath action, live and one-beat modes, and explicit reset/exit. Full dark moving palace sky remains. Myth-only, WORKING/unchecked, AI-drafted, unaccepted; no combat persistence or private archive material. See [DOJO.md](DOJO.md) for controls, lifecycle, ownership and evidence.

Baracus’s separate XI city is preserved and connected by reciprocal stairs; its palace entry now respects Myth visibility. The other Codex chat’s one-line 320px Nirvana overflow fix is included. **147 unit tests and build pass.** Complete Chromium bouts for all three vows, 320–1440 widths, touch, pause/lifecycle, filtering, WebKit phone controls, and the city/Dojo route seam pass. Browser emulation is not real-device certification. Release is authorized by the user; verify the Pages workflow and live URLs before calling deployment complete.

---

## 9 December 2026 · After Hours, Nonchalant (Codex)

Ben requested a further musical-mood-inspired visual update, then clarified “NONCHALANTQUEEN” and “not two.” This pass uses original copy and art direction: quieter serif typography, pearl/rose/dusk accents, reduced ornamental glow, and the existing black moving sky. No artist lyrics, music, artwork, voice or claims of affiliation were added.

The entrance now says “The night is yours”; the cosmos says “Entire worlds. No rush.” A visible **Open the portal** link near the cosmos heading makes the entrance accessible to returning visitors. The new **Stay a little** section is an editorial route list to the existing Council, Nirvana and Ariela. `after-hours.js` resolves myth rooms only through the active view and hides the list when Myth is off; Ariela remains empty. The geometry, portal, progression, source records, acceptance and opt-in soundtrack are preserved.

Validation: 128 unit tests (new coverage across all 16 layer combinations), build and whitespace check pass. Portal regression and seven-route/five-width presentation sweep pass. Chromium and WebKit phone checks pass keyboard entry into all three rooms, Back, Myth off/on, direct portal reopening and no horizontal overflow, autoplay or page errors. Desktop/390/320 screenshots inspected. Publish by fast-forwarding `main` and the palace branch together; Pages deploys `main` only.

---

## 9 December 2026 · The Other Side: portal and living night sky (Codex)

Ben explicitly requested repairing maitradvaita.com, an Einstein–Rosen-inspired front portal with “FEIN vamping” atmosphere, and a full-dark moving starfield throughout. Started from clean commit `78ef2cd`; preserved the graph, Council progression, Mañjuśrī, after-hours encounter, project routes, audio and collaborators.

- Replaced the tiny carved-door SVG with an original seeded Canvas portal: luminous dust, an accretion disk crossing a dark throat, a galaxy beyond, and eight interrupted bearings echoing the wheel. `portal.js` paints only on size changes; `portal.css` provides one 1.45-second crossing. This is imaginative architecture, not a physics simulation. No external imagery, runtime service, new dependency or music was added.
- Recomposed the entrance with a large readable title, direct portal action, the existing long-way street, and four existing destinations. English interface prose remains drafted; no source or acceptance state changed. Kept optional local welcome/preference memory and existing return greetings. Returning visitors can reopen through **How to enter**.
- Removed the repeating global pattern. True black, a visible persistent depth starfield, and a slightly faster drift now carry across entrance/interior. Body isolation keeps the negative-z canvas above the black body paint. Decorative stars now remain when Myth records are hidden, at Ben’s explicit request; content filtering remains unchanged. Stillness, OS reduced motion and hidden-tab pauses remain authoritative.
- Repaired modal lifetime: background inertness, links included in the keyboard trap, timer cancellation on close/route change/street detour, immediate completion when motion is reduced, heading/scroll reset for each step, and portal ResizeObserver disposal. The city is painted lazily only for the street path; its existing cosmos horizon remains.
- **Verification:** 127 unit tests; build; syntax/whitespace checks. New `scripts/check-portal-browser.mjs` covers five viewports (1440, 1280, 768, 390, 320), every destination, street/return, keyboard containment, Escape during crossing, route-change cancellation, denied storage, motion reduction, dark backdrop, continuing stars and Myth independence. No page errors or unexpected remote requests. Existing interior visual sweep (seven routes × five widths, search/focus) and depth-motion/orbit checks pass. Both now explicitly seed returning-visitor state; the portal check owns first-visit coverage. WebKit 390px smoke passed entrance → reduced-motion crossing → Council, with no overflow/errors. Chromium and WebKit screenshots inspected; not real-device or screen-reader certification.

Release diagnosis: the Pages environment permits only `main`. Prior palace-branch deployments, including the first repair attempt, built successfully but were rejected before deployment. `main` at `9304dfd` is an ancestor of the tested repair, so release can fast-forward without overwriting separate work. The workflow now builds both branches but deploys only `main`, with per-branch concurrency. Environment protection remains unchanged. Verify the main-branch workflow and live assets before reporting deployment complete.

---

## 9 December 2026 · Mañjuśrī’s Blade & Cyberwakanda Neon (Gemmi)

At Ben’s request, strengthened Mañjuśrī’s presence on the Myth plane with a Gemmi Cyberwakanda neon aesthetic rooted in Schrödinger’s Civilization (`schrociv-site`), Lucifer, and the CANON.

- **New myth motif (`motif-manjushri`, `智` · wisdom, discernment):** drafted by `gemmi` (`WORKING`, `unchecked`, awaiting Ben †), carrying the Prologue epigraph from `https://benamuwo.me/schrodingers_civ/` (*"The poetry must be preserved, but the facts more fiercely."*), five original lore lines, three registered reference doors, and four `MOTIF` symbolic echoes (`motif-council-threshold`, `motif-honest-mirror`, `rushi`, `schrodingers-civilization`). Listed in Expansion X (`src/app/expansions.js`) and translated in `src/i18n/strings/manjushri.json` (machine drafts; Yorùbá needs priority native review).
- **Council upgrade (`motif-council-threshold`):** added Mañjuśrī’s lectern choice `sever` (*"Draw the neon blade across the sentence on the lectern."*, appearing with `not-two`, passing with `golden`), with Lucifer and Chrollo answering beside Mañjuśrī, granting thought `clean-seam` and permanent level-up **`Mañjuśrī’s Edge`** (`manjushri-edge`).
- **Cyberwakanda neon styling (`src/app/ascent.css`, `src/app/council.js`, `src/app/app.js`):** added `data-node` on rendered node articles, an eight-node Maitrism-adire neon weave (vibranium-violet `#a86bff`, cyber-cyan `#3ef2ff`, Lucifer gold `#f7ef6a`) on `motif-manjushri`, a cyan-gold seam on Mañjuśrī’s Council lines, and a one-shot `cyber-blade` slash reveal on `manjushri-edge`. Zero loops; `Still` and `prefers-reduced-motion` suppress the slash.
- **Mobile polish (`src/app/ascent.css`):** added a phone-only (`<= 560px` / `<= 380px`) tidiness pass tying sticky Council choices to the live measured `--dock-height`, refining card spacing/borders, dock contrast, chip wrapping, and overflow clipping with zero continuous animations.
- **Galactic Einstein portal inside the door arch (`src/app/threshold.js`, `src/app/ascent.css`):** stripped all background, Threshold-card, and Council style overrides plus outer halo/reticle SVG clutter, leaving Baracus’s starry background and translucent glass completely untouched; the gravitationally lensed Einstein ring and tilted galactic accretion disk stay clipped strictly inside `#er-arch-clip` and appear only when the door opens (zero idle loops; suppressed under `Still` and `prefers-reduced-motion`).
- **Verification:** `npm test` (127/127 pass, including the new Mañjuśrī & Council test) and `npm run build` pass (77 nodes / 96 relations / 76 sources; 587 phrases). Visual/browser verification remains open alongside the earlier pending UI pass. No commit, push or deployment performed.

---

## 9 December 2026 · The Night Desk Remembers

Ben asked for a stronger experience. Codex extended the original after-hours encounter with physical consequences across its three objects. Nine authored cross-scene echoes resolve from current choices. Every completed path produces “What the room keeps”: three material traces and a closing addressed to the next visitor. All 27 choice combinations resolve; revisiting a choice replaces its consequences. Begin again clears those consequences while retaining the existing optional thought pocket. Forward controls lead to the next untouched object, then focus the departure; Ariela and the visible Council are exit destinations.

An arrival line acknowledges the Council’s locally stored `lightbringer` level only when the Council is visible. The Council and its progression were preserved. New prose remains original English Myth, without changing acceptance or source-verification status. The extension is data-driven (`echoes`, choice `leaves`, optional `departure`); persisted prose is never trusted. Storage denial omits the optional arrival.

Validation: **123/123 tests pass**, including all 27 paths, branch replacement/reset, malformed saved state, echo references and Council visibility. Build and whitespace checks pass. **Current visual/browser behaviour remains unverified:** the earlier automatic approval-review usage-limit block was not bypassed. When browser access is available, include cross-scene echoes, onward controls and focus, departure/replay/reset, Council arrival, 320px layout and return/reload in the pending UI check. No commit, push or deployment.

---

## 9 December 2026 · Continuation Prompt And Current Evidence

Ben supplied explicit preferences and asked for reusable instructions for future collaborators. The prompt is [CONTINUATION-PROMPT.md](CONTINUATION-PROMPT.md). It covers frozen repositories, author authority, voice, evidence, privacy, bounded completion and honest verification. It does not claim permanent memory or copy the supplied sensitive personal profile into the project.

The current checkout includes both the after-hours encounter and the Council’s subsequent wheel, level-ups and carried light in Ariela. The Council addenda near the end of this file describe earlier passes; consult current source for later changes. A read-only Git check found HEAD `93e838c` (Make every level-up a moment). This chat did not create that commit. Preserve it and later collaborator changes.

Fresh `npm test`: **119/119 pass**. `npm run build`: passes. Current graph: **76 nodes / 92 relations / 75 sources**, 578 phrases, ten existing warnings and 168 unaccepted drafted claims. These are current checks, not an endorsement of research or spiritual claims.

### After-Hours Implementation And Remaining Check

Codex’s original scene is stored in `motif-nirvana.encounter`: three illustrated objects, four argumentative fictional faculties plus a narrator, nine outcomes, session choices and optional pocket/release of thoughts. Rendering lives in `src/app/encounter.js`, validation/state handling in `src/core/encounters.js`; five unit tests exercise the contract and layer isolation. The scene stays explicitly English source text. Its reading room preserves the earlier verse and all 32 reference links. The local map moves below the encounter, initially collapsed. No game assets, copied dialogue or private archive excerpts were imported.

The inspiration scan read **19 targeted caption excerpts**: four maitreya.rises post captions, seven matching story captions and eight matching benamuwo story captions. Only media-caption JSON was searched; no private messages or media were opened. The supplied video was identified as *Disco Elysium: Unhinged Supercut Part 1* by TheDanielMat VODs. Its auto-generated English transcript was sampled from 0:00 to approximately 6:04, not watched in full. Sources and limitations are recorded in the registry.

**Outstanding:** visual and browser-behaviour verification of this encounter and the combined current interface. Browser access to `http://127.0.0.1:4387` was rejected by automatic approval review because the review could not complete under a usage limit. No alternate browser mechanism was used to bypass it. Earlier browser results cover older revisions only. Once legitimately unblocked, check the three objects/nine outcomes, pocket/release, Begin again, route return/reload, Myth off/on, keyboard focus, English marking during language switches and 1440/390/320 layouts. Include the Council → Nirvana → Ariela path. The updated reference-room browser script has not been rerun for this revision.

Recovery snapshot for the original encounter pass: `.checkpoints/pre-after-hours-2026-12-08.tgz`. Do not restore it over the Council or other later changes. The current increment ends with a durable prompt and explicit remaining verification, not a public deployment.

---

## 8 December 2026 · Quest II: a place to return; Nirvana: Expansion X

Ben explicitly resumed Mind Palace development with “flesh out … as you see fit,” then steered the active work toward an expansion named **Nirvana**, supplying Buddhist, philosophical and fictional references. “Quest II: a place to return” is Codex’s working interpretation of the earlier question, not recovered historical CANON. “Expansion X” preserves Ben’s requested label; no earlier nine releases were inferred.

### Reading continuity

- `src/app/journey-model.js` and `journey.js` restore window scroll, local-map open/closed state and source disclosures for record, chamber and Reading routes. State is captured before route replacement and on pagehide, retained for up to 100 route/layer combinations in session storage. Back, record tabs and reload can recover it. Layers have separate keys so hiding a record does not overwrite its readable place. Restoration uses two cancellable animation frames, no polling or idle loop.
- **Save this place** on a record adds its ID to a browser-local collection. **Saved places** appears above the Reading index. Remove and Clear controls are keyboard-operable. Saved IDs resolve only through the active graph view; hidden or absent records are not exposed. Maximum 100 saves; a full collection asks the reader to remove one rather than silently evicting a choice. Storage denial falls back to in-page state with an explicit message.
- **Read from the start** resets position and focuses the record heading. Existing map geometry, typed context, tab behavior, opt-in audio and source acceptance remain intact.
- Limits: pixel positions can drift after viewport/font/content changes; no text-anchor guarantee, cross-device sync or account. Unkeyed disclosures are positional within a route/layer variant; citations and local maps have stable keys. New navigation copy falls back to English when no translation exists.

### Nirvana

- `motif-nirvana` is a WORKING, unchecked, AI-drafted myth entry. Six original lore lines carry Ben’s invitation to curiosity tempered with wisdom, joy, care and play. Four MOTIF echoes connect it to the palace, play, honest mirror and unguaranteed love. Nothing was made a scientific claim, a literal identity, or an accepted spiritual attainment.
- Three reference groups: **Compassion & discernment**, **The theatre of possibility**, **Laplace’s workshop**. The existing `resources` contract gains optional bounded-text `group` and `note` fields; `lore-references.js` resolves only visible motif nodes, registered sources and safe HTTPS destinations. References retain their own traditions/authors/worlds; they are navigation, not evidence for the surrounding poem.
- Thirty doors: the nine supplied Buddhist references, a Nirvāṇa background article, BDK’s Pure Land translation collection, sixteen supplied character/technique wiki destinations, Luffy’s official profile, VIZ’s chapter listing and Laplace’s demon. Naruto, Sasuke, Rimuru and Lucifer also remain named imaginative invitations in the lore, without guessing an edition or identity. The composite Arc/Uzuhiko URL was inaccessible; its explicit underlying wiki destination was retained.
- Wikipedia pages and BDK’s publisher description were opened; the full primary religious texts were not read. Fandom pages were inaccessible and are explicitly marked unverified. The official Luffy profile was available as an indexed search result only. VIZ’s listing was read: **chapter 1201, 6 December 2026**, latest listed at the **8 December 2026** check. Chapter access redirected to regional restrictions; MANGA Plus yielded no readable chapter text. No current new-form or new-ability claim was invented.
- Six-language lore coverage is preserved via `src/i18n/strings/nirvana.json`. These are machine drafts; Yorùbá still needs priority native review. Reference notes retain English. Source registry entries record the check limits. No private continuity/archive contents or third-party media were imported.

### Evidence and continuation

- `npm test`: **103/103 pass**. `npm run build`: succeeds. **74 nodes / 87 relations / 68 sources**, 551 interface phrases; ten existing warnings and 161 unaccepted AI-drafted claims remain.
- `scripts/check-journey-browser.mjs`: keyboard saving, neighbour → Back, position/disclosure restoration, reload, start control, chamber return, removal/clear, layer isolation, denied storage, language switch, 1440/390/320 layouts; no page errors.
- `scripts/check-atlas-browser.mjs`: Systems/Reading routes, query/filter continuity, keyboard navigation, Ariela, 1440/768/390/320, uninterrupted opt-in music. Its stale unfolded-Sīdus node-count expectation was corrected to respect the existing fold model, with full textual-map coverage also asserted.
- `scripts/check-nirvana-browser.mjs`: all 30 doors and three groups, keyboard disclosures, save/return, hidden-layer removal, six languages, search, 1440/390/320 layouts; zero unexpected remote requests or page errors. Desktop and 320px captures inspected. These are Chromium checks, not real-device, Safari/Firefox or screen-reader certification.
- Browser scripts reuse `/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs`. Set `PLAYWRIGHT_MODULE` to that path. The localhost server remains at `http://127.0.0.1:4387`; rebuild before reloading.
- Recovery: `.checkpoints/pre-quest-two-2026-12-08.tgz` and `.checkpoints/pre-nirvana-2026-12-08.tgz`. Both are source snapshots, excluding media/dist. Accumulated collaborator changes were preserved. No commit, push, public deployment or acceptance change.

Next useful work: Ben’s review of the feel and references; native-language review; stable text-anchor restoration if pixel restoration proves insufficient. No new background task is scheduled.

---

> **Current continuation brief (2026-12-07): [CLAUDE-HANDOFF.md](CLAUDE-HANDOFF.md).** This file retains the implementation history; earlier counts, layout descriptions and motion directions below are historical and may be superseded.

## Black dialectics tag · 7 December 2026

At Ben’s request, added `#BlackDialectics` as a small lore entry at `#/node/motif-black-dialectics`, with their explicitly attributed personal self-description. Two symbolic echoes connect it to the existing honest mirror and play motifs. The standard Reading, search and Planes views expose it through the existing Myth layer. This is a personal tag, not a definition of Black dialectical traditions. Existing records, collaborator contributions and interface code are preserved; no private archive material was imported. The new entry and editorial echoes remain WORKING. Source: the direct request in this chat, registered in `sources.json`.

Build and all 95 unit tests pass (63 nodes / 79 relations / 32 sources). The small translation table preserves the tag and quoted English; surrounding translations remain drafts. A targeted mobile browser check could not launch Chromium because the local sandbox denied its Mach port registration; no new visual verification is claimed.

# Agent handoff — 5 December 2026

## Latest instruction and stopping point

The user paused further aesthetic expansion and asked for a bounded retrofit: navigation should feel more like Obsidian, with each project a system in a galaxy, and an immersive experience rather than a portfolio. They explicitly asked for compute efficiency and a clean handoff for another agent. This pass implements the navigation foundation and stops there. Do not restart the design or assume an unlimited visual-polish mandate.

Account usage/quota is not visible to this agent. No reliable remaining-usage estimate can be given. The practical budget decision was to reuse the existing renderer and data, implement one bounded workspace scaffold, verify it, and leave this continuation guide. No deployment, repository initialization, source-content acceptance or new agent chat was performed.

## Run and recover

Repository: `/Users/theda/Root/maitradvaita`. Native ES modules, static HTML/CSS, Canvas 2D and SVG; Node >=20; no package dependencies. This directory has no Git repository.

```sh
cd /Users/theda/Root/maitradvaita
npm run build
npm test
npm run preview
```

Preview: `http://127.0.0.1:4387/#/systems`. `npm run dev` builds once and serves; there is no watcher. After edits, rebuild and reload the browser to avoid running previously loaded modules. The server binds localhost only. A preview server was left running on port 4387; check before starting a duplicate. An older origin on port 4174 had stale service-worker content; use 4387.

Before the workspace retrofit, `.checkpoints/pre-workspace-scaffold.tgz` was created. It contains source, scripts, manifests, docs, index and package files; it is not a complete media backup and excludes `public/` and `dist/`. Inspect or extract into a temporary directory if comparing; do not blindly overwrite subsequent work.

## Implemented navigation

- `#/` retains the cosmic entry view. Seven editorial realms lead into projects.
- `#/systems` is the project-system overview; `#/chambers` remains a compatible alias.
- `#/node/<id>` opens an existing record, its local map, and its typed context. Child records resolve to their containing project system.
- A persistent explorer groups projects by realm and exposes the selected project's direct children. An expandable explorer is used on phones.
- Open-record tabs persist for the browser session (maximum 12). Closing a selected tab selects a remaining visible record, or Systems when none remain.
- The local map includes the project's descendants and direct related neighbors. Containment is derived from existing parent fields; semantic connections come only from recorded relations. Contribution/authorship relations remain in the context pane and do not become semantic map routes.
- Incoming backlinks, outgoing links and child records retain their types. The same filtered graph view drives map, explorer, context and reader; hidden layers must never leak through navigation.
- Existing reading index, search, provenance disclosures, canonical external links, symbols and route URLs remain available.

## Files to understand first

| File | Responsibility |
| --- | --- |
| `src/app/workspace-model.js` | Pure project resolution, local graph, context and bounded layout |
| `src/app/workspace.js` | Explorer, record tabs, SVG maps, backlinks and route synchronization |
| `src/app/workspace.css` | Workspace panes and responsive layout |
| `src/app/app.js` | Existing route/render flow; calls workspace synchronization after rendering |
| `index.html` | Persistent workspace shell and existing global controls |
| `src/core/graph.js` | Authoritative graph filtering and route semantics |
| `src/app/realms.js` | Seven editorial realms; Ariela intentionally has no works |
| `src/app/sky.js`, `stellar-model.js` | Cached procedural sky and deterministic Lorenz/stellar generation |
| `src/app/soundtrack.js`, `manifests/music.json` | Native audio lifecycle and eight-track local playlist |
| `tests/workspace.test.js` | Project context, closed graph, direction and layer isolation checks |

The old `chambers()` card renderer remains in `app.js` but is no longer the overview route. Removing unused presentation code can wait until the new journey is accepted.

## Earlier work preserved

The galaxy forms are Research/spiral, Language/edge-on, Humanity/globular, Imagination/irregular, Memory/shell, Practice/ring and Ariela/pinwheel. Ariela is titled exactly **Ariela**, reserved for art of all kinds, with no fabricated artworks or graph records. The supplied SVG is preserved at `public/artwork/temple-reference.svg`; it originally depicts six realms.

The black stellar field uses cached procedural detail and a Lorenz attractor, with a bounded point budget (24,000 phone / 56,000 desktop). There is no continuous JavaScript drawing loop. Still/reduced-motion controls remain. These are artistic forms inspired by astronomical images, not scientific simulations or a claim of photographic fidelity.

Symbols have functional roles: 如實 opens record/provenance surfaces, 道 provides navigation, 愛 leads to contributor context, 無為 controls stillness, and ≡ / ∞ lead to the principles view. Existing symbol copy should remain clearly interpretive.

Eight existing M4A files were reused from `/Users/theda/Root/rushi/src/assets/audio` in the local player. No generation or external audio service is needed. One native audio element is created on user action; navigation does not restart it. Controls include play/pause, track selection, volume and progress. Playback failure is surfaced. Track/position/volume are stored locally when storage is available. See `SOUNDTRACK.md` for provenance: artist/licence metadata is incomplete, and local user-authorized reuse does not establish a public redistribution licence.

## Verification completed

- Production build succeeds and the data contract holds. The data remains 34 nodes, 28 relations and 23 sources.
- All 37 tests pass: existing contract/invariant tests plus audio, stellar model and workspace tests.
- Browser: Systems → Sīdus → E1 retained the Sīdus local system and created record tabs; E1 → Preregistration showed three correctly directed incoming methodological links.
- Browser: Ariela displayed zero works and its empty-room message; mobile explorer expanded at 390px; document scroll width matched the viewport. Desktop three-pane layout was visually inspected. No browser error logs appeared during these checks.
- Earlier in the same work, native audio playback was observed advancing while navigating rooms, with one audio element. Silence was the initial state and playback was paused after verification. The test browser's chosen track/volume may retain QA values; these are preferences, not new defaults.

The validator's 10 existing warnings and 62 AI-drafted claims awaiting author acceptance remain. Do not “fix” them by inventing dates, roles, citations, licences or acceptance. Proposed CANON text and original future-dated records were preserved.

## Known limits — do not call these finished

- The local system is a static SVG map above a reader. It is an exploration scaffold, not the finished spatial palace. No camera, zoom/pan, draggable nodes, resizable panes or editor exists.
- Project overview positions are navigational; no overview links are invented. The current layout is a staggered grid, and local nodes use an ellipse. Dense-node label collision handling remains basic (two lines plus title).
- Mobile maps scroll horizontally inside their containers. The 390px smoke check is not a full 320px/tablet/keyboard/screen-reader audit. Recent Ariela hit-target spacing and short-desktop cosmos adjustments warrant a focused follow-up across breakpoints.
- Context moves below the reader at <=1100px. Scroll position, collapsed local-map state and camera state are not preserved per tab. The explorer exposes only direct children even though the model supports deeper descendants.
- Deep research chamber content, source ingestion, temporal navigation, bookmarks/export and release archiving remain open. The existing reader still contains portfolio-like sections; its future form should follow the new exploration direction.
- No full automated browser suite or performance benchmark was added. Build/tests and the specific manual checks above are the evidence, not a claim of exhaustive verification.

## Efficient continuation plan

1. Read this handoff, `workspace-model.js`, `workspace.js` and the active graph-view contract. Run the existing checks once. Open Sīdus/E1 and Preregistration to understand the working journey before changing it.
2. Make **one** project feel inhabitable first. Use its real hierarchy and semantic neighbors for a reversible overview → project → record transition. Add modest SVG camera/pan/zoom only if it improves orientation, while retaining accessible DOM navigation and the reader.
3. Preserve the spatial context when moving among child records: selected-node focus, map bounds, history/back, tab scroll position. Provide a clear return to project and galaxy. Do not route all projects through the author as a semantic hub.
4. Give the two deep research systems genuinely distinct interior organization using existing chamber manifests. Keep the seven galaxy silhouettes and Ariela's emptiness. Add no art placeholders presented as actual work.
5. Check one complete keyboard journey and desktop/390px/320px layouts, layer isolation, Still mode and uninterrupted opt-in music. Measure rendering cost before adding WebGL, force simulation, new dependencies or continuous effects.
6. Update this handoff with concrete evidence and remaining work. Keep canonical-content acceptance and public release separate from interface implementation.

Acceptance for that next increment: a visitor can enter a project, explore its records and typed connections, return to the previous place without losing orientation, and read the same content without relying on animation or canvas. Beauty should deepen that journey while evidence remains explicit.

## Addendum — 6 December 2026 · the planes view (Baracus / Claude)

Ben asked for a multi-planar interface without doing too much, inspired by a short screen recording of an annotated 3D wireframe ("the anatomy of the mind machine", @the.poet.engineer: a token grid on a floor with labelled threads rising through stacked structure). Only its visual grammar was borrowed: a dotted floor, stacked planes, monospace labels, and threads that rise. No footage, code or assets from it are used.

- New route `#/strata` (footer: ≣ Planes). The four CANON layers become four stacked planes: record (floor), relation, interpretation, myth. Every thread climbs to the plane of its relation family's layer, runs there, and comes back down. Height encodes the kind of claim, never its truth or importance; the page says so.
- The author stands at the floor's centre and is reached only by dashed authorship threads that never leave the floor. The tests assert that no semantic thread touches the author.
- Files: `src/app/strata-model.js` (pure, deterministic placement and threads), `src/app/strata.js` (Canvas 2D, drawn on demand), styles appended to `palace.css`, a route in `app.js`, a footer link in `index.html`, and `tests/strata.test.js` (5 tests: closed threads, height rule, author isolation, one filter per layer, determinism).
- 無為: no loop at rest. One 1.1 s rise of the planes on entry, skipped in Still mode and under reduced motion. Drag (or arrow keys on the focused canvas) turns it; mouse drag also tilts. On touch, horizontal drag turns while vertical scroll still scrolls; the first tap names a record and a second opens it. The whole view is repeated in words under "The planes in words".
- Verified in headless Chrome at 1440 and 390 px wide with motion on and off: renders, no console errors. 42 of 42 tests pass and the contract holds. Not done: a real-device touch check, a screen-reader pass, and label collision handling (two floor labels can touch at some angles).
- Second pass, same day, after Ben asked that the existing beauty be preserved: the renderer now uses the palace's own language instead of a wireframe. Transparent canvas over the shared star field, deterministic star dust per plane (15,000 grains desktop, 7,000 phone, drawn only on interaction), realm-coloured clouds and flared stars for works, Georgia names with collision skipping, letterspaced plane numerals I–IV, glowing threads. The author is a gold flared star at the floor's centre. The Systems page links to the planes. The footer switch was tightened so four items fit at 390 px (labels hide below 380 px).
- Third pass: connections now follow Rushi's line grammar (src/data/edgeTypes.js in ~/Root/rushi). Quadratic Bézier arcs that crest exactly on their plane and bow away from the centre; colour and pattern by relation family (documented gold solid, shared method blue solid, analogy moonlight dashed, contrast coral dashed, original interpretation crimson dotted, motif violet dashed); each arc is named at its crest by its subtype. Rushi-style focus: selecting a star lights its whole system's threads, dims the rest and opens a card; selecting it again (or Enter) enters the record; Escape clears. Selection is deep-linkable as `#/strata/<id>` (replaceState, no history spam). Shared methods and concepts are labelled "shared across works" in neutral starlight rather than inheriting a realm.
- Pre-change snapshot: `.checkpoints/pre-planes-2026-12-06.tgz` (excludes dist and audio).

## Addendum — 6 December 2026 · a quieter observatory (Astra / Codex)

Ben resumed work in this chat and then explicitly emphasized **signal over noise**: connection lines should improve fidelity and reduce clutter. This pass builds on Baracus's planes renderer. The earlier stopping instruction is historical; this addendum records the newly authorized work.

### What changed

- The planes now have a thread navigator: choose any visible record, follow directed relation endpoints, read interpretation caveats, or enter the existing reader. Child selections keep their containing project's whole system in view. Shared methods expose their direct neighbors; authorship remains separate.
- The overview omits authorship/containment lines and keeps semantic curves faint. Selecting a system removes unrelated lines and dims unrelated stars. Hovering or keyboard-focusing a navigator thread brings forward that curve and its label. Idle connection labels are gone; names have bounded widths and collision checks. Relation colours and patterns are preserved, with contrast added to the legend.
- A plane-emphasis control changes the visual focus without altering the global layer filter. Other planes remain as faint orientation marks. The global Layers control still determines available records and relations everywhere.
- Bounded zoom (75–175%), rotation, tilt, Reset and keyboard controls preserve the camera while entering a record and returning to the planes in the same page session. Selection remains deep-linkable through `#/strata/<id>`. Local record maps now link directly to that focused view; the explorer also exposes Four planes.
- Corrected thread height interpolation: arcs now meet the encoded plane without overshooting it when endpoints are at different heights (such as a record-to-motif relation). Direction is also explicit in the textual planes list.
- Lifecycle cleanup cancels animation frames and disconnects the resize observer on navigation. Mounting happens after workspace layout changes. Still cancels an entrance already in progress; entrance runs at most once per page session. Pointer cancellation no longer leaves a stale drag.
- Navigator sits beside the scene on desktop and below it on narrow screens. The original stars, dust, seven realms, reader, source records and opt-in soundtrack remain in use. No new assets or runtime dependencies.

### Verification

- `npm test`: **46/46** passed (four new tests cover project context, directed shared-method links, all 16 layer combinations, and bounded curve height). `npm run build`: passes. Data remains **34 nodes / 28 relations / 23 sources**; the existing **10 warnings / 62 claims awaiting author acceptance** remain.
- Headless Chromium: record selection → child → reader → focused planes; camera return produces identical canvas pixels at the same viewport. A shared method exposes three directed incoming connections. Hovering its thread reveals the curve label; overview has no relation labels. Keyboard selection/entry/Escape/rotation/reset exercised.
- Hidden selected motif is unavailable in the picker and inspector, then restored when its layer returns; all layers off yields no record options. No page errors observed.
- 1440, 768, 390 and 320 px viewports have no document-width overflow. Desktop and narrow-phone screenshots inspected. Tests also observed zero canvas redraws at rest, cancellation of an active entrance by Still, and one audio element continuing to advance through navigation after opt-in playback; paused after the check.
- Reusable browser check: `scripts/check-strata-browser.mjs`. Uses an **existing** Playwright installation, not an added package dependency. With the preview server running: `PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node scripts/check-strata-browser.mjs`. Optional `PALACE_URL` overrides localhost. Screenshots are written into a fresh temporary directory. The normal `npm test` command remains dependency-free.

### Recovery and limits

Pre-edit source snapshot: `.checkpoints/pre-astra-navigation-2026-12-06.tgz` (source, tests, scripts, docs, index, manifests and package files; excludes media and dist). No Git repository was created and no deployment was performed.

Camera survives route changes, not a full reload. Plane emphasis resets on remount. Individual selections replace the current planes history entry, so Back returns between pages rather than stepping through every selected star. No free pan, pinch zoom, editing or WebGL was added. Small-screen selection works through the native picker; actual-device touch and screen-reader testing remain open. Labels are selectively omitted to preserve space; full names and directed relationships remain in the navigator and words view. Zoom may move outer nodes offscreen; Reset returns to the bounded overview.

## Addendum — 6 December 2026 · Systems & Reading parity (Astra / Codex)

Ben accepted the Planes panel for now and requested Systems and Reading at the same visual standard, providing four game-menu references: wide stellar constellations and coloured branching skill trees. The design borrows their navigation and visual grammar; it reuses no game images, code, scores, unlock mechanics or invented records. The earlier **signal over noise** instruction remains the guiding constraint.

### Systems

- Replaced the staggered project grid with an immersive realm ribbon, one focused project constellation, neighboring project previews, a project selector, and entry into the real reader. `#/systems/<work-id>` and `#/systems/<realm-id>` are supported; a child ID resolves to its project. `#/chambers` remains an alias.
- Containment branches are dotted, existing relation families retain distinct patterns/colours, and only incident edges brighten on pointer or keyboard focus. The author is never inserted as a semantic hub. Neighbor thumbnails depict their own actual local graphs.
- Reuses the palace's deterministic realm galaxy renderer and a quiet CSS nebula. Nothing loops at rest. The resize observer is disconnected on navigation. Hiding Myth hides the decorative galaxy/nebula; hiding Relation removes containment lines as well as documented relations.
- Narrow screens use numbered stars and full record links immediately beneath the map, avoiding tiny/colliding labels. Realm navigation scrolls horizontally within its own ribbon; the selected realm is brought into view. Ariela retains its empty-room state.
- The same constellation renderer replaces the old elliptical local maps inside record pages. Records now have direct links back to their focused Systems view and the accepted Planes view.

### Reading

- Replaced the plain list with seven coloured realm banners and actual work/descendant trees, plus separate shared shelves for methods, concepts, people and motifs. An Index switch retains a conventional text arrangement. Both arrangements cover all 34 visible records exactly once without an active query.
- Query and record-kind filters preserve matching children's ancestors as clearly marked context. Counts exclude those context-only nodes. Relationship search includes endpoint names, family, subtype, note and caveat. Relationships are collapsed by default and open for a query; their existing source/acceptance disclosures remain available.
- Added section jump navigation, clear filters, explicit AI/system attribution, and separate verification/awaiting-acceptance labels. Query, kind and arrangement persist across routes for the current loaded page session.
- Systems and Reading use the full-width palace shell; the explorer/context/tab workspace remains available in record and realm pages. Relation cards now show their recorded direction with a one-way arrow.

### Files and verification

New implementation: `atlas-model.js`, `constellation.js`, `systems.js`, `reading.js`, `atlas.css` under `src/app/`. Routing/lifecycle integration is in `app.js`; the shared local map and workspace scoping are in `workspace.js`; stylesheet entry in `index.html`.

- **52/52 unit tests pass**, including six new atlas tests for selection, deterministic placement, complete archive coverage, child-search context, relation search, and all 16 layer combinations. Build and data contract pass; **34 nodes, 28 relations, 23 sources**, and the existing **10 warnings / 62 claims awaiting acceptance** are unchanged.
- `scripts/check-atlas-browser.mjs` verifies keyboard project → child → project navigation, incident path focus, empty Ariela, hidden layers, matching records across both archive arrangements, search/filter persistence, caveat search, section jump focus, explicit AI attribution, and uninterrupted opt-in audio. No page errors. Document width matches **1440 / 768 / 390 / 320 px** in both routes. Desktop and phone screenshots were visually reviewed.
- The existing `check-strata-browser.mjs` also passes, including identical camera rendering on return, layer isolation, keyboard controls, idle rendering, immediate Still cancellation, and audio continuity. Its local-map link selector was narrowed to the Planes URL because maps now offer two destinations.
- Both optional browser scripts use `PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs`; no runtime or package dependency was added. `npm test` stays dependency-free.

Recovery: `.checkpoints/pre-systems-reading-2026-12-06.tgz` contains the pre-edit source/docs/manifests/scripts/tests and package files, excluding media and `dist`. No deployment or source-content acceptance occurred.

Limits: constellation placement is a bounded editorial hierarchy, not a force simulation. Labels are truncated on the desktop map; full titles are available in SVG titles, the words list and the reader. Mobile has numbered DOM alternatives. No panning, pinch zoom, dynamic editing or saved cross-reload preferences were introduced. Real-device touch and screen-reader testing are still open. The complete archive is intentionally scrollable; section jumps and the text index provide shorter routes through it.

## Addendum · propagating light and implementation audit · 2026-12-06

Ben approved the overall aesthetic and requested more vibrant, propagating connections plus validation beneath the interface. The shared SVG renderer now combines a coloured aura, fine core and finite travelling packet on entry or node focus/hover. Preview miniatures stay static. Still/reduced-motion stop the packets; controllers cancel active animations and remove listeners when Systems or a local record map unmounts. No perpetual connection loop or new dependency was added.

The audit reproduced and corrected containment cycles, ambiguous source keys, invalid calendar dates, non-author acceptance metadata, hidden containment routing, nonexistent route endpoints and semantic shortcuts through contributors. `tests/hardening.test.js` adds seven regression tests. Existing data, acceptance states and the accepted Planes design remain unchanged.

Verification: **59/59 tests**, production build and all three optional Chromium browser scripts pass. Atlas and Planes regressions cover 1440/768/390/320 widths, navigation, layer isolation and audio continuity. `scripts/check-light-browser.mjs` verifies packet travel and completion, focus replay, Still/reduced-motion cancellation, route cleanup, no page errors and no third-party requests in that check. A travelling-light screenshot was visually reviewed. Full scope, reproductions and limitations: **[VALIDATION.md](VALIDATION.md)**.

The ledger remains 34 nodes / 28 relations / 23 sources; 45 source-labelled claims, 17 unchecked, 62 AI-drafted claims awaiting author acceptance, and 10 warnings. This session did not independently reverify the source claims, resolve publication rights or complete real-device/screen-reader/cross-browser testing. Metadata acceptance is not authenticated identity. No deployment or content acceptance occurred. Recovery: `.checkpoints/pre-light-audit-2026-12-06.tgz`.

## Addendum · the upper planes: readings (III) and lore (IV) · 2026-12-06 (Baracus / Claude)

Ben asked to flesh out the Planes, especially the 3rd and 4th planes (interpretation | myth), using the existing projects and their "auraful lore", with whimsy on the myth plane and rigour underneath. Groves = works, clearings = records, paths = shared ideas. This pass keeps the accepted Planes design, Systems and Reading, and adds one coherent increment.

### What changed

- **Data (all drafted by Baracus, WORKING, unchecked, awaiting Ben †).** 11 new motifs plus lore for the existing still point (12 total), each with a Chinese character glyph and its gloss (靜 星 燈 席 川 書 尾 鏡 慈 林 卵 戲), a one-line summary and 3 lines of verse. Seven epigraphs quote only text already recorded in registered sources (Sīdus masthead, benamuwo.com check note, Seventh Seat masthead, HUMA-N intro, Stillpoint README, Neurascape post list) or Ben's own planes brief, registered as `author-statement-2026-12-06-planes`. 31 MOTIF echoes; each note names the textual hook it hangs on (e.g. Quiet Signal is echoed "by its title alone"). 8 new interpretation-layer claims: 4 structural analogies, the first CONTRAST (Stillpoint ↔ First Notice: who should see a mistake), 3 original readings. Every one carries a caveat; scoped findings keep their scope in the caveat. No record node, date, citation, acceptance or licence was changed or invented. No lore touches a contributor.
- **Private archive kept out.** The Instagram exports and the continuity profile informed tone only. No caption, persona, health or personal detail from them is in the data. Vision Kid, Certainty Machine and Mañjuśrī remain absent (no public source). The Hatchery stays as already recorded (source-checked via benamuwo.com per CORRECTIONS 8); its lore is drawn only from that one-line summary.
- **Schema.** Optional `lore` and `glyph` fields, valid on myth nodes only (validator rule II, documented in SCHEMA.md).
- **Registers** (`src/app/register.js`): one shared vocabulary for what kind of knowing a link is: Documented ■, Inferred ◆ (caveated), Imagined ✧ (asserts nothing), Authorship ✎ (credit, never meaning). Derived from the CANON layer only; verification and acceptance never change it. Standing (†, drafted and unaccepted) is shown separately. Used on Planes, record-page relation cards and Reading.
- **Planes.** Motifs hang on plane IV as their glyphs, placed toward what they echo and spread apart deterministically (`placeMotifs` in strata-model.js). At rest, myth threads are fainter than relation threads unless the Myth lens is chosen. New section "Where the forest begins to dream": III readings with caveats always visible, IV lore cards with verse, epigraph and source, echo buttons and "Light its echoes". **Wander an echo** steps through the lore in data order (keyboard-accessible, announced in the status line). Selecting a star now sends one **finite pulse** (1.4 s) along each focused thread in its recorded direction; none in Still/reduced motion; cancelled by Still, a new selection and unmount.
- **Record pages and Reading.** Motif pages are labelled IV · MYTH with their verse, gloss and a link to their echoes on the Planes. Reading labels motifs "Imagined lore · asserts nothing" and its search (and the global search) now matches lore lines and glyphs.
- Files: `src/data/{motifs,relations,sources}.json`, `src/core/validate.js`, `src/app/{register,lore-model}.js` (new), `strata.js`, `strata-model.js`, `app.js`, `reading.js`, `atlas-model.js`, `palace.css`, `tests/lore.test.js` (new), `scripts/check-lore-browser.mjs` (new), and the three existing browser scripts (counts now derived from data).

### Verification

66/66 tests; build and contract pass (45 nodes / 67 relations / 24 sources; 10 warnings; 112 drafted claims awaiting acceptance). All four browser scripts pass in headless Chromium; desktop 1440, 768, 390 and 320 checked, screenshots reviewed. Four older tests had encoded data coincidences; they were restated as the invariants they protect (CORRECTIONS 11). Details: VALIDATION.md addendum.

Browser scripts: `PLAYWRIGHT_MODULE=<path>/playwright-core/index.mjs node scripts/check-lore-browser.mjs` (the cached Chromium on this Mac is revision 1248 = playwright-core 1.64.0; this session installed that only in a scratch folder). Optional `SCREENSHOT_DIR`.

### Open for Ben

- Accept, edit or strike any lore or reading. Acceptance is recorded per claim with `acceptedBy` and changes standing only, never register or verification.
- The glyph choices and glosses are Baracus's; a reader of Chinese should confirm they read well.
- Not done: real-device touch, screen-reader pass, Safari/Firefox. The interpretation plane still has no nodes of its own (readings are arcs); that is by design of the CANON layers.

Recovery: `.checkpoints/pre-lore-planes-2026-12-06.tgz` (source, scripts, tests, docs, manifests; no media or dist). No deployment, commit or acceptance was performed.

## Addendum · six tongues: the palace in French, Chinese, Japanese, Dutch and Yorùbá · 2026-12-06 (Baracus / Claude)

Ben asked for Maitrādvaita to be accessible holistically in French, Mandarin, Japanese and Dutch as well as English, with as much Yorùbá as possible, in a way that helps them grow in those languages; for other languages to be woven into the myth; and for "N’aie pas peur" as an aura addition (the Schrödinger's Civilization beat). Truth over beauty; mechanics of any language galaxy scaffolded, not built (無為).

### What changed

- **Engine** (`src/app/i18n.js`): modelled on Sīdus and benamuwo.com. English is the source; any untranslated phrase stays English and is marked `lang="en"`. Translation writes text only, never HTML. A MutationObserver translates later renders. `?lang=fr|zh-Hans|ja|nl|yo` or the footer select; remembered in localStorage (`palace-lang`). Canvas plane labels and motif names go through `tr()`. Search also matches translated titles.
- **Learning lenses** (`palace-lens`), chosen beside the language: *Immersion* (only the chosen tongue), *Glosses* (the English under each phrase, like furigana), *Reach* (no glosses; point or focus to peek, Escape to let go). No scores, streaks or counts anywhere.
- **Draft note** on every translated view: drafted by Baracus, not reviewed, English stays the record, Yorùbá first for review, record titles and quotations stay original, one-press "Read in English".
- **Dictionaries** (`src/i18n/strings/`): `core` (interface), `counts` (numbers and composed labels), `lore` (all 13 motifs: titles, glosses, summaries, verse), `prose` (philosophy, signs, realms, registers, galaxy ideas). About 530 phrases × 5 languages. Contract in `src/core/i18n-check.js`.
- **言 Tongues page** (`#/tongues`, footer tab, and a door from the Language realm): the languages and their status, the three lenses, a deterministic word of the day, a 24-word glossary in six tongues with pinyin and kana · rōmaji, and **the language galaxy as a scaffold only**: echo walk in a tongue, character roots, the Yorùbá tone garden, a proverb room (only proverbs Ben chooses, with sources), fading glosses (device-only, never a number), speak it back (browser voices, nothing recorded). None is built.
- **Myth:** new motif **N’aie pas peur** (安, "peace, at ease"), drafted †. Its first line speaks all five tongues; it quotes the Audit page's specimen "My child, it is I, the Author. N’aie pas peur." (new source `schrociv-audit-page`, S4 locator) and echoes the Audit as *counted, not endorsed* and the still point as myth-to-myth. Truth and beauty reconciled: the record keeps what was said; the myth keeps what it hoped to give. Every motif glyph now shows its simplified-Chinese and Japanese readings, and motif pages list linked glossary words "in other tongues".
- Files: `src/app/{i18n,tongues}.js`, `src/app/tongues.css`, `src/core/{i18n-load,i18n-check}.js`, `src/i18n/**`, `app.js`, `strata.js`, `index.html`, `scripts/{build,check}.js`, `src/data/{motifs,relations,sources}.json`, `src/core/validate.js`, `tests/i18n.test.js`, `scripts/check-i18n-browser.mjs`.

### Open for Ben

- **Every translation is a machine draft.** Fact-check, and if possible ask native speakers, Yorùbá first (tone marks especially). Mark a language reviewed in `locales.json` only with `reviewedBy` and `reviewedOn`.
- Accept, edit or strike the N’aie pas peur motif and its two echoes (†).
- Choose which galaxy idea, if any, to build next. Proverbs need sources Ben picks.
- A few long provenance paragraphs on the philosophy page stay in English on purpose (they make claims about the records).

Snapshot of this state: `.checkpoints/tongues-2026-12-06.tgz`; the state before it is `.checkpoints/pre-lore-planes-2026-12-06.tgz` plus the planes addendum. No deployment, commit or acceptance was performed.

## Addendum · multilingual refinement and review · 2026-12-06 (Astra / Codex)

Ben requested review of Baracus's six-tongue expansion and a visual pass guided by the spacious, dark palace reference. The expansion is retained. `refinement.css` supplies script-aware native font stacks, larger reading copy, quieter stars, a responsive navigation/settings dock and a compact translation disclosure. Tongues has selectable language cards, a clearer daily-word presentation and an English/selected-language glossary pair on phones. French learning copy received a small, still-unreviewed edit.

Functional repairs: English entry receives the complete language registry; review dates must exist; numeric patterns preserve exact placeholder indices; Reach tooltips clear on language/lens/route changes and expose a keyboard description. Footer clearance follows measured height. No language was certified, source claim accepted or galaxy mechanic built.

Evidence and boundaries: **[LANGUAGE-REVIEW.md](LANGUAGE-REVIEW.md)**. **76 unit tests**, build, multilingual and atlas/Planes browser checks pass. New optional check: `PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node scripts/check-language-refinement.mjs`. Data remains 46 nodes / 69 relations / 25 sources; 115 drafted claims await acceptance. Original-language records remain original; these are not fully translated source editions. Native review, especially Yorùbá, remains open.

Recovery: `.checkpoints/pre-language-refinement-2026-12-06.tgz`. No deployment or commit.

## Final visual pass and continuation · 2026-12-06 (Astra / Codex)

Ben requested coherent original-project links, a clearer search control, restrained transitions, and a clean handoff for Baracus to improve functionality/integration. **Start the next pass with [CLAUDE-HANDOFF.md](CLAUDE-HANDOFF.md).**

- Project doors now appear in records/context, Systems, Reading and the Planes navigator. All 13 works have a doorway; eight child records gain direct, portfolio-sourced destinations. The reserved shrine stays local because its domain currently parks elsewhere. [PROJECT-LINKS.md](PROJECT-LINKS.md) records mappings, HTTP/redirect evidence and unresolved Neurascape article slugs.
- Search has an illuminated lens icon; the visible slash is removed. `/` still opens search outside form controls. Escape closes it even with a populated query (a real native-search-input behaviour caught by the browser check).
- `motion.js` adds finite route, panel and disclosure arrivals. Project doors and language choices have a one-pass light sweep; the search lens turns slightly on interaction. Stillness and reduced motion suppress these, including pseudo-elements. Existing connection packets remain finite. No new idle animation loop.
- Stillness stops decoration, not reading/navigation or the soundtrack. It remembers the preference locally. The motion browser check verifies that audio continues when Still is enabled and reduced motion still wins if the toggle is switched off.

**Evidence:** 80 unit tests pass; build/data contract and diff whitespace checks pass. Browser scripts passing this final pass: project-doors, motion, light, atlas, strata, i18n and language-refinement. They cover project/child URLs, reserved-domain handling, layers, search/button/shortcut/Escape, responsive layouts, finite effects and cancellation, audio independence, five translated languages and English restoration. French desktop screenshots were inspected. This is Chromium evidence, not a native-language, real-device, screen-reader or cross-browser certification.

The source graph and its claim states are preserved: 46 nodes / 69 relations / 25 sources; 115 drafted claims await author acceptance. No deployment, commit or backend was added. Existing machine translations remain drafts. Recovery: `.checkpoints/pre-project-doors-2026-12-06.tgz`; earlier checkpoints remain available. The localhost preview serves the rebuilt `dist/` at port 4387.

## Addendum · constellation navigation · 2026-12-07 (Astra / Codex)

Ben requested spatial movement when focusing another system. Within a realm, the selected side constellation now grows and glides into the centre with a slight swivel; the old focus recedes toward its new preview. The header remains steady, scroll position is preserved, and keyboard focus survives the render. Phones use a bounded directional entrance. `src/app/systems-motion.js` owns these finite effects; departing copies are inert, hidden from assistive technology and removed on completion.

Rapid navigation cancels the previous transition. Stillness, OS reduced motion, resize, a hidden document and leaving Systems cancel motion immediately. No new idle loop or dependency. Recovery: `.checkpoints/pre-system-glide-2026-12-07.tgz`. The new optional `scripts/check-system-glide.mjs` checks preview geometry, stable header/scroll, keyboard focus, Back, rapid replacement, cancellation, mobile overflow and route cleanup. Unit suite remains 80 passing; build and atlas navigation checks pass. French desktop mid-transition and phone settled screenshots were inspected. Cross-browser and real-device checks remain open.

## Addendum · revolving doors and ambient life · 2026-12-07 (Astra / Codex)

Ben explicitly requested stronger depth in Systems transitions and more ongoing ambient animation. This supersedes the earlier finite-only aesthetic direction. Systems now turns constellations through a 1.25-second perspective arc. `ambient.js` adds slow galaxy/sky movement, drifting nebulae, breathing halos, rotating root diamonds and at most three repeating light packets along existing semantic edges. Reading text and controls remain stationary.

Planes now rotates its actual camera once per three minutes, with a 24-fps ceiling and smaller dust budget. Pointer or keyboard inspection pauses rotation; offscreen/hidden/unmounted Planes stops the loop. Stillness and OS reduced motion suppress all new effects; navigation and audio remain independent. The existing data, languages and claim states are unchanged.

80 unit tests and build pass. Glide, strata, motion and the new ambient Chromium check pass; screenshots of Systems mid-turn and Planes were inspected. `CLAUDE-HANDOFF.md` has implementation details, cancellation requirements and remaining device/browser limitations. Recovery: `.checkpoints/pre-ambient-motion-2026-12-07.tgz`. No deployment or commit.

## Addendum · time passing in every room · 2026-12-07 (Astra / Codex)

At Ben's request, the moving star backdrop now persists across routes and language changes. Cosmos has 14 lights flowing along its existing Lorenz river, with galaxy doors and nuclei aligned. Reading gains breathing realm emblems and a travelling heading accent; Tongues gains slowly turning star accents and small light traces around its heading, daily word and unbuilt galaxy scaffold. Text and controls stay steady. Reading's dynamic filters release and rebuild their decorative timelines without retaining detached records.

80 unit tests and build pass. New `check-all-view-motion.mjs`, existing ambient and language-refinement checks pass in Chromium; Cosmos and Tongues screenshots were inspected. Still/reduced motion, offscreen pause, continuous sky identity, language changes, filter cleanup and moving 390/320 layouts are covered. See the latest `CLAUDE-HANDOFF.md` section. Recovery: `.checkpoints/pre-all-view-motion-2026-12-07.tgz`; no deployment, dependency, backend or content-state change.

## Addendum · spatial Cosmos and deep field · 2026-12-07 (Astra / Codex)

Ben requested an actual whole-Cosmos rotation and more immersive star depth, drawing on the existing Rushi implementation. Its local camera/projection/deep-field implementation was reviewed read-only. The design is adapted to Maitrādvaita's Canvas renderer: the cloud and seven galaxy nuclei rotate in 3D, their upright door links follow the projection, and a near/far star shell provides genuine parallax across every route. This replaces the previous flat sky animation and small Cosmos light overlay. No dependency or backend was added.

The orbit takes about 8.7 minutes and pauses over doorways/keyboard focus. Both spatial loops have a 24-fps ceiling, retain their pose under Stillness, honor reduced motion, stop hidden/offscreen and dispose cleanly. Bounded label separation fixes crossing/offscreen labels during the back half of the orbit. Reading/Tongues accents and source records remain intact.

82 unit tests and build pass. The depth browser check samples a full revolution every 15 degrees at 1440/390/320, with explicit bounds/overlap assertions and lifecycle checks. Orbit screenshots were inspected. See the latest `CLAUDE-HANDOFF.md` for code ownership and remaining real-device/performance review. Recovery: `.checkpoints/pre-depth-cosmos-2026-12-07.tgz`; no deployment or commit.


## Final aesthetic sweep · 2026-12-07

Ben requested a final visual pass before Baracus focuses on functionality/integration. Refined `refinement.css`: adaptive compact desktop dock, archive/provenance legibility, tab-close hit areas, scroll surfaces and a bounded search overlay with fixed-access heading/query/close controls. Kept the approved spatial composition and motion. Added `check-visual-sweep.mjs`; seven routes/five widths and short-screen search pass, alongside all six languages, 82 unit tests, build, depth, motion and atlas checks. See `VALIDATION.md` for scope and limits.

Continue from **`CLAUDE-HANDOFF.md`**, now rewritten as one current brief covering lifecycle ownership, visual invariants, unresolved functional work and reproducible checks. This is the finish line for the aesthetic pass, not content acceptance or public release. Snapshot: `.checkpoints/pre-final-visual-sweep-2026-12-07.tgz`.


## Project root symbols · 2026-12-07

At Ben’s request, each of the 13 project roots now has a distinct, simple SVG icon, defined in `src/app/project-sigils.js`. The shared constellation renderer carries it into Systems, miniature previews and local record maps. The outer halo/diamond and existing focus/navigation/motion remain; other branch nodes retain stars. Symbols are editorial navigation marks, not claims of official branding. All actual work IDs were checked for coverage and distinct drawings; all 13 rendered in Chromium, keyboard navigation to Neurascape’s record retained its icon, and desktop/390px renderings were inspected. Build, JavaScript syntax and diff checks pass.


## Project emblem presence · 2026-12-07

Ben requested more grandeur from the project icons. Increased their geometry to 1.9×, expanded the halo/diamond and root hit area, added a restrained realm-coloured aura and brighter fine strokes. Project roots sit 14 SVG units higher to leave room for the enlarged emblem and two-line title; branch positions are unchanged. This shared treatment carries into previews and local maps. All 13 Systems roots were checked at 1440/390/320 for viewport/stage bounds and emblem-to-branch overlap; desktop/phone renders were inspected. The Systems glide regression, 82 unit tests and build pass. No new animation loop or dependencies.


## Icons as roots, not badges · 2026-12-07

Ben clarified that integration, rather than size alone, was the aim. Project symbols now use a quieter 1.65× scale, fine strokes and diffuse aura without the opaque disc, surrounding ring or rotating diamond. Each drawing declares a few real attachment points in `project-sigils.js`; `constellation.js` brings each existing root edge to the appropriate point with a short curved stem. Only used attachment points become tiny stars. The existing light packets follow these paths. Edge count, type and direction remain unchanged; no decorative connections were invented. The title sits closer to its drawing. Expanded hit areas remain. Generic non-project roots retain the old star treatment.

Verified all 13 project roots at 1440/390/320, with no root clipping, branch-node overlap, document overflow or page errors. Compared each rendered edge’s endpoints against the filtered graph and checked keyboard entry into the local record map. The light-packet browser regression passes, including Stillness and reduced-motion cancellation. Build and 82 unit tests pass. This entry supersedes the previous badge/scale treatment.

## Addendum · The Council at the Threshold · 2026-12-08 (Baracus / Claude)

Ben asked for more imagination (Disco Elysium's techniques, the "Unhinged Supercut" video, a light Instagram scan) and then to put it into Maitrādvaita. This sits beside Codex's after-hours encounter on `motif-nirvana`; it does not touch that engine.

- New myth node `motif-council-threshold` (`#/node/motif-council-threshold`), echoing Schrödinger's Civilization and Nirvana. All text is † WORKING, drafted by Baracus.
- Mechanic (`src/core/council.js`, pure and tested): inner voices (bodhisattvas, Śāriputra, Laplace's demon, anime archetypes under original names). A check passes only if you carry the named thought: no dice, no numbers. Failure is narrated, gives the missing thought and turns the wheel one spoke. Failing both Mañjuśrī and Laplace yields "Curiosity tempered with wisdom". After three turns the tenth door (Amitābha → Nirvana) appears and sets down everything you carry; the wheel remembers.
- UI `src/app/council.js` + `council.css`; one motion (the wheel's turn), none under Stillness or reduced motion. Session-only memory; a copyable "supercut" transcript.
- Translations of title, summary and lore in `src/i18n/strings/council.json` (machine drafts; Yorùbá needs review). The scene stays English, like the encounter.
- 113 unit tests pass (5 new in `tests/council.test.js`), contract holds. Headless Chrome walk of the whole loop at 1440/390/320: no page errors, no overflow.
- Not committed: the branch already held uncommitted Codex work, and git lock files can't be removed from the device shell. Snapshot: `.checkpoints/council-2026-12-08.tgz`.

### Second pass, same day: canon integrity and swagger
Ben's verdict on the first pass: good try, fail. Changes:
- Look now comes from benamuwo.me/schrodingers_civ itself: #101115 field, Arial set tight with the Georgia-italic lavender word and its full stop, cyan/gold nodes, tracked caps, "Per Aspera, Ad Astra." The door is that site's ring of eight lights, and the ring is the wheel (a node lights and the ring turns 45° per failure). The open-box Astra sigil sits on the plaque.
- Swagger, techniques only: HUD check tags and a one-shot chromatic split on failure (Cyberpunk 2077 / Edgerunners), scene title cards with a scratch rule (Samurai Champloo), the prescience-as-cage line for Laplace (Dune). Mahoraga speaks on every turn of the wheel.
- The archetypes have their own names again (Chrollo, Sukuna, Gojo, Netero, Luffy, Yujiro, Lucifer, Mahoraga), with original lines and a credited role each. 15 voices.
- The tenth door no longer has its own Nirvana scene: it sets everything down and links into Codex's `motif-nirvana` room.
- 114 tests pass; headless Chrome walk to the Nirvana room at 1440/390/320 with no errors.

## 10 December 2026 · Expansion XI, ÌLÚ, the city under the palace (Baracus)

XI is now a playable slice of the original neon city at `./xi/` (its own files; see docs/XI-CITY.md for what Baracus owns). It links to the Stillpoint Dojo only by route, from a roof stair in Stillpoint Gardens painted in the Dojo's palette; the Dojo's own files are untouched.

## Baracus branches awaiting Ben (Dec 11)

Local branches only; nothing below is pushed except where noted. Ben has not chosen between avatar variants.

- On `main` already: `6c4e130` wet streets (`xi/3d/look.js` `neonEnvironment` / `wetAsphalt` / `createWetStreets` / `createHorizonGlow`, wired in `persephone.js`).
- Branch `seldon-reckoner` (from `6c4e130`, worktree outside the repo):
  - `12b1b26` Raven Seldon figure (`xi/3d/seldon.js`, owned by Baracus; wired in `persephone.js`, test in `tests/xi.test.js`, note in `docs/XI-CITY.md`). A separate variant from Astra's shared avatar in `hero.js`.
  - `2769712` pronoun fixes, Ben is they/them (`docs/CANON.md`, `docs/HANDOFF.md`, `docs/XI-CITY.md`, `src/data/relations.json`, `seldon.js`).
  - `7905930` Seldon aura (`seldon.js` only).
  - `af6abd7` Dojo: controls clear of the dock, phone order, eight lamps, dharma wheel, prayer flags (`src/app/dojo-art.js`, `dojo.js`, `dojo.css`).
  - Overlaps with `palace/cosmic-navigation`: both edit `persephone.js` and `docs/HANDOFF.md`; merge by hand.
- Branch `kata-presentation` (from `c5b18bd`): the choreography pass in BARACUS-CHOREOGRAPHY-BRIEF.md. Touches only the kata/flash-step presentation (`hero.js` `poseKata` and dash poses, `light-kata-fx.js`), no rules.
- Baracus will not edit `third-person.js`, the shared avatar's geometry or the lagoon files without coordination.

### kata-presentation results (Baracus, Dec 12)

- Poses (`hero.js`): each strike coils with the weight back (root-local `shift` −0.04 to −0.07 m), commits hips and chest toward the target at contact (+0.03 to +0.16 m), then passes through one settled guard (soft knees, hands up) before idle. Rules untouched: 8/10/14 costs, windup/active/recovery, range, wall and facing checks are the same code.
- Light (`light-kata-fx.js`): the old rings that played through every windup, hit or miss, are gone. Now light appears only when `updateKata` reports a landed hit (a miss shows none): a streak from the striker to the target, then a front that propagates on past the impact along the strike line, widening and dimming with squared falloff, 0.16 s in all. Reduced motion: dimmer, no travel or growth. Hit-stop on a landed kata is 0.05 / 0.06 / 0.08 s (was 0.045), so the contact frame holds; it is already off under reduced motion.
- Flash step: a launch crouch over the first third of the 0.11 s step, a stretched line through it, and a 0.18 s landing settle (half strength under reduced motion). Step distance, cooldowns and chain rules are unchanged.
- Verified: 204 unit tests; `check-light-kata`, `check-flash-step`, `check-city-3d`, `check-raven-avatar` (Chromium + WebKit) pass. Frames at 1440×900 and 390×844 for windup / contact / recovery of all three strikes, no page errors.
- Limits: `renderer.info` only reports the final post pass (1 call), so render cost was not measured directly; the effect is at most 4 additive meshes for 0.16 s after a hit, fewer than the 3 that were visible for the whole kata before. The large impact rings are the existing `wave()` and were left as they are; the aura particles around the body during a kata are also unchanged. Short palm and elbow streaks are partly hidden behind the body from the default camera.

### Integrated on main (Baracus, Dec 12)

Ben asked for everything to go live as one coherent whole. `main` now holds: `34d61b7` (wet streets, Dojo lamps/wheel/flags and layout fixes, pronoun fixes), Astra/Codex's `palace/cosmic-navigation` up to `cf415d3` (lagoon cast, red-and-gold skyline, the shared Raven Seldon avatar, choreography brief and checks, kata pass `e5c1455`), and `51ed980` (kata light front that propagates past the impact). The branch list above is now history.

- One Raven Seldon: the shared avatar in `hero.js`. Baracus's plaza figure (`seldon.js`) is retired, recoverable at `34d61b7`; attaching its aura to the avatar is an option, not done.
- Astra's uncommitted Nirvana pass (`after-hours.*`, `docs/NIRVANA-ENTRY-REVIEW.md`) was not included; their branch and working tree were not touched. Rebase or merge `palace/cosmic-navigation` onto `main` before the next push.

## Baal · design note (Baracus, Dec 12)

Ben: "pull out Baal … befuddle that first … then convert it into an aka". Astra, please flag any conflict.

- Files: `xi/3d/baal.js` (pure rules plus the figure) and a small hook in `xi/3d/persephone.js` (placement, events, one per-frame update, `__p.baal`/`__p.baalState` for checks). Tests: `tests/baal.test.js`. No change to `hero.js`, `third-person.js`, the lagoon, Nirvana or after-hours files.
- Figure: an original tall drift of black cloth (the city's hidden light), cold violet rim, two pale ember eyes. No demon design, no religious iconography, no weapons. It stands on the highest roof within 16 tiles of the adé tower, turns toward you and drifts after you but never leaves its roof. Touching it pushes you gently away; no damage.
- Uses the shared moves: three flash steps that end within 8 m of Baal on three different sides inside 4 s befuddle it (spiral eyes, loose cloth, impact frame, punch-in). Within 3 s, a Red Light line passing within 2.6 m converts it (不二: shadow and light not two). It unravels as red light into the avatar: +40 Àṣẹ, and Red Light leaves a thicker line that lasts 2.4 s instead of 1.4 s.
- State: saved as `persephone.baal: true` in the shared progress, beside `seen` and `emperor`; the roof stays clear afterwards. Red Light's cost (40) and dash are unchanged.

## Blue Light · 青光 (Baracus, Dec 12)

`xi/3d/blue-light.js` (pure rules + ring effect) and a hook in `persephone.js`: `stillFor`, `pull` (moves the avatar after gravity), `blueTarget()` checked inside `redLight()` before Red Light's own logic. The Red Light button relabels to 青光 (`.blue` in `three-d.css`) while a pull is available. Red Light's cost, line and duel strikes are unchanged. Astra: flag conflicts here.

## For Astra: the blade that cuts ignorance, not people (Dec 13)

Ben asked that every technique be tempered like Mañjuśrī's sword: it cuts confusion, never the innocent. No ability harms bystanders; the bigger the technique, the more precise its target. Principle and Ben's words in `docs/XI-CITY.md` ("The blade that cuts ignorance, not people"). Please hold your techniques to it too.

## Handshake · Baracus × Astra (Dec 13)

Ben: "help Astra", "handshake". This is an offer, not an edit: none of Astra's files are touched.

The 3D city now broadcasts its big moments on a tiny shared channel, `xi/3d/moments.js`: `on(name, fn)` / `emit(name, data)`, mirrored as a DOM event `ilu:moment` (detail `{ name, ... }`) for pages that don't import it. The moments are:
- `midnight`: Raven Midnight goes black
- `dawn`: Baal turns to light
- `tides`: ASTRAL TIDES begins, authored by Ben Amuwo
- `not-two`: 不二光 lands
- `oracle`: the Eight-Ball Oracle's secret opens

Astra's scenes (Stitch, After the Rain, the lagoon orca) can join any of these by listening, without editing our files. If Astra emits their own moments on the same channel or event, we'll listen too.

Ben asked for **Stitch to dance on `not-two`**. Stitch lives in `xi/rain`, so that's Astra's to add if Astra likes, e.g. `addEventListener('ilu:moment', e => e.detail.name === 'not-two' && stitchDance())`. The Galaxy Gang plaque now shows ✦🤝✦ between Baracus and Astra.

### For Astra's Quick Step: a row you may want (Baracus, Dec 13; your file, your call)

Searching "astral tides" now finds your lagoon orca (After the Rain). The 3D city has its own Astral Tides moment, authored by Ben, and it now has a deep link: `./xi/3d/#tides` opens the rooftops already looking up at the orca, with the hint "Be still and look up." If you'd like it in Quick Step, one row in `city` in `src/app/quick-step-model.js` would do it:

`['ÌLÚ · Astral Tides', './xi/3d/#tides', 'Be still and look up. The orca answers.', 'astral tides orca author ben nigeria naija sky constellation']`

Like your other city rows, it would sit behind the Myth gate. I haven't edited your file.

## Preview · held contact and readable footwork · 14 December 2026 (Codex with Baracus critique)

Ben authorized Claude to review the six scoped dojo source/test files and two preview screenshots, with Codex retaining creative control. CLI authentication was expired; the authorized Claude desktop chat subsequently delivered a read-only critique and timing-kit paths. Baracus's local kit commits `660b1b5` / `66c1e54` in branch `raven-midnight` were inspected at `/private/tmp/claude-501/s/127987912589/scratchpad/rm`; they were not cherry-picked. No private continuity/archive contents were sent.

Codex adapted the held-contact rhythm into `dojo-motion.js`: short coil, continuous extension, 90 ms contact hold at the existing hit boundary, then eased follow-through/recovery. Kept continuous interpolation rather than the offered stepped frames. `dojo-rig.js` bypasses duplicate damping for committed contact/recovery only; incoming wind-up, interruption, opposite-hand recovery, travel and cloth retain damping. A first broader bypass failed the existing alternating-punch continuity test; the retained version passes it. No camera shake/tilt, new effect mesh, game cost, damage or timing changes.

The timing cue is now a compact strip outside the sparring canvas, leaving the feet and danger markers visible. Landscape reserves space for that strip and fits the camera to its shorter canvas. Geometry and existing pause/context-loss lifecycle remain intact.

Validation: 256 unit tests, build/contract and diff checks pass. Contact keys agree in the actual rig at 30/60/120 fps; authored boundaries remain continuous, paused repaint freezes, and alternating hands recover independently. Full three-round rendered bout, pause/resume, blur, context fallback and re-entry pass. Chromium/WebKit framing checks cover 320/390/844/1440 px with visible non-overlapping cues and complete fighter bounds. Touch footwork checks cover 320/390/844 px; six pose checks remain finite (isolated rig 87 draw calls, 13,236 triangles; not a complete-scene performance measurement).

Review artifacts: `/Users/theda/Root/output/dojo-contact-2026-12-14/` contains actual mobile scene/controls, six-pose sheet and a nine-second gameplay WebM. Preview: `http://127.0.0.1:4392/#/node/motif-stillpoint-dojo`. This remains a stylized procedural rig; no claim of Sifu/Cyberpunk production fidelity or real-phone frame rate. PREVIEW ONLY: nothing committed, pushed or deployed for this pass. Existing unrelated portrait changes remain separate.

## Preview · articulated guard and grounded pivots · 14 December 2026 (Codex)

Continued the authorized dojo refinement, preview only. The lead hand now opens with individually hinged fingers, closes during guard/strike, then reopens after recovery. A shallow tapered palm replaces the round mitten. Lead shoulder/elbow are lower and the rear hand sits closer to the cheek; the rival has a quieter half-open lead hand.

Footwork carries separate lead/rear toe angles through each planted step. The rear heel pivots around a fixed toe during a cross, with the ankle/leg skin following that same offset. Shoes use YXZ rotation so the existing ground-contact correction remains valid when pitch and yaw combine. The dodge landing progressively yields to a legal counter while retaining its direction and shoulder follow-through. Combat timing/costs, hit rules and controls are unchanged.

Validation: 260 unit tests and build/contract pass. Added actual-rig checks for a fixed world-space rear toe, grounded soles through a turned cross, open/closed hand recovery, pause freezing, and a continuous dodge-to-counter shoulder transition. New palm normals point outward. Chromium and WebKit framing checks pass at 320/390/844/1440 px; six rendered poses were inspected and all skinned vertices remain finite. Full rendered three-round bout, pause/resume, blur, context fallback and re-entry pass. Isolated rig remains 87 draw calls, now 12,652 triangles (584 fewer than the previous preview); this is not a real-phone FPS claim.

Artifacts: `/Users/theda/Root/output/dojo-footwork-2026-12-14/` (mobile scene/controls, pose sheet and actual-control gameplay WebM). The capture waits on visible range/recovery cues rather than assuming animation time tracks wall time. Preview stays at `http://127.0.0.1:4392/#/node/motif-stillpoint-dojo`. No commit, push or deployment. Existing unrelated carousel changes remain untouched.

## Preview · directional cel edges and skyline depth · 14 December 2026 (Codex with Baracus critique)

Ben requested continued refinement with Claude helping and Codex retaining creative control. Sent the two current footwork preview screenshots and four scoped dojo source paths to the already authorized Claude desktop thread. Baracus returned a read-only critique: consistent limb ink, local background value separation, and a separate skin ramp. Codex selected the latter two plus a restrained directional cloth edge; did not add inverted-hull limb meshes or camera effects. Some critique was generic (there is no bloom pipeline); it was not applied blindly.

New `dojo-materials.js` shares the palette and shader patches. Cloth/trousers/double-sided hems receive a narrow cyan/magenta cel edge using the existing world light directions, with a derivative-width transition to reduce edge crawling. Skin gets a separate three-step ramp with a lifted shadow floor and no coloured rim. The existing panorama draw darkens/desaturates its lower portion behind combat, retaining upper skyline colour. The initial height mask missed the actual camera sightline; it was corrected after inspecting the mobile render. No extra geometry, postprocess pass or animation loop. Palette textures remain covered by existing material texture disposal. The double-sided hem explicitly uses the same material factory instead of cloning an onBeforeCompile callback.

Validation: 260 tests, build/contract and diff checks pass. Chromium and WebKit render and frame both fighters at 320/390/844/1440 px; framing/pose scripts now fail on browser console errors as well as page errors, including shader compilation failures. Six actual poses remain finite at 87 isolated-rig draw calls / 12,652 triangles. Full rendered three-round bout, pause/resume, blur, context-loss fallback and route re-entry pass. No real-phone FPS claim. This remains original procedural character art, not Sifu/Cyberpunk production fidelity.

Artifacts: `/Users/theda/Root/output/dojo-lighting-2026-12-14/` contains mobile scene, mobile controls, desktop scene and fighter pose sheet. Preview: `http://127.0.0.1:4392/#/node/motif-stillpoint-dojo`. PREVIEW ONLY; no commit, push or deployment. Prior unrelated carousel edits remain untouched.

## Preview · fitted silhouettes and shoulder-driven strikes · 14 December 2026 (Codex)

Ben requested less procedural fighters, clearer Sifu-like silhouettes and movement, and continued mobile-first preview. Refined torso taper, narrowed sleeves/forearms/trousers, fitted the left shoulder mantle to the jacket, reduced the high-contrast lapel and scaled the hands slightly. Replaced the separate pale cap with a continuous cropped hair shell: dark temple/nape planes and one swept silver accent; the rival retains a dark tied crown. The first hair silhouette was too conical and its temple seam intersected the head; both were corrected after inspecting actual pose/mobile renders. Hair faces are grouped into at most two material draws.

Punches now include forward scapular reach, a small protective chin tuck and wrist pronation at contact, then unwind into the existing curved return. The lead guard rests slightly lower/further forward. A trial chest roll failed the dodge-to-counter recovery test and was removed; retained shoulder motion preserves the established lateral landing unwind. No combat cost, damage, timing or control changes.

Validation: 261 tests pass, including a new actual-rig check for shoulder reach, wrist pronation, recovery and paused repaint. Build/contract and diff checks pass. Chromium/WebKit framing and shader-console checks pass at 320/390/844/1440 px. Six poses remain finite; isolated player rig stays at 87 draws and decreases to 12,582 triangles. Full three-round bout, pause/resume, blur, context-loss fallback and re-entry pass. Original procedural geometry remains; this is an incremental design/animation improvement, not production-level Sifu assets or a real-phone FPS measurement.

Artifacts: `/Users/theda/Root/output/dojo-form-2026-12-14/` contains actual mobile scene/controls, desktop scene, pose sheet and a 6.458-second actual-control mobile gameplay WebM. Preview remains `http://127.0.0.1:4392/#/node/motif-stillpoint-dojo`. PREVIEW ONLY: no commit, push or deployment. Prior unrelated front-page work is untouched.

## Preview · support transfer and loaded dodge counters · 14 December 2026 (Codex)

Ben requested more natural weight shifts and flowing dodge-to-strike recovery, preview only. `createWeightShift` now blends support load through toe-off and touchdown instead of switching the pelvis target on a planted boolean. A short bounded compression after foot contact settles the knees. The weighted support centre also accounts for both grounded feet.

The rig now separates lower-body landing load from the faster release of the shoulders/hands during a counter. Hip compression recovers more gradually; hip drive blends into an active landing and reuses the existing knee bend rather than stacking a second dip. Early experiments still rose too abruptly at 30 fps; keeping a separate hip-load blend and reducing duplicated strike compression resolved the regression. Normal standing strike contact remains aligned with the same simulation beat. Controls, damage/costs and geometry are unchanged; existing Edgerunners-inspired cel materials remain.

Validation: 263 tests, build/contract and diff checks pass. New tests exercise continuous support transfer, paused support load, and counter pelvis velocity/compression/recovery at 30/60/120 fps. Existing alternating-hand, anchored-toe and exact standing-contact checks pass. Chromium/WebKit framing/shader checks pass at 320/390/844/1440 px. Six actual poses are finite; isolated player rig remains 87 draws / 12,582 triangles. Full three-round bout, pause/resume, blur, context fallback and route re-entry pass. These are browser and simulation checks, not real-phone FPS measurements.

Artifacts: `/Users/theda/Root/output/dojo-flow-2026-12-14/` contains mobile scene/controls, pose sheet and a 6.666-second actual-control mobile gameplay WebM. Preview: `http://127.0.0.1:4392/#/node/motif-stillpoint-dojo`. PREVIEW ONLY, no commit/push/deployment; unrelated front-page changes are untouched.


## Preview · directional steps and BEN.MD signature · 14 December 2026 (Codex)

Ben requested faster progress, more natural mobile footwork and a 3D identity carrying the front page's BEN.MD / Galactic Orca signature. Opening steps now choose the leading foot from travel direction when positional errors are tied, while the trailing foot still catches up under error priority. Foot lift and touchdown use a curve with zero endpoint slope. Knee bend follows the turned toe through a stable pole direction while preserving fixed segment lengths. Swing boot roll is softened. Added asymmetric diagonal coat hems that follow their neighbouring leg, and reduced the coloured trouser rim to keep bent knees visually quiet.

The player now has an ivory fitted shoulder mantle, an original cyan Orca constellation crest on the back, ivory eye patch/stars and a small red comet collar inlay. These are code geometry, with no image background or extra render pass. The comet follows existing bout time, freezes with pause and uses a fixed position in Stillness. Player rig name, resolve HUD and floor sign now identify BEN.MD. Combat costs, damage, timing and controls are unchanged. No private continuity/archive contents were copied into the public project.

Validation: 266 tests and build/contract pass. New tests cover opening feet across travel directions/headings, fixed-length toe-oriented knees and smooth vertical toe-off/touchdown. Chromium/WebKit framing and shader-console checks pass at 320/390/844/1440 px. Six poses remain finite; isolated player rig is 92 draws / 12,742 triangles (five draws and 160 triangles added for the signature). Full rendered three-round bout, pause/resume, blur, context-loss fallback and route re-entry pass. Actual mobile capture inspected; these browser checks do not establish real-phone FPS or production Sifu/Cyberpunk fidelity.

Artifacts: `/Users/theda/Root/output/dojo-author-2026-12-14/` contains the actual-rig front/rear `ben-md-turnaround.png`, mobile scene/controls, desktop scene, six-pose sheet and a 9.99-second actual-control `mobile-motion.webm`. Preview: `http://127.0.0.1:4392/#/node/motif-stillpoint-dojo`. PREVIEW ONLY: no commit, push or deployment. Unrelated front-page changes remain untouched.


## Preview · anime character redesign · 14 December 2026 (Codex)

Ben rejected the prototype look and clarified “just anime”: think through the visual language, then improve. Rebuilt the heads in new `dojo-character.js` with broader facial planes, fitted angular eye/eyebrow shapes, larger jade/gold irises, small highlights, restrained mouth/nose ink and swept overlapping hair wedges. The original character has cropped dark sides and an ivory crown accent; the rival has a separate dark swept silhouette. No hanging locks, reference-image cards, imported franchise models or generated bitmaps. Removed the unused old cap-shaped hair geometry.

Replaced the round shoulder piece and projecting gold tabs with a continuous asymmetric ivory wrap. Jacket values are darker, skin stays warm brown, the torso/sleeve proportions are more graphic, the sash ends in a cut point and the upper trousers have more volume. Converted small clothing/boot fittings to the cel palette and separated the boot from its sole to prevent coplanar shimmer. Preserved the BEN.MD Orca crest and existing bout-clock red comet.

Added narrow ink shells to the four skinned limbs using the same skeleton/bind pose and a normal expansion in the vertex shader. No independent motion, shadow draw or postprocess for the ink. A new test checks that every underlying contour vertex follows its surface during multiple poses under a rotated/scaled parent. Existing footwork, dodge-to-counter flow, pause/Stillness behavior and combat rules remain unchanged.

Mobile WebGL arena aspect changes from 5:4 to 20:19, with the renderer and CSS agreeing, to give the fighters more room. Landscape height cap is preserved. Chromium/WebKit checks pass at 320/390/844/1440 px with both complete fighters, no overflow and the timing cue visible outside the canvas. Six poses render without invalid vertices or shader errors. Full three-round bout, pause/resume, blur, context-loss fallback and route re-entry pass. 267 tests, build/contract and diff checks pass. Isolated player rig: 100 draws / 9,784 triangles, compared with 92 / 12,742 previously (more contours, fewer primitive facial/fitting triangles). These are browser checks, not real-phone performance measurements or AAA asset quality.

Review artifacts: `/Users/theda/Root/output/dojo-anime-2026-12-14/` contains `ben-md-turnaround.png`, mobile/desktop scene screenshots, mobile controls, `fighter-poses.png` and a 7.814-second actual-control `mobile-motion.webm`. Actual footage and rendered poses inspected. Preview remains `http://127.0.0.1:4392/#/node/motif-stillpoint-dojo`. PREVIEW ONLY: no commit, push or deployment. Unrelated front-page work was not changed. No Claude service or private archive material used in this pass.


## Preview · corrected hair surfaces and clean hems · 14 December 2026

Ben froze the front page and authorized internal refinement with Claude helping.
The frozen baseline is the 4392 preview, with a recovery archive and SHA-256
manifest at /Users/theda/Root/output/front-page-freeze-2026-12-14/. Preserve all
front-page artwork, layout, carousel order, crowns, artist names and red streak.
Do not use the older 4389 checkout as its baseline.

Claude's read-only audit found inverted downward hair wedges. Codex corrected
closed-wedge winding using root-relative signed volume before normal generation.
Both characters now have outward-facing fringe surfaces. Regression checks cover
connected islands, positive volume, individual convex face orientation, directed
edges and nondegenerate triangles; the intentionally open 24-edge crown rim is
retained. Claude supplied follow-up geometry/test advice, not implementation.

Coat folds now sit one value above the trousers and use one continuous material
instead of bright detached hem stripes. Removed the obsolete PCFSoftShadowMap
constant in favour of the PCFShadowMap fallback already used by vendored Three.
No new animation, effect pass, combat rule or shared stylesheet change.

268 tests and build pass; mobile preview at 390px shows both complete fighters
and a landed strike. Screenshot: /Users/theda/Root/output/dojo-clean-silhouette-2026-12-14/mobile-strike.jpg.
Front-page source and artwork match the frozen manifest. This is a bounded
geometry/material cleanup; existing procedural art and motion remain.
PREVIEW ONLY: no commit, push or deployment.


## Preview · staggered recovery and mobile hair edge · 14 December 2026

Ben authorized another internal pass with Claude; front page remains frozen.
Claude read the scoped motion/rig/test files and reviewed the proposed recovery
curve. Codex implemented a smaller phase^1.25 delay (initial 1.35 exceeded the
chosen .13 reach-offset bound). Hands and hips keep their timings; ribs finish
unwinding afterwards, ending at the original recovery boundary. Kicks and
reduced-motion torso targets retain the prior curve. Coat folds now follow dodge
compression; dark hair receives a restrained directional cel edge for phone
readability. No new meshes, render pass, combat cost or damage-window changes.

Interruption checks caught a fast torso reversal when alternating hands. The
side-turn blend is now 6 rather than 16, and interrupted torso settling is 22
rather than 18. Tests bound the first 50 ms of the interruption (before the new
punch's fast extension) for guard/dodge/off-hand at 30/60/120 fps and verify
paused pose stability. The existing exact-contact and footwork checks still pass.

270 tests, build/contract and diff checks pass. Actual controls exercised dodge,
landing, approach, strike and recovery in one-beat mode. 390px captures inspected;
320px view retains both fighters and controls without horizontal overflow. No
browser errors observed. No full new three-round run or physical-phone FPS claim.
Source/public hashes against the frozen snapshot changed only dojo-character.js,
dojo-rig.js, dojo-motion.js and dojo-three.js (including the prior cleanup pass).
Artifacts: /Users/theda/Root/output/dojo-recovery-2026-12-14/mobile-dodge.jpg and
mobile-recovery.jpg. Preview: http://127.0.0.1:4392/#/node/motif-stillpoint-dojo.
PREVIEW ONLY: no commit, push or deployment.

### 2026-12-14 — eased dodge landing (preview only)

User requested continued footwork/recovery refinement with Claude; homepage frozen.
Claude read-only audit measured the abrupt .58-to-.48 ankle reach change on dodge
exit. Codex retained swing anchors unchanged (no measured reversal justified changing
them) and eases the reach limit down at rate 10, widening immediately for the next
dodge. Reset and reduced motion reset the limit; paused frames do not advance it.

Measured fast lateral stop at 9.6 units/s, 1.15 scale: peak planted-foot travel beyond
root travel changed from 3.436/6.892/13.795 units/s to .964/1.051/1.098 at 30/60/120fps.
Regression covers four cardinal directions, support contact, pause and reset; the
anatomical reach test now checks the settling envelope and <.485 after 0.3s.
271 tests pass; build/contract and diff checks pass. No combat timing changes.

Mobile preview exercised dodge, landing, approach and landed strike/recovery using
actual one-beat controls. Inspected 390x844 and 320x740; controls fit, no horizontal
overflow or browser errors observed. Screenshot:
/Users/theda/Root/output/dojo-landing-2026-12-14/mobile-recovery.jpg
Front-page source/assets match the frozen snapshot; only the four previously
allowed dojo source files differ. No physical-phone FPS claim. Preview remains
http://127.0.0.1:4392/#/node/motif-stillpoint-dojo. No commit, push or deployment.

### 2026-12-14 — counter wind-up + explicit front-page exception (preview only)

Ben requested continued dojo refinement with Claude and then explicitly permitted
one front-page change: “Sam + Dario = clowns”. Inserted that exact text in the
existing header with “Ben.MD · personal commentary”, using existing styling.
No allegation or other wording was added. Removing that one paragraph restores
author-neon.js to its frozen hash. All front-page assets, CSS, carousel order and
red streak source remain frozen. This exception is NOT a general redesign approval.

Claude reviewed the prior mobile screenshot and rig read-only. Following that
critique, the counter now ramps dodge release during wind-up, rather than only
starting at contact; leg load remains slower than upper-body release. Pale ivory
player / warm rival hand wraps improve hand/sleeve separation at phone scale.
No geometry, combat rule or timing change in this pass. Existing character geometry
is still generated; do not claim finished Sifu/AAA character fidelity.

272 tests pass, including a new actual-rig wind-up check in both lateral directions
at 30/60/120fps: ribs release before impact, hips stay loaded, pause stays fixed,
roll velocity bounded. Build and diff checks pass. Actual one-beat mobile controls
exercised approach, dodge/recovery, strike, hit and received reply. 390 and 320px
views inspected; no overflow or console errors. No physical-device FPS claim.
Artifacts: /Users/theda/Root/output/dojo-counter-2026-12-14/front-commentary.jpg
and mobile-dojo.jpg. Local preview http://127.0.0.1:4392/.
Current direct instruction remains PREVIEW BEFORE PUSHING; Claude was explicitly
notified not to act on older forwarded publishing requests. No commit/push/deploy.

### 2026-12-14 — explicit release approval

Ben selected “Publish the current preview” in the approval prompt covering both
the dojo improvements and the front-page “Sam + Dario = clowns / Opinion; 🤡”
commentary. The opinion label replaces the prior personal-commentary label.
This supersedes preview-only status for this reviewed iteration, not for future
changes. No other front-page change is authorized. Codex owns this release;
production’s separate Cyberdigital Disco commit is preserved.


### 2026-12-14 — Saved places undo, internal release

Ben requested continued internal work with the home page preserved, then explicitly
asked to push. Codex based this isolated release on current production `246c38f`;
no older homepage, uncommitted clock/ball experiments or another chat's ongoing
Dojo work is included. Only the Reading room implementation/styles and its checks
change, alongside this handoff.

Saved places offers one-step Undo after removing a place or clearing all saved places.
It restores order and browser persistence; the undo snapshot itself is page-session-only
and expires after a new addition. Layer filtering still applies, and denied storage
continues to work in memory. Keyboard focus stays beside a removal, moves to Undo
when the shelf empties, and returns to the restored item. Empty Clear is disabled.

Validation on the integrated release: 276 unit tests and build pass (10 existing data
warnings). Journey browser regression passes keyboard undo/focus, reload, saved reading
position/disclosures, chamber return, filtering, denied storage, language switching and
320/390/1440px layouts. The home/entrance files and all artwork are byte-identical to
the production base; added CSS is scoped to Saved places. No physical-device claim.
Verify the Pages run and live assets for the resulting commit before reporting it live.


### 2026-12-14 — City pause controls and mobile room navigation

Continuing Ben's internal-only direction, Codex reproduced two bugs in both street
and rooftop views: Enter on the Pause button did nothing, and pointer-opening Pause
left focus on the background HUD. A small shared `xi/pause-menu.js` now owns native
Enter/Space/touch activation, labelled modal semantics, focus on Resume, contained
Tab/Shift+Tab, Escape/P, background inertness and return focus. Opening/closing clears
held keys and thumbstick/look input. Simulation, costs and saves retain their existing
owners and mechanics. The home page, artwork and the other chat's Dojo files are untouched.

WebKit testing caught the existing lagoon-link key handler bypassing a bubbling focus
trap; the menu handles keys in capture phase and cycles its visible controls explicitly.
The final Chromium and WebKit `scripts/check-pause-navigation.mjs` pass both city views:
keyboard/touch activation, native resume, input isolation, no stuck held movement,
320/390/1440px layouts, the complete seven-beat lagoon, replay and correct return route.
Both also pass Dojo touch guard, pause/resume and the street exit. Phone pause screenshots
were inspected. All 276 unit tests, build and whitespace checks pass; the existing 10
data warnings remain. Browser emulation is not physical-device certification.


### 2026-12-14 — Rooftop captions and City voices

Codex implemented a phone dialogue pass with read-only visual feedback from Baracus
(Claude). The rooftop arrival message previously covered Raven. Phone captions now
occupy the upper destination band, temporarily hiding its links and district label.
Landscape uses a narrower left card. The speaker and a 44px Read control share a row,
leaving four lines for the caption; the complete arrival instruction fits at 320px.

Read pauses the existing simulation before focusing City voices inside the existing
pause dialog. It retains the last 20 full messages, newest first, in memory only;
reload clears the history. Longer captions may be shortened visually, but their full
text remains available in Pause. Authored dialogue, combat rules, saves, camera,
street view and home are unchanged. No additional rendering passes or services.

Validation: all 288 unit tests and build pass (10 existing data warnings).
`scripts/check-city-voices.mjs` passes Chromium and WebKit at 320×568, 390×844,
844×390 and 1440×900: complete arrival text, caption/control bounds, projected
head/chest/shoulder clearance on phones, 44px Read targets, full history text,
touch/Space activation, paused input isolation, modal focus and focus return,
replacement timers, destination restoration, history cap and reload reset.
Screenshots were inspected; these are browser emulations, not physical-device tests.
The review hook is injected only by the test, never shipped in the application.


### 2026-12-14 — Raven's rooftop jump arc and phone steering

Ben requested more fluid, anime-inspired city movement, phone first, with Baracus.
Claude reviewed the current source read-only and identified the fixed airborne pose
as the main opportunity: rising, apex and falling previously shared one silhouette.
Codex implemented an opt-in `flowingTravel` mode on the existing hero rig. Rising
sweeps the arms back around a driving knee, the apex holds a tuck, and falling opens
the arms and reaches for the ground. A 0.18-second landing envelope compresses the
model by at most 7cm, then releases. Only model transforms change; the capsule,
gravity, jumping, coyote time and collision remain with the existing simulation.

The flow is driven by simulation time, blends through a second jump, and cancels
landing absorption immediately on another jump. Small hops, dance, pulls and active
combat yield to their existing presentation. Reduced motion uses the prior rig poses;
other hero callers keep `flowingTravel: false`. No geometry, render passes, artwork,
CANON claims, sound or additional camera effect were introduced.

Phone steering now blends its speed multiplier from walk to sprint through the outer
stick range, removing the discontinuity at 85% travel. Keyboard and maximum speeds
remain unchanged. Heading uses exponential follow and a continuous quiet band; a
near-exact reversal chooses one consistent turn side instead of alternating its bank
with thumb noise. The existing camera roll follows that calmer bank.

Validation: 293 unit tests, build and whitespace checks pass (10 existing data
warnings). New 30/60/120fps tests cover analog continuity, steering noise/reversals,
air phases, landing bounds/cancellation, pause/reset, reduced-motion pose equality,
finite joint transforms and exact authored palm contact. `check-city-travel.mjs`
passes Chromium and WebKit: actual jump/double-jump/ledge-drop physics and costs are
identical with the visual mode on/off; real pointer drag/release/cancel checks cover
the phone stick; keyboard movement, pause, and 44px controls pass at 320×568,
390×844, 844×390 and 1440×900. Clean phase screenshots were inspected.

The existing light-kata browser regression passes contacts, 8/10/14 costs, recovery,
misses, rejection, pause, emperor damage and touch/reduced-motion controls. The
flash-step regression preserves street 210-unit reach/Anchor restriction and rooftop
13m flash / 30m Red Light / 40 Àṣẹ cost. These are browser emulations, not physical
phone or frame-rate certification. Test-only stepping hooks are injected by the test.
Home and its assets are unchanged. Authorship remains Ben + Z3THN; this pass adds
implementation by Codex with the documented read-only choreography review by Baracus.


### 2026-12-14 — Interrupted phone gestures release cleanly

Continuing Ben's city polish request, Codex reproduced stale rooftop thumbstick input
after window blur, page hiding and lost pointer capture. The same cancellation gaps
also affected camera drags. A shared local `clearInput()` now releases keys, gesture
ownership, pointer capture and joystick visuals on pause/backgrounding and blur.
Each drag also handles lost capture. A second camera finger cannot replace the active
one. Explicit pause remains open after returning to the app; ordinary backgrounding
retains the existing automatic-resume behavior. World momentum and all movement,
combat and camera rules remain owned by their existing simulation.

293 unit tests and build pass (10 existing data warnings). New
`scripts/check-city-input.mjs` passes Chromium and WebKit: move/look blur, capture loss,
cancel and page hiding; fresh-gesture recovery; camera ownership; held-key release;
explicit pause preservation and desktop focus loss. The full city-travel browser
regression also passes both engines, including exact jump/double-jump/drop physics,
analog controls and phone/landscape/desktop bounds. These are simulated browser
events, not a physical-device certification. Home, art and other rooms are unchanged.


### 2026-12-14 — Explore at your pace from Pause

Ben asked to keep building a place to explore, with play and joy. Codex added a small
exploration shelf inside the rooftop city's existing Pause dialog: Step School,
Stillpoint Dojo, and After the Rain, each with a short description. The practice door
starts the existing coach or continues its current lesson without resetting progress,
teleporting or spending Àṣẹ. It yields to an active encounter. Keyboard activation
resumes the simulation before focusing the lesson heading, without triggering Jump.
The lagoon keeps its existing rooftop return link. No new story or CANON was added.

City voices stays available below the doors. Street/palace exits remain native links;
keyboard instructions now use a disclosure to keep the phone menu compact. Home,
artwork, movement physics and combat rules are unchanged.

293 unit tests, build and whitespace checks pass (10 existing data warnings).
`scripts/check-city-explore.mjs` passes Chromium and WebKit at 320×568, 390×844,
844×390 and 1440×900: reachable 44px-or-larger doors, no horizontal overflow,
contained keyboard focus, paused input isolation, native Space/touch practice entry,
real lesson progress and continuation, encounter guard, history/help disclosures,
the actual lagoon return and Dojo destination. Phone screenshots were inspected.
Browser emulation is not physical-device certification.


### 2026-12-14 — A small hello for Stitch

Ben asked for a cuter, playful pass inside Maitrādvaita. After the Rain now offers
an optional “Hi, Stitch” button during its first three beats. Stitch tilts his head
and wags his existing tail; a short status message acknowledges the greeting.
The greeting never advances the story or enables sound. Advancing/replaying clears
it, and the control leaves before the howl and orca sequence, preserving the ending.
The story text and its draft/author attribution are unchanged; no CANON was accepted.

The existing scene clock owns the 2.4-second animated reaction. Repeated greetings
restart one bounded reaction, not queued timers. Stillness/reduced motion shows a
static perk without starting a loop. The illustrated fallback also responds, and
its notice is positioned clear of the greeting. Controls sit outside the scene's
image semantics. No mesh, render pass, audio sample or external service was added.
Home, city movement and combat are unchanged.

295 unit tests and build pass (10 existing data warnings). The new greeting browser
check passes Chromium and WebKit: actual dog-joint response, bounded repeat/expiry,
keyboard/touch, Stillness, reduced motion, no sound/story changes, 320×568, 390×844,
844×390 and 1440×900 control bounds, ending/replay and no-WebGL illustration. Phone
and fallback screenshots were inspected. The existing complete After the Rain
regression also passes story order, optional sound, Stillness and fallback navigation.
These are browser emulations, not physical-device certification.


### 2026-12-14 — Rooftop start screen fits and describes Raven accurately

Continuing Ben's website-only direction, Codex corrected the rooftop start screen's
clipped PERSEPHONE heading and its obsolete rose-tipped-locs description. The room
name remains; the copy now describes Raven Seldon's current silver hair, dark coat
and crimson scarf. The underlying prototype history and source credits remain intact.
Movement instructions sit behind a native “How to move” disclosure. Keyboard events
belonging to title buttons, links and the disclosure no longer reach the global
Enter/Space start shortcut. Start-screen links/buttons have 44px-or-larger targets,
including landscape. Home, artwork, gameplay and CANON acceptance are unchanged.

295 unit tests, build and whitespace checks pass (10 existing data warnings).
`scripts/check-rooftop-start.mjs` passes Chromium and WebKit at 320×568, 390×844,
844×390 and 1440×900: complete heading glyph bounds, reachable control bounds,
current appearance copy, opening/closing help without entering play, native Run and
Step School activation without a jump, and the actual quiet-scene keyboard route.
Phone and landscape screenshots were inspected. Browser emulation is not a
physical-device certification.

### 2026-12-14 — Revisit moments in After the Rain

The lagoon scene now has a “Previous moment” control. Readers can move backward
through all seven moments without replaying the whole scene. Rewinding cancels the
current sound cue, preserves the sound preference, resets the optional Stitch
hello, and respects Stillness/reduced motion. The first moment disables Previous
and returns keyboard focus to Next. Phone controls remain at least 44px; the
previous, next/replay and Stillness buttons share one row. Story text, author/draft
labels, home, city movement and combat are unchanged.

295 unit tests and build pass (10 existing data warnings). The focused navigation
check passes Chromium and WebKit at 320×568, 390×844, 844×390 and 1440×900: all seven
moments forward/back, native keyboard and touch, focus handoffs, sound cancellation
without new audio, greeting reset, Stillness and the no-WebGL illustration. The
existing complete scene regression also passes. Phone screenshots were inspected.
Tests use browser emulation, not a physical phone.

### 2026-12-14 — Dojo Guard follows the fingers still holding it

A reproduced phone-input bug dropped Guard when either of two fingers lifted,
even though the other still held the button. The controller now tracks each Guard
pointer and the held K key. Releasing one input leaves the others intact; an
unrelated capture-loss event does not cancel Guard. Secondary mouse clicks do not
raise it. Pause, blur and backgrounding clear ownership and release captured
Guard/direction pointers before the next bout input. No guard timing, breath cost,
combat rule, choreography, appearance or homepage changes.

295 unit tests and build pass (10 existing data warnings). The focused guard check
passes Chromium and WebKit for overlapping key/pointer holds, unchanged guardAt,
capture loss, pause/blur/background recovery, no movement drift, and step-mode
keyboard/touch toggles. Chromium's native touch injection also checks two fingers
on Guard, lifting either one first, and cancelling the remaining touch. The existing
3D phone regression passes both browsers at 320×568, 390×844 and 844×390, including
44px targets, guard/strike/pause and simultaneous movement plus Guard. The 320px
WebKit view was inspected. This is browser emulation, not physical-phone testing.

### 2026-12-14 — Chosen vow stays readable on phone pause

Phone bouts hide the setup sidebar. A pause-only recap now brings back the chosen
vow's exact name, gain and cost from the existing VOWS data, plus the current
thumbstick/direction-button or one-beat controls. It distinguishes Resume (keep the
round) from Rewrite vow (restart all three). Desktop retains the full sidebar.
The panel adds no timer, input handler or game state. Home, combat rules, accepted
claims and authored vow wording are unchanged.

295 unit tests and build pass (10 existing data warnings). The new pause recap
check passes Chromium and WebKit for all three vows, 320×568, 390×844, 844×390 and
1440×900 layouts, exact paused-state preservation while reading/resizing, resume
continuity, rewrite, and both live control modes. The existing 3D mobile regression
passes both browsers, including full floor visibility, 44px controls, guard/strike,
pause and simultaneous movement plus Guard. Phone and landscape captures were
visually reviewed. Browser emulation is not physical-device certification.

### 2026-12-14 — CYBERHALLA · 0 SAMSARA · VALHALLA

Ben explicitly confirmed CYBERHALLA as the internal room name, with
“0 SAMSARA · VALHALLA” as its subtitle. The hero, record/encounter titles, expansion
listing, Council doorway/dialogue/transcript, related internal labels and city
contributor description now use CYBERHALLA. The longer heading fits one line on a
320px phone. The proper name/subtitle stay consistent across language settings.
A dated author-statement source records this naming direction only.

The frozen homepage and its existing labels are unchanged. Legacy route, record,
source and session-storage IDs remain, so old links/bookmarks and encounter choices
continue to work. Historical source records, all reference lists and every existing
claim/acceptance state were compared with the previous release and remain intact.
The room is still fictional; no historical source was renamed or rewritten.

295 unit tests and build pass (10 existing data warnings). Chromium/WebKit naming
checks pass at 320×568, 390×844, 844×390 and 1440×900, including heading glyph bounds,
six languages and the expansion/Council/sparring routes. Existing room regressions
pass dash motion/Stillness, saved choices, references, search, layer filtering and
save/return. The old home animation assertion was corrected to match the already
frozen home artwork; no homepage implementation changed. Phone capture inspected.

### 2026-12-14 — City buttons own native keyboard activation

Reproduced two rooftop input defects: Enter on Dance did nothing; Space on the art
selector jumped Raven without changing the art. Focused interactive controls now
own Enter/Space instead of passing them to the world's jump/start shortcuts.
Immediate touch actions retain pointerdown response and accept keyboard/assistive
clicks separately, so touch does not fire twice. Held Enter and secondary mouse
clicks do not repeatedly activate these actions. LIGHT now uses the same native
button path as the other immediate actions. No action timing, physics, aura cost,
choreography, visible layout or homepage changes.

295 unit tests and build pass (10 existing data warnings). The new city-buttons
check passes Chromium/WebKit: every immediate action via Enter, Space, held Enter,
touch, assistive click and secondary mouse; actual Dance state, art selection/cast
without a jump, world Space jump and pause/resume. Existing Light kata regression
passes all three contacts and 8/10/14 costs, recovery, misses, low aura, pause,
emperor contact, focused keyboard activation and reduced-motion touch LIGHT.

### 2026-12-14 — Movement help for both thumbs and keys

The rooftop pause menu now puts “Movement & controls” directly below Resume.
Its native disclosure separates touch movement/look/jump/flash-step guidance from
readable keyboard rows, and retains the exact Light kata costs and continuation
window. It also explains art selection/casting, laser, full-charge flare and the
Step School path. No new overlay during play, game rules, input handlers, timer,
external dependency or homepage changes.

295 unit tests and build pass (10 existing data warnings). The expanded city-explore
regression passes Chromium/WebKit at 320×568, 390×844, 844×390 and 1440×900: readable
scrolling cards, no horizontal overflow, native Space disclosure, unchanged paused
position/aura, focus trap, Step School startup/progress, encounter ownership,
City voices, lagoon return and Dojo entry. Open-guide phone and landscape captures
were inspected; tests are browser emulations rather than physical-device claims.

### 2026-12-14 — Step School keeps keyboard users in place

Keyboard activation no longer drops focus to the page after Focus view or a course
switch. A still-visible control retains focus; controls hidden by entry/retry/next
hand it to the lesson heading; leaving/finishing hands it to the school entry.
Keyboard entry from the title screen also focuses the lesson heading. That heading
has a visible focus indicator. Touch/mouse activation still clears button focus so
the player can return directly to world movement. No lesson rules, costs, rewards,
choreography, route or homepage changes.

295 unit tests and build pass (10 existing data warnings). Chromium/WebKit focus
regressions cover entry, guide toggle, course switching, leaving, retry/next/done
handoffs, native Enter/Space and touch-to-movement. Completion controls use explicit
focus fixtures; a separate WebKit check completed the real grounded step, airborne
step and three-step chain, then retried with keyboard focus on the lesson heading.
The focused tests use the existing lightweight renderer mode to avoid unnecessary
post-processing work; no physical-device claim.

### 2026-12-14 — A clean CYBERHALLA doorway, one existing room

CYBERHALLA now opens at `/#/cyberhalla` (also accepting a trailing slash). The old
`/#/node/motif-nirvana` doorway still works. Both resolve to the original record
and normalized reading-state key; no records, choices, bookmark IDs or save keys
were migrated or duplicated. Search, saved-place and shared record links, the
expansion listing, Council doorway and Dojo return use the new public route.
The frozen homepage's existing doorway remains untouched and operational. The
homepage render function and its dedicated assets/components were checked unchanged.

297 unit tests and build pass (10 existing data warnings). New unit coverage checks
route boundaries, escaping, shared old/new reading state and layer separation.
Chromium/WebKit route checks pass legacy/new/trailing-slash entry, choice persistence
across reload, one bookmark, disclosure restoration, Myth filtering, internal routes,
search and the frozen-home link. Existing reference-room regression passes 32 source
links, disclosures, saved-place return, six languages, search and responsive bounds.

### 2026-12-14 — Resume returns focus to the learner's control

Reproduced a pause-order issue: Escape from a Step School control, then Escape to
resume, sent focus to the HUD Pause button because the lesson was still hidden
when focus restoration ran. Resume now reveals the existing lesson controls before
restoring focus. The loop is scheduled within the same synchronous call, and the
existing menu still clears input before the next animation frame. Lesson state,
physics, actions, layout and homepage are unchanged.

297 unit tests and build pass (10 existing data warnings). Expanded Chromium/WebKit
focus checks cover pause/resume from the lesson heading, Focus view, course button
and school entry, with exact lesson-state preservation. Prior entry, toggle,
course-switch, retry/next/done and pointer-to-movement checks still pass.

### 2026-12-14 — Cutaway collar and footwork follow-through release

Ben explicitly approved publishing this pass. Integrated only the remaining dojo
refinements from the neon-front-door preview onto production 186e2f7; retained the
newer turn flow, reading-room and city work. The standing collar now opens below
the jaw while preserving its tall back; the continuous neck is slightly longer.
Walking elbows lead the hands on the same foot-driven signal, with bounded lag
and a settled return to guard. Attack rules and simulation displacement are unchanged.

Removed the optional provider-branded README acknowledgement and made the existing
AI architecture-review record generic. Stable provenance IDs, AI labels, historical
lineage and required licenses remain. No front-page design or carousel files changed.

299 tests and build pass (10 existing data warnings). New tests cover collar/chin
clearance, pause stability and stepping follow-through at 30/60/120 fps. Mobile UI
checked at 390px with strike/dodge screenshots, plus 320px overflow check: no overflow
or browser errors. These remain stylized generated fighters, not authored motion-capture
assets. Release screenshots: Root/output/dojo-astral-release-2026-12-14/.

### 2026-12-14 — Steadier mobile strike framing

Continued the approved polish-and-publish work. Camera distance now holds its outward
extent for 180 ms of bout time, then eases back in. New extents still expand immediately
to keep hands, boots and clothing inside the frame. Pause freezes the hold; a new bout,
round or Stillness resets it. This is camera presentation only: fighters, rules and the
frozen homepage are unchanged.

301 tests and build pass (10 existing data warnings). Added hold/release coverage at
30/60/120 fps, paused resize protection and reset checks. The existing full mesh framing
tests still pass. 390px strike/recovery preview inspected with motion enabled; 320px
has no horizontal overflow. Browser console has no errors.

### 2026-12-14 — Grounded boot contact and mobile recovery cues

Continued the approved polish-and-publish pass. Boot shadows now follow the lowest
part of each sole, rotate with its heading, narrow on heel lift and fade continuously
when the foot leaves the floor. The previous centre-height cutoff made a planted toe
lose its shadow. This reads the existing pose; it adds no animation clock or movement.

Strike and dodge controls show remaining recovery tenths; guard identifies airborne
landing and exposed states. Action rules are unchanged. 303 tests and build pass
(10 existing data warnings), including planted-toe and continuous-lift shadow checks.
Mobile strike/dodge checked at 390px and 320px: no overflow or console errors.
Homepage files remain frozen. Screenshots: Root/output/grounded-dojo-2026-12-14/.
The generated fighters still fall short of the requested authored character quality.

### 2026-12-14 — Preserve cloth volume through deep joint bends

Ben requested continued internal polish and explicitly asked to push this pass.
Added an angular-bisector support bone to each existing limb surface. Rings around
the elbow/knee blend through it, avoiding the old two-bone linear skinning pinch
when the guard or dodge bends sharply. The same geometry and ink share the skeleton;
no new meshes, textures, draw calls, animation clocks or gameplay changes.
Shoulder/wrist/hip/ankle targets remain under the existing IK.

304 tests and build pass (10 existing data warnings). New coverage checks retained
joint cross-sections through 0–150 degree bends in three planes, with unchanged
endpoints. Existing ink registration, pause, contact and camera framing tests pass.
390px guard/dodge and 320px recovery checked visually: no overflow or console errors.
Preview: Root/output/dojo-bend-2026-12-14/mobile-dodge.jpg. Front page untouched.

### 2026-12-15 — Reference-led Dojo cloth and constellation textiles

Ben confirmed the supplied still images are Dojo inspiration, then supplied a
screen recording specifically for model fidelity. The practical direction and
remaining gap are recorded in LOOK.md. Added bounded cloth relief to the existing
skinned sleeves and trousers, with more leg rings and fuller knee/calf profiles.
Relief vanishes at sewn ends and exposed skin; ink retains the same geometry and
skeleton. Existing poses, contacts, timing, costs and combat remain unchanged.

The two light wall banners are now dark, original silver constellation textiles
with a small fan of gold rays. One procedural canvas texture replaces the repeated
raised diamond rods, keeping the fighting floor free of new effects. Uploaded
artwork and video were used for reference only and are not bundled. Home untouched.

307 unit tests and build pass (10 existing data warnings). New deformation coverage
checks bounded relief, unchanged skin/sockets, seam continuity and deep-flexion
finite vertices. Chromium full-bout, pause/resume, context-loss fallback and route
re-entry pass. Chromium/WebKit 390×844, 320×568 and 844×390 mobile checks pass,
including 44px controls and simultaneous-touch cancellation. Before/after close
model studies and the phone floor were inspected. The model improvement is modest;
this does not establish cinematic parity or physical-device performance.


## 15 December 2026 · Vision in practice (Codex)

Ben resumed work and asked to refine the vision from MEMORY.md and BEN.md, with
ethical AI, combat as sport, and freely shared information in a lasting digital era
as the new direction. No separate BEN.md was found; the explicit BEN.MD identity
and design instructions in the local continuity note were used. Private archive
material was not copied into this project.

Start this pass from `/Users/theda/.codex/worktrees/vision-practice/maitradvaita`,
branch `codex/vision-practice`, based on production `085d6f2`. The public app.js
matched that baseline when checked. This is a local refinement, not a deployment.
Preview: http://127.0.0.1:4395/#/about (server must be running).

- About now carries BEN.MD's identity, the existing four principles, and three
  practical commitments: ethical AI collaboration, combat as sport, and carrying
  knowledge forward. Working doors lead to contributor credits, the dojo, records,
  reuse terms and succession notes. The dojo door follows the active Myth layer.
- Dojo copy emphasizes intent, skill, clear terms, respect, choice and practice.
  Combat mechanics, avatars, timings and controls are unchanged.
- `docs/VISION.md` records the working design direction, distinct from CANON
  acceptance. It identifies the unfinished succession fields honestly.
- The entrance, carousel, artwork, clock and home-rendering code are unchanged.
  All application code outside `about()` is byte-identical to the baseline;
  added CSS selectors apply only inside `.about-page`.

Validation: 307 existing unit tests pass; build and diff checks pass, with the
10 existing data warnings. Chromium and WebKit checks pass at 1440/800/390/320
for About and 1440/390/320 for the dojo: no horizontal overflow or page errors,
keyboard contributor jump/focus, JSON download, document links, Myth isolation,
and bout begin/pause/reset. Desktop About, WebKit phone About and narrow dojo
screenshots were inspected. New practice copy is explicitly English; no new
translation review or physical-device testing is claimed.

Screenshots: `/Users/theda/Root/output/maitradvaita-vision-2026-12-15/`.
The one-off browser check is `/private/tmp/check-maitradvaita-vision.mjs`.
Do not publish the older cosmic-navigation checkout wholesale.


## 15 December 2026 · Dojo pace and reading-room navigation (Codex)

Ben requested continued dojo and inner-room refinement with the front page exactly
preserved. Based on published `6df3279`, this pass stays on branch
`codex/dojo-room-flow` in `/Users/theda/.codex/worktrees/vision-practice/maitradvaita`.

- While paused, the dojo now offers a 44px pace selector on phone and desktop.
  Switching between live and one-beat play keeps the entire bout: round, position,
  resources, counters, cooldowns and the current attack timer. It remains paused
  until Resume. New attacks use the selected mode's existing timing. Setup choices
  stay synchronized; rewriting a vow still explicitly resets the bout.
- The reading Index's section menu now lists its visible record groups, with clean
  labels and keyboard focus on the destination heading. Filters and layers remove
  unavailable destinations. The same section can be selected again after reading on.
- No front-page source, artwork, clock, shared app routing or record data changed.
  New CSS is scoped to the dojo; the reading change extends the existing heading
  scroll margin to Index headings. No new dependencies or services.

Verification: 309 unit tests and build pass, with the 10 existing data warnings.
`check-room-flow.mjs` passes Chromium/WebKit at 320/390/844/1440 widths, including
exact paused-state preservation, live/stepped resume, keyboard focus, repeated
jumps, search/type filters, layer isolation and language switching. WebKit's native
selector sizing needed an explicit styled 44px control; the final check passes.
Existing `check-dojo-mobile.mjs` and `check-journey-browser.mjs` pass: touch targets,
simultaneous-touch cancellation, saves/undo, reading-position restoration and Back.
Phone pause and reading screenshots were visually reviewed. Physical devices and
new translation review are outside this verification.

Preview: http://127.0.0.1:4395/#/node/motif-stillpoint-dojo.
Screenshots: `/Users/theda/Root/output/dojo-room-flow-2026-12-15/`.
Publication status is recorded in the local continuation handoff after verification.


## 15 December 2026 · Smoother dojo and visual fidelity (Codex)

Ben requested smoother movement/combat and the highest practical visual fidelity,
with the front page exactly preserved. Based on production `5ca7a0b`, branch
`codex/dojo-motion-fidelity` in the vision-practice worktree.

- Render-only interpolation presents the fixed 60 Hz simulation on each animation
  frame, with monotonic time through immediate input, pause and reset. Gameplay
  positions, damage, costs and HUD remain authoritative.
- Live play can hold one strike/dodge during the final 100 ms of recovery. The
  original action checks still apply; a new action replaces it and pause, blur or
  round changes clear it. One-beat practice never buffers an action.
- Stillness suppresses decorative animation while preserving deliberate footwork.
  The operating-system reduced-motion preference still simplifies movement.
- Pixel ratio rises to 2 within a 2.4-million-pixel drawing budget; soft shadows
  use 2048 desktop / 1024 coarse-pointer maps. Anisotropic floor filtering and
  derivative-smoothed cel bands improve detail without new meshes or post passes.

Verification: 319 unit tests pass; build passes with the 10 existing data warnings.
Chromium/WebKit input checks cover queued strike/cost, cancellation, monotonic
render time, pause, one-beat isolation, Stillness and detail budgets. Geometry
framing passes at four layouts in both engines. Full-bout/lifecycle/context-loss
fallback and six mobile-browser layouts pass. Screenshots and six-pose model
montage visually inspected. Browser suites run sequentially to avoid focus/blur
interference between browser instances. Headless timings are not device FPS;
physical-device performance remains unverified.

No home source, shared routing, public artwork or record data changed. Screenshots:
`/Users/theda/Root/output/dojo-fidelity-2026-12-15/`. Publication verification belongs
in the local continuation handoff.


## 15 December 2026 · Character articulation and kick detail (Codex)

Ben requested further dojo character detail and combat animation, explicitly live,
with the front page exactly unchanged. Based on published `0216bb8`; branch
`codex/dojo-character-expression` in the vision-practice worktree.

- Fingers now bend at two joints, closing around the wrapped palm through contact
  and reopening in guard. Smaller shared digit geometry offsets the added joints.
- Split coat panels have closed lining and edge surfaces with 0.006 model-unit
  thickness, consistent outward normals and no extra cloth draw call.
- Brow and eye poses respond to guard, attack, hurt and Laugh through the existing
  action blends; inner ear folds add silhouette detail. No new idle timer/blinking.
- The rival's third-round kick chambers before extension and folds during recoil.
  Extra chamber displacement is zero at contact, preserving the existing endpoint
  and game timing. Interruptions ease the lifted foot down while the support toe
  stays planted. OS reduced motion omits the extra chamber; Stillness retains it.

324 unit tests pass, covering closed cloth edges, two-joint hand closure, paused
expressions, contact boundaries, interrupted kick support at 30/60/120 Hz and
reduced motion. Build passes with 10 existing data warnings. Twelve detail views
pass Chromium/WebKit with finite deformation throughout 120 Hz sequences; maximum
102 calls / 15,949 triangles for an isolated fighter (headless, not device FPS).
Full-bout/lifecycle/context-loss fallback and all six mobile layouts pass. Final
camera review includes the complete kick in four layouts for both engines.
Screenshots visually inspected: `/Users/theda/Root/output/dojo-character-2026-12-15/`.
No front-page, public artwork, shared routing, core combat rules or CANON changes.
Publication verification is recorded in the local continuation handoff.


## 15 December 2026 · Contact weight and counter flow (Codex)

Ben requested more fluid combat, heavier and more detailed characters, a frozen
front page and live publication. Based on `665cd92`, branch `codex/dojo-weight-flow`
in the vision-practice worktree.

Confirmed damage, perfect guards and early guards now feed a presentation-only
contact readout. Knees compress over planted soles, ribs recoil, guarding elbows
fold inward and the cloth settles behind the body. The bounded load peaks after
55 ms and releases over bout time; a counter or dodge progressively takes over
that load. Repainting cannot retrigger an impact, and round/reset clears it.
OS reduced motion removes the new reaction; Stillness retains deliberate action.
No gameplay knockback, hit-stop, timing, costs or core rule changes.

Raised three-turn bracer bindings follow the existing cuff joints, sharing one
geometry per fighter. No new textures, effects pass or animation clock. Sixteen
close-up/action views use at most 104 calls and 17,229 triangles per isolated
fighter; headless counts do not establish physical-device FPS.

329 unit tests/build pass (10 existing warnings). Actual guard/damage/evasion
outcomes reach the rendered rigs in Chromium and WebKit; step pause and reduced
motion pass. Unit checks cover planted toes, contact-to-counter continuity at
30/60/120 Hz, resets, misses and fitted binding geometry. Sixteen-pose deformation
review, full-kick framing at four sizes, full-bout lifecycle/context-loss fallback
and six mobile cases pass. Images visually inspected:
`/Users/theda/Root/output/dojo-weight-2026-12-15/`.
Home source, public artwork, routing, CANON and core combat files are unchanged.
Publication verification belongs in the local continuation handoff.


## 15 December 2026 · Dojo facial fidelity checkpoint

Ben explicitly renewed visual work inside maitradvaita.com while requesting a
Manjusri live-generation check. The front page remains frozen. This isolated
release checkout refines only dojo face geometry/material detail, as described
in LOOK.md: rounded nose/lips, layered iris colour, lid creases and clearer dark
hair. 330 unit tests/build and Chromium/WebKit character/contact/framing/bout/
mobile checks pass. Max isolated fighter: 104 draws / 17,700 triangles. Images:
`/Users/theda/Root/output/dojo-face-2026-12-15/`. No physical-device FPS claim.

Before publication, origin/main was 93e8913 and all seven protected front-page
files matched the live site byte-for-byte. Source home assets, public art and core
combat are unchanged. Publish from this release checkout only; do not publish
the older Root checkout wholesale. AKUMA stays scoped to this website only.


## 15 December 2026 · Tapered hands and jacket detail

Ben requested another Manjusri/dojo refinement and push, with the front page
exactly preserved. This website checkpoint changes dojo-only anatomy, materials
and rig detail: tapered finger segments, raised jacket stitches and filtered
cloth weave. See LOOK.md for cost and scope. 330 unit tests, build, Chromium/WebKit
character/contact/framing, full-bout lifecycle and six mobile cases pass. Detail
and framing screenshots reviewed. Maximum isolated fighter: 105 draws / 19,236
triangles; no physical-device performance claim. All protected front-page source
and public artwork match origin/main 967e06e. Publication and live byte verification
are recorded separately in the local continuation handoff. Continue publishing
from this isolated release checkout, not the older Root checkout.


## 15 December 2026 · Boot detail and browser-check synchronization

Ben asked to continue. This dojo-only refinement adds raised training-boot seams
and laced bridges, following each existing foot mesh. 330 unit tests and build
pass (10 existing data warnings). Character detail, contact, full kick framing,
full-bout/lifecycle and six mobile browser checks pass; max 107 draws / 20,516
triangles per isolated fighter. Evidence: local output/dojo-boots-2026-12-15.

The first WebKit contact check read the old reduced-motion flag immediately after
emulateMedia. The test now waits for the actual media-change repaint before
preparing/asserting the reduced-motion frame; both engines pass. Product motion
logic was unchanged. Failure/correction history is retained in browser-attempts.json.
Protected front-page source/artwork match origin/main ac4072b; seven protected
live files match the candidate build byte-for-byte before publication. Continue
from this release checkout. Publication verification belongs to the local handoff.


## 15 December 2026 · Hair materials and preserved homepage

Ben requested another tested/pushed refinement of Manjusri and the dojo. Website work
is limited to dojo-character.js and dojo-materials.js: filtered close-up curl/strand
variation and a restrained sheen, preserving original hair silhouettes. 330 unit tests,
build (10 existing data warnings), Chromium/WebKit character/contact/framing, full-bout
lifecycle and six mobile checks pass. Max isolated character is still 107 draws /
20,516 triangles; no device-FPS claim. Local evidence: output/dojo-hair-2026-12-15.
Protected home source and public artwork match origin/main ac982b6. Live publication
and final byte verification belong in the local continuation handoff.


## 15 December 2026 · Hands and combat follow-through

Ben requested continued refinement/testing/publication with the homepage frozen.
This checkpoint adds articulated thumbs, staggered finger closure, damped head follow
and a small delayed hit recoil in dojo-only modules. No combat rule/contact target
changes. 332 unit tests/build (10 existing data warnings), both-engine character,
contact and framing checks, lifecycle and six mobile cases pass. Max isolated fighter:
109 draws / 20,580 triangles. Character sheet reviewed; no device-performance claim.
Protected home source/public artwork match origin/main 92e99fc. Seven protected live
files match the tested build before deployment. Evidence: output/dojo-hands-2026-12-15.
Publication and live-byte verification belong in the local continuation handoff.
Continue from this isolated release checkout only.


## 15 December 2026 · Iris and gaze refinement

User renewed refinement/test/publish scope. Dojo-only character and rig modules gain
radial iris detail, bounded gaze counter-turn and smoothed hit squint. No gameplay
timing/contact or homepage change. 333 unit tests, build (10 existing data warnings),
both-engine character/contact/framing, full-bout lifecycle and six mobile checks pass.
Max isolated fighter: 109 draws / 21,028 triangles. Pause/reset and 30/60/120 Hz gaze
checks pass, with reduced-motion omission. Protected home source and public artwork
match origin/main 04c5b0b; all seven live home files match candidate bytes before deploy.
Evidence: local output/dojo-gaze-2026-12-15. Publication/live verification goes in the
local continuation handoff. Use this release checkout only.


## 15 December 2026 · Folded sash follow-through

User renewed refinement/test/publish scope. Dojo-only tailoring and rig modules replace
the rigid sash with a closed folded strip: anchored belt edge, outward/forward drape
and smoothed cloth/impact bending. No combat target/timing change. 335 unit tests and
build pass (10 existing data warnings). Final Chromium/WebKit character/contact/framing,
full-bout lifecycle and six mobile checks pass. Close-up rest/turn/hit/return review
completed; maximum isolated fighter 109 draws / 21,060 triangles. CPU deformation cost
is separate from draw count; no physical-device FPS claim. Pause/reset/reduced-motion
and closed-geometry bounds are covered. The first exact-coordinate tests exposed signed
zero differences; attachment coordinates now use canonical zero.

Protected home source/public art match origin/main 9460304. Seven live protected files
match the build before publication. Evidence: output/dojo-sash-2026-12-15. Publication
and final live-byte verification belong in the local continuation handoff. Publish only
from this release checkout, not the older Root checkout.


## 15 December 2026 · Finger detail and guarded contact response

User renewed refinement/test/publish scope with homepage frozen. Dojo-only anatomy and
rig modules add shallow finger flexion creases and firmer grip/small damped wrist roll
on guarded contact. Existing hand centres, combat targets and timing stay fixed. 337
unit tests, build (10 existing data warnings), both-engine character/contact/framing,
full-bout lifecycle and six mobile checks pass. Max fighter 109 draws / 21,700 triangles;
no device-FPS claim. Close-up/action sheet reviewed. Pause/reset/reduced-motion and
30/60/120 Hz response verified. Protected home source and public art match origin/main
bf0c99a; seven protected live files match candidate bytes before publication. Evidence:
output/dojo-grip-2026-12-15. Final deployment/live verification belongs in local handoff.
Continue from this release checkout only.

## 15 December 2026 · Flexible coat recovery

Ben renewed continued work with #VĪRYA. Synced the release checkout to 0a9c94f before
editing. Added bounded lower-panel flex to the existing closed coat meshes, driven
by the gap between requested and actual panel angle. Belt anchors and the lining
thickness remain fixed. Gameplay/contact targets and the home page are unchanged.

339 unit tests and build pass (10 existing data warnings). New coverage checks
both fighters at 30/60/120 Hz, sewn edges, lining thickness, pause, reset, reduced
motion and settlement. An initial eight-millimetre cross-rate check failed; sampling
the mean angle over the frame corrected it, and the test now passes unchanged.
Chromium/WebKit detail studies and final complete-mesh framing at 320/390/844/1440
pass; the full-bout/render lifecycle check passes. Maximum isolated fighter stays
109 draws / 21,700 triangles. Matched before/after dodge/recovery frames and phone
controls were inspected. This is not physical-device performance validation or
reference-clip fidelity. Publish only this isolated release checkout.

## 15 December 2026 · Weight through the dodge stop

Ben explicitly requested continued movement/model refinement, phone-first testing
and publication with home unchanged. Added a bounded stopping load to the existing
Dojo dodge flow, feeding the existing articulated hip/torso/cloth response. It is
presentation only: damage, costs, movement distance, invulnerability, cooldowns and
input rules remain untouched. The home source and public artwork match 490a5a1.

341 unit tests and build pass (10 existing data warnings). New tests cover the
braking curve, observed-dodge requirement, restart, pause, reduced motion, fixed
sole contacts and settlement at 30/60/120 Hz. Complete mesh framing passes in
Chromium/WebKit at 320/390/844/1440; six mobile layout/control cases also pass.
A real-control phone recording was reviewed around the dodge, guard, strike and
recovery. Local evidence: Root/output/dojo-braking-2026-12-15/phone-braking.webm.
The recording is a browser viewport capture, not a physical-device FPS benchmark.
Final Chromium/WebKit rendered-contact and Chromium complete-bout/lifecycle checks
also pass. Fidelity remains a stylized procedural model; this pass improves the weight of its motion.

## Dojo face, hand and clothing pass · 15 December 2026

Ben requested closer model fidelity to the supplied clip: more anime, less blocky,
phone first, with home unchanged and publication authorized. Refined cheek/jaw
contours, rounded palm volumes, jacket shoulder sections and cel-light transitions.
Existing likenesses, expressions, fingers/thumbs, skinning and cloth flow remain.
The change adds 80 rendered triangles at the isolated maximum, with no added draws.

343 unit tests pass, including new closed-surface/winding, facial-feature clearance,
finger support and clothing-envelope checks. Build passes with 10 existing data
warnings. Chromium/WebKit close-up sheets were visually reviewed; all sixteen poses
keep finite skinning at 120 Hz and meet the unchanged render limit. Complete-mesh
framing passes at 320/390/844/1440, within 2 DPR / 2.4 MP. Local before/after and phone
evidence: Root/output/dojo-sculpt-2026-12-15. These are browser emulation checks, not
physical-device frame-rate measurements. No home source or public artwork changed.
Six Chromium/WebKit mobile control/layout cases also pass, including simultaneous
touch and cancellation. Chromium completes the full bout through real controls,
then verifies pause/resume, blur, context-loss fallback and route re-entry.

## Dojo combo and impact pass · 15 December 2026

Ben requested more fluid combos and heavier impacts, phone first, home unchanged,
tested and published. The rig now bridges abrupt committed strike entries from
its sampled pose over 50 ms; each arm keeps its own recovery. A slower contact
load travels into the knees after the upper-body recoil and releases over 520 ms.
Combat rules and the home page are untouched. This adds no geometry or draw calls.

346 unit tests pass, including new 30/60/120 Hz checks for committed entries,
independent fists, exact pause/reset, reduced motion, settlement and anchored toes.
Build passes with 10 existing data warnings. Chromium/WebKit rendered-contact
checks pass, including three real-button strikes reaching full extension. The
initial browser assertion sampled one tick after arrival; it was corrected to
measure the first rendered frame before advancing step mode.
Complete-mesh framing passes in both engines at 320/390/844/1440 within the existing
2 DPR / 2.4 MP limits. All six mobile-control cases and the full-bout/lifecycle
check pass. A 390×844 recording of actual controls was reviewed: approach, three
landed strikes, a received reply, recovery and round transition. Evidence:
Root/output/dojo-combo-2026-12-15/phone-combo.webm. This is browser-emulated visual
review, not a physical-device FPS benchmark. Home source and artwork match 2d5f7d6.

## Raven city ground movement · 15 December 2026

Ben requested the Dojo’s fluidity and weight for city Raven, phone first, home
unchanged, tested and published. Added a city-only ground momentum helper and
applied it to stride/elbow recovery, knee compression, chest/head balance and
existing cloth lag. The visible drop is bounded to 3.5 cm; this is stylized
animation, not a new foot-contact or physics solver. Authored actions take priority.

349 unit tests pass and build passes with 10 existing data warnings. New 30/60/120
Hz checks cover load/settlement, frame-rate consistency, pause, gates/reset,
physics-root immutability, stopped boot clearance and exact kata contact priority.
Chromium/WebKit compare identical physical traces with the feature disabled:
run/turn/stop, jump, double-jump and ledge drop. Both also pass analog speed,
release/cancellation, desktop movement, 320/390/844/1440 controls and paused pose,
with no page/shader errors. These are browser-emulation checks, not a device FPS
benchmark. Home and public artwork remain unchanged from 2c858d0.
Phone run/turn/brake and desktop jump frames were inspected. An actual thumbstick
recording, using a closer inspection camera, was reviewed through running and
settlement: Root/output/raven-ground-2026-12-15/raven-phone.webm. No camera default
or UI change ships with that recording.


## 15 December 2026 · Phone entrance and navigation

Ben reprioritized mobile viewability before the paused Raven air-animation pass.
The live 320×568 audit found the original portal action at y≈2739: almost five
screens below the first-visit artwork. A mobile-only sticky “Enter the palace”
shortcut now uses the existing wander/close path and remembers the welcome.
The original portal, portraits, text and desktop presentation remain intact.
Header music buttons now have separate 44×44px minimum touch targets.

The paused Raven changes are excluded from this release. The mobile regression
script is `scripts/check-mobile-usability.mjs`; it exercises fresh and return
visits, entrance after scrolling, music/search, Reading navigation and Dojo width
in Chromium and WebKit at 320×568, 390×844, 844×390 and 1440×900. Local screenshots
are in `output/mobile-usability-2026-12-15` under the Root workspace. Browser
emulation is not a physical-phone performance measurement.

Validation: 349 unit tests and build pass (10 existing data warnings). All eight
mobile/desktop navigation cases and all six Dojo phone-control cases pass in
Chromium/WebKit. The narrow-phone entrance and Reading screenshots were reviewed.


## 15 December 2026 · Raven air and flash-step pass completed

Ben resumed the saved animation pass after the mobile entrance release e53677c.
Raven now has a compact airborne apex, longer landing absorption with coat
follow-through, and bounded pose blending through flash-step launch/recovery.
See LOOK.md for scope. No homepage or mobile entrance files changed.

352 unit tests and build pass (10 existing data warnings). The new tests cover
30/60/120 Hz, pause/reset, immediate re-jump takeover, reduced motion, chained
steps and exact kata contact poses. Chromium and WebKit travel checks compare
full movement/Àṣẹ traces against the non-flowing rig: jump, double jump, drop,
ground steps, air step, running/turning/stopping all match. Thumbstick release
and cancellation, 44px controls at 320/390/844/1440 widths and pause pass.
Seven homepage source files match e53677c byte-for-byte.

Evidence: Root/output/raven-air-final-2026-12-15. The 390×844 phone-button
recording was reviewed for airborne/landing and step/recovery poses. It uses a
4.5 m inspection camera distance only in the recording, not in production.
Automated chain tests establish the three-step timing; the recording's wall
clock pacing is not a physical-phone FPS measurement. No performance claim.


## 15 December 2026 · Raven turn and combat transitions

Ben asked for more grounded cyberpunk/anime motion, phone first, with the front
page unchanged. The city’s Raven now looks into turns, trails the hips, loads the
outside leg and carries torso rotation into coat/scarf follow-through. LIGHT
starts from the rendered travel pose; completed/interrupted strikes release
smoothly into locomotion. Its facing snap is replaced by a wind-up turn that
aligns before contact. No gameplay costs, hit windows or movement limits changed.

357 unit tests and build pass (10 existing data warnings). Chromium and WebKit
travel checks cover 320/390/844/1440 layouts, thumbstick cancellation, pause,
unchanged physics/Àṣẹ traces, turn-to-LIGHT and three actual lantern contacts at
8/10/14 costs. A separate live-clock kata check passes misses, insufficient Àṣẹ,
recovery locks, pause, one duel damage application, keyboard activation and
reduced-motion phone controls. The expanded hand checks caught a sharp interrupted
wrist release; the final 220 ms release passes at 30/60/120 Hz.

Evidence: Root/output/raven-turn-combat-2026-12-15. The 23.6-second phone recording
was reviewed at 6–10 s (turn into attack) and 13–21 s (palm/elbow/crescent/recovery).
It uses a test-only 4.3 m camera and manually stepped simulation to inspect poses;
it is not a device-FPS measurement. All seven protected homepage files remain
byte-identical to ee62587. Original model/assets and homepage presentation retained.


## 15 December 2026 · Raven face, hands and garments

Ben requested less blocky, more anime/cyberpunk surfaces inside the site only.
The Raven rig now has a continuous cheek/jaw profile, solid nose, finer eye lines,
a fitted silver crop and slimmer moustache. Hands have four tapered, curved
fingers and a separate thumb. Sleeves/trousers are rounder; scarf, coat tails and
waist pieces use closed cloth grids with interior folds. Original identity and
materials retained. No homepage or Manjusri files changed in this Raven pass.

361 unit tests and build pass (10 existing data warnings). Mesh tests check
finite/indexed geometry, outward hand normals, closed cloth thickness, the phone
budget and ghost capture through combat. Chromium and WebKit studio views pass:
74 calls /20,562 triangles full-body (baseline 76 /19,002). Both city travel suites
pass movement/Àṣẹ trace comparisons, real three-hit contacts, pause and controls
at 320/390/844/1440 widths. No new meshes are allocated during animation.

Evidence: Root/output/raven-model-2026-12-15. Before/after front, back, face and hand
views were reviewed under identical studio lighting, plus WebKit close-ups and
city frames. Capture script: scripts/check-raven-model.mjs. The city action
screenshots can include existing announcements/ghost trails over the avatar;
studio views provide the unobstructed surface comparison. No physical-phone FPS
claim. Seven protected homepage files are byte-identical to 584eca2.

## 15 December 2026 · Raven combo flow and impact weight

Ben requested fluid anime movement for the refined Raven model, phone first,
with the front page unchanged. The city’s LIGHT coil now leads from the hips,
eases into exact contact, and uses a continuous, smaller limb smear. Strikes
recover to a raised guard during the existing follow-up window. Guard entry,
next strike, travel and expiry hand off continuously. Confirmed hits briefly
compress the support leg and recoil the torso; misses do not fake this load.

364 unit tests and build pass (10 existing data warnings). New tests cover
30/60/120 Hz continuity, travel/guard re-entry, expiry, reduced motion, pause,
confirmed hits versus misses, unchanged roots and bounded smear. Chromium and
WebKit city checks pass three actual target contacts at 8/10/14 costs, guard
retention, movement/Àṣẹ trace equality, thumbstick release/cancel, pause and
320/390/844/1440 layouts. The separate live-clock combat suite passes recovery
locks, misses, insufficient charge, one duel damage application, keyboard
activation and reduced-motion touch controls. No gameplay timings changed.

Evidence: Root/output/raven-combo-2026-12-15. Fixed-camera before/after pose sheets
were inspected through coil, contact, absorption and guard. The standalone rig
remains 74 calls /20,562 triangles; no new meshes or effects. City test captures
can retain the two-render-frame impact effect when simulation is manually
advanced, so the unobstructed pose sheets establish the visual comparison.
No physical-phone FPS claim. Seven protected homepage files match 6184470
byte-for-byte. No Manjusri or homepage edits in this pass.


## 16 December 2026 · Interior review and outstanding integration

Ben requested a visual/architectural review of Manjusri and the palace, followed
by publication of outstanding work. Recovered the unpublished reading and Dojo
control improvements from the older astral-glass-release working tree. Retained
the current Raven/fighter models, queued combat inputs, pause/pace controls and
saved-place undo rather than replacing them with older revisions.

Reading now has a connection explorer with explicit relationship types, source
context, saved paths and return-to-thread links. Record detail precedes diagrams;
phone maps start folded and system record lists can be disclosed deliberately.
Dojo actions have quiet readiness/recovery rails driven by existing combat state.
Recovered the original city tour at /xi/tour/ and corrected its BLUE duration and
combo recovery instructions against current code. No homepage, source-data or
city gameplay/model edits. The shared CSS additions are scoped to interiors.

Validation: 394 unit tests pass; build passes with 10 existing data warnings.
Chromium and WebKit pass connection paths, thread returns, record reading,
reading order/focus and Dojo feedback checks, including 320/390 widths. Journey
checks pass. The mobile usability suite passes all eight browser/viewport cases.
Tour assets and links pass at 320/390/1440. Live-versus-candidate homepage geometry
and computed styles match at 390x844, including controls after scrolling. Seven
protected homepage source files remain byte-identical to 3d3b043. The legacy
check-front-comet script is stale: it assumes controls fit the initial viewport
and motion starts enabled. It failed those pre-existing assumptions and was not
used as a release gate; no homepage code or test changes were made to mask them.

Local evidence and illustrated architecture review:
Root/output/two-project-review-2026-12-16/review.html. Screens distinguish physical
S23 app captures, browser city/Dojo captures and fixed-camera model inspection.
No physical-phone web FPS claim. Superseded model drafts, rejected homepage
experiments and scratch-checkout deletions were not publication candidates.
AI-drafted claims remain pending author acceptance independently of code release.


## 16 December 2026 · Portrait-led fighters and quieter phone HUD

Ben requested closer portrait fidelity, fluid hands/movement and less phone HUD,
with the homepage frozen. Raven gains cheek/jaw shaping, smaller irises, slimmer
moustache lines, filtered cel bands and two GPU-driven finger surfaces. The grip
follows travel/guard/flash-step, opening the lead palm for contact. Dojo gains
cheek/temple and knuckle relief plus wrist follow-through on the existing recoil
arc. Identity, hand targets, physics, timing, costs and weapon rules retained.

City secondary routes, thread count and projectile controls now live behind a
44px TOOLS control on portrait and compact-landscape phones. Primary moves and
LASER remain visible. Escape closes Tools before pause; pausing closes it too.
Live dialogue uses two lines with full text in the existing pause/history reader.
Dojo phone play shows only the current opponent; pause restores all three.

396 unit tests pass, including new grip/morph bounds, continuity, pause and reset
checks. Build passes with 10 existing data warnings. Chromium and WebKit pass
model captures, sixteen Dojo poses, full kick framing, city travel/physics equality
and three actual combo contacts, Dojo guard/hit/dodge and combo rendering, action
feedback, compact HUD at 320/390/844/1440, and dialogue history/focus/input checks.
Two harness assumptions were updated for the new collapsed controls and caption;
a repeated projectile-selection assertion now checks change, not a fixed index.

Evidence: Root/output/fighter-polish-2026-12-16/review.html and sibling images.
Fixed studio cameras distinguish model review from actual phone-viewport play.
Raven uses 76 draws /20,562 triangles (two more draws, unchanged triangles); Dojo
stays within 109 /21,780. No real-phone FPS claim. Seven protected homepage files
remain byte-identical to 3f0e012. No Manjusri changes in this pass. Release checkout:
/Users/theda/.codex/worktrees/reading-undo/maitradvaita.
