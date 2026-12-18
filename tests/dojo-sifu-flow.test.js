import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import { createBout, beginBout, pauseBout, stepBout, act } from '../src/core/dojo.js';
import { createDojoInput } from '../src/core/dojo-input.js';
import { createDojoContactReadout } from '../src/app/dojo-contact.js';
import { parryDeflect, releaseWave, createComboFlow, dojoLightingMood } from '../src/app/dojo-motion.js';
import { createDojoFighter } from '../src/app/dojo-rig.js';
import { DOJO_VIEW, dojoCameraDistance } from '../src/app/dojo-camera.js';

const playing = (vow = 'feather') => { const s = createBout(vow); beginBout(s); return s; };

test('perfect guard triggers a distinct outward parry deflection while early guard stays braced', () => {
  const s = playing();
  Object.assign(s.player, { x: 500, y: 430, guard: true, guardAt: 0 });
  Object.assign(s.enemy, { x: 550, y: 430, aimX: 500, aimY: 430, phase: 'windup', timer: .008 });
  const read = createDojoContactReadout();
  read(s);
  stepBout(s, 1 / 60);
  const perfect = read(s).player;
  assert.equal(perfect.kind, 'guard');
  assert.equal(perfect.perfect, true);
  assert.equal(parryDeflect(perfect.at, perfect), 0);
  assert(Math.abs(parryDeflect(perfect.at + .05, perfect) - 1) < 1e-10);
  assert.equal(parryDeflect(perfect.at + .42, perfect), 0);
  assert.equal(parryDeflect(perfect.at + .05, perfect, true), 0);
  assert.equal(parryDeflect(perfect.at + .05, { ...perfect, perfect: false }), 0);

  for (const fps of [30, 60, 120]) {
    const parryRig = createDojoFighter(new THREE.Scene());
    const blockRig = createDojoFighter(new THREE.Scene());
    parryRig.update({ time: 0, quiet: true, guard: true });
    blockRig.update({ time: 0, quiet: true, guard: true });
    parryRig.root.updateMatrixWorld(true);
    const soles = parryRig.root.children.filter(o => o.name === 'contact-sole');
    const toe = o => new THREE.Vector3(0, -.055, .215).applyMatrix4(o.matrixWorld);
    const anchors = soles.map(toe);
    let maxYawDiff = 0;
    for (let i = 1; i <= fps; i++) {
      const time = i / fps;
      const pInput = { time, quiet: true, guard: true, contact: { at: .1, strength: .65, kind: 'guard', perfect: true } };
      const bInput = { time, quiet: true, guard: true, contact: { at: .1, strength: .85, kind: 'guard', perfect: false } };
      parryRig.update(pInput); blockRig.update(bInput);
      parryRig.root.updateMatrixWorld(true);
      assert(soles.every((o, j) => toe(o).distanceTo(anchors[j]) < 1e-8), 'parry keeps toes planted');
      const chestP = parryRig.root.getObjectByName('chest');
      const chestB = blockRig.root.getObjectByName('chest');
      maxYawDiff = Math.max(maxYawDiff, Math.abs(chestP.rotation.y - chestB.rotation.y));
      const held = chestP.rotation.toArray();
      parryRig.update(pInput);
      assert.deepEqual(chestP.rotation.toArray(), held, 'paused redraw freezes deflection');
    }
    assert(maxYawDiff > .18, `perfect parry should redirect chest distinct from braced block (${maxYawDiff})`);
  }
});

test('player combo flow chains four martial beats and elevates earned counters without mutating bout state', () => {
  const s = playing();
  s.enemy.x = 900; s.enemy.y = 430;
  const combo = createComboFlow();
  const stages = [];
  for (let i = 0; i < 4; i++) {
    s.player.cooldown = 0; s.player.breath = 100; s.enemy.timer = 9;
    assert.equal(act(s, 'strike'), true);
    const snap = structuredClone(s);
    const kata = combo(s);
    assert.deepEqual(s, snap, 'combo flow never mutates simulation state');
    assert(kata && kata.windup === .12 && kata.active === .18 && kata.recovery === .2);
    stages.push([kata.stage, kata.hand]);
    for (let t = 0; t < 30; t++) { stepBout(s, 1 / 60); combo(s); }
  }
  assert.deepEqual(stages, [[0, -1], [0, 1], [1, -1], [2, 1]]);

  // Spacing resets the chain back to beat 0.
  for (let t = 0; t < 90; t++) { s.enemy.timer = 9; stepBout(s, 1 / 60); combo(s); }
  assert.equal(combo(s), null);
  s.player.cooldown = 0; s.player.breath = 100;
  assert.equal(act(s, 'strike'), true);
  assert.equal(combo(s).stage, 0);

  // Earned counter triggers decisive elbow/kick answers.
  for (let t = 0; t < 35; t++) { s.enemy.timer = 9; stepBout(s, 1 / 60); combo(s); }
  s.player.token = true; combo(s);
  s.player.cooldown = 0; s.player.breath = 100;
  assert.equal(act(s, 'strike'), true);
  const firstCounter = combo(s);
  assert.equal(firstCounter.stage, 1);

  for (let t = 0; t < 35; t++) { s.enemy.timer = 9; stepBout(s, 1 / 60); combo(s); }
  s.player.token = true; combo(s);
  s.player.cooldown = 0; s.player.breath = 100;
  assert.equal(act(s, 'strike'), true);
  const secondCounter = combo(s);
  assert.equal(secondCounter.stage, 2);

  // Round reset clears active strike choreography.
  s.round++;
  assert.equal(combo(s), null);
});

test('Stillpoint Release drives a bounded double-palm push inside camera framing and settles cleanly', () => {
  assert.deepEqual(releaseWave(0), { gather: 0, burst: 0 });
  assert.deepEqual(releaseWave(.5), { gather: 0, burst: 0 });
  assert.deepEqual(releaseWave(.35, true), { gather: 0, burst: 0 });
  const peak = releaseWave(.32);
  assert(peak.burst > .9 && peak.burst <= 1);

  const rig = createDojoFighter(new THREE.Scene());
  rig.root.scale.setScalar(1.15);
  rig.update({ time: 0, quiet: true });
  rig.root.updateMatrixWorld(true);
  const hands = [];
  rig.root.traverse(o => { if (o.name === 'wrapped fist') hands.push(o); });
  const restZ = hands.map(h => h.getWorldPosition(new THREE.Vector3()).z);
  const camera = new THREE.PerspectiveCamera(42, 1 / .95, .1, 140);
  const focus = new THREE.Vector3(0, 1.02, 0), point = new THREE.Vector3();
  let maxPush = 0;
  for (let i = 1; i <= 45; i++) {
    const time = i / 60;
    const release = Math.max(0, .5 - time);
    const input = { time, quiet: true, release };
    rig.update(input); rig.root.updateMatrixWorld(true);
    const zNow = hands.map(h => h.getWorldPosition(new THREE.Vector3()).z);
    maxPush = Math.max(maxPush, Math.min(zNow[0] - restZ[0], zNow[1] - restZ[1]));
    const held = hands.map(h => h.position.toArray());
    rig.update(input);
    assert.deepEqual(hands.map(h => h.position.toArray()), held, 'paused redraw holds release pose');
    const dist = dojoCameraDistance(rig.framingEnvelopes(), focus, 1 / .95);
    camera.position.copy(focus).addScaledVector(DOJO_VIEW, dist); camera.lookAt(focus); camera.updateMatrixWorld(true);
    rig.root.traverse(o => {
      if (!o.isMesh) return;
      for (let v = 0; v < o.geometry.attributes.position.count; v++) {
        o.getVertexPosition(v, point); point.applyMatrix4(o.matrixWorld).project(camera);
        assert(Math.abs(point.x) < .96 && Math.abs(point.y) < .96, `release pose clipped ${o.name}`);
      }
    });
  }
  assert(maxPush > .20, `both palms should thrust forward on Release (${maxPush})`);
});

test('Release buffers cleanly in the last 100ms of recovery without bypassing charge, breath or pause', () => {
  const s = playing(), input = createDojoInput();
  s.player.charge = 3; s.player.breath = 60; s.player.cooldown = .08;
  assert.equal(input.request(s, 'release'), 'queued');
  assert.equal(input.queuedAction, 'release');
  for (let i = 0; i < 4; i++) { stepBout(s, 1 / 60); assert.equal(input.flush(s), false); }
  stepBout(s, 1 / 60);
  assert.equal(input.flush(s), true);
  assert.equal(s.releases, 1);
  assert.equal(s.player.charge, 0);
  assert.equal(input.queuedAction, null);

  for (const setup of [
    b => { b.player.charge = 2; },
    b => { b.player.breath = 25; },
    b => { b.player.cooldown = .2; },
    b => { b.player.exposed = .04; },
    b => { b.stepped = true; },
  ]) {
    const b = playing(), buf = createDojoInput();
    b.player.charge = 3; b.player.breath = 60; b.player.cooldown = .06;
    setup(b);
    assert.equal(buf.request(b, 'release'), 'ignored');
    assert.equal(buf.queuedAction, null);
  }

  const paused = playing(), pBuf = createDojoInput();
  paused.player.charge = 3; paused.player.breath = 60; paused.player.cooldown = .06;
  assert.equal(pBuf.request(paused, 'release'), 'queued');
  pauseBout(paused);
  paused.player.cooldown = 0;
  assert.equal(pBuf.flush(paused), false);
});

test('dojo lighting mood warms with parries, crests on Release, freezes on pause and holds baseline in Stillness', () => {
  const s = playing();
  const base = dojoLightingMood(s, false);
  assert.equal(base.key, 3.2);
  assert.equal(base.rim, 2.8);
  assert.equal(base.fog, .025);
  assert.equal(base.counterGlow, false);

  s.parries = 4; s.player.token = true;
  const lit = dojoLightingMood(s, false);
  assert(lit.key > base.key && lit.key < 3.5);
  assert(lit.fog < base.fog && lit.fog > .022);
  assert(lit.rim > base.rim);
  assert.equal(lit.counterGlow, true);
  assert.deepEqual(dojoLightingMood(s, false), lit, 'same bout time produces identical lighting');

  s.player.release = .32;
  const crest = dojoLightingMood(s, false);
  assert(crest.key > lit.key + .4 && crest.rim > lit.rim + .3);

  const quiet = dojoLightingMood(s, true);
  assert.equal(quiet.key, 3.2);
  assert.equal(quiet.rim, 2.8);
  assert.equal(quiet.fog, .025);
  assert.equal(quiet.lampGlow, 0);
  assert.equal(quiet.counterGlow, true);
});
