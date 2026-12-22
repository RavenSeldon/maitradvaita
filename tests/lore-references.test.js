import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { validateDestinations } from '../src/core/destinations.js';
import { loreReferences } from '../src/app/lore-references.js';
const data = loadData(), graph = buildGraph(data);
test('Nirvana references remain myth, with attributed reference groups and a dated latest-chapter limit', () => {
  const node = data.nodes.find(n => n.id === 'motif-nirvana');
  assert.equal(node.kind, 'motif'); assert.equal(node.status, 'CANON'); assert.equal(node.verification, 'unchecked'); assert.equal(node.acceptedBy.who,'ben-amuwo');
  assert.deepEqual([...new Set(node.resources.map(r => r.group))], ['Compassion & discernment', 'The theatre of possibility', 'Laplace’s workshop']);
  assert.equal(node.resources.length, 32);
  assert.match(node.resources.find(r => r.source === 'nirvana-luffy-latest').note, /1201.*6 December 2026/);
  assert.match(node.resources.find(r => r.source === 'nirvana-luffy-latest').note, /content was not accessible/);
  for (const r of data.relations.filter(r => r.from === node.id || r.to === node.id)) assert.equal(r.family, 'MOTIF');
  for (let mask = 0; mask < 16; mask++) {
    const layers = new Set(['record', 'relation', 'interpretation', 'myth'].filter((_, bit) => mask & (1 << bit)));
    const html = loreReferences(view(graph, { layers }), node.id, data.sources);
    assert.equal(!!html, layers.has('myth'));
    if (html) assert.equal((html.match(/<li>/g) || []).length, 32);
  }
});
test('reference rendering escapes copy and rejects unsafe or unregistered destinations', () => {
  const visible = { nodes: [{ id: 'example', kind: 'motif', resources: [
    { title: '<b>title</b>', url: 'https://example.com/', source: 'known', group: '<b>group</b>', note: '<script>note</script>' },
    { title: 'unsafe', url: 'javascript:alert(1)', source: 'known' },
    { title: 'unregistered', url: 'https://example.org/', source: 'missing' },
  ] }] };
  const html = loreReferences(visible, 'example', [{ key: 'known', title: '<img>' }]);
  assert.ok(html.includes('&lt;script&gt;')); assert.ok(html.includes('&lt;b&gt;')); assert.ok(html.includes('&lt;img&gt;'));
  assert.ok(!html.includes('<script>') && !html.includes('javascript:') && !html.includes('https://example.org/'));
  assert.equal(loreReferences(visible, 'missing', []), '');
  visible.nodes[0].kind = 'work'; assert.equal(loreReferences(visible, 'example', [{ key: 'known' }]), '');
});
test('resource group and note metadata are validated as bounded text', () => {
  const bad = { nodes: [{ id: 'example', resources: [{ title: 'Reference', url: 'https://example.com/', source: 'known', group: {}, note: 'x'.repeat(601) }] }], sources: [{ key: 'known' }] };
  const errors = validateDestinations(bad);
  assert.ok(errors.some(e => e.includes('resource group'))); assert.ok(errors.some(e => e.includes('resource note')));
});
