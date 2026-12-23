'use strict';
// Every image to paint, in the order a player first meets it (endings last), with both prompts:
//   node tools/shotlist.js > shots.json          the cover and every directed shot (direction/*.json)
//   node tools/shotlist.js --all > shots.json    also the older scene pictures the game falls back on
const { shots, prompt, short } = require('../story/shots');
const DIRECTION = require('../direction');
const { playthrough } = require('./playthrough');
const order = new Map([['cover', 0]]);
const see = (id, at) => id && !order.has(id) && order.set(id, at);
for (let i = 1; i <= 4000; i++) {
  let n = 0;
  playthrough(i, {
    onLine: (l, node) => {
      n++;
      if (node && node !== 'ending') see(DIRECTION.first(node), n - 0.5 + i * 0.001);
      see(l.shot, n + i * 0.001);
      if (node && node !== 'ending') see(DIRECTION.establish(node), n + 0.5 + i * 0.001);
    },
  });
}
const all = process.argv.includes('--all');
const ids = Object.keys(shots)
  .filter((id) => all || id === 'cover' || shots[id].dir)
  .sort((a, b) => (order.get(a) ?? 1e9) - (order.get(b) ?? 1e9));
const refs = (id) => {
  const s = shots[id];
  const extra = s.dir ? [...(/\b(gull|plane|cockpit|cabin)\b/i.test(s.desc) ? ['GULL'] : []), ...(/cooler|vaccine box/i.test(s.desc) ? ['COOLER'] : [])] : [];
  return [...s.cast, ...extra];
};
process.stdout.write(JSON.stringify(ids.map((id) => ({ id, cast: shots[id].cast, refs: refs(id), prompt: prompt(id), short: short(id) })), null, 1));
