import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../xi/vendor/three.min.js';
import { createStepEffects } from '../xi/3d/step-effects.js';

test('Dojo arrival marker tracks actual step direction and expires in both motion modes', () => {
  for (const reduced of [false, true]) {
    const scene = new THREE.Scene();
    const fx = createStepEffects({ THREE, scene, glowTex:null, reduced });
    const markers = scene.children[0].children.filter(node => node.name === 'Step arrival');
    const from = { x:0, y:1, z:0 }, to = { x:3, y:1, z:4 };
    const update = dt => fx.update({ dt, player:to, floor:0, training:false });
    fx.burst({ from, to:{...from, z:.1}, color:'#e25472' }); update(0);
    assert.equal(markers.filter(marker => marker.visible).length, 0);
    fx.burst({ from, to, color:'#e25472' }); update(0);
    const marker = markers[0];
    assert.equal(marker.visible, true);
    assert.deepEqual(marker.position.toArray(), [3, 1.06, 4]);
    assert.equal(marker.children[1].material.color.getHexString(), 'e25472');
    const direction = new THREE.Vector3(1,0,0).applyEuler(marker.rotation);
    assert.ok(direction.distanceTo(new THREE.Vector3(.6,0,.8)) < 1e-9);
    const scale = marker.scale.x;
    update(.1);
    assert.equal(marker.scale.x === scale, reduced);
    update(.21);
    assert.equal(marker.visible, false);
    assert.equal(markers.length, 4);
  }
});
