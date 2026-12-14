import test from 'node:test';
import assert from 'node:assert/strict';
import { clockReadings } from '../src/app/nenoclock.js';

test('world clocks share one instant across a local and Lagos date boundary', () => {
  // Historical fixture: future civil-time rules can differ between ICU/tzdata versions.
  const readings = clockReadings(new Date('2025-12-13T23:59:59Z'), 'America/Vancouver');
  assert.deepEqual(readings.map(r => r.time), ['15:59:59', '00:59:59', '23:59:59']);
  assert.deepEqual(readings.map(r => r.date), ['13 Dec 2025', '14 Dec 2025', '13 Dec 2025']);
  assert.equal(new Set(readings.map(r => r.iso)).size, 1);
});

test('local clock follows daylight-saving transition while Lagos and UTC stay continuous', () => {
  const before = clockReadings(new Date('2026-03-08T06:59:59Z'), 'America/New_York');
  const after = clockReadings(new Date('2026-03-08T07:00:00Z'), 'America/New_York');
  assert.equal(before[0].time, '01:59:59'); assert.equal(after[0].time, '03:00:00');
  assert.equal(after[1].time, '08:00:00'); assert.equal(after[2].time, '07:00:00');
});

test('UTC midnight uses 00 and the new date', () => {
  const reading = clockReadings(new Date('2027-01-01T00:00:00Z'))[2];
  assert.equal(reading.time, '00:00:00'); assert.equal(reading.date, '01 Jan 2027');
});
