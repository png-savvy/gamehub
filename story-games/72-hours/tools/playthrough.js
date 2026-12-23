'use strict';
// One random run, for the tests and the voice list. node tools/playthrough.js [runs] prints how long a run lasts.
const { Party } = require('../engine');
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// Who can no longer be there: the dead, and those who were left behind, taken, or slipped away.
const gone = ({ f }) => [f.rosaDead && 'ROSA', f.teoDead && 'TEO', f.samDead && 'SAM', (f.grantDead || f.grantFled) && 'GRANT', f.vargasDead && 'VARGAS'].filter(Boolean);
function playthrough(seed) {
  const r = rng(seed), now = { t: 1 }, lines = [];
  const p = new Party(() => now.t, r);
  p.start();
  let node, left = [], latest = []; // gone when the scene before this one began: the scene in which somebody is lost still has them in it
  for (let i = 0; i < 2000 && p.stage !== 'end'; i++) {
    if (p.s.node !== node) ((node = p.s.node), (left = latest), (latest = gone(p.s)));
    if (p.stage === 'scene') {
      const l = p.cur.lines[p.cur.i];
      lines.push({ who: l.who, text: l.text, clip: l.clip, mood: l.mood, fx: l.fx, node: p.s.node, hours: p.s.hours, cam: p.scene.cam, on: { ...p.scene.on }, radio: l.radio, gone: left });
    }
    if (p.stage === 'choose') { for (let k = 0; k < 9 && !p.cur.votes.size; k++) p.vote(-1, Math.floor(r() * p.cur.options.length)); now.t += 12000; }
    if (p.stage === 'action') { p.act(-1, r()); now.t += p.cur.ms; }
    now.t = Math.max(now.t, p.deadline);
    p.tick();
  }
  return { party: p, lines, minutes: now.t / 60000 };
}
module.exports = { playthrough };
if (require.main === module) {
  const m = Array.from({ length: Number(process.argv[2] || 1000) }, (_, i) => playthrough(i + 1).minutes).sort((a, b) => a - b);
  console.log(`shortest ${m[0].toFixed(1)}, median ${m[m.length >> 1].toFixed(1)}, longest ${m.at(-1).toFixed(1)} minutes`);
}
