import test from 'node:test';
import assert from 'node:assert/strict';
import { clockReadings, nenoclock, normalizeUtcOffset } from '../src/app/nenoclock.js';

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

test('interior offsets follow the same instant, DST and fractional civil zones', () => {
  const before=clockReadings(new Date('2026-03-08T06:59:59Z'), 'America/New_York',true);
  const after=clockReadings(new Date('2026-03-08T07:00:00Z'), 'America/New_York',true);
  assert.deepEqual(before.map(r=>r.offset.replace('−','-')),['UTC-05:00','UTC+01:00','UTC']);
  assert.equal(after[0].offset.replace('−','-'),'UTC-04:00');
  const fraction=clockReadings(new Date('2025-12-13T12:00:00Z'),'Asia/Kathmandu',true);
  assert.equal(fraction[0].offset,'UTC+05:45');
  assert.equal(new Set(fraction.map(r=>r.iso)).size,1);
  assert.equal(clockReadings(new Date('2025-12-13T12:00:00Z'))[0].offset,undefined,'default clock contract unchanged');
});


test('UTC offsets and interior styling are explicitly opt-in, not a home clock redesign',()=>{
  assert.doesNotMatch(nenoclock({compact:true}),/nenoclock-interior|data-clock-offset/);
  const interior=nenoclock({compact:true,interior:true});
  assert.match(interior,/nenoclock-interior/);
  assert.equal((interior.match(/data-clock-offset/g)||[]).length,3);
});

test('UTC zero offset normalizes across ICU runtimes', () => {
  for(const value of ['GMT','GMT+00:00','GMT−00:00','UTC+00:00','UTC']) assert.equal(normalizeUtcOffset(value),'UTC');
  assert.equal(normalizeUtcOffset('GMT−05:00'),'UTC-05:00');
  assert.equal(normalizeUtcOffset('GMT+05:45'),'UTC+05:45');
  assert.equal(normalizeUtcOffset(undefined),'—');
});
