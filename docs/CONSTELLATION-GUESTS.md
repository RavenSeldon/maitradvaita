# Two supplied constellation portraits

13 December 2026. Ben supplied two images and asked to add both coherently, with the exact tag `伏魔御廚子`.

Built-in image generation was used in edit/style-transfer mode. The originals remain untouched. The derived portraits preserve the bob-haired anime expression and the green-haired, hand-over-face pose. Captions **Golden Grin** and **Emerald Stillness** are descriptive artwork titles, not identity claims or endorsements.

Saved website assets:
- `public/artwork/golden-grin-constellation.webp`
- `public/artwork/emerald-stillness-constellation.webp`

Both are resized to 576px wide and encoded with cwebp quality 88. The tag is selectable HTML text with `lang="ja"`, separate from the images. No image is placed around the Orca; the 22 crows remain in the portrait area only. The nine-portrait mobile wheel remains user-controlled, with no autoplay. Desktop keeps the author's Itachi portrait central. Accessible labels and indicator counts now derive from the actual slides.

## Exact prompts

### 1. gold_guest

Use case: style-transfer. Asset type: portrait artwork for a midnight constellation carousel. Edit target: the supplied image. Preserve the main anime character's recognizable straight blond bob, narrow sideways eyes, tilted head, wry exposed-teeth expression, white collar and yellow neckline. Remove the other partial character and indoor background. Render the main head and shoulders as fine luminous ivory and pale-gold stippled points, delicate constellation lines and sparse violet/cyan star highlights on an absolutely black background. The face must read clearly at a 170px display height: solid readable feature contours supported by dots, not a vague cloud. Elegant sharp anime ink meets astronomical star engraving, coherent with a mature midnight cyberpunk portfolio. Centered 4:5 portrait, complete hair visible, subtle edge fade at shoulders, no border, no text, no logos, no new characters, no exaggerated chibi proportions.

### 2. emerald_guest

Use case: style-transfer, identity-preserve. Asset type: portrait artwork for a midnight constellation carousel. Edit target: the supplied image. Preserve the exact recognizable portrait pose, close-cropped green hair, dark skin tonal identity, bowed head, hand covering the face, visible shoulder contours and contemplative mood. Remove the pale outer border and tiled background. Render the person as a refined luminous constellation engraving of fine ivory, emerald and subtle warm copper points with delicate star connections on absolutely black. Keep the hair outline, hand and face silhouette unmistakably clear at 170px display height. Restrained cyan/violet edge stars connect it to a midnight cyberpunk portfolio. Centered 4:5 head-and-shoulders composition, natural adult proportions, gentle lower edge fade. Do not uncover or invent the hidden face, do not add tattoos, text, logos, jewellery, extra fingers or other people. No cartoon caricature.



## Additional supplied references · 13 December 2026

Ben asked to include all three later references coherently. Built-in image generation combined the two Hisoka references into one portrait and kept the separate manga reference as its own portrait. **Silver Smile** is a descriptive artwork title, not an asserted character identity. The original uploads remain unchanged.

Saved assets:
- `public/artwork/silver-smile-constellation.webp`
- `public/artwork/hisoka-constellation.webp`

Both are 576px wide WebP at quality 88. The carousel now has eleven portraits and follows mouse dragging or the dedicated touch twist dial; arrows, swipes and keyboard navigation remain. Desktop shows an upright orbital arrangement rather than squeezing eleven faces into a flat row. Itachi is the initial central portrait. No autoplay or inertia timer was added. The small 伏魔御廚子 tag, artist banner and separate Nigerian Orca remain.

The author's exact words **EUREKA** and **BIG BANG BEN** appear as a signature above a new illustrated doorway into NIRVANA / Cyberwakanda Dojo. The hall now links directly to the existing playable Stillpoint sparring floor.

### Exact additional prompts

#### silver_guest

Use case: style-transfer. Asset type: readable constellation portrait for a midnight anime carousel. Edit target: the supplied black-and-white manga portrait. Preserve the recognizable long parted light hair, relaxed eyes, small moustache and chin beard, knowing smile, both hands lifting the hair near the temples, dark jacket and high light collar. Convert the ink illustration into refined luminous ivory and silver stippled points with fine astronomical connections and sparse cyan stars on pure black. Preserve crisp face contours so the expression is legible at 170px high. Centered 4:5 head-and-shoulders composition with both hands visible, soft fading outer edges, elegant mature anime line work, no border, no captions, no logos, no added props.

#### hisoka_guest

Use case: compositing and style-transfer. Asset type: one Hisoka constellation portrait for a midnight anime carousel. Image 1 is the supporting facial-expression and violet/magenta color reference; image 2 is the primary composition reference. Preserve Hisoka's swept-up red hair, sly smile, narrow golden eyes, star and teardrop cheek marks, purple scarf and the hand holding the Fool tarot card. Use one head-and-shoulders portrait, not a collage or duplicate face. Render as fine ivory luminous stippled points and delicate constellation lines on pure black, with magenta/violet highlights and a restrained golden card. Keep the face and card clear at 170px high, recognizable anime contours supported by dots rather than a vague cloud. Centered 4:5 composition, hair fully visible, soft outer edges. Keep the card illustration simple and legible as the Fool, no extra captions, no logos, no added characters.


## Transparent-edge refinement · 13 December 2026

Ben specifically requested no black fade or image burn around Hisoka, Tserri and the portrait they labelled Frank Ocean, then prioritized Golden Grin. The character/person names here follow Ben's supplied labels; the Frank Ocean label is not an independent identity verification.

Built-in imagegen was used to derive actual RGBA cutouts, then cwebp encoded them at 576px wide, quality 90 and alpha quality 100. Originals and previous generated assets remain available. Current saved assets:
- `public/artwork/hisoka-constellation-cutout.webp`
- `public/artwork/tserri-constellation-cutout.webp`
- `public/artwork/frank-ocean-constellation-cutout.webp`
- `public/artwork/golden-grin-constellation-cutout.webp`

All four use normal alpha compositing, no mask-image, no brightness/contrast/burn filter. Other existing portraits retain screen blending with their edge masks removed. Chromium and WebKit checks read actual decoded alpha, require transparent corners plus preserved opaque portrait content, and inspect each rendered carousel frame. The source originals are unchanged. The names Silver Smile and Emerald Stillness in earlier entries describe the previous asset captions.

### Exact transparent-edit prompts

#### hisoka_clean

Use case: background-extraction. Edit target: the supplied constellation portrait. Remove the black rectangular background and all dark edge mattes. Output a genuinely transparent RGBA background, with clean alpha around individual hair strands, silhouette and luminous constellation lines. Preserve Hisoka's magenta hair, facial star and teardrop, exact expression, purple scarf, hand and Fool card. Preserve the existing artistic rendering and colors. Do not redraw the face, change the pose or brighten the skin. Preserve fine internal luminous dots, with clean understated outline light. Remove the detached far-out stars, outer glow cloud, black fringe, vignette and rectangular color burn. No dark fade at edges. No new halo or bloom. Do not replace black with white, grey or a checkerboard; the outside must be actual alpha transparency. Keep the same portrait framing and proportions.

#### tserri_clean

Use case: background-extraction. Edit target: the supplied constellation portrait. Remove the black rectangular background and all dark edge mattes. Output a genuinely transparent RGBA background, with clean alpha around individual hair strands, silhouette and luminous constellation lines. Preserve the supplied Tserri manga portrait's light hair, both raised hands, moustache, chin beard, expression and collar. Preserve the existing artistic rendering and colors. Do not redraw the face, change the pose or brighten the skin. Preserve fine internal luminous dots, with clean understated outline light. Remove the detached far-out stars, outer glow cloud, black fringe, vignette and rectangular color burn. No dark fade at edges. No new halo or bloom. Do not replace black with white, grey or a checkerboard; the outside must be actual alpha transparency. Keep the same portrait framing and proportions.

#### frank_clean

Use case: background-extraction. Edit target: the supplied constellation portrait. Remove the black rectangular background and all dark edge mattes. Output a genuinely transparent RGBA background, with clean alpha around individual hair strands, silhouette and luminous constellation lines. Preserve the supplied green-haired person's bowed head, hand covering the face, dark skin tones, shoulders and exact contemplative pose. Preserve the existing artistic rendering and colors. Do not redraw the face, change the pose or brighten the skin. Preserve fine internal luminous dots, with clean understated outline light. Remove the detached far-out stars, outer glow cloud, black fringe, vignette and rectangular color burn. No dark fade at edges. No new halo or bloom. Do not replace black with white, grey or a checkerboard; the outside must be actual alpha transparency. Keep the same portrait framing and proportions.

#### golden_clean

Use case: background-extraction and precise refinement. Edit target: the supplied Golden Grin constellation portrait. Preserve the exact blunt golden bob, long sideways eyes, tilted head, wry exposed-teeth expression, jaw contour, light collar, yellow tie and jacket. Remove the black background plate, detached far-out stars, dark edge fade and all rectangular matte. Use genuine transparent RGBA alpha around the hair and shoulder contours. Make the fine golden hair strands and eye/mouth contours crisp and readable at a 170px display height. Retain the luminous ivory/gold constellation points and subtle outline light without overexposure, broad bloom, a halo or color burn. Do not redraw the expression, alter proportions, replace the character or add props or text. Keep the 4:5 portrait framing. No checkerboard or solid-color replacement background; the outside must be real transparency.
