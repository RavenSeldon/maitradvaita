# Portrait edge cleanup · 14 December 2026

Ben requested sharper carousel portraits and removal of background effects around
Hisoka, Tserri and Frank Ocean. These are edits of the existing project assets,
not new claims of source ownership or endorsement.

| Subject | Existing input | Preview replacement | Generated source filename |
| --- | --- | --- | --- |
| Hisoka | hisoka-constellation-cutout.webp | hisoka-constellation-clean-v2.webp | exec-2b2def6b-528e-47ce-aa34-65c437f76d97.png |
| Tserri | tserri-constellation-cutout.webp | tserri-constellation-clean-v2.webp | exec-0215c378-38a5-401f-9775-8144b28fc2d8.png |
| Frank Ocean | frank-ocean-constellation-cutout.webp | frank-ocean-constellation-clean-v2.webp | exec-9af27f65-432e-4777-8c68-bbda3bdc9d2d.png |

Inputs and replacements are under public/artwork. Built-in image generation was
used in edit mode with transparent_background=true, one call per portrait.
Prompt: preserve identity, expression, features, pose, clothing/props and internal
star points/lines; remove blocky matte, colored fringe, stray outer constellations
and disconnected speckles; clean antialiased transparent silhouette, no background,
halo, fog, shadow or added text. Sharpen existing detail subtly without restyling.

Generated PNGs were encoded with cwebp -q 90 -alpha_q 100 -m 6 at original dimensions
1122×1402. No color-to-alpha threshold or CSS masking was used. Browser canvas reads
confirmed fully transparent pixels and actual screenshots were inspected against the
site background in Chromium and WebKit, in the carousel and enlarged dialog.
Original assets are retained. Preview only; no publishing authorization.
