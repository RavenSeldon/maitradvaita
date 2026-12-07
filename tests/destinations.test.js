import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { projectDestination, safeProjectUrl, validateDestinations } from '../src/core/destinations.js';
import { projectDoor } from '../src/app/project-doors.js';
import { buildGraph, view } from '../src/core/graph.js';
const data = loadData(), visible = view(buildGraph(data));

test('every project has a real doorway; the reserved shrine stays local', () => {
  for (const n of data.nodes.filter(n => n.kind === 'work')) {
    const d = projectDestination(visible, n.id);
    assert.ok(d, n.id);
    assert.equal(d.local, n.id === 'maitradvaita');
    assert.equal(d.url, n.id === 'maitradvaita' ? '#/' : n.canonicalUrl);
  }
  assert.deepEqual(validateDestinations(data), []);
  assert.ok(!projectDoor(visible, 'maitradvaita').includes('https://maitradvaita.com'));
});
test('specific records open their exact destination, with the containing project available', () => {
  assert.equal(projectDestination(visible, 'schrociv-atlas').url, 'https://benamuwo.me/schrodingers_civ/atlas/');
  assert.equal(projectDestination(visible, 'sidus-e0a').url, 'https://sidus.quest/#/results/e0-a');
  assert.equal(projectDestination(visible, 'sidus-e1').url, 'https://sidus.quest/research/e1');
  assert.equal(projectDestination(visible, 'schrociv-atlas').resources[0].url, data.nodes.find(n => n.id === 'schrodingers-civilization').canonicalUrl);
  assert.equal(projectDestination(visible, 'neurascape-maitrism-essay').url, 'https://benamuwo.me/', 'unresolved articles fall back to the actual containing work, without a guessed slug');
});
test('doors do not leak hidden projects, follow myth echoes, or hang on cycles', () => {
  const hidden = view(buildGraph(data), { layers: new Set(['myth']) });
  assert.equal(projectDestination(hidden, 'sidus'), null);
  assert.equal(projectDestination(visible, 'motif-fear-not'), null);
  assert.equal(projectDestination(visible, 'ben-amuwo'), null);
  assert.equal(projectDestination({ nodes:[{ id:'a', kind:'artifact', parent:'b' }, { id:'b', kind:'artifact', parent:'a' }] }, 'a'), null);
});
test('unsafe destinations and unregistered resources fail the build contract', () => {
  for (const url of ['javascript:alert(1)', '//example.org', 'https://a:b@example.org', 'http://example.org']) {
    assert.equal(safeProjectUrl(url), null);
    const d = structuredClone(data); d.nodes[0].canonicalUrl = url;
    assert.ok(validateDestinations(d).some(e => e.includes('canonicalUrl')));
  }
  const d = structuredClone(data); d.nodes[0].resources = [{ title:'bad', url:'https://example.org', source:'missing' }];
  assert.ok(validateDestinations(d).some(e => e.includes('registered source')));
  const n = { id:'x', kind:'work', canonicalUrl:'https://example.org', resources:[{title:'<script>x</script>',url:'https://example.org/paper',source:'benamuwo-com'}] };
  const html = projectDoor({ nodes:[n] }, 'x');
  assert.ok(html.includes('&lt;script&gt;') && !html.includes('<script>'));
});
