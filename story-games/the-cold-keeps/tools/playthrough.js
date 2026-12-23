'use strict';
// One random run, for the tests and the voice list. node tools/playthrough.js [runs] prints how long a run lasts.
const { Party } = require('../engine');
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function playthrough(seed) {
  const r = rng(seed), now = { t: 1 }, lines = [], shots = new Set();
  const p = new Party(() => now.t, r);
  p.start();
  for (let i = 0; i < 2000 && p.stage !== 'end'; i++) {
    if (p.stage === 'scene') {
      const l = p.cur.lines[p.cur.i];
      lines.push({ who: l.who, text: l.text, clip: l.clip, node: p.s.node, shot: p.scene.shot });
    }
    shots.add(p.scene.shot);
    if (p.stage === 'choose') { for (let k = 0; k < 9 && !p.cur.votes.size; k++) p.vote(-1, Math.floor(r() * p.cur.options.length)); now.t += 12000; }
    if (p.stage === 'look') { for (let k = 0; k < 40; k++) p.look(-1, Math.floor(r() * p.cur.spots.length)); now.t += 20000; p.ready(-1); continue; }
    if (p.stage === 'action') { p.act(-1, r()); now.t += p.cur.ms; }
    now.t = Math.max(now.t, p.deadline);
    p.tick();
  }
  shots.add(p.scene.shot);
  return { party: p, lines, shots: [...shots], minutes: now.t / 60000 };
}
module.exports = { playthrough };
if (require.main === module) {
  const m = Array.from({ length: Number(process.argv[2] || 1000) }, (_, i) => playthrough(i + 1).minutes).sort((a, b) => a - b);
  console.log(`shortest ${m[0].toFixed(1)}, median ${m[m.length >> 1].toFixed(1)}, longest ${m.at(-1).toFixed(1)} minutes`);
}
