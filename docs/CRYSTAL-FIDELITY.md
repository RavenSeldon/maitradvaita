# Crystal Fidelity — Visual Standard for Maitrādvaita 3D

**Operation Crystal Fidelity** establishes a reusable, static-hosting-compatible visual language for all 3D spaces in Maitrādvaita (`/xi/`, `/xi/3d/`, `/xi/battle/`, `/xi/rain/`), bringing the interactive city and Cyber Dojo into coherence with the frozen Two Crowns front page.

---

## 1. Visual Identity & Core Palette

Every environment derives from the same tonal discipline as the front page: **black negative space**, **sculpted architectural mass**, **warm inhabited interiors**, and **restrained metallic accents**.

| Token | Hex | Role |
|---|---|---|
| `obsidian` | `#050508` | Primary negative space, lacquered steel, deep sky |
| `basalt` | `#12141c` | Fluted concrete façades, stone plinths, street curb |
| `charcoal` | `#1b1f2a` | Secondary architectural trim, structural pilasters |
| `bronze` | `#9c7742` | Brushed architectural inlays, Adire lattice railings, lantern fittings |
| `gold` | `#d9aa66` | Restrained ceremonial accents, forehead mark, hairline cornices |
| `crimson` | `#c8233c` | Silk coat lining, scarf, full-width LED tail blades, torii lintel |
| `ivory` | `#e8e3d6` | Waist wrap, Stillpoint ring, editorial signage typography |
| `warmGlass` | `#f2cfa0` | Inhabited shopfront & apartment interiors (pendant lamps, blinds) |
| `coolGlass` | `#2b4459` | Unlit or cool-lit recessed upper bays |

**Rule of Restraint**: Never coat every edge in bright neon. Let darkness, silhouette, and motivated warm-vs-cool contrast carry the composition.

---

## 2. Procedural PBR Material Kit (`xi/3d/crystal-materials.js`)

All new 3D assets should source their materials from `createCrystalMaterials(THREE, { coarse })` rather than creating flat `MeshLambertMaterial` or unshaded `MeshBasicMaterial` blocks.

- **`concrete`**: Fluted basalt-concrete canvas albedo + matching bump map (`roughness: 0.78`, `metalness: 0.08`).
- **`bronze`**: Brushed warm bronze (`roughness: 0.34`, `metalness: 0.82`).
- **`obsidian`**: Dark lacquered metal/stone (`roughness: 0.28`, `metalness: 0.65`).
- **`glassWarm`**: Procedural inhabited interior bay (recessed mullions, warm amber ceiling pendant, horizontal blinds, warm silhouette depth).
- **`glassCool`**: Deep dark reflective glazing (`roughness: 0.14`, `metalness: 0.78`).
- **`lattice`**: Alpha-tested geometric Adire bronze lattice for balcony railings, sanctuary screens, and awnings.
- **`cloth`**: Woven twill cloth bump map for coats, canopies, and banners.
- **`makeEditorialSign(THREE, text, sub, accent)`**: High-contrast dark obsidian plaque with hairline gold/crimson frame and editorial serif/mono typography + Kanji/Yorùbá seal.

Every material in the kit sets `material.userData.ink = true` so `ink.toonify(scene)` preserves PBR specular/roughness response instead of flattening meshes into banded plastic toon shaders.

---

## 3. Character & Anatomy Standard (`xi/3d/hero.js`)

- **Proportions & Silhouette**: Sculpted multi-part anatomy (craniofacial plane with brow, cheekbones, jawline, nose bridge, lips, ears; tapered clavicle/deltoid/pectoral torso; articulated 5-fingered hands; split-sole boots).
- **Draped Garments**: Curved cylindrical-shell geometry (`createDrapedSkirtGeo`) with vertical pleats and form-following waist wraps—never flat protruding box planks.
- **Lineage Fidelity (Raven Seldon)**: Close-cropped silver hair cap (**strictly no locs**), dark skin, groomed silver moustache, open gold forehead mark, black-and-gold long coat with crimson silk lining, ivory split waist wrap, flowing crimson silk scarf, gold hoops.
- **Outline Discipline**: Razor-thin `1.016` editorial silhouette shell on key garment/body forms rather than thick cartoon borders.

---

## 4. Architecture & Street Life Standard

- **Ilú Reference Block (`xi/3d/city-detail.js`, `xi/third-person.js`)**:
  - Ground-floor depth: deeply recessed inhabited shopfronts, structural fluted pilasters with bronze inlays, cantilevered woven awnings on dark-bronze brackets, upper balconies with Adire bronze railings.
  - Street furniture: hooded architectural streetlamps casting soft downward light pools (never giant floating `Points` spheres), carved basalt/bronze benches, dark planters with foliage, glowing pedestrian bollards, and editorial plaques.
  - Vehicles (`xi/3d/street-life.js`, `xi/third-person.js`): extruded bevelled fastback coupes and Danfo transit hulls with tinted greenhouses, full-width crimson LED taillight blades, dual warm headlamps, turbine rims, and soft ground shadows.
  - Pedestrians: articulated lathe-torso human silhouettes in dark editorial coats with varied skin tones and natural walk cycles.

---

## 5. Cyber Dojo Sanctuary Standard (`xi/3d/dojo-floor.js`, `xi/3d/crystal-dojo.js`)

- **Open-Boundary Spatial Rule**: All four cardinal seams of the Stillpoint Dojo roof remain open (preserving `createDojoFloor` unit test contracts).
- **Sanctuary Framing**: Four corner obsidian-and-bronze lantern monoliths with warm amber braziers, low stepped corner parapets, and a ceremonial north Stillpoint Torii/Adire Gate with crimson lacquer lintel and split-ring crest.
- **Motivated Lighting**: Warm amber court illumination balanced against a restrained crimson rim light.
- **Roof Access**: Obsidian-and-gold stelae (`createStairGate`) replace translucent placeholder cylinders.
- **Grounded Martial Silhouettes**: `createRoofSparrer` uses sculpted multi-part martial stances merged into a single vertex-colored mesh staying strictly within the `< 1000` vertex and `< 1.5` bounding-radius test contract.

---

## 6. Asset Provenance & Expansion Checklist

- **Provenance**: 100% original procedural Three.js geometry and HTML5 Canvas PBR textures authored directly in this repository (`xi/3d/crystal-materials.js`, `xi/3d/crystal-dojo.js`, `xi/3d/hero.js`, `xi/3d/street-life.js`, `xi/3d/city-detail.js`, `xi/3d/dojo-floor.js`, `xi/3d/look.js`, `xi/3d/persephone.js`, `xi/third-person.js`). Zero third-party 3D models, zero ripped textures, zero external runtime CDNs.
- **Scalable Quality**: Respect `coarse` (touch/mobile) and `reduced` (`prefers-reduced-motion`) flags in all procedural builders.
- **Expanding to New Blocks / Rooms**:
  1. Import `createCrystalMaterials` from `./crystal-materials.js`.
  2. Never alter gameplay collision boxes (`boxes` in `third-person.js`, `heightAt` in `persephone.js`) or combat state machines.
  3. Capture before-and-after screenshots from identical camera coordinates and verify against the Two Crowns front page.
