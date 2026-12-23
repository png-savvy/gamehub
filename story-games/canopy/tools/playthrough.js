'use strict';
// Plays the story at random with a fake clock. Returns what it saw and roughly how long a real run would take.
const { Party } = require('../engine');

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// choiceTime: seconds a group spends on one choice. Real runs show every line for its full length.
function playthrough(seed, { choiceTime = 9, onLine } = {}) {
  const rand = rng(seed);
  let now = 0;
  const p = new Party(() => now, rand);
  p.start();
  const seen = new Set();
  const lines = [];
  let ms = 0,
    guard = 0;
  while (p.stage !== 'ending') {
    if (++guard > 5000) throw new Error('Stuck at ' + p.s.node + ' / ' + p.stage);
    if (p.stage === 'choose') {
      seen.add(p.cur.node);
      p.vote(-1, Math.floor(rand() * p.cur.options.length));
      ms += choiceTime * 1000;
      now += 1200;
      p.tick();
      continue;
    }
    if (p.stage === 'action') {
      seen.add(p.cur.node);
      p.act(-1, rand());
      ms += p.cur.ms;
      now += 400;
      p.tick();
      continue;
    }
    if (p.stage === 'scene') {
      const l = p.cur.lines[p.cur.i];
      lines.push(l);
      if (onLine) onLine(l, p.s.node);
      seen.add(p.s.node);
    }
    const left = Math.max(0, p.deadline - now);
    ms += left;
    now = p.deadline;
    p.tick();
  }
  Object.keys(p.s.seen).forEach((id) => seen.add(id));
  for (const l of p.cur.lines) {
    lines.push(l);
    if (onLine) onLine(l, 'ending');
    ms += p.lineTime(l);
  }
  return { ending: p.cur.id, outcome: p.cur.outcome, tier: p.cur.tier, seen, lines, minutes: ms / 60000, party: p };
}

module.exports = { playthrough, rng };

if (require.main === module) {
  const n = Number(process.argv[2] || 3000);
  const story = require('../story');
  const endings = {},
    nodes = new Set(),
    mins = [];
  for (let i = 1; i <= n; i++) {
    const r = playthrough(i);
    endings[r.ending] = (endings[r.ending] || 0) + 1;
    r.seen.forEach((x) => nodes.add(x));
    mins.push(r.minutes);
  }
  mins.sort((a, b) => a - b);
  const missing = Object.keys(story.nodes).filter((id) => !nodes.has(id));
  console.log('runs', n, 'minutes min/median/max', mins[0].toFixed(1), mins[n >> 1].toFixed(1), mins[n - 1].toFixed(1));
  console.log('nodes', nodes.size, '/', Object.keys(story.nodes).length, missing.length ? 'missing: ' + missing.join(' ') : '');
  const byTier = {};
  for (const e of story.endings) (byTier[e.outcome] ||= []).push(e.tier + ':' + (endings[e.id] || 0));
  for (const [o, list] of Object.entries(byTier)) console.log(o.padEnd(10), list.join('  '));
  console.log('endings reached', Object.keys(endings).length, '/', story.endings.length);
}
