import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import { createDojoFloor } from '../xi/3d/dojo-floor.js';

test('the 3D dojo floor stays below gameplay cues and keeps four open seams', () => {
  const court = createDojoFloor(THREE);
  assert.equal(court.children.filter(mesh => mesh.name === 'Open boundary').length, 4);
  for (const mesh of court.children) {
    assert.equal(mesh.rotation.x, -Math.PI / 2);
    assert.ok(mesh.position.y > -.05 && mesh.position.y < 0);
    assert.ok(mesh.material.isMeshBasicMaterial);
  }
});

test('the two ink sparrers each use a single, bounded mesh', async () => {
  const { createRoofSparrer } = await import('../xi/3d/dojo-floor.js');
  const ember = createRoofSparrer(THREE, 'ember');
  const ivory = createRoofSparrer(THREE, 'ivory');
  for (const mesh of [ember, ivory]) {
    assert.equal(mesh.isMesh, true);
    assert.equal(mesh.children.length, 0);
    const { position, color } = mesh.geometry.attributes;
    assert.equal(position.count, color.count);
    assert.ok(position.count < 1000);
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(mesh.geometry.boundingSphere.radius < 1.5);
  }
  assert.notDeepEqual(ember.geometry.attributes.color.array, ivory.geometry.attributes.color.array);
});
