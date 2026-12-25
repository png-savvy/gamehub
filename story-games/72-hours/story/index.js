'use strict';
// 72 Hours: Canopy's story as 30 roads. The opening forks, and forks again, and no road ever joins another: 30 endings, 30 ways there.
// Each file exports { part: { node: {...}, ... }, ... }. A part is a stretch of story between two forks; its first node is its only way in.
// A node: { card, here, amb, shot, fx, lines, and then one of next | choice | action | end }.
//   card    { title, when, where, goal, cost }: a chapter title shown before this node, and the hours it costs
//   here    'ROSA TEO SAM': who is with the group from this node on. Pictures leave out everybody else.
//   shot    names a picture in staging.js (set, who stands where, camera). A line may name its own; '+night' or '+dawn' changes its light.
//   choice  { ask, options: [{ t, if, no, fx, note, after, to }] }: "no" says why an option is shut, "after" is what the ending recalls.
//           If the answers lead to other parts, it is a fork. If not, it changes lines, wounds and last words on its own road, never the road.
//   action  { kind: 'pull' | 'still' | 'dodge', label, ms, need, stakes, ok, fail, okFx, failFx, okNote, failNote, after }: always a fork, or a wound
//   end     { n, title, text, fates }
// Only characters speak.
const STAGING = require('./staging');
const { voiceKey } = require('./key');

const cast = {
  ROSA: { name: 'Rosa', role: 'the pilot', color: '#ffb35c' },
  TEO: { name: 'Teo', role: 'her mechanic, 17', color: '#8fdc8a' },
  SAM: { name: 'Sam', role: 'the village doctor', color: '#8ccbff' },
  GRANT: { name: 'Grant', role: 'a stranger in a hurry', color: '#f0dc8c' },
  LUZ: { name: 'Luz', role: 'control tower, by radio', color: '#d6b4ff' },
  BRITO: { name: 'Brito', role: 'works for Señor Vargas', color: '#ff8d7a' },
  VARGAS: { name: 'Vargas', role: 'owns the mine', color: '#e07a5f' },
  ANA: { name: 'Ana', role: "Teo's mother", color: '#ffd9a0' },
  RUIZ: { name: 'Captain Ruiz', role: 'provincial police', color: '#9fb4c8' },
};

const nodes = {}, parts = {};
for (const file of ['start', 'road-a1', 'road-a2', 'road-b1', 'road-b2', 'road-c'])
  for (const [part, list] of Object.entries(require('./' + file))) {
    if (parts[part]) throw new Error(`Two parts are called ${part}`);
    parts[part] = Object.keys(list);
    for (const [id, n] of Object.entries(list)) {
      if (nodes[id]) throw new Error(`Two nodes are called ${id}`);
      nodes[id] = { ...n, id, part };
    }
  }
// How it went for Itai: every third ending is one of each.
const TIERS = ['The vaccine never arrived', 'Itai was saved', 'You came too late for some'];
for (const n of Object.values(nodes)) if (n.end) n.end = { ...n.end, kicker: TIERS[n.end.n % 3] };

const initial = () => ({ f: {}, met: {}, hours: 72, here: ['ROSA', 'TEO'], card: null });
const at = (v, s) => (typeof v === 'function' ? v(s) : v);
// The lines of a node for this state, flattened, each with the shot it plays in.
function lines(node, s) {
  const out = [];
  let shot = at(node.shot, s);
  const add = (l) => {
    if (typeof l === 'function') return add(l(s));
    if (!l) return;
    if (Array.isArray(l[0])) return l.forEach(add);
    if (l[2]) shot = l[2];
    const by = l[0];
    const line = { who: by.replace(/[@~]$/, ''), text: l[1].replace(/ *\| */g, ' '), say: l[1], shot, fx: l[3], mood: l[4], radio: by.endsWith('@'), thought: by.endsWith('~') };
    line.clip = voiceKey({ ...line, text: l[1] });
    out.push(line);
  };
  (node.lines || []).forEach(add);
  return out;
}
// A line outside the scenes, made the same way.
function say(who, text, mood) {
  const line = { who, text: text.replace(/ *\| */g, ' '), say: text, mood };
  return { ...line, clip: voiceKey({ ...line, text }) };
}
// Everywhere a node can lead.
const leads = (n) => [...(n.choice?.options.map((o) => o.to) || []), n.action?.ok, n.action?.fail, n.next].filter(Boolean);
const fates = (node, s) => ['ROSA', 'TEO', 'SAM', 'GRANT', 'VARGAS'].map((who) => [who, node.end.fates(s)[who]]);
// The sets a road may need between one title and the next, so that a TV can paint them ahead of time.
const setOf = (shot) => STAGING.PICTURES[STAGING.SHOTS[shot.split('+')[0]][0]].set;
const shotsOf = (n) => [n.shot, n.action?.shot, ...(n.lines || []).flatMap((l) => (Array.isArray(l) ? (Array.isArray(l[0]) ? l.map((x) => x[2]) : [l[2]]) : []))].filter((x) => typeof x === 'string' && x);
function setsFrom(id, seen = new Set(), sets = new Set()) {
  if (seen.has(id)) return sets;
  seen.add(id);
  const n = nodes[id];
  shotsOf(n).forEach((x) => sets.add(setOf(x)));
  if (seen.size === 1 || !n.card) leads(n).forEach((to) => setsFrom(to, seen, sets));
  return sets;
}
// The empty picture behind a chapter title: the first place that is not a thing held up close.
function cover(id, s) {
  const shots = shotsOf(nodes[id]), shot = shots.find((x) => !STAGING.SHOTS[x.split('+')[0]][1].startsWith('detail')) || shots[0];
  const { set, env } = STAGING.tableau(shot, null, null, s, {});
  return { set, env, on: {}, cam: 'wide' };
}
module.exports = { say, cast, nodes, parts, initial, at, lines, fates, leads, cover, setsFrom, shotsOf, stage: STAGING, start: 'c1_open' };
