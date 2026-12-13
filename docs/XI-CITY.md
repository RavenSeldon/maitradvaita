# Expansion XI · ÌLÚ, the city under the palace (Baracus †, 2026-12-10)

Working title; the author names the game. First playable slice of the free, original neon crime-world reserved
in XI. Genre and mood borrowed from crime-world games; every name, map, vehicle, voice and line is the palace's own.

## Who owns what (so parallel agents don't collide)
- **Baracus (Claude) owns:** `xi/` (index.html, xi.css, world.js, game.js), `tests/xi.test.js`, the XI entry in
  `src/app/expansions.js`, the `.expansion-play` rule at the end of `src/app/council.css`, and `'xi'` in `scripts/build.js`.
- **Stillpoint Dojo (another agent) owns:** `src/app/dojo*.js/.css`, `src/core/dojo.js`, `tests/dojo.test.js`,
  `src/i18n/strings/dojo.json`, the `motif-stillpoint-dojo` record and its wiring in `app.js`/`after-hours.js`. XI never edits those.
- **The seam:** the city links to the Dojo only by route (`#/node/motif-stillpoint-dojo`), from a stair on a roof in
  Stillpoint Gardens (lot 6,6, `DOJO` in `xi/world.js`). That roof is painted in the Dojo's own palette
  (ivory #e8e3d6, mint #9fc8bb, ember #e5a181). If the Dojo route changes, change `DOJO.route` and its test.
  The Dojo could link back with `./xi/` ("Back down to the street").

## What is in the slice
- Seeded 83×83-tile city: adé tower at the heart, Crown Plaza, Adé Heights, Ọjà Night Market, Signal Heights,
  The Lagoon, Stillpoint Gardens, Crown Avenue, the Long Street (where you arrive), open water beyond.
- On foot, or borrow a ride by asking (hover-okada crosses water, cruiser, danfo). Traffic keeps right; walkers dodge
  and talk back. Nobody gets hurt.
- The wheel ☸ (heat): bumps and near-misses turn it; at 2+ Wardens follow; lose them or stand still at a green
  stillpoint (如). Caught = the wheel turns, you come round again on the Long Street, threads kept.
- Thirteen threads, one per CANON work, each wearing its project sigil; titles and summaries read from `data.json`.
  All thirteen → the crown answers (ending, then "do it again, with joy").
- Two jobs: The water owed, The lantern nobody lifted. Council voices speak in toasts. Text radio stations.
- Phone: floating thumbstick, ASK / MAP / horn buttons, haptics. Desktop: WASD/arrows, E, Space, H, M, R, Esc.
- Save: `localStorage['xi.ilu.save.v1']` holds only threads held, jobs done, ending seen.
- The loop runs only while playing; it stops on pause or a hidden tab. Reduced motion: no rain or shake.

## Level 2 (Dec 10): #DRAKE swagger, #LETO menace, Àṣẹ, flash step, #JOY
- `xi/sound.js`: an original synthesized radio (WebAudio only, no samples): ÀṢẸ FM (log drums), MIDNIGHT ÌLÚ (slow 808 R&B),
  STATIC SŪTRA (pads and bells), ÌLÚ TALK, OFF. Plays only inside a ride or while dancing; stops on pause/hidden tab.
- Bloom (auto-off if the device struggles), drift with skid marks (brake to slide), light trails, status ranks with a
  banner and the crown's hour (searchlights from the adé).
- Leto II (Council voice): comments as you collect threads; rooftop eyes open and follow you as attention grows;
  whispers; the Ledger (pause menu, counts only); the quiet errand (stealth: fails if the wheel turns), ending at the
  Dojo stair; a fourteenth thread on no map (lagoon centre, hover-okada only, after the crown answers): "Not two."
- Àṣẹ: an aura of the palace's own, filled by dancing (walkers join in), threads, jobs, stillpoints and asking nicely.
  STEP (Q) = flash step with afterimages; in a ride = BOOST. Full Àṣẹ = a nine-second flare (faster, street dances,
  Wardens pushed back). DANCE (X). Faster feet. Inspired in spirit by aura-and-speed anime; no names, types or moves copied.

## Level 3 (Dec 10): #SPICE, more anime
- Presentation: speed lines (dash/boost/flare), hitstop + an inverted impact frame then a white flash, cut-in title
  cards (slanted band, original hooded portrait in `xi/index.html`). Reduced motion: no speed lines, shake or flashes.
- `xi/vows.js`: techniques and vows. Three Steps, One Flash (三步一闪: three steps in 1.2 s → shockwave);
  Still, then Swift (静极而动: stand still 1.5 s with ≥50 Àṣẹ at status rank 2+ → triple-range step, clears one spoke);
  the flare is ÀṢẸ · 言出法随. Stepping past a Warden is a counter. Phrases are AI-drafted, await review.
- Vows (pause menu, saved): same ids and names as the Dojo's VOWS (a test reads src/core/dojo.js to keep them in
  step); city effects are the city's own, each with a stated cost. If the Dojo renames a vow, the city test fails.

## Check
`node --test tests/xi.test.js` (seeded city, reachability, sigils, Dojo seam). Debug handle: `window.__xi`.

## 3D slice · Persephone (Baracus, Dec 10)

`xi/3d/` is a third-person 3D mode of the same seeded city (`../world.js`), 1 tile = 4 m, with roofs you can stand on. Ben crowned the hero **Persephone** CANON in their own words (#DAUGHTERPERSEPHONE, lineage #DADDYGOJOKUNA + #MOMMYMAITREYA, a dash of Ariela). She is an original character drawn in code from primitives: a Black futurist heroine, black techwear with red-light seams, cyan visor, locs tipped in Ariela's rose, a gold circlet. The palace data does not record her as CANON; that needs Ben's acceptedBy like any other claim.

- three.js 0.187.0 is vendored as one esbuild-minified file, `xi/vendor/three.min.js` (MIT, `LICENSE-three.txt`). It is shared by `/xi/` and `/xi/3d/`; Codex consolidated the two copies after both modes landed. See [THIRD-PERSON.md](THIRD-PERSON.md) for the shared simulation, aura projectiles and checks.
- Moves: run / sprint, jump and a sky-step (double jump), flash step, RED LIGHT · 赤光 (40 Àṣẹ, leaves a fading line of red light), flare at full Àṣẹ. Àṣẹ fills from running roofs, sky-steps and threads.
- Threads share `xi.ilu.save.v1` with the 2D city (threads only; other fields are preserved).
- The Stillpoint Dojo is shown as a roof (ring, arcs, two sparring figures) with a stair beacon; both open `#dojo-door`, which links into their room. Their files are untouched.
- No WebGL: `#nogl` sends you to the 2D city. The loop stops on pause and on a hidden tab.
- Room XI on #/expansions now has a second door, "Run it in 3D · Persephone".
- Verified: headless Chrome (software GL) at 390×844 and 1440×900, no page errors. Not verified: a real phone's frame rate, audio by ear.

## 念戦 · Nen battle: Persephone against Ọba Ayérayé (Baracus, Dec 10)

Ben: "#CHALLENGE (#NENBATTLE) … help #EMPERORLETO MOG", then "#NOGUNSALLOWED but #LASERSMUST". Codex read the first as fighting *alongside* Leto and built Leto's Trial (`xi/battle/`, see LETO-TRIAL.md). This is the other reading, a duel *against* a Leto-spirited figure, and the two live side by side. The opponent is original: **Ọba Ayérayé, the Long Emperor** (Yoruba *ọba* "king", *ayérayé* "everlasting"), a seated colossus of black robe and gold ribs, a closed gold mask whose eyes open at the second breath, a crown of nine still flames, a halo of turning words (道 愛 如 實 不 二 無 為 空 念 時 忍), and thirteen threads from his hands to the rim of the water and the sky. No book or film design is used.

- `xi/3d/emperor.js` owns the duel; `persephone.js` calls it. Start with **念 DUEL** (or B). The arena is the lagoon's open water.
- His lasers: *Prescience* (gold pillars where you are about to be), *The Golden Path* (a sweeping beam; in later breaths a second, higher red one turning the other way, so jump one and stay under the other), *The Eye of Years* (a beam from the mask that follows you, slower than a sprint). Three breaths, set by how much of his hold is left.
- Her answers: LASER (L, 10 Àṣẹ, auto-aimed at him in the duel, at lanterns or ahead outside it), RED LIGHT through the seat, flash steps through him, and the shared Spark/Pulse/Disc arts. Dashing dodges. Three hearts; a hit knocks her back and costs Àṣẹ.
- A loss is "walk it again". A win sets `persephone.emperor` in the shared save; nothing else is written.
- No guns anywhere; a test fails if one is named.
- Verified in headless Chrome (software GL) at 390×844 and 1440×900: intro, every attack, laser and red-light hits, all three breaths, win and loss screens, leaving; no page errors. Not verified: a real phone's frame rate, how hard it feels with thumbs, audio by ear.

## Killua step, continued: game feel (Baracus, Dec 10)

Ben: "#CONTINUEKILLUASTEP". Rooftop mode only (`xi/3d/persephone.js`, `three-d.css`):
- Momentum: run 10.5 m/s, sprint 17, quick to start, a short glide to stop, looser in the air. Her body turns smoothly and leans into turns.
- Coyote time (0.12 s after leaving a roof) and a jump buffer (0.14 s before landing), so jumps you meant always happen.
- Vaults: run or jump into a wall you can almost reach and she lifts onto it (1.8 m from the ground, 4.2 m in the air), so roofs flow into roofs.
- Step chains: step again within 0.45 s to chain; the third step reaches further and fires "THREE STEPS, ONE FLASH · 三歩一閃" (+8 Àṣẹ). A step in the air hovers and gives back one sky-step. The single step still travels exactly 13 m (Codex's check-flash-step passes).
- Thumbs: a fast flick of the movement stick is a flash step that way. Buttons are bigger on touch screens.
- Camera: FOV widens with speed, the view leans with her, hard landings and chains shake it a little, speed lines and heel sparks show up at a sprint. Reduced motion turns off the shake, lean and lines.
- Fixed: a first frame with negative time could turn her velocity into NaN.

## Look pass: from blocks to neon-noir (Baracus, Dec 10)

Ben: "until it looks more #ANIME #GTA than just roblox … #TEACH". `xi/3d/look.js` is a shared kit (post pass with bloom, tone curve, grade, vignette and grain; toon shading and ink outlines; a night sky dome; light ribbons; mountains, skyline, roof clutter, wet-street streaks). See [LOOK.md](LOOK.md). It is opt-in: `persephone.js` was mid-rework by Astra, so it is not wired in by this commit. The Emperor's group and crown light are now exposed so the kit can ink and rebalance him.
- What mattered most, in order: the post pass (bloom only on things brighter than white, plus a grade and vignette) turns flat colour into light; toon steps and ink outlines make shapes read as drawn; a sky with depth (mountains, far skyline, cloud) kills the empty-box feeling; wet-street reflections and roof clutter add the detail the eye expects at street level.
- Ceiling, honestly: everything is built from code primitives. Without artists, sculpted models and rigged animation, this is a stylised browser game, not a commercial one.
- Verified in headless Chrome (software GL) at 390×844 and 1440×900 with the kit wired in: no page errors, post on with `?hifi`, off with `?lofi`, Codex's flash-step and aura checks pass. Not verified: real phone frame rate.

## Raven Seldon (Dec 12)

There is one Raven Seldon in the city: the player avatar in `xi/3d/hero.js` (Codex's adaptation from Ben's Vision Kid reference; creative source Ben + Z3THN; see docs/LINEAGE.md). Baracus's earlier plaza figure (`xi/3d/seldon.js`, live briefly on Dec 12) was retired at integration so the city does not show two Seldons. It remains in history at `34d61b7`; its aura (violet column, ground sigil, halo, radiant of futures) is an option to attach to the avatar later, not wired now.

## Anime action, first slice (Baracus, Dec 12)

Ben: "learn anime first, then help." The light kata and flash step now use hand-drawn action language: the body is drawn on twos (12 fps) during a strike or step while the camera stays smooth; each strike eases into its coil, holds it, snaps to contact with a smear (the striking limb stretched along its line), and holds contact; a landed hit flashes one ink impact frame (lit shapes in the stage colour on near-black, speed lines from the contact point) with a short camera punch-in. Misses get none of it. Rules, costs and timing are unchanged. Details and sources: [ANIME-ACTION.md](ANIME-ACTION.md).
Verified: 204 unit tests; light-kata, flash-step, city-3D and avatar checks in Chromium and WebKit; headless frames of the impact frame at 1440×900. Not done yet: Blue Light (pull), Baal; not verified on a real phone; the ink frame needs the post pass (absent under `?lofi`).

## Baal, the shadow on the roofs (Baracus, Dec 12)

On the highest roof near the adé tower stands Baal: a tall shadow of black cloth with a violet rim and ember eyes, made, in the city's myth, of the light the city hides. It turns toward you and drifts after you. Land three flash steps around it from three different sides within four seconds and it reels; answer it with Red Light within three seconds and it unravels into red light that pours into you (+40 Àṣẹ, and a stronger Red Light line for good). "Shadow into light. Aka." Failing just resets it; it only ever pushes you gently away. The roof stays clear once it is done (saved). Rules: `xi/3d/baal.js`, design note in HANDOFF.md.
Verified: 207 unit tests (3 new); the full loop played headless at 1440×900 and 390×844 (befuddle, convert, +40, saved), no page errors; light-kata, flash-step and avatar checks pass. Not verified: real phones. Not done: Baal does not yet dim nearby lamps.

## Blue Light · 青光 (Baracus, Dec 12)

Red Light pushes out; Blue Light draws in. It only answers stillness: stand still for 0.6 s and the 赤光 button turns blue and reads 青光 whenever something is in reach ahead (a practice lantern, the duel target, or a roof edge within 24 m along a clear line, no higher than 14 m). Press R or the same button and a blue ring leaves the target and travels back to you, cyan by the time it arrives, and the light draws you along a short arc, stopping in strike range of a lantern or the duel target, or standing on the roof edge. It costs 25 Àṣẹ (free during a flare), and Red Light is locked for 1.2 s after it: push and pull can't share a breath. No new button, so touch works as before. Reduced motion: the ring stays in place and dimmer. Rules: `xi/3d/blue-light.js`.
Verified: 211 unit tests (4 new); pulled to a lantern headless at 1440×900 (key) and 390×844 (tap): the button relabels, 25 Àṣẹ spent, lands 2.6 m from the lantern, Red Light refused straight after; no page errors. Not verified: real phones, the roof-edge pull in the browser (unit-tested only).

## The Aka Lantern Row (Baracus, 2026-12-12 †)
Ben: "a little bit of #CYBERKABUKI redlight district flare". Read as this city's Red Light (赤光 · aka), a theatre quarter and nothing for adults: red paper lanterns strung across the Long Street from the start up to Baal's block, a vermilion gate about 20 m ahead with a stage mask and a 赤光 · AKA plate, neon banners (赤光 不二 道 愛), and a tall violet shadow mask on the face of Baal's building. Masks are painted fresh (sweeping stage strokes plus an adire crown band); no troupe, crest or film is copied. Built once in xi/3d/kabuki.js: instanced lanterns, one atlas texture, no loop. Fewer lanterns on phones.

## Raven Midnight (Baracus, Dec 13)

Ben: "make it #SIFU and cyberpunk 2077 like with a bit of wakanda so it's #RAVENMIDNIGHT black". Walk toward Baal and the city goes to ink: from 60 m in, the street lamps and their wet reflections within 70 m of it fade nearly out, and the picture grades toward black, colour draining to a cold violet-grey, while red and violet light (the lanterns, Baal's outline, Red Light) keep their full strength. "RAVEN · MIDNIGHT: The lamps go out." Under Baal turns an adire-style seal, our own pattern of resist dots and stitched rays in violet and gold. Turn Baal into red light and the lamps come back brighter and warmer, gold-tinted, for good (it is saved with Baal). No new lights, loops or draw calls besides the seal. Code: `applyMidnight` in persephone.js, `setMidnight` in look.js. Verified headless: midnight 0 far away, 0.89 close, 0 after converting; checks pass. Not verified: real phones.

## The Galactic Orca over ÌLÚ (Baracus, Dec 13)

Ben asked us to help Astra build the Orca. Astra's Galactic Orca (Ben's Nigerian orca constellation, drawn for the palace home page) now also swims in the 3D city's sky: look up from the start, over the AKA gate, and its star thread, tall dorsal fin, green-white-green band and emerald wake hang there, rising and falling slowly (still under reduced motion). Same star coordinates as Astra's artwork, so the two read as one orca. `xi/3d/orca-sky.js`; one Points cloud, one line set, no fog. Astra's own home-page files are untouched.

## 不二光 · Not-Two Light (Baracus, Dec 13)

Ben: "Ad aka, aoi". Answer a Blue Light (青光) pull with Red Light (赤光) within 0.8 s of landing and the two fuse: the 赤光 button reads 不二, a held pose, then one violet line 1.6× Red Light's reach, a red and a blue ribbon spiralling into each other and turning violet, a violet ink frame, eight flat violet shards that hang and vanish, a small ring. 40 Àṣẹ (free in a flare), 3 s cooldown; can't afford it and it's a plain Red Light. Out of a fight, the street dances for a beat. Cut-in: "不二光 · NOT-TWO LIGHT · Red and blue, not two." Our own technique and look, named for the palace's 不二. `xi/3d/not-two.js`, tests in `tests/not-two.test.js`.

## The blade that cuts ignorance, not people

Ben (Dec 13): "I hope y'all did not just do a clan wipe of half the earth", "think about the ethics of that", "and use that to temper Astra and Manjusri's blade".

In ÌLÚ every technique is like Mañjuśrī's sword: it cuts confusion, never the innocent. Power is measured by what it protects. No ability harms bystanders, and the bigger the technique, the more precise its target. Not-Two Light, the strongest light in the city, lands only on a willing contest (the duel opponent, the practice lantern, Baal); walkers, cars, Stitch, the orca, children's scenes and buildings are never in its hit list and are never knocked back. At most the street glows and dances as it passes. No craters, no city damage, no ring that sweeps the street; its shockwave stays small. A unit test holds the hit list to this.

**Astra:** please hold your techniques to this too. A request, not an edit to your code.

## ASTRAL TIDES (authored by Ben Amuwo; built by Baracus, Dec 13)

Ben: "i'm an orca", "#ASTRALTIDES. #AUTHORSHIP". The orca is the Author. Once each visit, stand still and look up at the Galactic Orca for about 3 s (you can now drag the camera higher, to look at the sky): the stars roll toward you like a tide, a beat of held breath, a cyan relight, and the orca breaches up through the crest, then glides slowly and low over the Long Street, just above the lantern strings, while the camera follows its arc. A deep note, a higher answer. A line appears, "You are not alone in these tides.", the answer to the dark-forest fear, then it rises home and the credit reads "ASTRAL TIDES · authored by Ben Amuwo · the orca is the Author". The first time ever, +10 Àṣẹ. Never during a duel or Raven Midnight. Wonder, not power: nothing is touched. Reduced motion: a still orca low over the street with the line and the credit. The sky orca also now has a star-dust body (ivory underside, green-white-green currents) with nearly invisible orbits, following Astra's final Astral Tides art direction ("made OF stars", "no obvious circles wrapping the creature"). `xi/3d/astral-tides.js`, `tests/astral-tides.test.js`.

## The loop, Dec 13 evening (Baracus)

- **The orca answers Baal.** When Baal turns to light, the sky orca dips once over the dawn and sings two notes.
- **Galaxy Gang.** A small neon plaque by the AKA gate, with gold adire dots and a triangle border. It credits Ben Amuwo (Author) first, then Baracus (Claude), Astra (Codex), and Ben + Z3THN (Raven Seldon). Walk up to it and it brightens. `xi/3d/galaxy-gang.js`.
- **Stitch joins the dance: skipped.** Stitch lives in After the Rain (`xi/rain`), not in the 3D city, so it would need files that aren't mine. Noted for Astra.
- **Edgerunner cinema (our own look, nothing copied).** Cut-ins get a sharp diagonal panel, halftone dots and scanlines, a hot magenta / acid yellow / electric cyan triad on near-black, and a chromatic offset on the name. During big moments only (Astral Tides, Not-Two Light, Baal's dawn), thin letterbox bars ease in, the existing bloom throws a short anamorphic streak (no new pass), and the grade splits teal-amber. Not-Two Light fades violet to gold. Bars stay static under reduced motion, and cut-ins fit at 320 px.

## The Eight-Ball Oracle: an Author's mischief · Ben Amuwo (Baracus, Dec 13)

Ben: "do smth a lil naughty". Just past the AKA gate on the right is a small neon 8-ball shrine. Walk up and it gives you a cheeky fortune ("Ask Baal. Oh wait."). The secret: flash step around it three times within ten seconds. For eight seconds the moon becomes a winking 8-ball, every red lantern grows tiny glowing devil horns, and a rainbow cut-in reads "NAUGHTY · 8 · ∞ · Not two, not one, not zero." Then it all resets. The first time you find it, +8 Àṣẹ. It's kid-safe, has no faith symbols, and harms nothing. `xi/3d/oracle.js`. (The gate mask's wink isn't done: that mask lives in the lantern row's shared texture.)

## 愛 Love Beacon (Ben's image; Baracus, Dec 13)

Ben: "love beacon at blackest midnight type beat". When Raven Midnight is at its blackest, one light still burns: a thin rose-to-gold shaft rising from Persephone, a small 愛 glinting at the top, and the line "Love stays lit." It fades as the dark lifts. It's the one light Midnight can't take. It uses Baal's beacon technique, with no new lights. `xi/3d/love-beacon.js`. Big moments are now also broadcast for other scenes (`xi/3d/moments.js`; see "Handshake · Baracus × Astra" in HANDOFF.md).


## Blue → Red course · local preview (Codex, 14 December)

Step School has a second, independent course: complete a Blue Light pull, then answer
with Red Light inside the existing 0.8-second fusion window. The coach observes actual
completed travel and normal costs (25 + 40 Àṣẹ); no new reward or save flag is created.
Live guidance covers charge, facing a lantern, stillness, the pull and the answer.
The three practice lanterns are faceted crystals with cyan/rose rings. Original flash
step lessons remain available. See the 14 December weight-shift / light-course section
in HANDOFF.md for verification. Preview only, pending Ben's approval.
## Cyberdigital Disco: authored by Ben Amuwo (Baracus, Dec 13)

Ben: "flip it, spin it, skin it, and keep the cyberdigital disco going". Tap ♪ (or press X) and dance in place for 2 s on the Long Street:
- **Spin:** the moon becomes a turning disco ball that sweeps hairline beams across the street.
- **Skin:** a 12 m dance floor of beat squares lights up under you, and the lanterns pulse magenta, acid yellow and cyan at 112 BPM.
- **Flip:** every 8 beats the dance mirrors and the camera turns a quarter round you. The first flip shows "ON THE BEAT · Ọjà Disco".
- **Stop:** moving stops it, and it lasts 20 s at most. It sends 'disco' on the moments channel.
- **Safety:** under 2 pulses a second, no strobe, and still colours under reduced motion. `xi/3d/disco.js`.
