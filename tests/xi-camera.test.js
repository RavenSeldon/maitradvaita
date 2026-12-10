import test from 'node:test';
import assert from 'node:assert/strict';
import { relativeMove, cameraFraction } from '../xi/camera.js';
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} ≈ ${b}`);
test('walking and flash steps follow the camera in every direction', () => {
  for (const yaw of [-Math.PI, -Math.PI / 2, 0, Math.PI / 2, 1.3]) {
    const f = relativeMove(0, -1, yaw), r = relativeMove(1, 0, yaw);
    close(f.x, Math.cos(yaw)); close(f.y, Math.sin(yaw));
    close(f.x * r.x + f.y * r.y, 0);
    const d = relativeMove(.6, -.8, yaw); close(Math.hypot(d.x, d.y), 1);
  }
});
const building = { min: { x: 2, y: 0, z: -1 }, max: { x: 4, y: 10, z: 1 } };
test('camera stops before a building, including its clearance padding', () => {
  const f = cameraFraction({ x: 0, y: 2, z: 0 }, { x: 6, y: 3, z: 0 }, [building]);
  assert.ok(f > .2 && f < .31);
});
test('camera remains free beside or above a building', () => {
  assert.equal(cameraFraction({ x: 0, y: 2, z: 2 }, { x: 6, y: 3, z: 2 }, [building]), 1);
  assert.equal(cameraFraction({ x: 0, y: 12, z: 0 }, { x: 6, y: 12, z: 0 }, [building]), 1);
});
test('camera chooses the nearest obstruction regardless of building order', () => {
  const farther = { min: { x: 7, y: 0, z: -1 }, max: { x: 8, y: 10, z: 1 } };
  const a = { x: 0, y: 2, z: 0 }, b = { x: 10, y: 2, z: 0 };
  assert.equal(cameraFraction(a, b, [farther, building]), cameraFraction(a, b, [building]));
  assert.equal(cameraFraction(a, b, []), 1);
});
