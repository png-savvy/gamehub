'use strict';
// node --test story-games/heart/test.js
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const load = () => import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(__dirname, 'heart.js'), 'utf8')));

test('the heart is quicker the less time is left, and never races without a clock', async () => {
  const { fear, rate } = await load(), pace = (...a) => rate(fear(...a));
  assert.equal(pace(0, 45, 45), 62);
  assert.ok(pace(20, 25, 45) < pace(35, 10, 45) && pace(35, 10, 45) < pace(45, 0, 45));
  assert.equal(pace(60, -15, 45), 125, 'time that has run out');
  assert.ok(pace(9999, 0, 0) < 100);
  assert.ok(pace(0, 6, 6) > 100, 'an override starts frightened');
});

test('it beats while on, once however often it is told, and stops', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const { heart } = await load(), beats = [];
  const param = () => ({ value: 0, setTargetAtTime() {}, cancelScheduledValues() {} }), node = () => ({ gain: param(), connect: (x) => x, disconnect() {} });
  const ac = { currentTime: 0, state: 'running', createGain: node, decodeAudioData: (b, ok) => (assert.ok(b.byteLength > 5000), ok({})), createBufferSource: () => ({ ...node(), start: (at) => beats.push(at) }) };
  const h = heart(ac, node()), run = (s) => { for (let i = 0; i < s * 8; i++) (ac.currentTime += 0.125), t.mock.timers.tick(125); };
  await new Promise((r) => setImmediate(r));
  run(3);
  assert.equal(beats.length, 0);
  h.start(45000, 45000); run(5); h.start(40000, 45000); run(35);
  const gaps = beats.slice(1).map((b, i) => b - beats[i]);
  assert.ok(gaps.every((g) => g > 0.45 && g < 1), 'never two at once, never a hole');
  assert.ok(gaps.at(-1) < gaps[0] * 0.65);
  h.stop(); const n = beats.length; run(5);
  assert.equal(beats.length, n);
  h.start(); run(5);
  assert.ok(beats.length > n + 3);
});
