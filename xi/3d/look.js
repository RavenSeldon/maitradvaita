import { createWetAsphaltMaps } from './crystal-materials.js';
// ÌLÚ's look, level up (Baracus, 2026-12-10 †). Ben: "until it looks more #ANIME #GTA than just roblox".
// Everything here is drawn in code; no models, textures or art from any game or anime.
// What changes the picture most, in order: (1) a post pass: neon bloom at quarter resolution, a filmic tone curve,
// a violet-shadow / amber-highlight grade and a vignette; (2) toon shading with ink outlines on the people;
// (3) a sky with depth: gradient, moon, moving cloud, the North Shore mountains and a far skyline across the water;
// (4) detail where the eye lands: setback towers, rooftop tanks, antennas with red aviation lights, wet-street neon
// streaks; (5) a red-light scarf on Persephone that trails her. The post pass turns itself off on slow devices.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export const LOOK = Object.freeze({ black: '#000000', ink: '#070811', rose: '#ed4a61', cyan: '#8ee9ed', gold: '#d9aa66', star: '#d8d6ff', cloth: '#34314a', skin: '#965b3c' });
export const CEL_BANDS = Object.freeze([54, 112, 188, 255]);
export function createCelRamp(THREE) {
  const ramp = new THREE.DataTexture(new Uint8Array(CEL_BANDS), CEL_BANDS.length, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.generateMipmaps = false; ramp.needsUpdate = true; return ramp;
}
export function createCelMaterial(THREE, {rim=false,softBands=false,...options}) {
  const material = new THREE.MeshToonMaterial(options);
  // Lit cloth/skin stays below the bright-pass threshold; emissive light may bloom.
  material.onBeforeCompile = shader => {
    if(softBands)shader.fragmentShader=shader.fragmentShader.replace('#include <gradientmap_pars_fragment>',`
      vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection) {
        float light=dot(normal,lightDirection)*0.5+0.5;
        float aa=max(fwidth(light)*0.75,0.035);
        float level=54.0/255.0;
        level+=58.0/255.0*smoothstep(.25-aa,.25+aa,light);
        level+=76.0/255.0*smoothstep(.50-aa,.50+aa,light);
        level+=67.0/255.0*smoothstep(.75-aa,.75+aa,light);
        return vec3(level);
      }`);
    const edge=rim?`float grazing=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
      float edgeAA=max(fwidth(grazing),.015);
      float band=smoothstep(.76-edgeAA,.76+edgeAA,grazing);
      vec3 silverDirection=normalize(mat3(viewMatrix)*vec3(4.0,5.0,-4.0));
      vec3 roseDirection=normalize(mat3(viewMatrix)*vec3(-5.0,3.0,-2.0));
      outgoingLight+=band*(vec3(.57,.70,.76)*max(dot(normal,silverDirection),0.0)*.22
        +vec3(.78,.37,.46)*max(dot(normal,roseDirection),0.0)*.18);` : '';
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',edge+'\noutgoingLight = min(max(outgoingLight - totalEmissiveRadiance, vec3(0.0)), vec3(.8)) + totalEmissiveRadiance;\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey=()=>`ilu-cel-v3-${rim?'rim':'plain'}-${softBands?'soft':'hard'}`;return material;
}
export function starField(count = 1600) {
  const random = rng(4711);
  return Array.from({ length: count }, () => { const a = random() * Math.PI * 2, y = .08 + random() * .92, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
}
const flatStars = starField(100);
// Canvas scenes share the same sky and palette without loading Three or a second renderer.
export function drawNightSky(c, width, height, time = 0, reduced = false) {
  c.save(); c.fillStyle = LOOK.black; c.fillRect(0, 0, width, height);
  c.fillStyle = LOOK.star;
  for (const [x, y, z] of flatStars) { const drift = reduced ? 0 : time * .35; c.globalAlpha = .35 + Math.abs(z) * .45; c.fillRect(((x + 1) * width / 2 + drift) % width, (1 - y) * height, 1.2, 1.2); }
  c.restore();
}

// ── Shared kit. Astra (and anyone): these four are scene-agnostic. See docs/LOOK.md for how to plug in.

// Toon shading and ink outlines for any group of meshes.
export function createInk(THREE) {
  const ramp = createCelRamp(THREE);
  const toonCache = new Map();
  function toonify(root) {
    root.traverse(o => {
      if (!o.isMesh || !o.material || o.userData.ink) return;
      const m = o.material; if (!(m.isMeshLambertMaterial || m.isMeshStandardMaterial)) return;
      if (!toonCache.has(m)) toonCache.set(m, createCelMaterial(THREE, { color: m.color, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity ?? 1, map: m.map || null, gradientMap: ramp, side: m.side, transparent: m.transparent, opacity: m.opacity }));
      o.material = toonCache.get(m);
    });
  }
  const inkMats = new Map();
  const inkMat = t => { if (!inkMats.has(t)) { const m = new THREE.MeshBasicMaterial({ color: '#06030c', side: THREE.BackSide }); m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${t.toFixed(3)};`); }; inkMats.set(t, m); } return inkMats.get(t); };
  // Inverted hull: a black shell, pushed out along the normals, drawn from behind. Cheap, and it reads as ink.
  function outline(root, t = .025) {
    const list = []; root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.ink && !o.children.some(c => c.userData.ink) && o.material && !o.material.transparent && o.material.blending === THREE.NormalBlending && o.geometry.attributes.normal && !(o.material.isMeshBasicMaterial)) list.push(o); });
    for (const o of list) { const h = new THREE.Mesh(o.geometry, inkMat(t)); h.userData.ink = true; h.frustumCulled = o.frustumCulled; o.add(h); }
  }
  return { ramp, toonify, outline };
}

// A night sky dome (gradient, moon, slow cloud) that follows the camera. Call update(clock) each frame.
export function createNightSky({ THREE, scene, camera, reduced = false, linear = false, clouds = false, radius = 240, coarse = false }) {
  if (!clouds) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(starField(coarse ? 800 : 1600).flatMap(p => p.map(v => v * radius)), 3));
    const material = new THREE.PointsMaterial({ color: LOOK.star, size: radius / 915, fog: false, toneMapped: false });
    const dome = new THREE.Points(geometry, material); scene.add(dome); scene.background = new THREE.Color(LOOK.black);
    return { dome, setLinear() {}, update(clock) { dome.position.copy(camera.position); dome.rotation.y = reduced ? 0 : clock * .001; }, dispose() { scene.remove(dome); geometry.dispose(); material.dispose(); } };
  }
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, linearOut: { value: linear ? 1 : 0 } }, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: `varying vec3 vDir; void main() { vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float time; uniform float linearOut; varying vec3 vDir;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { float v = 0.0, a = .5; for (int i = 0; i < 5; i++) { v += a * n(p); p *= 2.03; a *= .5; } return v; }
      void main() {
        vec3 d = normalize(vDir); float y = d.y;
        vec3 zen = vec3(.002, .002, .008), mid = vec3(.012, .005, .03), hor = vec3(.16, .03, .1), low = vec3(.008, .03, .045);
        vec3 col = mix(mid, zen, smoothstep(.05, .7, y));
        col = mix(col, hor, exp(-max(y, 0.0) * 11.0) * .8);
        col = mix(col, low, smoothstep(.0, -.15, y));
        // The city's own light, held under the cloud.
        vec2 cp = d.xz / (max(y, 0.0) + .18) * 1.4 + vec2(time * .006, time * .002);
        float c = fbm(cp), c2 = fbm(cp * 2.1 + 7.0);
        float cloud = smoothstep(.45, .85, c) * smoothstep(.0, .25, y) * (1.0 - smoothstep(.55, .95, y));
        vec3 under = mix(vec3(.2, .04, .12), vec3(.03, .1, .14), c2);
        col = mix(col, under * (.25 + .35 * (1.0 - y)), cloud * .7);
        // A moon behind thin cloud.
        vec3 md = normalize(vec3(-.45, .38, -.8)); float mdot = dot(d, md);
        col += vec3(.6, .56, .52) * smoothstep(.9993, .9996, mdot) * (1.0 - cloud * .7);
        col += vec3(.55, .45, .7) * pow(max(mdot, 0.0), 180.0) * .5 + vec3(.3, .2, .45) * pow(max(mdot, 0.0), 12.0) * .12;
        gl_FragColor = vec4(linearOut > .5 ? col : pow(col, vec3(1.0 / 2.2)), 1.0);
      }`,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), skyMat); skyDome.renderOrder = -10; skyDome.frustumCulled = false; scene.add(skyDome);
  scene.background = null;
  return { dome: skyDome, setLinear(on) { skyMat.uniforms.linearOut.value = on ? 1 : 0; }, update(clock) { skyDome.position.copy(camera.position); skyMat.uniforms.time.value = reduced ? 0 : clock; } };
}

// A ribbon of light that trails a moving point: scarves, sashes, streaks.
export function createRibbon(THREE, scene, color, segs = 14, width = .16) {
  const pts = Array.from({ length: segs }, () => new THREE.Vector3()), pos = new Float32Array(segs * 2 * 3), idx = [];
  for (let i = 0; i < segs - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const alpha = new Float32Array(segs * 2); for (let i = 0; i < segs; i++) alpha[i * 2] = alpha[i * 2 + 1] = 1 - i / segs; g.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  const mat = new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'attribute float alpha; varying float vA; void main() { vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 color; varying float vA; void main() { gl_FragColor = vec4(color * (0.6 + vA), vA * vA); }' });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; scene.add(mesh);
  let primed = false;
  return {
    mesh,
    update(anchor, dt, droop = 1) {
      if (!primed) { pts.forEach(p => p.copy(anchor)); primed = true; }
      pts[0].copy(anchor);
      for (let i = 1; i < segs; i++) { const p = pts[i], prev = pts[i - 1]; p.y -= dt * 1.6 * droop; const dx = p.x - prev.x, dy = p.y - prev.y, dz = p.z - prev.z, len = Math.hypot(dx, dy, dz) || 1, seg = .13; if (len > seg) { p.x = prev.x + dx / len * seg; p.y = prev.y + dy / len * seg; p.z = prev.z + dz / len * seg; } }
      for (let i = 0; i < segs; i++) { const p = pts[i], w = width * (1 - i / segs * .6); pos.set([p.x, p.y + w, p.z, p.x, p.y - w, p.z], i * 6); }
      g.attributes.position.needsUpdate = true;
    },
  };
}

// The post pass: neon bloom at quarter and eighth resolution, ACES tone curve, grade, vignette, edge split, grain.
// Renders straight to the screen when half-float targets are missing, with ?lofi, or (unless ?hifi) when frames run slow.
// onLinear(on) tells custom ShaderMaterials whether they draw into the linear HDR target (on) or straight to the screen.
export function createPost({ THREE, renderer, scene, camera, coarse = false, reduced = false, preserveBlack = false, onLinear = () => {} }) {
  const params = new URLSearchParams(location.search);
  const gl = renderer.getContext(), isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
  const halfOK = isGL2 && (renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float'));
  const L = { post: halfOK && !params.has('lofi'), auto: !params.has('hifi'), slow: 0, frames: 0 };
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const VS = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const passScene = mat => { const s = new THREE.Scene(), m = new THREE.Mesh(tri, mat); m.frustumCulled = false; s.add(m); return s; };
  const rtOpts = { type: THREE.HalfFloatType, depthBuffer: false };
  let rtScene = null, rtA, rtB, rtC, rtD;
  const brightMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, thr: { value: .85 } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform vec2 px; uniform float thr; varying vec2 vUv;
      vec3 b(vec2 o) { vec3 c = texture2D(t, vUv + o * px).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(thr, thr + .7, l); }
      void main() { gl_FragColor = vec4((b(vec2(-1, -1)) + b(vec2(1, -1)) + b(vec2(-1, 1)) + b(vec2(1, 1))) * .25, 1.0); }` });
  const blurMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
      void main() { vec3 c = texture2D(t, vUv).rgb * .2270;
        c += (texture2D(t, vUv + dir * 1.3846).rgb + texture2D(t, vUv - dir * 1.3846).rgb) * .3162;
        c += (texture2D(t, vUv + dir * 3.2308).rgb + texture2D(t, vUv - dir * 3.2308).rgb) * .0703;
        gl_FragColor = vec4(c, 1.0); }` });
  const copyMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = texture2D(t, vUv); }' });
  const compMat = new THREE.ShaderMaterial({ uniforms: { tScene: { value: null }, tA: { value: null }, tC: { value: null }, time: { value: 0 }, punch: { value: 0 }, aspect: { value: 1 }, keepBlack: { value: preserveBlack ? 1 : 0 }, grain: { value: reduced ? 0 : preserveBlack ? .1 : 1 }, ink: { value: 0 }, midnight: { value: 0 }, cine: { value: 0 }, inkColor: { value: new THREE.Color('#fff0c1') }, inkAt: { value: new THREE.Vector2(.5, .5) } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tScene, tA, tC; uniform float time, punch, aspect, keepBlack, grain, ink, midnight, cine; uniform vec3 inkColor; uniform vec2 inkAt; varying vec2 vUv;
      vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0.0, 1.0); }
      vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - .055, step(.0031308, c)); }
      void main() {
        vec2 q = vUv - .5; float r2 = dot(q * vec2(aspect, 1.0), q * vec2(aspect, 1.0));
        // A breath of chromatic split at the edges only.
        float ca = mix(.0018, 0.0, keepBlack) * r2 * 4.0;
        vec3 col = vec3(texture2D(tScene, vUv + q * ca).r, texture2D(tScene, vUv).g, texture2D(tScene, vUv - q * ca).b);
        vec3 bloom = texture2D(tA, vUv).rgb * .45 + texture2D(tC, vUv).rgb * .55;
        col += bloom * (1.0 + punch);
        // Cinema (big moments only): an anamorphic horizontal streak from the bloom, no extra pass.
        if (cine > .001) { vec3 st = vec3(0.0); for (int i = 1; i <= 4; i++) { float o = float(i) * .045; st += (texture2D(tC, vUv + vec2(o, 0.0)).rgb + texture2D(tC, vUv - vec2(o, 0.0)).rgb) / float(i); }
          col += st * vec3(.55, .75, 1.0) * .22 * cine; }
        col = aces(col * mix(1.05, 1.3, keepBlack));
        // Grade: violet in the shadows, amber in the light, a little more colour everywhere.
        float l = dot(col, vec3(.2126, .7152, .0722));
        col += vec3(.006, .0, .016) * (1.0 - smoothstep(0.0, .3, l)) * (1.0 - keepBlack);
        col *= mix(vec3(1.0), vec3(1.06, 1.0, .9), smoothstep(.45, 1.0, l));
        col = mix(vec3(l), col, 1.18);
        col *= 1.0 - smoothstep(.18, .9, r2) * .55;
        col += (fract(sin(dot(vUv * (time + 1.0), vec2(12.9898, 78.233))) * 43758.5453) - .5) * .018 * grain * mix(1.0, smoothstep(.005,.04,l), keepBlack);
        if (keepBlack > .5 && l < .00015) col = vec3(0.0);
        // Warm-cool split for big moments: teal shadows, amber highlights.
        if (cine > .001) { float lc = dot(col, vec3(.2126, .7152, .0722)); col = mix(col, col * mix(vec3(.86, 1.0, 1.1), vec3(1.12, 1.0, .84), smoothstep(.15, .7, lc)), cine * .8); }
        // Raven Midnight (near Baal): the city goes to ink. Shadows crush to black, colour drains to a cold
        // violet-grey, and only red and violet light survive at full strength.
        if (midnight > .001) {
          float lm = dot(col, vec3(.2126, .7152, .0722));
          float keep = clamp((max(col.r, col.b) - col.g) * 2.2, 0.0, 1.0);
          vec3 cold = vec3(lm) * vec3(.62, .58, .82);
          col = mix(col, mix(cold, col, keep), midnight * .85);
          col *= 1.0 - midnight * .6 * (1.0 - smoothstep(.12, .55, lm)) * (1.0 - keep * .6);
        }
        // Impact frame: for one or two frames on a landed hit the picture becomes ink. Lit shapes turn to
        // one accent colour on near-black, and hard speed lines radiate from the point of contact.
        if (ink > .5) {
          float s = smoothstep(.1, .22, dot(col, vec3(.2126, .7152, .0722)));
          vec2 d = (vUv - inkAt) * vec2(aspect, 1.0); float dist = length(d), ang = atan(d.y, d.x);
          float ray = step(.86, fract(sin(floor(ang * 38.0) * 12.9898) * 43758.5453)) * smoothstep(.06, .32, dist);
          col = mix(vec3(.012, .01, .02), inkColor, s);
          col = mix(col, vec3(1.0), ray * (1.0 - s) * .8);
        }
        gl_FragColor = vec4(toSRGB(clamp(col, 0.0, 1.0)), 1.0);
      }` });
  const sBright = passScene(brightMat), sBlur = passScene(blurMat), sCopy = passScene(copyMat), sComp = passScene(compMat);
  function alloc() {
    const w = renderer.domElement.width, h = renderer.domElement.height;
    [rtScene, rtA, rtB, rtC, rtD].forEach(r => r?.dispose());
    rtScene = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: coarse ? 0 : 4 });
    const qw = Math.max(1, Math.floor(w / 4)), qh = Math.max(1, Math.floor(h / 4)), ew = Math.max(1, Math.floor(w / 8)), eh = Math.max(1, Math.floor(h / 8));
    rtA = new THREE.WebGLRenderTarget(qw, qh, rtOpts); rtB = new THREE.WebGLRenderTarget(qw, qh, rtOpts); rtC = new THREE.WebGLRenderTarget(ew, eh, rtOpts); rtD = new THREE.WebGLRenderTarget(ew, eh, rtOpts);
    compMat.uniforms.aspect.value = w / h;
  }
  const blur = (src, tmp, w, h) => {
    blurMat.uniforms.t.value = src.texture; blurMat.uniforms.dir.value.set(1 / w, 0); renderer.setRenderTarget(tmp); renderer.render(sBlur, quadCam);
    blurMat.uniforms.t.value = tmp.texture; blurMat.uniforms.dir.value.set(0, 1 / h); renderer.setRenderTarget(src); renderer.render(sBlur, quadCam);
  };
  let last = performance.now(), inkFrames = 0; onLinear(L.post);
  return {
    get enabled() { return L.post; },
    resize() { if (L.post) alloc(); },
    setPunch(v) { compMat.uniforms.punch.value = v; },
    setMidnight(v) { compMat.uniforms.midnight.value = v; },
    setCine(v) { compMat.uniforms.cine.value = v; },
    // One ink frame (two render frames) centred on a screen point in 0..1 uv. No effect when the post pass is off.
    impact({ color = '#fff0c1', at = { x: .5, y: .5 }, frames = 2 } = {}) { if (!L.post) return false; inkFrames = frames; compMat.uniforms.inkColor.value.set(color); compMat.uniforms.inkAt.value.set(at.x, at.y); return true; },
    dispose() { [rtScene, rtA, rtB, rtC, rtD].forEach(r => r?.dispose()); [brightMat, blurMat, copyMat, compMat].forEach(m => m.dispose()); tri.dispose(); },
    render() {
      const now = performance.now(), ft = now - last; last = now;
      if (L.post && L.auto) { L.frames++; L.slow = ft > 38 ? L.slow + 1 : Math.max(0, L.slow - 1); if (L.frames > 90 && L.slow > 45) { L.post = false; onLinear(false); console.info('post pass off for speed'); } }
      if (!L.post) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
      if (!rtScene) alloc();
      renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
      brightMat.uniforms.t.value = rtScene.texture; brightMat.uniforms.px.value.set(1 / rtScene.width, 1 / rtScene.height);
      renderer.setRenderTarget(rtA); renderer.render(sBright, quadCam); blur(rtA, rtB, rtA.width, rtA.height); blur(rtA, rtB, rtA.width / 2, rtA.height / 2);
      copyMat.uniforms.t.value = rtA.texture; renderer.setRenderTarget(rtC); renderer.render(sCopy, quadCam); blur(rtC, rtD, rtC.width, rtC.height); blur(rtC, rtD, rtC.width / 2, rtC.height / 2);
      compMat.uniforms.tScene.value = rtScene.texture; compMat.uniforms.tA.value = rtA.texture; compMat.uniforms.tC.value = rtC.texture; compMat.uniforms.time.value = (now / 1000) % 100;
      compMat.uniforms.ink.value = inkFrames > 0 ? 1 : 0; if (inkFrames > 0) inkFrames--;
      renderer.setRenderTarget(null); renderer.render(sComp, quadCam);
    },
  };
}

// The rooftop city's whole look: the kit above, plus ÌLÚ-specific mountains, skyline, setbacks, roofs and wet streets.
export function createLook(ctx) {
  const { THREE, renderer, scene, camera, city, S, U, N, heightAt, HSCALE, towerMat, glowTex, coarse, reduced, WORLD } = ctx;
  const { ramp, toonify, outline } = createInk(THREE);
  const night = createNightSky({ THREE, scene, camera, reduced });
  const setLinear = on => { if (towerMat.uniforms.linearOut) towerMat.uniforms.linearOut.value = on ? 1 : 0; night.setLinear(on); };
  const ribbon = (color, segs, width) => createRibbon(THREE, scene, color, segs, width);
  // ── The North Shore and a far skyline, painted once on canvas and wrapped round the city.
  const C = new THREE.Vector3(WORLD / 2, 0, WORLD / 2);
  function ring(radius, height, y, paint, opacity = 1) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 256; paint(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 96, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, side: THREE.BackSide, fog: false, depthWrite: false }));
    m.position.set(C.x, y + height / 2, C.z); m.renderOrder = -9; scene.add(m); return m;
  }
  ring(400, 120, -6, (g, w, h) => {
    const R = rng(77);
    const layer = (base, amp, freq, col, snow) => {
      g.beginPath(); g.moveTo(0, h);
      const ph = [R() * 9, R() * 9, R() * 9];
      for (let x = 0; x <= w; x += 4) { const u = x / w * Math.PI * 2; const y = base - amp * (.55 * Math.sin(u * freq + ph[0]) + .3 * Math.sin(u * freq * 2.7 + ph[1]) + .15 * Math.sin(u * freq * 6.1 + ph[2])) - amp * .6 * Math.max(0, Math.sin(u * 1 + 1.3)); g.lineTo(x, y); }
      g.lineTo(w, h); g.closePath(); g.fillStyle = col; g.fill();
      if (snow) { g.save(); g.clip(); g.fillStyle = snow; for (let i = 0; i < 60; i++) g.fillRect(R() * w, base - amp * 1.1 + R() * amp * .3, 30 + R() * 60, 2); g.restore(); }
    };
    layer(150, 60, 3, 'rgba(30,22,52,.9)', 'rgba(150,135,200,.22)');
    layer(185, 45, 5, 'rgba(14,10,30,.97)');
    layer(215, 22, 9, 'rgba(5,4,12,1)');
  });
  ring(300, 70, -2, (g, w, h) => {
    const R = rng(1311);
    for (let x = 0; x < w;) {
      const bw = 8 + R() * 26, bh = 12 + Math.pow(R(), 2.2) * 120; g.fillStyle = `rgb(${8 + R() * 8},${6 + R() * 6},${20 + R() * 14})`; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 4; yy < h - 3; yy += 5) for (let xx = x + 2; xx < x + bw - 2; xx += 4) if (R() < .22) { g.fillStyle = ['#f2c46d', '#7ef9ff', '#e9b9ce', '#fff3d6'][Math.floor(R() * 4)]; g.globalAlpha = .4 + R() * .5; g.fillRect(xx, yy, 1.5, 2); g.globalAlpha = 1; }
      if (bh > 90 && R() < .6) { g.fillStyle = '#ff2a3a'; g.fillRect(x + bw / 2 - 1, h - bh - 3, 2, 2); }
      x += bw + R() * 6;
    }
  }, .92);

  // ── Setbacks: the taller towers step in and rise again, so the skyline stops being a field of boxes.
  const tall = city.buildings.filter(b => b.h * HSCALE > 11 && (b.x1 - b.x0) / (U / S) >= 3 && (b.y1 - b.y0) / (U / S) >= 3 && b.roof !== 'dojo');
  const setMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), towerMat, tall.length * 2);
  const outlineTowers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#05030a', side: THREE.BackSide }), ctx.towers.count + tall.length * 2);
  {
    const m = new THREE.Matrix4(), c = new THREE.Color(), R = rng(2026); let k = 0;
    const T = U / S; // pixels per tile
    tall.forEach(b => {
      const base = b.h * HSCALE, tx0 = Math.round(b.x0 / T), tx1 = Math.round(b.x1 / T), tz0 = Math.round(b.y0 / T), tz1 = Math.round(b.y1 / T);
      const inset = 1, x0 = tx0 + inset, x1 = tx1 - inset, z0 = tz0 + inset, z1 = tz1 - inset; if (x1 <= x0 || z1 <= z0) return;
      const add = base * (.22 + R() * .3), w = (x1 - x0) * U, d = (z1 - z0) * U;
      m.makeScale(w - .2, add, d - .2).setPosition((x0 + x1) / 2 * U, base + add / 2, (z0 + z1) / 2 * U); setMesh.setMatrixAt(k, m); setMesh.setColorAt(k, c.set(b.neon)); k++;
      for (let tz = z0; tz < z1; tz++) for (let tx = x0; tx < x1; tx++) heightAt[tz * N + tx] = base + add;
      b.topH = base + add;
      if (x1 - x0 >= 3 && z1 - z0 >= 3 && R() < .5) { const add2 = add * (.5 + R() * .4); m.makeScale((x1 - x0 - 2) * U - .2, add2, (z1 - z0 - 2) * U - .2).setPosition((x0 + x1) / 2 * U, base + add + add2 / 2, (z0 + z1) / 2 * U); setMesh.setMatrixAt(k, m); setMesh.setColorAt(k, c.set(b.neon)); k++; for (let tz = z0 + 1; tz < z1 - 1; tz++) for (let tx = x0 + 1; tx < x1 - 1; tx++) heightAt[tz * N + tx] = base + add + add2; b.topH = base + add + add2; }
    });
    setMesh.count = k; scene.add(setMesh);
    // Ink round every tower: the same boxes, a hand's width larger, drawn from behind.
    const tm = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); let j = 0;
    for (const mesh of [ctx.towers, setMesh]) for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, tm); tm.decompose(p, q, s); s.x += .35; s.z += .35; s.y += .25; p.y += .02; tm.compose(p, q, s); outlineTowers.setMatrixAt(j++, tm); }
    outlineTowers.count = j; outlineTowers.renderOrder = 1; scene.add(outlineTowers); // after the towers, so depth rejects most of it
  }

  // ── Roof clutter: water tanks, AC boxes, antennas, and the red lights that blink on top of everything tall.
  const clutterMat = new THREE.MeshToonMaterial({ color: '#2a2433', gradientMap: ramp, emissive: '#0a0712' });
  const boxes = [], tanks = [], masts = [], reds = [];
  {
    const R = rng(4242);
    for (const b of city.buildings) {
      if (b.roof === 'dojo') continue;
      const top = b.topH ?? b.h * HSCALE, cx = (b.x0 + b.x1) / 2 * S, cz = (b.y0 + b.y1) / 2 * S, w = (b.x1 - b.x0) * S, d = (b.y1 - b.y0) * S;
      const spot = () => [cx + (R() - .5) * w * .7, cz + (R() - .5) * d * .7];
      const n = 1 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const [x, z] = spot(); boxes.push([x, (b.topH ? top : b.h * HSCALE), z, .8 + R() * 1.2, .6 + R() * .6, .8 + R() * 1.2]); }
      if (R() < .35) { const [x, z] = spot(); tanks.push([x, b.h * HSCALE, z]); }
      if (top > 9 && R() < .55) { const [x, z] = spot(), hh = 3 + R() * 6; masts.push([x, top, z, hh]); reds.push(x, top + hh + .2, z); }
      if (top > 16) { reds.push((b.x0 * S) + .4, top + .3, (b.y0 * S) + .4, (b.x1 * S) - .4, top + .3, (b.y1 * S) - .4); }
    }
    const m = new THREE.Matrix4();
    const boxMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), clutterMat, boxes.length); boxes.forEach(([x, y, z, sx, sy, sz], i) => { m.makeScale(sx, sy, sz).setPosition(x, y + sy / 2, z); boxMesh.setMatrixAt(i, m); }); scene.add(boxMesh);
    const tankGeo = new THREE.CylinderGeometry(1, 1, 1, 12); const tankMesh = new THREE.InstancedMesh(tankGeo, new THREE.MeshToonMaterial({ color: '#3b2a26', gradientMap: ramp, emissive: '#100806' }), tanks.length * 2);
    tanks.forEach(([x, y, z], i) => { m.makeScale(1, 2.2, 1).setPosition(x, y + 1.1 + 1.2, z); tankMesh.setMatrixAt(i * 2, m); m.makeScale(.12, 1.2, .12).setPosition(x, y + .6, z); tankMesh.setMatrixAt(i * 2 + 1, m); }); scene.add(tankMesh);
    const mastMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .1, 1, 5), new THREE.MeshBasicMaterial({ color: '#1a1622' }), masts.length);
    masts.forEach(([x, y, z, hh], i) => { m.makeScale(1, hh, 1).setPosition(x, y + hh / 2, z); mastMesh.setMatrixAt(i, m); }); scene.add(mastMesh);
  }
  const redGeo = new THREE.BufferGeometry(); redGeo.setAttribute('position', new THREE.Float32BufferAttribute(reds, 3));
  const redMat = new THREE.PointsMaterial({ color: '#ff2a3a', size: 2.2, map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(redGeo, redMat));

  // ── Wet streets: every nearby lamp lays a streak of its colour on the asphalt, pointing at you.
  const lamps = city.lamps.map(l => ({ x: l.x * S, z: l.y * S, c: new THREE.Color(l.c) }));
  const tw = city.tower; lamps.push({ x: tw.x * S, z: tw.y * S + 8, c: new THREE.Color('#f2c46d'), big: true });
  const REF_N = coarse ? 48 : 90;
  const refGeo = new THREE.PlaneGeometry(1, 1); refGeo.rotateX(-Math.PI / 2); refGeo.translate(0, 0, .5);
  const refMesh = new THREE.InstancedMesh(refGeo, new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }), REF_N);
  refMesh.frustumCulled = false; scene.add(refMesh);
  { const c = new THREE.Color(0, 0, 0); for (let i = 0; i < REF_N; i++) refMesh.setColorAt(i, c); }
  let refT = 0;
  function updateReflections() {
    const cx = camera.position.x, cz = camera.position.z, near = [];
    for (const l of lamps) { const d = Math.hypot(l.x - cx, l.z - cz); if (d < 110 && d > 1) near.push([d, l]); }
    near.sort((a, b) => a[0] - b[0]);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    for (let i = 0; i < REF_N; i++) {
      const e = near[i];
      if (!e) { m.makeScale(0, 0, 0); refMesh.setMatrixAt(i, m); continue; }
      const [d, l] = e, yaw = Math.atan2(cx - l.x, cz - l.z);
      q.setFromAxisAngle(up, yaw); s.set(l.big ? 6 : 1.5, 1, clamp(d * .32, 2, l.big ? 26 : 11)); p.set(l.x, .05, l.z); m.compose(p, q, s); refMesh.setMatrixAt(i, m);
      refMesh.setColorAt(i, c.copy(l.c).multiplyScalar(clamp(1.3 - d / 110, .15, 1)));
    }
    refMesh.instanceMatrix.needsUpdate = true; refMesh.instanceColor.needsUpdate = true;
  }
  const post = createPost({ THREE, renderer, scene, camera, coarse, onLinear: setLinear });
  let blinkT = 0;
  return {
    get post() { return post.enabled; }, toonify, outline, ribbon, ramp,
    resize() { post.resize(); }, setPunch: v => post.setPunch(v),
    update(dt, clock) {
      night.update(clock);
      blinkT += dt; redMat.opacity = reduced ? .9 : (Math.sin(blinkT * 3.1) > .2 ? 1 : .15);
      refT -= dt; if (refT <= 0) { refT = .1; updateReflections(); }
    },
    render() { post.render(); },
  };
}

// ── Wet street, level two (Baracus, Dec 11). Ben: "a lot more anime and a lil less roblox … more than #GTA4".
// The single biggest "plastic floor" tell was a matte grey street. Three cheap fixes, all drawn in code:
// (1) wetAsphalt: a dark, glossy road that mirrors a painted neon horizon (one tiny canvas, prefiltered once);
// (2) createWetStreets: every nearby lamp lays a streak of its colour on the road, pointing at the viewer;
// (3) createHorizonGlow: city light caught in low haze at the edge of the world, under a still-black sky.
export function neonEnvironment(THREE, seed = 4711) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#010104'; g.fillRect(0, 0, 512, 256);
  const band = g.createLinearGradient(0, 72, 0, 146);
  band.addColorStop(0, 'rgba(0,0,0,0)');
  band.addColorStop(.45, '#300b18');
  band.addColorStop(.78, '#28131d');
  band.addColorStop(1, '#09070d');
  g.fillStyle = band; g.fillRect(0, 72, 512, 74);
  const neon = ['#e8294a', '#f2be6b', '#45d4e8', '#fff0d8', '#c92140', '#d99a4e'];
  for (let i = 0; i < 120; i++) {
    g.fillStyle = neon[i % neon.length];
    g.globalAlpha = .38 + r() * .62;
    const x = r() * 512, y = 78 + r() * 44;
    const w = 1.5 + r() * 5, h = 4 + r() * 26;
    g.fillRect(x, y, w, h);
  }
  g.globalAlpha = 1; g.fillStyle = '#040409'; g.fillRect(0, 134, 512, 122);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function wetAsphalt(THREE, { map = null, env = null, coarse = false } = {}) {
  const wet = createWetAsphaltMaps(THREE, { coarse });
  const m = new THREE.MeshStandardMaterial({
    color: '#323745',
    map,
    roughness: 0.92,
    roughnessMap: wet.roughnessMap,
    bumpMap: wet.bumpMap,
    bumpScale: 0.035,
    metalness: 0.36,
    envMap: env,
    envMapIntensity: 1.05,
    emissive: '#ffffff',
    emissiveMap: map,
    emissiveIntensity: 0.05,
  });
  m.userData.ink = true; return m;
}
// The same tiny, mipmapped plate breaks each reflection into ripples. Lay the
// long axis along the sightline, keeping the bright end under its own lamp.
function reflectionPlate(THREE){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=384;
  const g=canvas.getContext('2d'),random=rng(787);
  for(let row=0;row<384;row++){
    const t=row/383,fade=Math.sin(Math.PI*t)**.7*(1-.68*t);
    const x=64+(random()-.5)*32*t+Math.sin(t*40)*3;
    const w=(.58+.42*random())*(24+37*t),line=g.createLinearGradient(x-w,0,x+w,0);
    for(const [k,a] of [[0,0],[.27,.17],[.46,.65],[.5,1],[.54,.65],[.73,.17],[1,0]])
      line.addColorStop(k,'rgba(255,255,255,'+a+')');
    g.fillStyle=line;g.globalAlpha=fade*(.18+.82*random());g.fillRect(0,row,128,1);
  }
  return new THREE.CanvasTexture(canvas);
}
export function createWetStreets({ THREE, scene, camera, lamps, coarse = false, reach = 110, height=.04 }) {
  const N = coarse ? 48 : 90;
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, .5);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: reflectionPlate(THREE), transparent: true, opacity: .46, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }), N);
  mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.userData.ink = true; scene.add(mesh);
  const black = new THREE.Color(0, 0, 0); for (let i = 0; i < N; i++) mesh.setColorAt(i, black);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  let t = 0;
  const near=[];
  function refresh(cx,cz) {
    near.length=0;
    for (const l of lamps) { const d = Math.hypot(l.x - cx, l.z - cz); if (d < reach && d > 1) near.push([d, l]); }
    near.sort((a, b) => a[0] - b[0]);
    mesh.count=Math.min(N,near.length);
  }
  function update(dt){
    const cx=camera.position.x,cz=camera.position.z;
    t-=dt;if(t<=0){t=.15;refresh(cx,cz);}
    for(let i=0;i<mesh.count;i++){
      const l=near[i][1],d=Math.hypot(cx-l.x,cz-l.z);
      q.setFromAxisAngle(up, Math.atan2(cx - l.x, cz - l.z));
      s.set(l.big ? 3.3 : 1.95, 1, clamp(d * .69, 2, l.big ? 28 : 15)); p.set(l.x, height, l.z); m.compose(p, q, s); mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.copy(l.c).multiplyScalar(clamp(1.3 - d / reach, .15, 1)));
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
  }
  return {mesh,update};
}
export function createHorizonGlow({ THREE, scene, center, radius = 300, height = 70 }) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(120,40,110,.25)'); gr.addColorStop(.85, 'rgba(255,90,120,.5)'); gr.addColorStop(1, 'rgba(255,170,120,.6)');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 64, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.position.set(center.x, height / 2 - 2, center.z); m.renderOrder = -5; m.userData.ink = true; scene.add(m); return m;
}
