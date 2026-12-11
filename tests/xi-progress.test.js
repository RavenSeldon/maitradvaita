import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgress, SAVE_KEY } from '../xi/progress.js';
import { createInk, starField } from '../xi/3d/look.js';
import * as THREE from '../xi/vendor/three.min.js';
const storage = initial => { let value = initial; return { getItem: () => value, setItem: (k, v) => { assert.equal(k, SAVE_KEY); value = v; } }; };

test('one balance carries exact costs across routes, without deleting other progress', () => {
  const disk = storage(JSON.stringify({ threads: ['one'], jobs: ['job'], persephone: { emperor: true }, ase: 40 }));
  const street = createProgress(disk), roof = createProgress(disk);
  street.ase -= 12; street.flush(); roof.sync(); assert.equal(roof.ase, 28);
  roof.threads.add('two'); roof.patch({ persephone: { emperor: true, seen: true } });
  street.patch({ jobs: ['job', 'next'] }); street.sync();
  assert.deepEqual([...street.threads], ['one', 'two']); assert.equal(street.snapshot().persephone.emperor, true);
  assert.deepEqual(street.snapshot().jobs, ['job', 'next']); assert.equal(street.ase, 28);
  street.dispose(); roof.dispose();
});
test('reset propagates and discards a suspended tab’s older pending charge', () => {
  const disk = storage('{}'), a = createProgress(disk), b = createProgress(disk);
  a.ase = 90; a.threads.add('one'); a.patch({}); b.sync(); b.ase = 30;
  a.reset(); b.sync(); b.flush(); assert.equal(b.ase, 0); assert.equal(b.threads.size, 0);
  assert.equal(JSON.parse(disk.getItem()).ase, 0); a.dispose(); b.dispose();
});
test('corrupt saves and unavailable storage do not break play; charge is bounded', () => {
  for (const initial of ['null', '[]', 'oops', '{"ase":10000,"threads":12}']) {
    const p = createProgress(storage(initial)); assert.equal(p.threads.size, 0); assert.ok(p.ase <= 100);
    p.ase = NaN; assert.equal(p.ase, 0); p.ase = -8; assert.equal(p.ase, 0); p.dispose();
  }
  const p = createProgress({ getItem() { throw Error(); }, setItem() { throw Error(); } }); p.ase = 50; p.patch({}); assert.equal(p.ase, 50); p.dispose();
});
test('shared ink outlines opaque normal-blended meshes exactly once and leaves light alone', () => {
  const ink = createInk(THREE), root = new THREE.Group();
  const solid = new THREE.Mesh(new THREE.SphereGeometry(), new THREE.MeshStandardMaterial());
  const light = new THREE.Mesh(new THREE.SphereGeometry(), new THREE.MeshBasicMaterial()); root.add(solid, light);
  ink.toonify(root); ink.outline(root); ink.outline(root);
  assert.equal(solid.material.isMeshToonMaterial, true); assert.equal(solid.children.length, 1); assert.equal(light.children.length, 0);
  assert.deepEqual(starField(12), starField(12)); assert.equal(starField(12).length, 12);
});
