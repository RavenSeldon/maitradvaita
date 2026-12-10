import test from 'node:test';
import assert from 'node:assert/strict';
import { freshStory, choose, sceneFor, STORIES, TONES, PLANS } from '../xi/awning/story.js';
test('all 27 encounter paths preserve the chosen story, tone and invitation', () => {
  for (const story of STORIES) for (const tone of TONES) for (const plan of PLANS) {
    const a = choose(freshStory(), story.id); assert.equal(sceneFor(a).paragraphs[0], story.reply);
    const b = choose(a, tone.id); assert.equal(sceneFor(b).paragraphs[0], tone.reply); assert.ok(sceneFor(b).paragraphs.includes(story.recall)); assert.ok(sceneFor(b).paragraphs.includes(tone.invitation));
    const c = choose(b, plan.id), scene = sceneFor(c);
    assert.equal(c.stage, 3); assert.equal(scene.title, plan.title); assert.ok(scene.paragraphs.includes(story.echo)); assert.ok(scene.paragraphs.includes(tone.echo)); assert.equal(scene.options.length, 0);
  }
});
test('out-of-order and unknown choices cannot skip the encounter', () => {
  const s = freshStory(); assert.equal(choose(s, 'dinner'), s); assert.equal(choose(s, '<script>'), s);
  const end = choose(choose(choose(s, 'rice'), 'tender'), 'quiet'); assert.equal(choose(end, 'rice'), end);
});
test('restart is independent and never mutates an earlier telling', () => {
  const first = freshStory(), next = choose(first, 'rice'); assert.equal(first.stage, 0); assert.equal(next.stage, 1); assert.deepEqual(freshStory(), first);
});
