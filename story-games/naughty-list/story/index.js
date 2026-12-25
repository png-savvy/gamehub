'use strict';
// Naughty List: 47 roads that never join again. The story is written in *.txt, one file for the opening and one for each way to New York.
// This file reads them. How a script is written (README.md has the longer version):
//   == part.node | Title | when | where | goal | DAY      a node with a chapter title       = part.node      a node without one
//   [set+light; WHO x pose hold:thing; -WHO; cu WHO; prop thing; act something; fx sound]   the picture from here on
//   WHO mood (how): text      a spoken line; "how" is a note for the actor, never shown; "|" is a breath. WHO@ is heard, not seen.      ~ 1.5      a silent moment of 1.5 seconds
//   ?flag / !flag       in front of any of these: only if the story has (or has not) got that flag
//   ?? question   * answer | what it says about you | what happens | how the ending recalls it | >node #flag ?needs | flag why it is shut once that flag is set
//   !! kind | what to do | ms need | not full | full | note if full | note if not | recalled as | >full >notfull !flagIfNot
//   >> node #flag       go on there                  ## n | Title | text | ?flag more text       an ending, then WHO: their fate
const fs = require('node:fs'), path = require('node:path');
const { voiceKey } = require('./key');

const cast = {
  TINY: { name: 'Tiny', role: 'raised by elves, six foot five', color: '#7fd08a' },
  HAZEL: { name: 'Hazel', role: 'head of the Department of Lists', color: '#f2b6c6' },
  SANTA: { name: 'Santa', role: 'you know who he is', color: '#ff8a7a' },
  FRANK: { name: 'Frank', role: 'runs a book company, and is never home', color: '#f2c56b' },
  MO: { name: 'Mo', role: 'Frank\'s daughter, eleven', color: '#8fd3f0' },
  KROLL: { name: 'Vivian Kroll', role: 'owns the biggest toy store in the world', color: '#d9b8ff' },
  DEE: { name: 'Dee', role: 'has driven a cab for thirty years', color: '#ffd84f' },
  PELL: { name: 'Officer Pell', role: 'New York police', color: '#9db7e8' },
  CAROL: { name: 'Carol', role: "Frank's wife", color: '#a8e0d2' },
  ELF: { name: 'Bixby', role: 'makes rocking horses', color: '#c5e08a' },
  KID: { name: 'Beatrix', role: 'knows what she wants', color: '#ffc2a1' },
  ROBBER: { name: 'Leonard', role: 'having a very bad night', color: '#c8c8c8' },
  PETRA: { name: 'Mrs. Petrakis', role: 'Frank\'s secretary', color: '#d7c2e6' },
  INGRID: { name: 'Ingrid', role: 'not asleep, seven', color: '#ffc2a1' },
  GUARD: { name: 'Border guard', role: 'twelve minutes from the end of her shift', color: '#b9c98f' },
  BARB: { name: 'Barb', role: 'owns this field', color: '#e8c79a' },
};
const FATED = { KEVIN: { name: 'Kevin', color: '#d8a878' }, PENGUIN: { name: 'The penguin', color: '#cfe3ff' } }; // no lines, but a fate
const MOODS = new Set(['calm', 'warm', 'sly', 'stern', 'sad', 'worry', 'angry', 'afraid', 'shock', 'tired', 'joy']);
const POSES = new Set(['stand', 'sit', 'tied', 'up', 'point', 'hug', 'kneel', 'lie', 'cover', 'sneak', 'fly', 'reach', 'give', 'carry', 'sleep', 'look', 'bike', 'wreck', 'penguins', 'line', 'angry', 'back']);
const WORN = new Set(['net', 'santa', 'coat']);

// ---------- reading the script ----------
const nodes = {}, parts = {};
const split = (t) => t.split(' | ').map((x) => x.trim());
const flagOf = (t) => /^([?!])(\w+) (.*)$/s.exec(t);
const holds = (s, sign, flag) => !!s.f[flag] === (sign === '?');
// "text | ?flag more" > a function of the state
function pieces(list) {
  const seg = list.map((t) => { const m = flagOf(t); return m ? { sign: m[1], flag: m[2], t: m[3] } : { t }; });
  return (s) => seg.filter((x) => !x.flag || holds(s, x.sign, x.flag)).map((x) => x.t).join(' ');
}
function picture(src) {
  const words = [];
  let q;
  const re = /"([^"]*)"|\S+/g;
  return src.split(';').map((seg) => { words.length = 0; re.lastIndex = 0; while ((q = re.exec(seg))) words.push(q[1] ?? q[0]); return [...words]; });
}
function read(file) {
  let n, last;
  fs.readFileSync(path.join(__dirname, file), 'utf8').split('\n').forEach((raw, i) => {
    let line = raw.trim();
    const bad = (why) => { throw new Error(`${file}:${i + 1} ${why}: ${raw}`); };
    if (!line || line.startsWith('# ')) return;
    let m;
    if ((m = /^(==?) (\S+)(.*)$/.exec(line))) {
      const id = m[2], part = id.split('.')[0];
      if (nodes[id]) bad('a second node with this name');
      n = nodes[id] = { id, part, items: [] };
      (parts[part] ||= []).push(id);
      if (m[1] === '==') {
        const [, title, when, where, goal, day] = m[3].split('|').map((x) => x.trim());
        if (!day) bad('a title needs all its parts');
        n.card = { title, when, where, goal, day };
      }
      return;
    }
    if ((m = /^## (\d+) \| (.+)$/.exec(line))) {
      const [title, ...text] = split(m[2]);
      return void (n.end = last = { n: +m[1], title, text: pieces(text), fates: [] });
    }
    if (n?.end) {
      if (!(m = /^([A-Z]+): (.*)$/.exec(line)) || !(cast[m[1]] || FATED[m[1]])) bad('not a fate');
      return void n.end.fates.push([m[1], pieces(split(m[2]))]);
    }
    if ((m = /^\?\? (.*)$/.exec(line))) return void (n.choice = { ask: m[1], options: [] });
    if (line.startsWith('* ')) {
      const [t, tag, note, after, go, shut] = split(line.slice(2)), w = (go || '').split(' '), [, bar, why] = /^(\w+) (.+)$/.exec(shut || '') || [];
      if (w.length < 1 || !w[0].startsWith('>')) bad('an answer that leads nowhere');
      const flag = w.find((x) => x[0] === '#')?.slice(1), need = w.find((x) => x[0] === '?')?.slice(1);
      n.choice.options.push({ t, tag, note, after, to: w[0].slice(1), fx: flag && ((s) => (s.f[flag] = 1)), if: need && ((s) => !!s.f[need]), no: bar && ((s) => (s.f[bar] ? why : '')) });
      return;
    }
    if ((m = /^!! (.*)$/.exec(line))) {
      const [kind, label, num, short, full, okNote, failNote, after, go] = split(m[1]), [ms, need] = num.split(' ').map(Number), w = go.split(' ');
      const flag = w.find((x) => x[0] === '!')?.slice(1);
      return void (n.action = { kind, label, ms, need, stakes: [short, full], okNote, failNote, after, ok: w[0].slice(1), fail: w[1].slice(1), failFx: flag && ((s) => (s.f[flag] = 1)) });
    }
    if ((m = /^>> (\S+)(?: #(\w+))?$/.exec(line))) return void ((n.next = m[1]), m[2] && (n.fx = (s) => (s.f[m[2]] = 1)));
    const c = flagOf(line), item = c ? { sign: c[1], flag: c[2] } : {};
    if (c) line = c[3].trim();
    if ((m = /^\[(.*)\]$/.exec(line))) item.pic = picture(m[1]);
    else if ((m = /^~ ([\d.]+)$/.exec(line))) item.beat = m[1] * 1000;
    else if ((m = /^([A-Z]+)(@?) (\w+)(?: \((.+?)\))?: (.+)$/.exec(line)) && cast[m[1]] && MOODS.has(m[3])) Object.assign(item, { who: m[1], radio: !!m[2], mood: m[3], how: m[4] || '', say: m[5].trim() });
    else bad('cannot read this');
    n.items.push(item);
  });
}
['root', 'a', 'b', 'c', 'd'].forEach((f) => read(f + '.txt'));

// ---------- pictures ----------
// A picture: { set, env, on: { WHO: { x, up, pose, worn, hold } }, cam, prop, act }. cam: wide | cu:WHO | two:A,B. prop is a thing held up close, for one line.
const empty = () => ({ set: 'office', env: [], on: {}, cam: 'wide' });
function change(was, pic) {
  let p = { ...was, on: { ...was.on }, prop: null, act: null, fx: null, held: 0 };
  const cues = {};
  for (const [w, ...rest] of pic) {
    if (w[0] === '-') delete p.on[w.slice(1)];
    else if (w === 'wide') p.cam = 'wide';
    else if (w === 'cu' || w === 'med' || w === 'two') p.cam = `${w}:${rest.join()}`;
    else if (w === 'prop') cues.prop = rest;
    else if (w === 'act') cues.act = rest[0];
    else if (w === 'fx') cues.fx = rest[0];
    else if (/^[A-Z]/.test(w)) {
      const a = { x: 0, up: 0, pose: 'stand', worn: '', hold: '', ...p.on[w] };
      if (rest.some((r) => POSES.has(r) || WORN.has(r))) a.worn = '';
      for (const r of rest) {
        const [k, v] = r.split(':');
        if (!Number.isNaN(Number(r))) a.x = Number(r);
        else if (k === 'hold') a.hold = v;
        else if (k === 'up' && v) a.up = Number(v);
        else if (r === '-hold') a.hold = '';
        else if (WORN.has(r)) a.worn = (a.worn + ' ' + r).trim();
        else if (POSES.has(r)) a.pose = r;
        else throw new Error(`Nobody can do "${r}" (${w})`);
      }
      p.on[w] = a;
    } else {
      const [set, ...env] = w.split('+');
      p = { ...p, set, env, on: {}, cam: 'wide' };
    }
  }
  return [p, cues];
}
const NEAR = (p, who) => Object.keys(p.on).filter((k) => k !== who && cast[k]).sort((a, b) => Math.abs(p.on[a].x - p.on[who].x) - Math.abs(p.on[b].x - p.on[who].x))[0];
// The camera follows whoever speaks, unless the script has just placed it.
function follow(p, who, n) {
  if (!who || !p.on[who]) return p;
  const [kind, names = ''] = p.cam.split(':');
  if (kind === 'wide' ? p.held < 2 : names.split(',').includes(who) && p.held < 3) return { ...p, held: p.held + 1 };
  const other = NEAR(p, who), close = Math.abs((p.on[other]?.x ?? 99) - p.on[who].x) < 3.4;
  const cam = other && close && (kind !== 'two' || !names.includes(who)) && n % 3 !== 2 ? `two:${p.on[who].x < p.on[other].x ? [who, other] : [other, who]}` : `${n % 2 ? 'med' : 'cu'}:${who}`;
  return { ...p, cam, held: 1 };
}

// ---------- what the engine asks for ----------
const initial = () => ({ f: {}, met: {}, card: null, pic: empty() });
const at = (v, s) => (typeof v === 'function' ? v(s) : v);
const spoken = (l) => ({ ...l, text: l.say.replace(/ *\| */g, ' ').trim(), clip: voiceKey({ who: l.who, text: l.say, radio: l.radio }) });
// The lines of a node for this state, each with its picture; and the picture the node leaves behind.
function lines(node, s) {
  const out = [];
  let pic = s.pic, cues = {};
  for (const it of node.items) {
    if (it.flag && !holds(s, it.sign, it.flag)) continue;
    if (it.pic) {
      const [p, c] = change(pic, it.pic);
      pic = p;
      cues = { ...cues, ...c };
      continue;
    }
    if (!it.radio && !cues.prop) pic = follow(pic, it.who, out.length);
    const l = it.beat ? { beat: it.beat, text: '' } : spoken({ who: it.who, say: it.say, mood: it.mood, how: it.how, radio: it.radio });
    out.push({ ...l, pic: { ...pic, prop: cues.prop || null, act: cues.act || null }, fx: cues.fx || '' });
    cues = {};
  }
  return { lines: out, pic, cues };
}
const say = (who, text, mood) => spoken({ who, say: text, mood });
const leads = (n) => [...(n.choice?.options.map((o) => o.to) || []), n.action?.ok, n.action?.fail, n.next].filter(Boolean);
const fates = (node, s) => node.end.fates.map(([who, t]) => ({ name: (cast[who] || FATED[who]).name, color: (cast[who] || FATED[who]).color, text: t(s) })).filter((f) => f.text);
const pics = (n) => n.items.filter((i) => i.pic).flatMap((i) => i.pic).filter(([w]) => /^[a-z]/.test(w) && !['cu', 'med', 'two', 'wide', 'prop', 'act', 'fx'].includes(w)).map(([w]) => w.split('+'));
// The sets a road may need between one title and the next, so that a TV can build them ahead of time.
function setsFrom(id, seen = new Set(), sets = new Set()) {
  if (seen.has(id)) return sets;
  seen.add(id);
  pics(nodes[id]).forEach((w) => sets.add(w.join('+')));
  if (seen.size === 1 || !nodes[id].card) leads(nodes[id]).forEach((to) => setsFrom(to, seen, sets));
  return sets;
}
// The empty place behind a chapter title.
const cover = (id) => { const [set, ...env] = pics(nodes[id])[0] || ['sky']; return { ...empty(), set, env, cover: 1 }; };

const endings = Object.values(nodes).filter((n) => n.end).length;
module.exports = { endings, say, cast, nodes, parts, initial, at, lines, fates, leads, cover, setsFrom, MOODS, start: 'root.open' };
