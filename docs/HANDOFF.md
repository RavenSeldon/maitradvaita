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
