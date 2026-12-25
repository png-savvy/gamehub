'use strict';
// The line on the bar of an action moment: node --test marks/test.js
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const GAMES = ['canopy', 'vesper', 'the-cold-keeps', '72-hours', 'naughty-list'];
const load = (g, f) => require(path.join(__dirname, '..', g, f));

for (const g of GAMES) {
  const actions = Object.values(load(g, 'story').nodes).filter((n) => n.action);
  test(`${g}: every action says what happens on each side of the line`, () => {
    assert.ok(actions.length);
    for (const { id, action: { stakes } } of actions) {
      assert.equal(stakes?.length, 2, id);
      for (const t of stakes) assert.ok(typeof t === 'string' && t && t.length <= 26, `${id}: ${t}`);
      assert.notEqual(stakes[0], stakes[1], id);
    }
  });
  if (g !== 'canopy') // there only the phones know how it is going
    test(`${g}: a full bar wins at once, and an almost full one does not`, () => {
      const node = actions[0], now = { t: 1 }, p = new (load(g, 'engine').Party)(() => now.t, () => 0.5);
      p.join('Ana'); p.join('Ben'); p.start();
      p.openAction(node);
      const { need } = p.view(-1), end = p.deadline;
      p.progress(0, need); p.progress(1, need - 0.01);
      assert.equal(p.deadline, end);
      p.progress(1, need);
      assert.ok(p.deadline <= now.t + 300);
      p.resolveAction();
      assert.ok(p.cur.ok);
    });
  test(`${g}: the bar on the screens is full where the outcome changes`, () => {
    for (const node of actions) {
      for (const d of [0, -0.01]) {
        const now = { t: 1 }, p = new (load(g, 'engine').Party)(() => now.t, () => 0.5);
        p.join('Ana'); p.join('Ben'); p.start();
        p.openAction(node);
        const { need, stakes } = p.view(-1);
        assert.ok(need > 0 && need < 1, node.id);
        assert.deepEqual([need, stakes], [p.view(0).need, node.action.stakes]);
        for (const s of [0, 1]) assert.ok(p.act(s, need + d));
        p.resolveAction();
        assert.equal(p.cur.ok, d === 0, node.id);
      }
    }
  });
}
