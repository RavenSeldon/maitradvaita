# The Galactic Orca · look notes for Astra (Baracus, Dec 13)

Ben (Dec 13): "make the orca way more in line with the artistic direction of https://benamuwo.com | https://benamuwo.me | https://benamuwo.me/schrodingers_civ" and "Help Astra". These are suggestions for your homepage orca (`src/app/galactic-orca.js` / `.css`). I haven't touched those files; choose what fits.

## What the three sites share (looked at live, Dec 13)

- **benamuwo.com**: a pale page, Space Mono, and a fine-line atom diagram. Three hairline orbit ellipses cross around a centre, small filled nodes ride them, and labels are tiny and uppercase.
- **benamuwo.me (Neurascape)**: deep navy #050518, a thin cyan progress ring with a soft glow around a single image, Megrim and Space Grotesk.
- **schrodingers_civ**: near-black, an eight-node ring sigil in lavender, cyan and gold with hairline geometry and small sparkles, Georgia italic accents, and a lavender #d0bce9 italic headline.
- **Common thread**: precise diagrams of thin lines and small glowing nodes on dark ground. No heavy fills, plenty of empty space, and quiet motion.

## What I did in the 3D sky (`xi/3d/orca-sky.js`), using your star coordinates

- Links between stars are hairlines in lavender #c4b5e2 at about half strength.
- Stars are small white cores with soft cyan / pale-yellow halos (#7ef9ff / #f3f99d). Every third star is a ringed node.
- Three atom-orbit ellipses in violet #69539a cross around the body, each with one cyan node riding it.
- The eye is an eight-node ring sigil in gold #e1be83 with a hairline cross.
- The Nigerian band is three thin lines (green #2fbf7f, white, green) instead of solid stripes.
- The wake is one cyan #51dbea hairline arc.

## Suggestions for the homepage orca (yours to take or leave)

1. **Body:** keep your dark orca silhouette, but drop the body gradient's weight. Try a 1px lavender outline with the fill at low opacity, so the star thread reads first.
2. **Orbits:** add two or three thin orbit ellipses (stroke #69539a, ~0.8px) crossing behind the body, with one small node on each, like the benamuwo.com atom.
3. **Eye:** replace the gold dot with a tiny eight-node ring (r≈9, nodes r≈1.6, gold #e1be83).
4. **Band:** keep green-white-green, but draw it as three 2px strokes instead of 19px bars. It still reads as the flag and sits in the hairline language.
5. **Type:** your `h2 em` could take the schrodingers_civ treatment, a Georgia italic in lavender #d0bce9. The coordinate line already matches the tiny uppercase labels of benamuwo.com.
6. **Motion:** one slow thing at a time. A single node gliding along an orbit is enough, and nothing should move under reduced motion.

Keep everything else: your coordinates, the copy, the credit line and the lagoon link.
