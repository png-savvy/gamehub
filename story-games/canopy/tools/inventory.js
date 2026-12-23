'use strict';
// Every spoken line, grouped by chapter and scene in story order, with its voice key, what it currently shows and
// whether it only plays in some runs. Writes direction/inventory/<chapter>.json, the worksheet the direction files fill.
//   node tools/inventory.js [runs]
const fs = require('fs');
const path = require('path');
const story = require('../story');
const { shots } = require('../story/shots');
const { voiceKey } = require('../engine');
const { playthrough } = require('./playthrough');

const runs = Number(process.argv[2] || 6000);
const OUT = path.join(__dirname, '..', 'direction', 'inventory');
fs.mkdirSync(OUT, { recursive: true });

const visits = {}; // node -> times entered
const seen = {}; // node -> key -> { line, count, pos }
for (let i = 1; i <= runs; i++) {
  let node = null,
    pos = 0;
  const entered = new Set();
  const r = playthrough(i, {
    onLine: (l, n) => {
      if (n === 'ending') return;
      if (n !== node) ((node = n), (pos = 0));
      if (!entered.has(n)) (entered.add(n), (visits[n] = (visits[n] || 0) + 1));
      const key = voiceKey(l);
      const slot = ((seen[n] ||= {})[key] ||= { line: l, count: 0, pos: 0 });
      if (slot.lastRun !== i) ((slot.count += 1), (slot.lastRun = i));
      slot.pos += pos++;
    },
  });
  void r;
}

const chapters = story.chapters.map((c, i) => ({ ch: i, title: c.title, where: c.where, when: c.when, nodes: [] }));
for (const [id, n] of Object.entries(story.nodes)) {
  const lines = Object.entries(seen[id] || {})
    .map(([key, v]) => ({
      key,
      who: v.line.who,
      radio: v.line.radio || undefined,
      thought: v.line.thought || undefined,
      text: v.line.text,
      sfx: v.line.sfx || undefined,
      now: v.line.shot ? `${v.line.shot}: ${shots[v.line.shot]?.desc || '?'}` : undefined,
      only: v.count < (visits[id] || 0) ? `plays in ${Math.round((100 * v.count) / visits[id])}% of visits` : undefined,
      order: v.pos / v.count,
    }))
    .sort((a, b) => a.order - b.order)
    .map(({ order, ...l }) => l);
  const place = shots[typeof n.shot === 'string' ? n.shot : '']?.place;
  chapters[n.ch].nodes.push({ id, amb: typeof n.amb === 'string' ? n.amb : 'varies', place: place || 'varies', choice: n.choice ? (typeof n.choice.ask === 'string' ? n.choice.ask : 'final choice') : undefined, action: n.action ? `${n.action.kind}: ${n.action.label}` : undefined, lines });
}
const endings = story.endings.map((e) => ({
  id: e.id,
  title: e.title,
  outcome: e.outcome,
  tier: e.tier,
  lines: e.epilogue.map((text) => {
    const l = { who: e.who, text, radio: e.who === 'LUZ', thought: false };
    return { key: voiceKey(l), who: e.who, radio: l.radio || undefined, text, now: `end_${e.id}: ${shots['end_' + e.id]?.desc}` };
  }),
}));

let total = 0;
for (const c of chapters) {
  const n = c.nodes.reduce((a, x) => a + x.lines.length, 0);
  total += n;
  fs.writeFileSync(path.join(OUT, `ch${c.ch + 1}.json`), JSON.stringify(c, null, 1));
  console.log(`ch${c.ch + 1} ${c.title}: ${c.nodes.length} scenes, ${n} lines`);
}
fs.writeFileSync(path.join(OUT, 'endings.json'), JSON.stringify(endings, null, 1));
console.log(`endings: ${endings.length * 3} lines. Total ${total + endings.length * 3}`);
