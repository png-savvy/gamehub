'use strict';
// How different the nights are: node tools/stats.js [runs]. Lengths, how often each ending comes up, and how many lines two runs share.
const { playthrough } = require('./playthrough'), S = require('../story');
const runs = Array.from({ length: Number(process.argv[2] || 6000) }, (_, i) => playthrough(i + 1));
const ends = {}, title = Object.fromEntries(S.posters.map((p) => [p.n, p.title])), missed = new Set(Object.keys(S.nodes));
for (const r of runs) (ends[r.party.cur.n] = (ends[r.party.cur.n] || 0) + 1, Object.keys(r.party.s.seen).forEach((n) => missed.delete(n)));
for (const p of S.posters) console.log(String(ends[p.n] || 0).padStart(5), title[p.n]);
console.log('never seen:', [...missed].join(' ') || 'nothing');
const mid = (l) => l.sort((a, b) => a - b)[l.length >> 1], full = runs.filter((r) => r.party.s.seen.z_open || r.party.s.seen.r_snow);
console.log('minutes, all:', mid(runs.map((r) => r.minutes)).toFixed(1), ' nights that reach the border:', mid(full.map((r) => r.minutes)).toFixed(1));
const share = [];
for (let i = 0; i + 1 < full.length; i += 2) { const [a, b] = [full[i], full[i + 1]].map((r) => new Set(r.lines.map((l) => l.text))); share.push([...a].filter((x) => b.has(x)).length / Math.min(a.size, b.size)); }
console.log('lines two of those share:', Math.round(100 * mid(share)) + '%', ' different routes:', new Set(runs.map((r) => Object.keys(r.party.s.seen).join())).size, 'in', runs.length);
console.log('lines written:', new Set(runs.flatMap((r) => r.lines.map((l) => l.text))).size);
